#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { scanDesignMatrices, scanDesignMatricesDetailed } from './axiomatic-design-matrix.mjs';

export const DEFAULT_BASELINE_REL_PATH = '.github/axiomatic-design-baseline.json';
export const MAX_EVIDENCE_LENGTH = 120;
export const MAX_ANNOTATION_MESSAGE_LENGTH = 300;
export const MAX_ORPHAN_SAMPLE_FILES = 5;

export const FORBIDDEN_PHRASES = Object.freeze([
  '已退役',
  '已迁移',
  '原套件定位',
  '不再定义',
  '承接原',
  '已内化',
]);

export const DEFAULT_NON_ACTIVE_SEGMENTS = Object.freeze([
  'node_modules',
  '.git',
  'assets',
  'template',
  'templates',
  'examples',
  'evals',
  'references',
  '__tests__',
  'fixtures',
]);

export const DEFAULT_INFRA_SUBDIRS = Object.freeze([
  ...DEFAULT_NON_ACTIVE_SEGMENTS,
  'scripts',
  'docs',
  'shared',
  '_shared',
  'lib',
  'dist',
  'build',
  'out',
]);

const SKILL_FILENAME = 'SKILL.md';
const SUBSKILL_CONTAINERS = new Set(['intention-skills', 'feature-skills']);
const NON_SKILL_TOP_DIRS = new Set(['docs', 'specs', 'scripts', 'reports']);
const MATRIX_EXCLUDE_SEGMENTS = new Set([
  'node_modules',
  '.git',
  'assets',
  'template',
  'templates',
  'examples',
  'evals',
  '__tests__',
  'fixtures',
  'suite-cases',
]);
const FULL_SCAN_SCOPE = [
  '范围：扫描 Git 跟踪的 Markdown 文件，识别显式 DP \\ FR 表头；可识别但损坏的矩阵报告格式错误。',
  `排除：自然语言、图片、围栏代码示例、符号链接、未识别格式及下列目录：${[...MATRIX_EXCLUDE_SEGMENTS].join('、')}、artifacts/blind、artifacts/snapshots。`,
];
const MATRIX_STATUS_LABELS = {
  diagonal: '对角矩阵',
  'lower-triangular': '下三角',
  'upper-triangular': '上三角',
  'non-square': '非方阵',
  'incomplete-diagonal': '主对角缺少对应关系',
  unknown: '含未知关系',
  'invalid-format': '格式无效',
  coupled: '耦合',
};
const MATRIX_STRUCTURE_SUGGESTIONS = {
  'non-square': '对照 FR 与 DP 清单，补齐缺少对应 DP 的 FR，或核查多出的 DP 是否冗余；不要为凑方阵补造关系。',
  'incomplete-diagonal': '逐一核对主对角对应的 DP 和 FR；若确实不匹配，重新梳理 DP 与 FR 的对应关系，并补上验收证据。',
  unknown: '逐一复核矩阵中的 ? 单元格；附上能证明有无影响的依据，再改为 X 或 0，缺证据则保留 ?。',
  coupled: '复核对角线两侧的 X，优先在保留 FR 的前提下重新设计有关 DP。无法解除时记录残余耦合与影响。',
};

export const L1_SCOPE_NOTICE = '范围说明：本检查仅执行 L1 静态结构与格式校验，不证明完整 MIT 公理设计语义符合性。';

/**
 * 按字典序比较两个字符串。
 * @param {string} a 左侧字符串
 * @param {string} b 右侧字符串
 * @returns {number} 比较结果（-1/0/1）
 */
function compareStrings(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

/**
 * 将路径规整为相对 POSIX 风格路径（去除前导 `./` 与尾部 `/`）。
 * @param {string} inputPath 原始路径
 * @returns {string} 规整后的 POSIX 路径
 */
export function toPosixPath(inputPath) {
  return String(inputPath ?? '')
    .replace(/\\/g, '/')
    .replace(/^\.\/+/, '')
    .replace(/\/+$/, '');
}

/**
 * 折叠换行、制表与连续空白为单个空格并去首尾空白。
 * @param {string} text 原始文本
 * @returns {string} 规范化单行文本
 */
function normalizeWhitespace(text) {
  return String(text ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 计算 UTF-8 文本的 12 位 SHA-256 短哈希。
 * @param {string} text 输入文本
 * @returns {string} 12 位十六进制哈希
 */
function shortHash(text) {
  return crypto.createHash('sha256').update(String(text), 'utf8').digest('hex').slice(0, 12);
}

/**
 * 移除描述中的易变行号以生成与行号无关的指纹。
 * @param {string} text 描述文本
 * @returns {string} 去除行号后的规范化文本
 */
function stripVolatileLineNumbers(text) {
  return normalizeWhitespace(text)
    .replace(/\bline\s+\d+\b/gi, 'line <N>')
    .replace(/第\s*\d+\s*行/g, '第 <N> 行');
}

/**
 * 清理并截断证据片段，优先保留命中焦点附近内容，防止泄露超长原文。
 * @param {string} text 原始证据文本
 * @param {{ maxLength?: number, focusIndex?: number, focusLength?: number }} [options] 截断配置
 * @returns {string} 有界的单行证据文本
 */
export function sanitizeEvidence(text, options = {}) {
  const maxLength = Math.max(20, options.maxLength ?? MAX_EVIDENCE_LENGTH);
  const raw = String(text ?? '');
  const focusIndex = Number.isInteger(options.focusIndex) ? options.focusIndex : null;
  const focusLength = Number.isInteger(options.focusLength) ? options.focusLength : 0;

  const collapsed = normalizeWhitespace(raw);
  if (collapsed.length <= maxLength) {
    return collapsed;
  }

  let mappedFocus = null;
  if (focusIndex !== null && focusIndex >= 0 && focusIndex < raw.length) {
    const rawPrefix = raw.slice(0, focusIndex);
    const collapsedPrefix = normalizeWhitespace(rawPrefix);
    const endsWithSpace = /\s$/.test(rawPrefix);
    mappedFocus = collapsedPrefix.length + (collapsedPrefix.length > 0 && endsWithSpace ? 1 : 0);
  }

  if (mappedFocus !== null) {
    const windowSize = maxLength - 2; // reserve up to two ellipsis characters
    const focusLen = Math.max(1, focusLength);
    let start = Math.max(0, mappedFocus - Math.floor((windowSize - focusLen) / 2));
    let end = start + windowSize;
    if (end > collapsed.length) {
      end = collapsed.length;
      start = Math.max(0, end - windowSize);
    }
    const prefix = start > 0 ? '…' : '';
    const suffix = end < collapsed.length ? '…' : '';
    const budget = maxLength - prefix.length - suffix.length;
    const snippet = collapsed.slice(start, start + budget);
    return `${prefix}${snippet}${suffix}`;
  }

  return `${collapsed.slice(0, maxLength - 1)}…`;
}

/**
 * 从仓库 README 的“内容导航”或“目录”表格解析活跃 Skill 顶级根目录清单。
 * @param {string} readmeContent README.md 原文
 * @returns {string[]} 去重保序的活跃 Skill 根目录列表
 */
export function parseReadmeSkillRoots(readmeContent) {
  const lines = String(readmeContent ?? '').split(/\r?\n/);
  let inDirectorySection = false;
  let dirColumnIndex = null;
  const roots = [];
  const seen = new Set();

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^##\s+(?:内容导航|目录)\s*$/.test(trimmed)) {
      inDirectorySection = true;
      dirColumnIndex = null;
      continue;
    }
    if (inDirectorySection && /^##\s+/.test(trimmed)) {
      break;
    }
    if (!inDirectorySection) continue;

    if (!trimmed.startsWith('|')) continue;
    if (/^\|\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/.test(trimmed)) continue;

    const cells = trimmed
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => cell.trim());

    if (cells.length < 2) continue;

    const hasBacktickCode = cells.some((cell) => /`[^`]+`/.test(cell));
    if (!hasBacktickCode && dirColumnIndex === null) {
      const explicitDirIdx = cells.findIndex((cell) => /目录/.test(cell));
      const categoryIdx = cells.findIndex((cell) => /分类/.test(cell));
      dirColumnIndex = explicitDirIdx >= 0 ? explicitDirIdx : (categoryIdx >= 0 ? categoryIdx : 0);
      continue;
    }

    const targetIdx = dirColumnIndex !== null && dirColumnIndex < cells.length ? dirColumnIndex : 0;
    const categoryCell = cells[targetIdx];
    const descriptionCell = cells.filter((_, idx) => idx !== targetIdx).join(' ');

    const matches = [...categoryCell.matchAll(/`([^`]+)`/g)];
    if (matches.length === 0) continue;

    const descMentionsSkill = /技能|skill/i.test(descriptionCell);

    for (const match of matches) {
      const normalized = toPosixPath(match[1]);
      if (!normalized || normalized.includes('/')) continue;
      if (NON_SKILL_TOP_DIRS.has(normalized)) continue;
      const nameMentionsSkill = /skill/i.test(normalized);
      if (!nameMentionsSkill && !(targetIdx === 0 && descMentionsSkill)) continue;
      if (!seen.has(normalized)) {
        seen.add(normalized);
        roots.push(normalized);
      }
    }
  }

  if (roots.length === 0) {
    throw new Error('Failed to parse skill directory inventory from README.md (expected "## 内容导航" or "## 目录" Markdown table).');
  }

  return roots;
}

/**
 * 解析当前检查使用的活跃 Skill 根目录集合（优先显式配置，其次 README 清单）。
 * @param {{ rootDir?: string, readmePath?: string, readmeContent?: string, skillRoots?: string[] }} [options] 解析参数
 * @returns {string[]} 活跃 Skill 根目录列表
 */
export function resolveSkillRoots({ rootDir, readmePath, readmeContent, skillRoots } = {}) {
  if (Array.isArray(skillRoots) && skillRoots.length > 0) {
    const normalized = [...new Set(skillRoots.map((entry) => toPosixPath(entry)).filter(Boolean))];
    if (normalized.length === 0) {
      throw new Error('Configured skillRoots must contain at least one valid directory.');
    }
    return normalized;
  }

  if (typeof readmeContent === 'string') {
    return parseReadmeSkillRoots(readmeContent);
  }

  const resolvedReadme = readmePath
    ? path.resolve(rootDir ?? process.cwd(), readmePath)
    : path.join(rootDir ?? process.cwd(), 'README.md');

  if (!fs.existsSync(resolvedReadme)) {
    throw new Error(`README not found at ${resolvedReadme}; pass --readme or --skill-roots.`);
  }

  return parseReadmeSkillRoots(fs.readFileSync(resolvedReadme, 'utf8'));
}

/**
 * 判断相对路径是否为受检的活跃 SKILL.md 入口文件。
 * @param {string} relPath 仓库相对路径
 * @param {Iterable<string>} skillRoots 活跃 Skill 根目录清单
 * @param {{ excludeSegments?: Iterable<string> }} [options] 排除目录段配置
 * @returns {boolean} 是否为活跃 Skill 入口
 */
export function isActiveSkillPath(relPath, skillRoots, options = {}) {
  const normalized = toPosixPath(relPath);
  if (!normalized) return false;
  const segments = normalized.split('/');
  if (segments.length < 2) return false;

  const rootSet = skillRoots instanceof Set ? skillRoots : new Set(skillRoots.map(toPosixPath));
  if (!rootSet.has(segments[0])) return false;

  if (segments[segments.length - 1] !== SKILL_FILENAME) return false;

  const excludeSet = options.excludeSegments instanceof Set
    ? options.excludeSegments
    : new Set(options.excludeSegments ?? DEFAULT_NON_ACTIVE_SEGMENTS);

  for (let i = 1; i < segments.length - 1; i += 1) {
    if (excludeSet.has(segments[i])) return false;
  }

  return true;
}

/**
 * 遍历活跃 Skill 根目录并读取所有活跃 SKILL.md 文件内容。
 * @param {string} rootDir 仓库根目录绝对路径
 * @param {string[]} skillRoots 活跃 Skill 根目录清单
 * @param {{ excludeSegments?: Iterable<string> }} [options] 排除目录段配置
 * @returns {Array<{ file: string, content: string }>} 活跃 Skill 文件列表
 */
export function collectActiveSkillFiles(rootDir, skillRoots, options = {}) {
  const excludeSet = options.excludeSegments instanceof Set
    ? options.excludeSegments
    : new Set(options.excludeSegments ?? DEFAULT_NON_ACTIVE_SEGMENTS);

  const rootSet = new Set(skillRoots.map(toPosixPath));
  const collected = [];

  /**
   * 递归扫描子目录收集活跃 SKILL.md。
   * @param {string} absDir 当前目录绝对路径
   * @param {string} relDir 当前目录相对路径
   * @returns {void}
   */
  function walk(absDir, relDir) {
    let entries;
    try {
      entries = fs.readdirSync(absDir, { withFileTypes: true });
    } catch {
      return;
    }

    entries.sort((a, b) => compareStrings(a.name, b.name));

    for (const entry of entries) {
      const nextRel = relDir ? `${relDir}/${entry.name}` : entry.name;
      const nextAbs = path.join(absDir, entry.name);

      if (entry.isDirectory()) {
        if (excludeSet.has(entry.name)) continue;
        walk(nextAbs, nextRel);
      } else if (entry.isFile() && entry.name === SKILL_FILENAME) {
        if (isActiveSkillPath(nextRel, rootSet, { excludeSegments: excludeSet })) {
          collected.push({
            file: nextRel,
            content: fs.readFileSync(nextAbs, 'utf8'),
          });
        }
      }
    }
  }

  for (const skillRoot of [...rootSet].sort(compareStrings)) {
    const absRoot = path.join(rootDir, skillRoot);
    if (fs.existsSync(absRoot) && fs.statSync(absRoot).isDirectory()) {
      walk(absRoot, skillRoot);
    }
  }

  collected.sort((a, b) => compareStrings(a.file, b.file));
  return collected;
}

/**
 * 判断相对路径是否属于需扫描 `DP \ FR` 设计矩阵的 Markdown 文件。
 * @param {string} relPath 仓库相对路径
 * @returns {boolean} 是否纳入矩阵格式检查
 */
export function isMatrixMarkdownPath(relPath) {
  const normalized = toPosixPath(relPath);
  if (!normalized || !normalized.toLowerCase().endsWith('.md')) return false;
  if (/(?:^|\/)artifacts\/(?:blind|snapshots)\//.test(normalized)) return false;
  const segments = normalized.split('/');
  for (let i = 0; i < segments.length - 1; i += 1) {
    if (MATRIX_EXCLUDE_SEGMENTS.has(segments[i])) return false;
  }
  return true;
}

/**
 * 收集需进行 `DP \ FR` 设计矩阵扫描的 Markdown 文件（合并活跃 Skill 与受控 tracked 文档）。
 * @param {string} rootDir 仓库根目录绝对路径
 * @param {Array<{ file: string, content: string }>} activeFiles 已读取的活跃 Skill 文件列表
 * @param {string[]} trackedFiles Git 跟踪文件相对路径列表
 * @param {{ fullScan?: boolean }} [options] 全库扫描不跟随符号链接，读取错误会中止扫描
 * @returns {Array<{ file: string, content: string }>} 去重排序后的 Markdown 文件列表
 */
export function collectMatrixMarkdownFiles(rootDir, activeFiles, trackedFiles, { fullScan = false } = {}) {
  const byFile = new Map();
  for (const item of activeFiles) {
    const rel = toPosixPath(item.file);
    if (rel) byFile.set(rel, item.content);
  }

  for (const relPath of trackedFiles) {
    const rel = toPosixPath(relPath);
    if (!isMatrixMarkdownPath(rel) || byFile.has(rel)) continue;
    const absPath = path.join(rootDir, rel);
    if (!fullScan && !fs.existsSync(absPath)) continue;
    try {
      const stat = fullScan ? fs.lstatSync(absPath) : fs.statSync(absPath);
      if (stat.isFile()) {
        byFile.set(rel, fs.readFileSync(absPath, 'utf8'));
      } else if (fullScan && !stat.isSymbolicLink()) {
        throw new Error('Git 跟踪的 Markdown 路径不是普通文件。');
      }
    } catch (error) {
      if (fullScan) throw new Error(`${rel}: ${error.message}`, { cause: error });
      // 保持新增问题门禁对瞬态不可读路径的现有处理。
    }
  }

  return [...byFile.entries()]
    .sort(([a], [b]) => compareStrings(a, b))
    .map(([file, content]) => ({ file, content }));
}

/**
 * 生成不依赖行号的稳定 finding ID，用于精确基线子集比对。
 * @param {Record<string, any>} finding 发现对象
 * @param {number} [occurrence] 同一指纹在文件内的出现序号
 * @returns {string} 稳定 finding ID
 */
export function computeFindingId(finding, occurrence = 1) {
  const ruleId = String(finding.ruleId ?? 'unknown-rule');
  const file = toPosixPath(finding.file ?? finding.directory ?? '');

  if (ruleId === 'orphan-skill-shell') {
    const dir = toPosixPath(finding.directory ?? file);
    return `orphan-skill-shell:${dir}`;
  }

  if (ruleId === 'deprecated-phrase' && finding.phrase) {
    const lineFp = finding._lineFingerprint ?? shortHash(normalizeWhitespace(finding._rawLine ?? finding.evidence ?? ''));
    return `deprecated-phrase:${file}:${finding.phrase}:${lineFp}#${occurrence}`;
  }

  const signature = `${stripVolatileLineNumbers(finding.detail ?? '')}\n${normalizeWhitespace(finding.evidence ?? '')}`;
  return `${ruleId}:${file}:${shortHash(signature)}#${occurrence}`;
}

/**
 * 在活跃 SKILL.md 全文中扫描指定退役/迁移残留短语。
 * @param {Array<{ file: string, content: string }>} files 活跃 Skill 文件列表
 * @param {{ phrases?: readonly string[], maxEvidenceLength?: number }} [options] 扫描配置
 * @returns {Array<Record<string, any>>} 命中 findings 列表
 */
export function scanForbiddenPhrases(files, options = {}) {
  const phrases = options.phrases ?? FORBIDDEN_PHRASES;
  const maxEvidenceLength = options.maxEvidenceLength ?? MAX_EVIDENCE_LENGTH;
  const findings = [];

  const sortedFiles = [...files].sort((a, b) => compareStrings(toPosixPath(a.file), toPosixPath(b.file)));

  for (const item of sortedFiles) {
    const file = toPosixPath(item.file);
    const content = String(item.content ?? '');
    const lines = content.split(/\r?\n/);
    const occurrenceCounter = new Map();
    const directory = path.posix.dirname(file);
    const basename = path.posix.basename(file);

    for (let lineIdx = 0; lineIdx < lines.length; lineIdx += 1) {
      const lineText = lines[lineIdx];
      const lineHits = [];

      for (let pIdx = 0; pIdx < phrases.length; pIdx += 1) {
        const phrase = phrases[pIdx];
        let searchFrom = 0;
        while (searchFrom <= lineText.length) {
          const foundAt = lineText.indexOf(phrase, searchFrom);
          if (foundAt === -1) break;
          lineHits.push({ phrase, pIdx, index: foundAt });
          searchFrom = foundAt + phrase.length;
        }
      }

      if (lineHits.length === 0) continue;

      lineHits.sort((a, b) => a.index - b.index || a.pIdx - b.pIdx);
      const lineFingerprint = shortHash(normalizeWhitespace(lineText));

      for (const hit of lineHits) {
        const occKey = `${hit.phrase}\0${lineFingerprint}`;
        const occ = (occurrenceCounter.get(occKey) ?? 0) + 1;
        occurrenceCounter.set(occKey, occ);

        const finding = {
          ruleId: 'deprecated-phrase',
          file,
          line: lineIdx + 1,
          column: hit.index + 1,
          targetType: 'file',
          basename,
          directory,
          phrase: hit.phrase,
          detail: `活跃 Skill 包含退役/迁移残留短语「${hit.phrase}」`,
          suggestion: `请清理活跃 SKILL.md 中的「${hit.phrase}」残留表述；如该技能已下线或迁移，请直接移除退役目录而非保留过渡说明。`,
          evidence: sanitizeEvidence(lineText, {
            maxLength: maxEvidenceLength,
            focusIndex: hit.index,
            focusLength: hit.phrase.length,
          }),
        };
        finding.id = computeFindingId({ ...finding, _lineFingerprint: lineFingerprint }, occ);
        findings.push(finding);
      }
    }
  }

  return findings;
}

/**
 * 通过 git ls-files 获取索引路径；全库扫描保留缺失路径以检测不完整的工作树。
 * @param {string} rootDir 仓库根目录绝对路径
 * @param {{ includeMissing?: boolean }} [options]
 * @returns {string[]} 排序后的 POSIX 相对路径列表
 */
export function getGitTrackedFiles(rootDir, { includeMissing = false } = {}) {
  const output = execFileSync('git', ['-c', 'core.quotepath=false', 'ls-files', '-z'], {
    cwd: rootDir,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });

  return output
    .split('\0')
    .filter(Boolean)
    .map(toPosixPath)
    .filter((relPath) => includeMissing || fs.existsSync(path.join(rootDir, relPath)))
    .sort(compareStrings);
}

/**
 * 检测缺失活跃 SKILL.md 却仍保留 Git 跟踪文件的孤儿空壳目录（orphan shell）。
 * @param {string[]} trackedFiles Git 跟踪文件清单
 * @param {string[]} skillRoots 活跃 Skill 根目录清单
 * @param {{ excludeSegments?: Iterable<string>, infraSubdirs?: Iterable<string>, maxEvidenceLength?: number }} [options] 检测选项
 * @returns {Array<Record<string, any>>} 孤儿目录 findings 列表
 */
export function detectOrphanShells(trackedFiles, skillRoots, options = {}) {
  const rootSet = new Set(skillRoots.map(toPosixPath));
  const excludeSet = options.excludeSegments instanceof Set
    ? options.excludeSegments
    : new Set(options.excludeSegments ?? DEFAULT_NON_ACTIVE_SEGMENTS);
  const infraSubdirs = options.infraSubdirs instanceof Set
    ? options.infraSubdirs
    : new Set(options.infraSubdirs ?? DEFAULT_INFRA_SUBDIRS);
  const maxEvidenceLength = options.maxEvidenceLength ?? MAX_EVIDENCE_LENGTH;

  const uniqueTracked = [...new Set(trackedFiles.map(toPosixPath).filter(Boolean))].sort(compareStrings);

  // Active SKILL.md files (not under non-active asset/template/example/node_modules segments)
  const activeSkillFiles = new Set();
  const activeSkillDirs = new Set();
  for (const file of uniqueTracked) {
    if (isActiveSkillPath(file, rootSet, { excludeSegments: excludeSet })) {
      activeSkillFiles.add(file);
      activeSkillDirs.add(path.posix.dirname(file));
    }
  }

  // Group directories that contain direct child skills (e.g., browser-group/tool-a/SKILL.md)
  const parentsWithDirectChildSkill = new Set();
  for (const dir of activeSkillDirs) {
    const idx = dir.lastIndexOf('/');
    if (idx <= 0) continue;
    const parent = dir.slice(0, idx);
    if (!activeSkillDirs.has(parent)) {
      parentsWithDirectChildSkill.add(parent);
    }
  }

  /**
   * 检查路径段中是否包含被排除的非活跃目录名。
   * @param {string[]} segments 路径分段数组
   * @returns {boolean} 是否命中排除目录段
   */
  function hasExcludedSegment(segments) {
    return segments.some((seg) => excludeSet.has(seg));
  }

  /**
   * 判断指定目录下是否存在任意活跃 SKILL.md。
   * @param {string} dir 候选目录相对路径
   * @returns {boolean} 是否存在活跃 Skill 入口
   */
  function hasActiveSkillUnder(dir) {
    const prefix = `${dir}/`;
    for (const activeFile of activeSkillFiles) {
      if (activeFile.startsWith(prefix)) return true;
    }
    return false;
  }

  const candidateDirs = new Set();

  for (const file of uniqueTracked) {
    const segs = file.split('/');
    const root = segs[0];
    if (!rootSet.has(root)) continue;

    // 1. Direct child directory under a skill root (when the root itself is not a standalone SKILL.md)
    if (segs.length >= 3 && !activeSkillDirs.has(root)) {
      const child = segs[1];
      if (!infraSubdirs.has(child) && !child.startsWith('.')) {
        candidateDirs.add(`${root}/${child}`);
      }
    }

    // 2. Sub-skill directories under intention-skills/ or feature-skills/
    for (let i = 1; i < segs.length - 2; i += 1) {
      if (hasExcludedSegment(segs.slice(1, i))) break;
      if (SUBSKILL_CONTAINERS.has(segs[i])) {
        const child = segs[i + 1];
        if (!infraSubdirs.has(child) && !child.startsWith('.')) {
          candidateDirs.add(segs.slice(0, i + 2).join('/'));
        }
      }
    }

    // 3. Sibling directories next to active skill directories inside a grouping folder
    for (let i = 1; i < segs.length - 1; i += 1) {
      if (hasExcludedSegment(segs.slice(1, i + 1))) break;
      const parent = segs.slice(0, i).join('/');
      if (parentsWithDirectChildSkill.has(parent)) {
        const child = segs[i];
        if (!infraSubdirs.has(child) && !child.startsWith('.')) {
          candidateDirs.add(`${parent}/${child}`);
        }
      }
    }
  }

  const rawOrphans = [...candidateDirs]
    .filter((dir) => !hasActiveSkillUnder(dir))
    .sort((a, b) => a.split('/').length - b.split('/').length || compareStrings(a, b));

  // Collapse nested orphan dirs when an ancestor is already reported as an orphan shell
  const topOrphans = [];
  for (const dir of rawOrphans) {
    if (topOrphans.some((ancestor) => dir.startsWith(`${ancestor}/`))) {
      continue;
    }
    topOrphans.push(dir);
  }

  topOrphans.sort(compareStrings);

  return topOrphans.map((dir) => {
    const prefix = `${dir}/`;
    const leftoverFiles = uniqueTracked.filter((file) => file.startsWith(prefix));
    const sampleFiles = leftoverFiles.slice(0, MAX_ORPHAN_SAMPLE_FILES);
    const basename = path.posix.basename(dir);
    const suffix = leftoverFiles.length > sampleFiles.length
      ? ` 等共 ${leftoverFiles.length} 个文件`
      : '';

    const finding = {
      ruleId: 'orphan-skill-shell',
      file: dir,
      line: null,
      column: null,
      targetType: 'directory',
      directory: dir,
      basename,
      trackedFileCount: leftoverFiles.length,
      trackedFiles: sampleFiles,
      detail: `目录「${dir}」缺少活跃 SKILL.md，但仍保留 ${leftoverFiles.length} 个 Git 跟踪文件（orphan shell）`,
      suggestion: `如该技能已下线，请执行 git rm -r "${dir}" 彻底移除残留目录；如仍需保留为活跃技能，请补回有效的 ${dir}/SKILL.md。`,
      evidence: sanitizeEvidence(
        `残留 tracked 文件 (${leftoverFiles.length}): ${sampleFiles.join(', ')}${suffix}`,
        { maxLength: maxEvidenceLength },
      ),
    };
    finding.id = computeFindingId(finding);
    return finding;
  });
}

/**
 * 将外部检查器（如矩阵解析器）返回的原始 findings 规范化为统一结构并计算稳定 ID。
 * @param {Array<Record<string, any>>} rawFindings 原始 finding 列表
 * @param {{ maxEvidenceLength?: number }} [options] 截断配置
 * @returns {Array<Record<string, any>>} 规范化 findings 列表
 */
function normalizeExternalFindings(rawFindings, options = {}) {
  const maxEvidenceLength = options.maxEvidenceLength ?? MAX_EVIDENCE_LENGTH;
  const occurrenceCounter = new Map();
  const normalized = [];

  for (const item of rawFindings ?? []) {
    if (!item || typeof item !== 'object') continue;
    const file = toPosixPath(item.file ?? '');
    const ruleId = String(item.ruleId ?? 'axiomatic-matrix');
    const line = Number.isInteger(item.line) && item.line > 0 ? item.line : null;
    const column = Number.isInteger(item.column) && item.column > 0 ? item.column : null;
    const detail = normalizeWhitespace(item.detail ?? 'Design matrix validation failed.');
    const suggestion = normalizeWhitespace(
      item.suggestion || '检查 DP \\ FR 矩阵列数一致性、至少包含 1 行 DP 数据行，且单元格值仅使用 X、0 或 ?。',
    );
    const evidence = sanitizeEvidence(item.evidence ?? '', { maxLength: maxEvidenceLength });

    const sigKey = `${ruleId}\0${file}\0${stripVolatileLineNumbers(detail)}\0${normalizeWhitespace(item.evidence ?? '')}`;
    const occ = (occurrenceCounter.get(sigKey) ?? 0) + 1;
    occurrenceCounter.set(sigKey, occ);

    const finding = {
      ruleId,
      file,
      line,
      column,
      targetType: item.targetType ?? (line === null && !file.endsWith('.md') ? 'directory' : 'file'),
      basename: item.basename ?? (file ? path.posix.basename(file) : ''),
      directory: item.directory ?? (file ? path.posix.dirname(file) : ''),
      detail,
      suggestion,
      evidence,
    };
    finding.id = computeFindingId({ ...finding, evidence: item.evidence ?? evidence }, occ);
    normalized.push(finding);
  }

  return normalized;
}

/**
 * 按文件路径、行列位置、规则 ID 与稳定 ID 对 findings 进行确定性排序。
 * @param {Array<Record<string, any>>} findings 发现列表
 * @returns {Array<Record<string, any>>} 排序后的新数组
 */
function sortFindings(findings) {
  return [...findings].sort((a, b) => (
    compareStrings(a.file, b.file)
    || ((a.line ?? 0) - (b.line ?? 0))
    || ((a.column ?? 0) - (b.column ?? 0))
    || compareStrings(a.ruleId, b.ruleId)
    || compareStrings(a.id, b.id)
  ));
}

/**
 * 解析并校验精确欠账 baseline JSON 文本。
 * @param {string} rawJson JSON 文本
 * @param {string} [sourceLabel] 来源路径（用于报错提示）
 * @returns {{ version: number, entries: Array<{ id: string, [key: string]: any }> }} 解析后的基线对象
 */
export function parseBaselineJson(rawJson, sourceLabel = DEFAULT_BASELINE_REL_PATH) {
  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch (error) {
    throw new Error(`Invalid JSON in baseline file ${sourceLabel}: ${error.message}`);
  }

  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.entries)) {
    throw new Error(`Invalid baseline schema in ${sourceLabel}: expected { version, entries: [...] }.`);
  }

  const entries = [];
  const seen = new Set();
  for (const entry of parsed.entries) {
    const id = typeof entry === 'string' ? entry : entry?.id;
    if (typeof id !== 'string' || !id.trim()) {
      throw new Error(`Invalid baseline entry in ${sourceLabel}: each entry must have a non-empty string id.`);
    }
    if (!seen.has(id)) {
      seen.add(id);
      entries.push(typeof entry === 'string' ? { id } : { ...entry, id });
    }
  }

  return {
    version: parsed.version ?? 1,
    entries,
  };
}

/**
 * 从磁盘加载精确欠账 baseline 文件。
 * @param {string} baselineAbsPath baseline 绝对路径
 * @param {{ required?: boolean }} [options] 缺失时是否报错
 * @returns {{ exists: boolean, data: { version: number, entries: Array<{ id: string, [key: string]: any }> } }} 基线加载结果
 */
export function loadBaseline(baselineAbsPath, { required = false } = {}) {
  if (!fs.existsSync(baselineAbsPath)) {
    if (required) {
      throw new Error(`Baseline file not found: ${baselineAbsPath}`);
    }
    return {
      exists: false,
      data: { version: 1, entries: [] },
    };
  }

  return {
    exists: true,
    data: parseBaselineJson(fs.readFileSync(baselineAbsPath, 'utf8'), baselineAbsPath),
  };
}

/**
 * 将当前 findings 序列化为不含行号与原文的精确 baseline JSON 文本。
 * @param {Array<Record<string, any>>} findings 当前 findings 列表
 * @returns {string} 格式化后的 baseline JSON 文本
 */
export function serializeBaseline(findings) {
  const byId = new Map();
  for (const f of findings) {
    if (!byId.has(f.id)) {
      byId.set(f.id, {
        id: f.id,
        ruleId: f.ruleId,
        file: toPosixPath(f.file),
        detail: normalizeWhitespace(f.detail),
      });
    }
  }

  const entries = [...byId.values()].sort((a, b) => compareStrings(a.id, b.id));
  return `${JSON.stringify({ version: 1, entries }, null, 2)}\n`;
}

/**
 * 按精确子集语义比对当前 findings 与 baseline（新增必失败，已解决自动消减）。
 * @param {Array<Record<string, any>>} findings 当前 findings 列表
 * @param {{ entries?: Array<string | { id: string }> }} baseline 基线对象
 * @returns {{ passed: boolean, newFindings: Array<Record<string, any>>, baselinedFindings: Array<Record<string, any>>, resolvedBaselineIds: string[] }} 比对结果
 */
export function evaluateBaseline(findings, baseline) {
  const baselineIds = new Set(
    (baseline?.entries ?? []).map((entry) => (typeof entry === 'string' ? entry : entry.id)),
  );
  const currentIds = new Set(findings.map((f) => f.id));

  const newFindings = [];
  const baselinedFindings = [];

  for (const finding of findings) {
    if (baselineIds.has(finding.id)) {
      baselinedFindings.push(finding);
    } else {
      newFindings.push(finding);
    }
  }

  const resolvedBaselineIds = [...baselineIds]
    .filter((id) => !currentIds.has(id))
    .sort(compareStrings);

  return {
    passed: newFindings.length === 0,
    newFindings,
    baselinedFindings,
    resolvedBaselineIds,
  };
}

/**
 * 执行完整的公理设计 L1 静态检查（短语、孤儿目录、DP \ FR 矩阵与精确基线比对）。
 * @param {Record<string, any>} [options] 运行选项
 * @returns {Record<string, any>} 检查汇总与 findings 详情
 */
export function runAxiomaticCheck(options = {}) {
  const rootDir = path.resolve(options.rootDir ?? process.cwd());
  if (options.fullScan === true) {
    const trackedFiles = options.trackedFiles ?? getGitTrackedFiles(rootDir, { includeMissing: true });
    const matrixInputFiles = options.matrixFiles ?? collectMatrixMarkdownFiles(rootDir, [], trackedFiles, { fullScan: true });
    const detailedMatrixScanner = options.detailedMatrixScanner ?? scanDesignMatricesDetailed;
    const { findings: formatFindings, matrices } = detailedMatrixScanner(
      matrixInputFiles.map(({ file, content }) => ({ file: toPosixPath(file), content })),
    );
    const structureFindings = [];
    for (const { status, file, line, evidence } of matrices) {
      const suggestion = MATRIX_STRUCTURE_SUGGESTIONS[status];
      if (!suggestion) continue;
      structureFindings.push({
        ruleId: `design-matrix-${status}`,
        file,
        line,
        detail: MATRIX_STATUS_LABELS[status],
        evidence: evidence.join(' '),
        suggestion,
      });
    }
    const findings = sortFindings(normalizeExternalFindings([...formatFindings, ...structureFindings], {
      maxEvidenceLength: options.maxEvidenceLength,
    }));
    return {
      passed: true,
      fullScan: true,
      skillRoots: [],
      activeSkillFiles: [],
      matrixScannedFileCount: matrixInputFiles.length,
      trackedFileCount: trackedFiles.length,
      baselinePath: '',
      baselineExists: false,
      findings,
      matrices,
      newFindings: findings,
      baselinedFindings: [],
      resolvedBaselineIds: [],
    };
  }

  const skillRoots = resolveSkillRoots({
    rootDir,
    readmePath: options.readmePath,
    readmeContent: options.readmeContent,
    skillRoots: options.skillRoots,
  });

  const activeFiles = options.activeFiles ?? collectActiveSkillFiles(rootDir, skillRoots, {
    excludeSegments: options.excludeSegments,
  });

  const trackedFiles = options.trackedFiles ?? getGitTrackedFiles(rootDir);
  const matrixScanner = options.matrixScanner ?? scanDesignMatrices;

  const phraseFindings = scanForbiddenPhrases(activeFiles, {
    phrases: options.phrases,
    maxEvidenceLength: options.maxEvidenceLength,
  });

  const orphanFindings = detectOrphanShells(trackedFiles, skillRoots, {
    excludeSegments: options.excludeSegments,
    infraSubdirs: options.infraSubdirs,
    maxEvidenceLength: options.maxEvidenceLength,
  });

  const matrixInputFiles = options.matrixFiles
    ?? (options.activeFiles ? activeFiles : collectMatrixMarkdownFiles(rootDir, activeFiles, trackedFiles));
  const rawMatrixFindings = matrixScanner(
    matrixInputFiles.map(({ file, content }) => ({ file: toPosixPath(file), content })),
  );
  const matrixFindings = normalizeExternalFindings(rawMatrixFindings, {
    maxEvidenceLength: options.maxEvidenceLength,
  });

  const findings = sortFindings([...phraseFindings, ...orphanFindings, ...matrixFindings]);

  const useBaseline = options.useBaseline !== false;
  const baselineRelOrAbs = options.baselinePath ?? DEFAULT_BASELINE_REL_PATH;
  const baselineAbsPath = path.isAbsolute(baselineRelOrAbs)
    ? baselineRelOrAbs
    : path.join(rootDir, baselineRelOrAbs);

  let baselineState = { exists: false, data: { version: 1, entries: [] } };
  if (useBaseline) {
    if (options.baseline) {
      baselineState = { exists: true, data: options.baseline };
    } else {
      baselineState = loadBaseline(baselineAbsPath, {
        required: Boolean(options.baselinePath),
      });
    }
  }

  const evaluation = evaluateBaseline(findings, baselineState.data);

  return {
    passed: evaluation.passed,
    skillRoots,
    activeSkillFiles: activeFiles.map((f) => toPosixPath(f.file)),
    matrixScannedFileCount: matrixInputFiles.length,
    trackedFileCount: trackedFiles.length,
    baselinePath: toPosixPath(path.relative(rootDir, baselineAbsPath) || baselineRelOrAbs),
    baselineExists: baselineState.exists,
    findings,
    newFindings: evaluation.newFindings,
    baselinedFindings: evaluation.baselinedFindings,
    resolvedBaselineIds: evaluation.resolvedBaselineIds,
  };
}

/**
 * 格式化 finding 的文件/目录定位字符串。
 * @param {Record<string, any>} finding 发现对象
 * @returns {string} 位置文本
 */
function formatLocation(finding) {
  if (finding.targetType === 'directory' || finding.line === null || finding.line === undefined) {
    return `[directory] ${finding.file}`;
  }
  if (finding.column !== null && finding.column !== undefined) {
    return `${finding.file}:${finding.line}:${finding.column}`;
  }
  return `${finding.file}:${finding.line}`;
}

/**
 * 格式化终端可读文本报告，包含 L1 校验边界声明与可定位修复建议。
 * @param {Record<string, any>} result 检查结果
 * @returns {string} CLI 报告文本
 */
export function formatCliReport(result) {
  const lines = [];
  const status = result.passed ? 'PASS' : 'FAIL';
  if (result.fullScan) {
    lines.push('公理设计全库扫描已完成（发现问题仅报告，不阻断）');
    lines.push(...FULL_SCAN_SCOPE);
    lines.push(`扫描 Markdown 文件: ${result.matrixScannedFileCount}；矩阵: ${result.matrices.length}；发现: ${result.findings.length}`);
    for (const matrix of result.matrices) {
      const location = `${normalizeWhitespace(matrix.file)}:${matrix.line}`;
      const label = MATRIX_STATUS_LABELS[matrix.status] ?? matrix.status;
      lines.push(`- ${location}: ${label}`);
      if (matrix.dpLabels.length > 0 && matrix.frLabels.length > 0) {
        lines.push(`  | DP \\ FR | ${matrix.frLabels.join(' | ')} |`);
        lines.push(`  | --- | ${matrix.frLabels.map(() => '---').join(' | ')} |`);
        matrix.dpLabels.forEach((dp, index) => {
          lines.push(`  | ${dp} | ${(matrix.rows[index] ?? []).join(' | ')} |`);
        });
      }
      if (matrix.adjustmentOrder.length > 0) {
        lines.push(`  DP 调整顺序: ${matrix.adjustmentOrder.join(' → ')}`);
      }
      for (const evidence of matrix.evidence) lines.push(`  结构依据: ${evidence}`);
      for (const limitation of matrix.limitations) lines.push(`  限制: ${limitation}`);
    }
    for (const finding of result.findings) {
      lines.push(`- ${finding.ruleId} ${normalizeWhitespace(formatLocation(finding))}: ${finding.detail}`);
      if (finding.evidence) lines.push(`  证据: ${finding.evidence}`);
      lines.push(`  建议: ${finding.suggestion}`);
    }
    if (result.findings.length === 0) lines.push('全库扫描完成：0 条 finding。');
    return `${lines.join('\n')}\n`;
  }
  lines.push(`Axiomatic Design Check: ${status}`);
  lines.push(L1_SCOPE_NOTICE);
  lines.push(
    `Scanned ${result.activeSkillFiles.length} active SKILL.md files across ${result.skillRoots.length} skill roots (${result.trackedFileCount} tracked files).`,
  );
  lines.push(
    `Findings: total=${result.findings.length}, blocking=${result.newFindings.length}, baselined=${result.baselinedFindings.length}, resolved=${result.resolvedBaselineIds.length}`,
  );

  if (!result.baselineExists) {
    lines.push(`Baseline: not found at ${result.baselinePath} (treated as empty baseline).`);
  }

  if (result.newFindings.length > 0) {
    lines.push('');
    lines.push('Blocking findings (not in baseline):');
    for (const finding of result.newFindings) {
      lines.push(`- ${formatLocation(finding)} [${finding.ruleId}]`);
      lines.push(`  ID: ${finding.id}`);
      lines.push(`  问题: ${finding.detail}`);
      if (finding.evidence) {
        lines.push(`  证据: ${sanitizeEvidence(finding.evidence)}`);
      }
      lines.push(`  建议: ${finding.suggestion}`);
    }
  }

  if (result.resolvedBaselineIds.length > 0) {
    lines.push('');
    lines.push(
      `已解决 ${result.resolvedBaselineIds.length} 条 baseline 历史欠账（自动消除，不影响通过）；可运行 --update-baseline 收紧上限。`,
    );
  }

  return `${lines.join('\n')}\n`;
}

/**
 * 转义 GitHub Actions workflow command 属性值。
 * @param {string} value 原始属性值
 * @returns {string} 转义后的属性值
 */
function escapeGithubProperty(value) {
  return String(value ?? '')
    .replace(/%/g, '%25')
    .replace(/\r/g, '%0D')
    .replace(/\n/g, '%0A')
    .replace(/:/g, '%3A')
    .replace(/,/g, '%2C');
}

/**
 * 转义 GitHub Actions workflow command 消息正文。
 * @param {string} value 原始消息
 * @returns {string} 转义后的消息
 */
function escapeGithubData(value) {
  return String(value ?? '')
    .replace(/%/g, '%25')
    .replace(/\r/g, '%0D')
    .replace(/\n/g, '%0A');
}

/**
 * 阻断门禁生成错误注解，全库扫描生成提示注解。
 * @param {Record<string, any>} result 检查结果
 * @returns {string[]} 注解行数组
 */
export function formatGithubAnnotations(result) {
  const findings = result.fullScan ? (result.findings ?? []) : (result.newFindings ?? []);
  return findings.map((finding) => {
    const props = [`file=${escapeGithubProperty(finding.file)}`];
    if (finding.targetType !== 'directory' && Number.isInteger(finding.line) && finding.line > 0) {
      props.push(`line=${finding.line}`);
      if (Number.isInteger(finding.column) && finding.column > 0) {
        props.push(`col=${finding.column}`);
      }
    }
    props.push(`title=${escapeGithubProperty(finding.ruleId)}`);

    const evidenceFocus = finding.phrase && finding.evidence
      ? finding.evidence.indexOf(finding.phrase)
      : -1;
    const snippet = finding.evidence
      ? ` 证据: ${sanitizeEvidence(finding.evidence, {
        maxLength: 80,
        focusIndex: evidenceFocus >= 0 ? evidenceFocus : undefined,
        focusLength: finding.phrase?.length ?? 0,
      })}`
      : '';
    const message = sanitizeEvidence(`${finding.detail}${snippet} 建议: ${finding.suggestion}`, {
      maxLength: MAX_ANNOTATION_MESSAGE_LENGTH,
    });

    const level = result.fullScan ? 'warning' : 'error';
    return `::${level} ${props.join(',')}::${escapeGithubData(message)}`;
  });
}

/**
 * 截断并转义 Markdown 表格单元格内容。
 * @param {string} value 原始单元格文本
 * @param {number} [maxLength] 最大字符长度
 * @returns {string} 安全单元格文本
 */
function escapeMarkdownCell(value, maxLength = MAX_EVIDENCE_LENGTH) {
  return sanitizeEvidence(value, { maxLength }).replace(/\|/g, '\\|');
}

/**
 * 生成 GitHub Actions Job Summary Markdown 报告，显式声明 L1 静态校验边界。
 * @param {Record<string, any>} result 检查结果
 * @returns {string} Markdown 摘要文本
 */
export function formatGithubSummary(result) {
  const lines = [];
  const badge = result.passed ? 'PASS' : 'FAIL';
  if (result.fullScan) {
    lines.push('## 公理设计全库扫描已完成');
    lines.push('');
    lines.push(...FULL_SCAN_SCOPE, '');
    lines.push(`扫描 Markdown 文件：${result.matrixScannedFileCount}；矩阵：${result.matrices.length}；发现：${result.findings.length}`);
    lines.push('');
    if (result.matrices.length > 0) {
      lines.push('### 矩阵结构与调整建议');
      lines.push('');
      for (const matrix of result.matrices) {
        const label = MATRIX_STATUS_LABELS[matrix.status] ?? matrix.status;
        lines.push(`#### ${escapeMarkdownCell(matrix.file, Infinity)}:${matrix.line} — ${label}`);
        lines.push('');
        if (matrix.dpLabels.length > 0 && matrix.frLabels.length > 0) {
          lines.push(`| DP \\ FR | ${matrix.frLabels.map((fr) => escapeMarkdownCell(fr, 60)).join(' | ')} |`);
          lines.push(`| --- | ${matrix.frLabels.map(() => '---').join(' | ')} |`);
          matrix.dpLabels.forEach((dp, index) => {
            const cells = (matrix.rows[index] ?? []).map((value) => escapeMarkdownCell(value, 20));
            lines.push(`| ${escapeMarkdownCell(dp, 60)} | ${cells.join(' | ')} |`);
          });
          lines.push('');
        }
        if (matrix.adjustmentOrder.length > 0) {
          lines.push(`DP 调整顺序：${matrix.adjustmentOrder.map((dp) => `\`${escapeMarkdownCell(dp, 60)}\``).join(' → ')}`);
        }
        for (const evidence of matrix.evidence) lines.push(`- 结构依据：${escapeMarkdownCell(evidence, 200)}`);
        for (const limitation of matrix.limitations) lines.push(`- 限制：${escapeMarkdownCell(limitation, 240)}`);
        lines.push('');
      }
    }
    if (result.findings.length === 0) {
      lines.push('全库扫描完成：0 条 finding。');
    } else {
      lines.push('### 全部 Findings（仅报告，不阻断）');
      lines.push('');
      lines.push('| Rule | 位置 | 问题说明 | 证据 | 修复建议 |');
      lines.push('| --- | --- | --- | --- | --- |');
      for (const finding of result.findings) {
        lines.push(`| \`${escapeMarkdownCell(finding.ruleId, 60)}\` | \`${escapeMarkdownCell(formatLocation(finding), Infinity)}\` | ${escapeMarkdownCell(finding.detail, 120)} | ${escapeMarkdownCell(finding.evidence, MAX_EVIDENCE_LENGTH)} | ${escapeMarkdownCell(finding.suggestion, 140)} |`);
      }
    }
    return `${lines.join('\n')}\n`;
  }
  lines.push(`## Axiomatic Design Check (${badge})`);
  lines.push('');
  lines.push(`> ${L1_SCOPE_NOTICE}`);
  lines.push('');
  lines.push('| 指标 | 数值 |');
  lines.push('| --- | --- |');
  lines.push(`| 活跃 Skill 数量 | ${result.activeSkillFiles.length} |`);
  lines.push(`| Git 跟踪文件数量 | ${result.trackedFileCount} |`);
  lines.push(`| 当前 Findings 总数 | ${result.findings.length} |`);
  lines.push(`| 新增阻塞 Findings | ${result.newFindings.length} |`);
  lines.push(`| Baseline 豁免 Findings | ${result.baselinedFindings.length} |`);
  lines.push(`| 已解决 Baseline 条目 | ${result.resolvedBaselineIds.length} |`);

  if (result.newFindings.length > 0) {
    lines.push('');
    lines.push('### 新增阻塞 Findings');
    lines.push('');
    lines.push('| Rule | 位置 | 问题说明 | 证据（截断） | 修复建议 |');
    lines.push('| --- | --- | --- | --- | --- |');
    for (const finding of result.newFindings) {
      lines.push(
        `| \`${escapeMarkdownCell(finding.ruleId, 60)}\` | \`${escapeMarkdownCell(formatLocation(finding), 120)}\` | ${escapeMarkdownCell(finding.detail, 120)} | ${escapeMarkdownCell(finding.evidence, MAX_EVIDENCE_LENGTH)} | ${escapeMarkdownCell(finding.suggestion, 140)} |`,
      );
    }
  } else {
    lines.push('');
    lines.push('当前无新增阻塞 findings，满足精确 baseline 子集约束。');
  }

  if (result.resolvedBaselineIds.length > 0) {
    lines.push('');
    lines.push(
      `> 本次已解决 ${result.resolvedBaselineIds.length} 条 baseline 历史欠账，可运行 \`node scripts/axiomatic-design-check.mjs --update-baseline\` 收紧 baseline。`,
    );
  }

  return `${lines.join('\n')}\n`;
}

/**
 * 解析 CLI 命令行参数。
 * @param {string[]} argv 参数数组
 * @returns {Record<string, any>} 解析后的 CLI 选项
 */
function parseCliArgs(argv) {
  const opts = {
    rootDir: process.cwd(),
    readmePath: undefined,
    skillRoots: undefined,
    baselinePath: undefined,
    useBaseline: true,
    updateBaseline: false,
    fullScan: false,
    format: 'text',
    githubAnnotations: false,
    summaryFile: undefined,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const nextValue = () => {
      if (i + 1 >= argv.length) {
        throw new Error(`Missing value for option ${arg}`);
      }
      i += 1;
      return argv[i];
    };

    switch (arg) {
      case '--help':
      case '-h':
        opts.help = true;
        break;
      case '--root':
        opts.rootDir = path.resolve(nextValue());
        break;
      case '--readme':
        opts.readmePath = nextValue();
        break;
      case '--skill-roots':
        opts.skillRoots = nextValue()
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean);
        break;
      case '--baseline':
        opts.baselinePath = nextValue();
        break;
      case '--no-baseline':
        opts.useBaseline = false;
        break;
      case '--full-scan':
        opts.fullScan = true;
        break;
      case '--update-baseline':
        opts.updateBaseline = true;
        break;
      case '--format': {
        const val = nextValue();
        if (val !== 'text' && val !== 'json') {
          throw new Error(`Invalid --format value "${val}" (expected "text" or "json").`);
        }
        opts.format = val;
        break;
      }
      case '--github-annotations':
        opts.githubAnnotations = true;
        break;
      case '--summary-file':
        opts.summaryFile = nextValue();
        break;
      default:
        throw new Error(`Unknown CLI argument: ${arg}`);
    }
  }

  if (opts.fullScan && opts.updateBaseline) {
    throw new Error('--full-scan 和 --update-baseline 不能同时使用。');
  }
  return opts;
}

const HELP_TEXT = `Usage: node scripts/axiomatic-design-check.mjs [options]

Options:
  --root <dir>              Repository root directory (default: cwd)
  --readme <path>           Path to README.md for skill directory inventory
  --skill-roots <a,b,c>     Comma-separated skill root directories (overrides README)
  --baseline <path>         Baseline JSON path (default: ${DEFAULT_BASELINE_REL_PATH})
  --no-baseline             Ignore baseline file and fail on any finding
  --full-scan               Report all matrix findings without blocking
  --update-baseline         Write current findings into baseline JSON file
  --format <text|json>      Output format (default: text)
  --github-annotations      Emit GitHub Actions ::error annotations
  --summary-file <path>     Write GitHub Markdown summary to file
  -h, --help                Show help
`;

/**
 * 执行命令行入口，输出报告/注解/摘要并返回退出码（0 通过、1 存在新增阻塞项、2 参数或运行错误）。
 * @param {string[]} [argv] 命令行参数
 * @param {{ stdout?: (text: string) => void, stderr?: (text: string) => void, env?: NodeJS.ProcessEnv, matrixScanner?: Function, detailedMatrixScanner?: Function }} [io] I/O 注入接口
 * @returns {number} 退出码
 */
export function runCli(argv = process.argv.slice(2), io = {}) {
  const stdout = io.stdout ?? ((text) => process.stdout.write(text));
  const stderr = io.stderr ?? ((text) => process.stderr.write(text));
  const env = io.env ?? process.env;

  let cliOpts;
  try {
    cliOpts = parseCliArgs(argv);
  } catch (error) {
    stderr(`Error: ${error.message}\n`);
    return 2;
  }

  if (cliOpts.help) {
    stdout(HELP_TEXT);
    return 0;
  }

  let result;
  try {
    result = runAxiomaticCheck({
      rootDir: cliOpts.rootDir,
      readmePath: cliOpts.readmePath,
      skillRoots: cliOpts.skillRoots,
      baselinePath: cliOpts.baselinePath,
      useBaseline: cliOpts.updateBaseline ? false : cliOpts.useBaseline,
      fullScan: cliOpts.fullScan,
      matrixScanner: io.matrixScanner,
      detailedMatrixScanner: io.detailedMatrixScanner,
    });
  } catch (error) {
    stderr(cliOpts.fullScan ? `扫描未完成：${normalizeWhitespace(error.message)}\n` : `Error: ${error.message}\n`);
    return 2;
  }

  if (cliOpts.updateBaseline) {
    const targetPath = path.isAbsolute(cliOpts.baselinePath ?? DEFAULT_BASELINE_REL_PATH)
      ? (cliOpts.baselinePath ?? DEFAULT_BASELINE_REL_PATH)
      : path.join(cliOpts.rootDir, cliOpts.baselinePath ?? DEFAULT_BASELINE_REL_PATH);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, serializeBaseline(result.findings), 'utf8');
    stdout(`Updated baseline at ${targetPath} with ${result.findings.length} entries.\n`);
    return 0;
  }

  try {
    const report = cliOpts.format === 'json' ? `${JSON.stringify(result, null, 2)}\n` : formatCliReport(result);
    const summaryTarget = cliOpts.summaryFile || env.GITHUB_STEP_SUMMARY;
    if (summaryTarget) {
      const summaryContent = formatGithubSummary(result);
      fs.mkdirSync(path.dirname(path.resolve(summaryTarget)), { recursive: true });
      if (cliOpts.summaryFile) {
        fs.writeFileSync(summaryTarget, summaryContent, 'utf8');
      } else {
        fs.appendFileSync(summaryTarget, `${summaryContent}\n`, 'utf8');
      }
    }
    stdout(report);

    const emitAnnotations = cliOpts.githubAnnotations || env.GITHUB_ACTIONS === 'true';
    if (emitAnnotations && (result.fullScan ? result.findings.length > 0 : result.newFindings.length > 0)) {
      const annotations = formatGithubAnnotations(result);
      stdout(`${annotations.join('\n')}\n`);
    }
  } catch (error) {
    if (!cliOpts.fullScan) throw error;
    stderr(`扫描未完成：${normalizeWhitespace(error.message)}\n`);
    return 2;
  }

  return result.passed ? 0 : 1;
}

/**
 * 判断当前模块是否作为 CLI 入口被直接执行。
 * @returns {boolean} 是否为直接执行入口
 */
function isExecutedDirectly() {
  if (!process.argv[1]) return false;
  try {
    const entryPath = fs.realpathSync(path.resolve(process.argv[1]));
    const currentPath = fs.realpathSync(fileURLToPath(import.meta.url));
    return entryPath === currentPath;
  } catch {
    return path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isExecutedDirectly()) {
  process.exitCode = runCli();
}
