import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { runCli } from './axiomatic-design-check.mjs';

const root = path.resolve(import.meta.dirname, '..');
const workflowPath = '.github/workflows/axiomatic-design-full-scan.yml';
const workflow = fs.readFileSync(path.join(root, workflowPath), 'utf8');
const existingWorkflow = fs.readFileSync(path.join(root, '.github/workflows/axiomatic-design-check.yml'), 'utf8');
const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const docPath = 'docs/development/axiomatic-design-check.md';
const doc = fs.readFileSync(path.join(root, docPath), 'utf8');

test('full-scan workflow parses as YAML', () => {
  const python = spawnSync('python', ['-c', 'import sys, yaml; sys.stdin.reconfigure(encoding="utf-8"); yaml.safe_load(sys.stdin.read())'], {
    input: workflow,
    encoding: 'utf8',
  });
  assert.equal(python.status, 0, `Python YAML parse failed: ${python.stderr}`);
});

test('full-scan is a read-only main PR and push report workflow', () => {
  assert.match(workflow, /^name: Axiomatic Design Full Scan/m);
  assert.match(workflow, /pull_request:\s*\r?\n\s+branches:\s*\r?\n\s+- main/);
  assert.match(workflow, /push:\s*\r?\n\s+branches:\s*\r?\n\s+- main/);
  const permissionBlock = workflow.match(/^permissions:\r?\n((?:[ \t]+.*\r?\n)+)/m)?.[1];
  assert.equal(permissionBlock?.trim(), 'contents: read');
  assert.match(workflow, /uses: actions\/checkout@v7/);
  assert.match(workflow, /uses: actions\/setup-node@v7/);
  assert.match(workflow, /run: npm run axiomatic:report -- --summary-file/);
  assert.doesNotMatch(workflow, /continue-on-error\s*:/);
  assert.doesNotMatch(workflow, /required\s*:/i);
  assert.doesNotMatch(workflow, /axiomatic:check|--baseline|--update-baseline/);
  assert.equal(packageJson.scripts['axiomatic:report'], 'node scripts/axiomatic-design-check.mjs --full-scan');
  assert.match(existingWorkflow, /run: npm run axiomatic:check/);
  assert.match(existingWorkflow, /run: npm run test:axiomatic/);
});

test('full report is uploaded and the job summary stays below the platform limit', () => {
  assert.match(workflow, /uses: actions\/upload-artifact@v7/);
  assert.match(workflow, /path: \$\{\{ runner\.temp \}\}\/axiomatic-design-full-scan\.md/);
  assert.match(workflow, /outputs\.artifact-url/);
  assert.match(workflow, /if-no-files-found: error/);
  assert.match(workflow, /SUMMARY_MAX_BYTES=4096/);
  assert.match(workflow, /summary_bytes \+ 1 > SUMMARY_MAX_BYTES/);
  assert.match(workflow, /GITHUB_STEP_SUMMARY/);
  assert.match(workflow, /if: \$\{\{ always\(\) \}\}/);
  assert.match(workflow, /SCAN_OUTCOME: \$\{\{ steps\.scan\.outcome \}\}/);
  assert.match(workflow, /UPLOAD_OUTCOME: \$\{\{ steps\.upload-report\.outcome \}\}/);
  assert.match(workflow, /SCAN_OUTCOME.*!= "success" \|\| "\$UPLOAD_OUTCOME" != "success"/);
  assert.match(workflow, /\*\*扫描未完成\*\*/);
  assert.doesNotMatch(workflow, /cat\s+"\$REPORT_PATH"\s*>>\s*"\$GITHUB_STEP_SUMMARY"/);
});

test('full-scan findings are report-only and scanner errors say the scan is incomplete', () => {
  const repoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'axiomatic-design-ci-test-'));
  const matrixPath = path.join(repoDir, 'docs', 'matrix.md');
  const summaryPath = path.join(repoDir, 'full-scan.md');
  const stdout = [];
  const stderr = [];

  try {
    fs.mkdirSync(path.dirname(matrixPath), { recursive: true });
    fs.writeFileSync(path.join(repoDir, 'README.md'), '# Repo\n', 'utf8');
    fs.writeFileSync(matrixPath, '# Matrix\n', 'utf8');
    execFileSync('git', ['init'], { cwd: repoDir, stdio: 'ignore' });
    execFileSync('git', ['add', 'README.md', 'docs/matrix.md'], { cwd: repoDir, stdio: 'ignore' });

    const finding = {
      ruleId: 'design-matrix-invalid-cell',
      file: 'docs/matrix.md',
      line: 3,
      column: 4,
      detail: '单元格值无效',
      evidence: '| DP1 | BAD |',
      suggestion: '将 BAD 改为 X、0 或 ?。',
    };
    const findingExitCode = runCli(['--root', repoDir, '--full-scan', '--summary-file', summaryPath], {
      stdout: (text) => stdout.push(text),
      stderr: (text) => stderr.push(text),
      env: {},
      matrixScanner: () => [finding],
    });

    assert.equal(findingExitCode, 0);
    assert.match(stdout.join(''), /发现问题仅报告，不阻断/);
    assert.match(fs.readFileSync(summaryPath, 'utf8'), /扫描 Markdown 文件：2；发现：1/);

    const errorExitCode = runCli(['--root', repoDir, '--full-scan'], {
      stdout: () => {},
      stderr: (text) => stderr.push(text),
      env: {},
      matrixScanner: () => { throw new Error('scanner exploded'); },
    });
    assert.equal(errorExitCode, 2);
    assert.match(stderr.join(''), /扫描未完成/);
    assert.match(stderr.join(''), /scanner exploded/);
  } finally {
    fs.rmSync(repoDir, { recursive: true, force: true });
  }
});

test('CI documentation links resolve and explains report navigation and matrix remediation', () => {
  const links = [...doc.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]);
  for (const link of links) {
    if (/^(https?:|#)/.test(link)) continue;
    assert.ok(fs.existsSync(path.resolve(path.dirname(path.join(root, docPath)), link)), `Broken doc link: ${link}`);
  }
  for (const contract of [
    'Checks',
    'Summary',
    'axiomatic-design-full-scan.yml',
    '不阻止合并',
    'DP 为行、FR 为列',
    '最下方 DP 向上调整',
    '最上方 DP 向下调整',
    '修复建议',
    '不自动推断',
  ]) {
    assert.ok(doc.includes(contract), `Missing documentation contract: ${contract}`);
  }
});
