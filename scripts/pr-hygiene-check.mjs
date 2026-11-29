import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DEFAULT_ALLOWLIST = '.github/pr-hygiene-allowlist.json';
const SKIP_TEXT_PATHS = new Set([DEFAULT_ALLOWLIST]);
const TEXT_EXTENSIONS = new Set([
  '.c', '.cc', '.cfg', '.conf', '.cpp', '.cs', '.css', '.csv', '.env', '.go', '.h', '.hpp',
  '.html', '.ini', '.java', '.js', '.json', '.jsx', '.log', '.md', '.mjs', '.properties',
  '.ps1', '.py', '.rb', '.rst', '.rs', '.scss', '.sh', '.sql', '.svg', '.toml', '.ts',
  '.tsx', '.txt', '.xml', '.yaml', '.yml', '.zsh', '',
]);
const SECRET_PATTERNS = [
  /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g,
  /\bsk-[A-Za-z0-9_-]{20,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g,
];
const PRIVATE_KEY_PATTERN = /-----BEGIN [A-Z ]*PRIVATE KEY-----/g;
const CONNECTION_PATTERN = /\b(?:[a-z][a-z0-9+.-]*:\/\/[^\s/:@]+:)[^\s/@]+@/gi;
const WINDOWS_USER_PATH_PATTERN = /\b[A-Za-z]:\\Users\\[^\s\\"'`]+(?:\\[^\s"'`]+)*/gi;
const MAC_USER_PATH_PATTERN = /\/Users\/[^\s/"'`]+(?:\/[^\s"'`]+)*/g;
const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const PHONE_PATTERN = /(?<!\d)(?:\+?86[- ]?)?1[3-9]\d{9}(?!\d)/g;
const PLACEHOLDER_EMAIL_DOMAINS = new Set(['example.com', 'example.org', 'test.com', 'localhost']);
const PLACEHOLDER_PHONES = new Set(['13800138000', '13800138001', '13900139000', '12345678901']);
const ALLOWLIST_FILE = '.github/pr-hygiene-allowlist.json';

function normalizePath(value) {
  return value.replaceAll('\\', '/').replace(/^\.\//, '');
}

function globToRegExp(glob) {
  const normalized = normalizePath(glob);
  let source = '^';
  for (let index = 0; index < normalized.length; index += 1) {
    const char = normalized[index];
    if (char === '*') {
      if (normalized[index + 1] === '*') {
        index += 1;
        if (normalized[index + 1] === '/') {
          index += 1;
          source += '(?:.*/)?';
        } else {
          source += '.*';
        }
      } else {
        source += '[^/]*';
      }
    } else if (char === '?') {
      source += '[^/]';
    } else {
      source += char.replace(/[|\\{}()[\]^$+?.]/g, '\\$&');
    }
  }
  return new RegExp(`${source}$`);
}

function matchesPath(value, rule) {
  const normalized = normalizePath(value);
  const pattern = normalizePath(rule);
  if (normalized === pattern) return true;
  return globToRegExp(pattern).test(normalized);
}

function sha256(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function mask(value) {
  const str = String(value);
  if (str.length <= 8) return '***';
  return `${str.slice(0, 3)}…${str.slice(-3)}`;
}

export function parseAllowlist(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError('白名单必须是 JSON 对象');
  }
  for (const key of ['paths', 'patterns', 'largeFiles', 'findings']) {
    if (value[key] !== undefined && !Array.isArray(value[key])) {
      throw new TypeError(`白名单字段 ${key} 必须是数组`);
    }
  }
  return {
    paths: value.paths ?? [],
    patterns: value.patterns ?? [],
    largeFiles: value.largeFiles ?? [],
    findings: value.findings ?? [],
  };
}

function isPathAllowed(file, allowlist) {
  return allowlist.paths.some((rule) => typeof rule === 'string' && matchesPath(file, rule));
}

function isLargeFileAllowed(file, allowlist) {
  return allowlist.largeFiles.some((rule) => typeof rule === 'string' && matchesPath(file, rule));
}

function isPatternAllowed(file, matchSha256, allowlist) {
  return allowlist.patterns.some((entry) => {
    if (typeof entry === 'string') return entry === matchSha256;
    return entry && matchesPath(file, entry.file ?? '**') && entry.matchSha256 === matchSha256;
  });
}

function isFindingAllowed(finding, allowlist) {
  return allowlist.findings.some((entry) => entry
    && matchesPath(finding.file, entry.file ?? '')
    && entry.ruleId === finding.ruleId
    && entry.matchSha256 === finding.matchSha256);
}

function makeFinding(file, ruleId, line, rawMatch, message) {
  return {
    file: normalizePath(file),
    ruleId,
    line: line ?? 1,
    matchSha256: sha256(rawMatch),
    maskedMatch: mask(rawMatch),
    message,
  };
}

function isLikelyText(file, content) {
  if (content.includes(0)) return false;
  const extension = path.posix.extname(file).toLowerCase();
  if (TEXT_EXTENSIONS.has(extension)) return true;
  const sample = content.subarray(0, Math.min(content.length, 2048));
  return !sample.some((byte) => byte < 9 || (byte > 13 && byte < 32));
}

function readChangedFile(root, file) {
  const fullPath = path.resolve(root, file);
  if (!fullPath.startsWith(`${path.resolve(root)}${path.sep}`)) return undefined;
  try {
    const stat = fs.statSync(fullPath);
    if (!stat.isFile()) return undefined;
    return { stat, content: fs.readFileSync(fullPath) };
  } catch {
    return undefined;
  }
}

function addPatternFindings(findings, file, line, text, ruleId, pattern, label, shouldReport = () => true) {
  pattern.lastIndex = 0;
  for (const match of text.matchAll(pattern)) {
    const rawMatch = match[0];
    if (shouldReport(rawMatch)) {
      findings.push(makeFinding(file, ruleId, line, rawMatch, label));
    }
  }
}

function lineEntriesFor(file, content, suppliedLines) {
  if (suppliedLines?.has(file)) return suppliedLines.get(file);
  return content.toString('utf8').split(/\r?\n/).map((text, index) => ({ line: index + 1, text }));
}

export function evaluateHygiene({
  cwd = process.cwd(),
  changedFiles = [],
  addedLinesByFile = new Map(),
  allowlist = { paths: [], patterns: [], largeFiles: [], findings: [] },
  maxFileBytes = 512_000,
  maxFiles = 150,
} = {}) {
  const parsedAllowlist = Array.isArray(allowlist.paths) ? allowlist : parseAllowlist(allowlist);
  const files = [...new Set(changedFiles.map(normalizePath))].sort();
  const findings = [];
  const payloads = [];

  if (files.length > maxFiles) {
    findings.push(makeFinding('*', 'too-many-files', 1, String(files.length), `变更文件共 ${files.length} 个，超过上限 ${maxFiles} 个。`));
  }

  for (const file of files) {
    if (file === ALLOWLIST_FILE) continue;
    if (isPathAllowed(file, parsedAllowlist)) continue;

    const isSnapshot = /(?:^|\/)artifacts\/(?:snapshots|blind)\//.test(file)
      || file.startsWith('.specify/workflows/runs/')
      || file.startsWith('.specify/integrations/.cache/');
    if (isSnapshot) {
      findings.push(makeFinding(file, 'redundant-snapshot-path', 1, file, '评测快照、盲测产物或运行缓存不应进入 PR；保留结论性报告并清理重复产物。'));
    }

    if (/^Pasted image .*\.png$/i.test(path.posix.basename(file))
      || /\.(?:tmp|bak)$/i.test(file)
      || /(?:^|\/)(?:\.DS_Store|Thumbs\.db)$/i.test(file)) {
      findings.push(makeFinding(file, 'temp-or-screenshot-file', 1, file, '临时文件或未登记截图不应提交；移除文件或将有意保留的资产加入 paths 白名单。'));
    }

    const loaded = readChangedFile(cwd, file);
    if (!loaded) continue;
    if (loaded.stat.size > maxFileBytes && !isLargeFileAllowed(file, parsedAllowlist)) {
      findings.push(makeFinding(file, 'large-file', 1, String(loaded.stat.size), `文件大小 ${loaded.stat.size} bytes，超过上限 ${maxFileBytes} bytes；确认必要后将路径加入 largeFiles 白名单。`));
    }

    if (loaded.stat.size > 0) payloads.push({ file, bytes: loaded.content });

    if (!isLikelyText(file, loaded.content)) continue;
    const entries = lineEntriesFor(file, loaded.content, addedLinesByFile);
    if (/^\.env(?:\..*)?$/.test(path.posix.basename(file))
      && !/^\.env\.(?:example|sample|template)$/.test(path.posix.basename(file))) {
      findings.push(makeFinding(file, 'env-file', entries[0]?.line ?? 1, path.posix.basename(file), '非示例环境变量文件可能包含秘密；不要提交真实 `.env` 文件。'));
    }

    for (const { line, text } of entries) {
      const patterns = [
        ...SECRET_PATTERNS.map((pattern) => [pattern, 'secret-token', '疑似凭据或访问令牌']),
        [PRIVATE_KEY_PATTERN, 'private-key', '检测到私钥标记'],
        [CONNECTION_PATTERN, 'connection-string-password', '连接串中包含疑似明文凭据'],
        [WINDOWS_USER_PATH_PATTERN, 'local-abs-path', '检测到包含用户目录的本机绝对路径'],
        [MAC_USER_PATH_PATTERN, 'local-abs-path', '检测到包含用户目录的本机绝对路径'],
        [/(?<![\d.])(?:10\.(?:\d{1,3}\.){2}\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})(?![\d.])/g, 'private-ip', '检测到私有 IPv4 地址'],
      ];
      for (const [pattern, ruleId, label] of patterns) {
        addPatternFindings(findings, file, line, text, ruleId, pattern, label, (value) => {
          if (ruleId === 'connection-string-password') {
            return !/(?:user:pass|username:password|admin:password|example:example)@/i.test(value);
          }
          return true;
        });
      }
      addPatternFindings(findings, file, line, text, 'pii-email-or-phone', EMAIL_PATTERN, '检测到疑似真实邮箱', (value) => {
        const domain = value.slice(value.lastIndexOf('@') + 1).toLowerCase();
        return !PLACEHOLDER_EMAIL_DOMAINS.has(domain);
      });
      addPatternFindings(findings, file, line, text, 'pii-email-or-phone', PHONE_PATTERN, '检测到疑似真实手机号', (value) => {
        const digits = value.replace(/\D/g, '').replace(/^86/, '');
        return !PLACEHOLDER_PHONES.has(digits);
      });
    }
  }

  const duplicateGroups = new Map();
  for (const { file, bytes } of payloads) {
    const hash = crypto.createHash('sha256').update(bytes).digest('hex');
    const group = duplicateGroups.get(hash) ?? [];
    group.push(file);
    duplicateGroups.set(hash, group);
  }
  for (const group of duplicateGroups.values()) {
    if (group.length < 2) continue;
    const joined = group.join('\n');
    findings.push(makeFinding(group[0], 'duplicate-file-content', 1, joined, `检测到内容完全相同的变更文件：${group.join(', ')}。`));
  }

  const filteredFindings = findings.filter((finding) => {
    if (isPatternAllowed(finding.file, finding.matchSha256, parsedAllowlist)) return false;
    if (isFindingAllowed(finding, parsedAllowlist)) return false;
    return true;
  });
  return { files, findings: filteredFindings };
}

export function formatFindingSuggestion(finding) {
  if (finding.ruleId === 'large-file') return { largeFiles: [finding.file] };
  if (['redundant-snapshot-path', 'temp-or-screenshot-file'].includes(finding.ruleId)) {
    return { paths: [finding.file] };
  }
  return {
    findings: [{
      file: finding.file,
      ruleId: finding.ruleId,
      matchSha256: finding.matchSha256,
      reason: '经人工确认此处命中不含敏感信息',
    }],
  };
}

function parseArgs(argv) {
  const options = { base: 'main', mode: 'strict', allowlist: DEFAULT_ALLOWLIST, maxFileBytes: 512_000, maxFiles: 150, staged: false, files: undefined };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--staged') options.staged = true;
    else if (arg.startsWith('--mode=')) options.mode = arg.slice(7);
    else if (arg.startsWith('--base=')) options.base = arg.slice(7);
    else if (arg.startsWith('--files=')) options.files = arg.slice(8).split(',').filter(Boolean);
    else if (arg.startsWith('--allowlist=')) options.allowlist = arg.slice(12);
    else if (arg.startsWith('--max-file-bytes=')) options.maxFileBytes = Number(arg.slice(17));
    else if (arg.startsWith('--max-files=')) options.maxFiles = Number(arg.slice(12));
    else if (['--mode', '--base', '--files', '--allowlist', '--max-file-bytes', '--max-files'].includes(arg)) {
      const value = argv[++index];
      if (value === undefined) throw new Error(`缺少参数值：${arg}`);
      if (arg === '--mode') options.mode = value;
      if (arg === '--base') options.base = value;
      if (arg === '--files') options.files = value.split(',').filter(Boolean);
      if (arg === '--allowlist') options.allowlist = value;
      if (arg === '--max-file-bytes') options.maxFileBytes = Number(value);
      if (arg === '--max-files') options.maxFiles = Number(value);
    } else {
      throw new Error(`未知参数：${arg}`);
    }
  }
  if (!['warn', 'strict'].includes(options.mode)) throw new Error('--mode 只支持 warn 或 strict');
  return options;
}

function getChangedFiles(options) {
  if (options.files) return options.files;
  const args = options.staged
    ? ['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z']
    : ['diff', '--name-only', '--diff-filter=ACMR', '-z', options.base];
  const tracked = execFileSync('git', args, { encoding: 'utf8' }).split('\0').filter(Boolean);
  if (options.staged) return tracked;
  const untracked = execFileSync('git', ['ls-files', '--others', '--exclude-standard', '-z'], { encoding: 'utf8' })
    .split('\0').filter(Boolean);
  return [...new Set([...tracked, ...untracked])];
}

function parseAddedLines(diff) {
  const entries = [];
  let currentLine;
  for (const line of diff.split(/\r?\n/)) {
    if (line.startsWith('@@ ')) {
      const match = line.match(/\+(\d+)/);
      currentLine = match ? Number(match[1]) : undefined;
    } else if (line.startsWith('+') && !line.startsWith('+++')) {
      if (currentLine !== undefined) entries.push({ line: currentLine, text: line.slice(1) });
      if (currentLine !== undefined) currentLine += 1;
    } else if (line.startsWith(' ')) {
      if (currentLine !== undefined) currentLine += 1;
    }
  }
  return entries;
}

function getAddedLines(options, files) {
  const result = new Map();
  if (options.files) return result;
  for (const file of files) {
    const args = options.staged
      ? ['diff', '--cached', '--unified=0', '--', file]
      : ['diff', '--unified=0', options.base, '--', file];
    let diff;
    try {
      diff = execFileSync('git', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    } catch {
      continue;
    }
    if (diff) result.set(file, parseAddedLines(diff));
  }
  return result;
}

function appendSummary(findings) {
  const filePath = process.env.GITHUB_STEP_SUMMARY;
  if (!filePath) return;
  const rows = findings.map((finding) => `| ${finding.file} | ${finding.line} | ${finding.ruleId} | ${finding.maskedMatch} | ${finding.matchSha256} |`);
  const summary = [
    '## PR 文件改动脱敏与去冗余检查',
    findings.length ? `发现 ${findings.length} 项提示。本检查为非阻断模式。` : '未发现问题。',
    '',
    ...(findings.length ? ['| 文件 | 行 | 规则 | 脱敏摘要 | matchSha256 |', '| --- | ---: | --- | --- | --- |', ...rows, '', '经人工确认某项不敏感后，将对应 JSON 片段加入 `.github/pr-hygiene-allowlist.json`。'] : []),
    '',
  ].join('\n');
  fs.appendFileSync(filePath, summary, 'utf8');
}

function report(findings) {
  if (findings.length === 0) {
    console.log('PR Hygiene 检查通过：未发现告警。');
    appendSummary(findings);
    return;
  }
  console.log(`PR Hygiene 检查发现 ${findings.length} 项提示：`);
  for (const finding of findings) {
    console.log(`- ${finding.file}:${finding.line} [${finding.ruleId}] ${finding.message}`);
    console.log(`  脱敏摘要：${finding.maskedMatch}；matchSha256：${finding.matchSha256}`);
    console.log(`  白名单建议：${JSON.stringify(formatFindingSuggestion(finding))}`);
    if (process.env.GITHUB_ACTIONS === 'true') {
      const message = `${finding.message}（已掩码：${finding.maskedMatch}；指纹：${finding.matchSha256}）`;
      console.log(`::warning file=${finding.file.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A')},line=${finding.line},title=${finding.ruleId}::${message.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A')}`);
    }
  }
  appendSummary(findings);
}

function loadAllowlist(cwd, allowlistPath) {
  const absolutePath = path.resolve(cwd, allowlistPath);
  if (!fs.existsSync(absolutePath)) return parseAllowlist({ version: 1 });
  return parseAllowlist(JSON.parse(fs.readFileSync(absolutePath, 'utf8')));
}

function runCli() {
  const options = parseArgs(process.argv.slice(2));
  const cwd = process.cwd();
  const files = getChangedFiles(options);
  const addedLinesByFile = getAddedLines(options, files);
  const allowlist = loadAllowlist(cwd, options.allowlist);
  const result = evaluateHygiene({ cwd, changedFiles: files, addedLinesByFile, allowlist, maxFileBytes: options.maxFileBytes, maxFiles: options.maxFiles });
  report(result.findings);
  if (options.mode === 'strict' && result.findings.length > 0) process.exitCode = 1;
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  try {
    runCli();
  } catch (error) {
    console.error(`PR Hygiene 执行失败：${error.message}`);
    process.exitCode = 2;
  }
}
