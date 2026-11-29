import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

import { evaluateHygiene, formatFindingSuggestion, parseAllowlist } from './pr-hygiene-check.mjs';

const SCRIPT_PATH = fileURLToPath(new URL('./pr-hygiene-check.mjs', import.meta.url));
const sha256 = (value) => crypto.createHash('sha256').update(value, 'utf8').digest('hex');
const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'pr-hygiene-'));

function writeRel(root, relPath, content) {
  const filename = path.join(root, relPath);
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  fs.writeFileSync(filename, content);
  return filename;
}

const addedLines = (text) => text.split('\n').map((value, index) => ({ line: index + 1, text: value }));

describe('pr-hygiene-check core rules', () => {
  it('passes safe changes and common placeholders', () => {
    const root = tempDir();
    try {
      const content = [
        'Contact dev@example.com, user@test.com, ops@localhost',
        `Demo phone ${['138', '0013', '8000'].join('')}`,
        `Loopback ${['127', '0', '0', '1'].join('.')} ${['0', '0', '0', '0'].join('.')}`,
        'Demo DSN postgres://user:pass@localhost:5432/app',
      ].join('\n');
      writeRel(root, 'docs/clean.md', content);
      writeRel(root, '.env.example', 'API_KEY=replace-me\n');
      const result = evaluateHygiene({
        cwd: root,
        changedFiles: ['docs/clean.md', '.env.example'],
        addedLinesByFile: new Map([['docs/clean.md', addedLines(content)]]),
      });
      assert.deepEqual(result.findings, []);
    } finally { fs.rmSync(root, { recursive: true, force: true }); }
  });

  it('flags each prohibited snapshot/cache path', () => {
    const root = tempDir();
    try {
      const files = [
        'docs/eval/artifacts/snapshots/S01/a.md',
        'docs/eval/artifacts/blind/P01/b.md',
        '.specify/workflows/runs/abc/state.json',
        '.specify/integrations/.cache/catalog.json',
      ];
      for (const file of files) writeRel(root, file, 'safe');
      const result = evaluateHygiene({ cwd: root, changedFiles: files });
      assert.equal(result.findings.filter((finding) => finding.ruleId === 'redundant-snapshot-path').length, files.length);
    } finally { fs.rmSync(root, { recursive: true, force: true }); }
  });

  it('flags oversized files and excess changed-file count', () => {
    const root = tempDir();
    try {
      writeRel(root, 'assets/big.bin', Buffer.alloc(1024, 1));
      writeRel(root, 'a.txt', 'a');
      writeRel(root, 'b.txt', 'b');
      const result = evaluateHygiene({
        cwd: root,
        changedFiles: ['assets/big.bin', 'a.txt', 'b.txt'],
        maxFileBytes: 512,
        maxFiles: 2,
      });
      assert.ok(result.findings.some((f) => f.ruleId === 'large-file'));
      assert.ok(result.findings.some((f) => f.ruleId === 'too-many-files'));
    } finally { fs.rmSync(root, { recursive: true, force: true }); }
  });

  it('flags temp/screenshot files and identical content', () => {
    const root = tempDir();
    try {
      const screenshot = 'Pasted image 20260505142211.png';
      writeRel(root, screenshot, Buffer.from([137, 80, 78, 71]));
      writeRel(root, 'scratch/temp.bak', 'old');
      writeRel(root, 'dup/one.txt', 'same-payload');
      writeRel(root, 'dup/two.txt', 'same-payload');
      const result = evaluateHygiene({
        cwd: root,
        changedFiles: [screenshot, 'scratch/temp.bak', 'dup/one.txt', 'dup/two.txt'],
      });
      assert.equal(result.findings.filter((f) => f.ruleId === 'temp-or-screenshot-file').length, 2);
      assert.equal(result.findings.filter((f) => f.ruleId === 'duplicate-file-content').length, 1);
    } finally { fs.rmSync(root, { recursive: true, force: true }); }
  });

  it('detects credentials and env files without exposing raw values', () => {
    const root = tempDir();
    try {
      const token = ['ghp', '_'].join('') + 'a'.repeat(36);
      const aws = ['AKIA', '1234567890ABCDEF'].join('');
      const keyHeader = ['-----BEGIN ', 'RSA PRIVATE KEY-----'].join('');
      const password = 'SecretPassword99';
      const dsn = ['postgres://admin:', password, '@db.internal:5432/prod'].join('');
      const lines = [`token=${token}`, `aws=${aws}`, keyHeader, `url=${dsn}`];
      writeRel(root, 'config/leak.txt', lines.join('\n'));
      writeRel(root, '.env.production', 'PORT=3000\n');
      const result = evaluateHygiene({
        cwd: root,
        changedFiles: ['config/leak.txt', '.env.production'],
        addedLinesByFile: new Map([['config/leak.txt', addedLines(lines.join('\n'))]]),
      });
      const rules = new Set(result.findings.map((f) => f.ruleId));
      for (const rule of ['secret-token', 'private-key', 'connection-string-password', 'env-file']) assert.ok(rules.has(rule));
      const output = JSON.stringify(result.findings.map(formatFindingSuggestion));
      assert.ok(!output.includes(token));
      assert.ok(!output.includes(password));
      assert.ok(result.findings.every((f) => !f.message.includes(token) && !f.maskedMatch.includes(token)));
    } finally { fs.rmSync(root, { recursive: true, force: true }); }
  });

  it('detects local paths, private IPs, real email and phone', () => {
    const root = tempDir();
    try {
      const windowsPath = ['C:', 'Users', 'alice', 'project'].join('\\');
      const macPath = ['', 'Users', 'bob', 'workspace'].join('/');
      const ip = ['192', '168', '10', '25'].join('.');
      const email = ['alice.real', 'corp-domain.cn'].join('@');
      const phone = ['139', '1234', '5678'].join('');
      const text = [`win=${windowsPath}`, `mac=${macPath}`, `ip=${ip}`, `email=${email}`, `phone=${phone}`].join('\n');
      writeRel(root, 'docs/privacy.md', text);
      const result = evaluateHygiene({
        cwd: root,
        changedFiles: ['docs/privacy.md'],
        addedLinesByFile: new Map([['docs/privacy.md', addedLines(text)]]),
      });
      const rules = result.findings.map((f) => f.ruleId);
      assert.equal(rules.filter((rule) => rule === 'local-abs-path').length, 2);
      assert.equal(rules.filter((rule) => rule === 'private-ip').length, 1);
      assert.equal(rules.filter((rule) => rule === 'pii-email-or-phone').length, 2);
    } finally { fs.rmSync(root, { recursive: true, force: true }); }
  });

  it('supports path, size, exact pattern-hash and finding-hash allowlists', () => {
    const root = tempDir();
    try {
      const ip = ['10', '0', '0', '8'].join('.');
      const email = ['team', 'internal-company.io'].join('@');
      const snapshot = 'docs/eval/artifacts/snapshots/ok.md';
      writeRel(root, snapshot, 'allowed snapshot');
      writeRel(root, 'assets/allowed.bin', Buffer.alloc(1024, 2));
      const text = `host=${ip}\ncontact=${email}\n`;
      writeRel(root, 'docs/notes.md', text);
      const allowlist = parseAllowlist({
        version: 1,
        paths: ['docs/eval/artifacts/snapshots/**'],
        largeFiles: ['assets/allowed.bin'],
        patterns: [{ file: 'docs/notes.md', matchSha256: sha256(email) }],
        findings: [{ file: 'docs/notes.md', ruleId: 'private-ip', matchSha256: sha256(ip) }],
      });
      const result = evaluateHygiene({
        cwd: root,
        changedFiles: [snapshot, 'assets/allowed.bin', 'docs/notes.md'],
        addedLinesByFile: new Map([['docs/notes.md', addedLines(text)]]),
        maxFileBytes: 512,
        allowlist,
      });
      assert.deepEqual(result.findings, []);
    } finally { fs.rmSync(root, { recursive: true, force: true }); }
  });
});

describe('pr-hygiene-check CLI', () => {
  it('scans untracked files and only newly added lines from tracked files', () => {
    const root = tempDir();
    try {
      execFileSync('git', ['init'], { cwd: root, stdio: 'ignore' });
      execFileSync('git', ['config', 'user.email', 'tester@example.com'], { cwd: root });
      execFileSync('git', ['config', 'user.name', 'Hygiene Test'], { cwd: root });
      const oldIp = ['192', '168', '4', '12'].join('.');
      writeRel(root, 'tracked.txt', `Historical=${oldIp}\n`);
      execFileSync('git', ['add', 'tracked.txt'], { cwd: root });
      execFileSync('git', ['commit', '-m', 'baseline'], { cwd: root, stdio: 'ignore' });

      fs.appendFileSync(path.join(root, 'tracked.txt'), 'New safe content\n');
      const newIp = ['10', '2', '3', '4'].join('.');
      writeRel(root, 'untracked.txt', `New value=${newIp}\n`);
      const run = spawnSync(
        process.execPath,
        [SCRIPT_PATH, '--base', 'HEAD', '--mode', 'warn'],
        { cwd: root, encoding: 'utf8' },
      );
      assert.equal(run.status, 0);
      assert.match(run.stdout, /private-ip/);
      assert.match(run.stdout, /untracked\.txt/);
      assert.ok(!run.stdout.includes(oldIp));
      assert.ok(!run.stdout.includes(newIp));

      execFileSync('git', ['add', '-A'], { cwd: root });
      const staged = spawnSync(process.execPath, [SCRIPT_PATH, '--staged', '--mode', 'warn'], { cwd: root, encoding: 'utf8' });
      assert.equal(staged.status, 0);
      assert.match(staged.stdout, /private-ip/);
      assert.ok(!staged.stdout.includes(oldIp));
      assert.ok(!staged.stdout.includes(newIp));
      const strict = spawnSync(process.execPath, [SCRIPT_PATH, '--staged', '--mode', 'strict'], { cwd: root, encoding: 'utf8' });
      assert.equal(strict.status, 1);
    } finally { fs.rmSync(root, { recursive: true, force: true }); }
  });

  it('writes GitHub annotations and summary without revealing raw matches', () => {
    const root = tempDir();
    try {
      execFileSync('git', ['init'], { cwd: root, stdio: 'ignore' });
      const ip = ['10', '1', '2', '3'].join('.');
      writeRel(root, 'src/config.txt', `host=${ip}\n`);
      writeRel(root, '.github/pr-hygiene-allowlist.json', JSON.stringify({ version: 1, paths: [], patterns: [], largeFiles: [], findings: [] }));
      const summaryPath = path.join(root, 'summary.md');
      const run = spawnSync(
        process.execPath,
        [SCRIPT_PATH, '--files', 'src/config.txt', '--mode', 'warn'],
        {
          cwd: root,
          encoding: 'utf8',
          env: { ...process.env, GITHUB_ACTIONS: 'true', GITHUB_STEP_SUMMARY: summaryPath },
        },
      );
      assert.equal(run.status, 0);
      assert.match(run.stdout, /::warning file=src\/config.txt,line=1,title=private-ip::/);
      assert.ok(!run.stdout.includes(ip));
      const summary = fs.readFileSync(summaryPath, 'utf8');
      assert.match(summary, /matchSha256/);
      assert.ok(!summary.includes(ip));
    } finally { fs.rmSync(root, { recursive: true, force: true }); }
  });
});
