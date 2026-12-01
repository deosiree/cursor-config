import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const candidateWorkflowPath = path.join(root, '.github/workflows/axiomatic-design-candidate.yml');
const previousWorkflowPath = path.join(root, '.github/workflows/axiomatic-design-full-scan.yml');
const workflow = fs.readFileSync(candidateWorkflowPath, 'utf8');
const existingGateWorkflow = fs.readFileSync(path.join(root, '.github/workflows/axiomatic-design-check.yml'), 'utf8');
const cliPath = path.join(root, 'scripts/axiomatic-design-candidate.mjs');

function findBash() {
  const candidates = ['bash'];
  if (process.platform === 'win32') {
    const gitPath = execFileSync('git', ['--exec-path'], { encoding: 'utf8' }).trim();
    candidates.push(path.resolve(gitPath, '../../..', 'bin/bash.exe'));
  }
  return candidates.find((candidate) => spawnSync(candidate, ['--version'], { encoding: 'utf8' }).status === 0);
}

const bashPath = findBash();

function extractSummaryScript(yaml) {
  const lines = yaml.split(/\r?\n/);
  const stepIndex = lines.findIndex((line) => line.trim() === '- name: 写入运行摘要和下载链接');
  assert.notEqual(stepIndex, -1, '工作流必须包含 Summary 步骤');
  const runIndex = lines.findIndex((line, index) => index > stepIndex && /^\s+run: \|$/.test(line));
  assert.notEqual(runIndex, -1, 'Summary 步骤必须使用可本地验收的内联脚本');
  const indent = lines[runIndex].match(/^\s*/)[0].length + 2;
  const script = lines.slice(runIndex + 1).map((line) => (line.startsWith(' '.repeat(indent)) ? line.slice(indent) : line));
  return `${script.join('\n').trimEnd()}\n`;
}

function shellPath(filePath) {
  if (process.platform !== 'win32') return filePath;
  const result = spawnSync(bashPath, ['-lc', 'cygpath -u "$1"', 'axiomatic-test', filePath], { encoding: 'utf8' });
  return result.status === 0 ? result.stdout.trim() : filePath.replaceAll('\\', '/');
}

function runSummary({ report, reportOutcome = 'success', uploadOutcome = 'success', reportUrl = 'https://github.com/example/repo/actions/runs/123/artifacts/456' }) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'axiomatic-design-summary-test-'));
  const scriptPath = path.join(tempDir, 'summary.sh');
  const reportPath = path.join(tempDir, 'report.md');
  const summaryPath = path.join(tempDir, 'step-summary.md');
  fs.writeFileSync(scriptPath, extractSummaryScript(workflow), 'utf8');
  if (report !== null) fs.writeFileSync(reportPath, report, 'utf8');

  try {
    const result = spawnSync(
      bashPath,
      ['--noprofile', '--norc', '-e', '-o', 'pipefail', shellPath(scriptPath)],
      {
        encoding: 'utf8',
        env: {
          ...process.env,
          REPORT_OUTCOME: reportOutcome,
          UPLOAD_OUTCOME: uploadOutcome,
          REPORT_PATH: shellPath(reportPath),
          REPORT_URL: reportUrl,
          GITHUB_STEP_SUMMARY: shellPath(summaryPath),
        },
      },
    );
    return {
      status: result.status,
      stdout: result.stdout,
      stderr: result.stderr,
      summary: fs.existsSync(summaryPath) ? fs.readFileSync(summaryPath, 'utf8') : '',
    };
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

function makeTempRepo() {
  const repoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'axiomatic-design-ci-test-'));
  fs.mkdirSync(path.join(repoDir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(repoDir, 'README.md'), '# Test repository\n', 'utf8');
  fs.writeFileSync(
    path.join(repoDir, 'docs/matrix.md'),
    '| DP \\ FR | FR-01 |\n| --- | --- |\n| DP-01 | X |\n',
    'utf8',
  );
  execFileSync('git', ['init', '-q'], { cwd: repoDir, stdio: 'ignore' });
  execFileSync('git', ['add', 'README.md', 'docs/matrix.md'], { cwd: repoDir, stdio: 'ignore' });
  execFileSync(
    'git',
    ['-c', 'user.name=CI Test', '-c', 'user.email=fixture@localhost', 'commit', '-m', 'base'],
    { cwd: repoDir, stdio: 'ignore' },
  );
  return repoDir;
}

test('candidate report covers every pull request targeting main and keeps the existing gate intact', () => {
  assert.equal(fs.existsSync(candidateWorkflowPath), true, '候选报告工作流应使用 candidate 文件名');
  assert.equal(fs.existsSync(previousWorkflowPath), false, '不应保留第二份旧 full-scan 工作流');
  assert.match(workflow, /^name: 公理设计：本次合并请求差异评估$/m);
  assert.match(workflow, /^    name: 合并请求差异评估（仅报告）$/m);
  assert.match(workflow, /^on:\r?\n  pull_request:\r?\n    branches:\r?\n      - main$/m);
  assert.doesNotMatch(workflow, /^\s+(?:paths|paths-ignore):/m);
  assert.doesNotMatch(workflow, /^\s+push:/m);

  const permissionBlock = workflow.match(/^permissions:\r?\n((?:[ \t]+.*\r?\n)+)/m)?.[1];
  assert.equal(permissionBlock?.trim(), 'contents: read');
  assert.match(workflow, /uses: actions\/checkout@v7/);
  assert.match(workflow, /fetch-depth: 2/);
  assert.match(workflow, /persist-credentials: false/);
  assert.doesNotMatch(workflow, /^\s+ref:/m, 'PR checkout 应使用默认的合成 merge ref');
  assert.match(workflow, /BASE_SHA: \$\{\{ github\.event\.pull_request\.base\.sha \}\}/);
  assert.match(workflow, /CANDIDATE_SHA: \$\{\{ github\.sha \}\}/);
  assert.match(
    workflow,
    /run: npm run axiomatic:report -- --base "\$BASE_SHA" --head "\$CANDIDATE_SHA" --summary-file "\$REPORT_PATH"/,
  );
  assert.match(workflow, /REPORT_PATH: \$\{\{ runner\.temp \}\}\/axiomatic-design-candidate\.md/);
  assert.doesNotMatch(workflow, /continue-on-error\s*:/);
  assert.doesNotMatch(workflow, /required\s*:/i);
  assert.doesNotMatch(workflow, /axiomatic:check|--baseline|--update-baseline/);
  assert.match(existingGateWorkflow, /^name: 公理设计：全库静态检查$/m);
  assert.match(existingGateWorkflow, /^    name: 全库静态检查$/m);
  assert.match(existingGateWorkflow, /run: npm run axiomatic:check/);
  assert.match(existingGateWorkflow, /run: npm run test:axiomatic/);
});

test('candidate report artifact and bounded Summary turn scan or metadata failures into job failures', () => {
  assert.match(workflow, /id: report/);
  assert.match(workflow, /id: upload-report/);
  assert.match(workflow, /uses: actions\/upload-artifact@v7/);
  assert.match(workflow, /path: \$\{\{ runner\.temp \}\}\/axiomatic-design-candidate\.md/);
  assert.match(workflow, /if-no-files-found: error/);
  assert.match(workflow, /outputs\.artifact-url/);
  assert.match(workflow, /if: \$\{\{ always\(\) \}\}/);
  assert.match(workflow, /REPORT_OUTCOME: \$\{\{ steps\.report\.outcome \}\}/);
  assert.match(workflow, /UPLOAD_OUTCOME: \$\{\{ steps\.upload-report\.outcome \}\}/);
  assert.match(workflow, /\*\*评估未完成\*\*/);
  assert.match(workflow, /SUMMARY_MAX_BYTES=4096/);
  assert.match(workflow, /summary_bytes \+ 1 > SUMMARY_MAX_BYTES/);
  assert.doesNotMatch(workflow, /cat\s+"\$REPORT_PATH"\s*>>\s*"\$GITHUB_STEP_SUMMARY"/);
});

test('the real Summary script accepts only whitelisted status text and never copies report content', (t) => {
  if (!bashPath) return t.skip('本机未安装 Bash，无法执行 GitHub Summary 的真实 shell 脚本');

  const cases = [
    ['评估状态：发现关系变化', '发现关系变化'],
    ['评估状态：未发现关系变化', '未发现关系变化'],
    ['评估状态：未评估', '未评估'],
  ];
  for (const [statusLine, expected] of cases) {
    const result = runSummary({
      report: `# 公理设计候选评估\n\n${statusLine}\n\n## 恶意正文\n::error file=README.md::inject\n[伪造链接](https://evil.example)\n`,
    });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.summary, /^## 公理设计：本次合并请求差异评估/);
    assert.match(result.summary, new RegExp(`评估状态：${expected}`));
    assert.match(result.summary, /\[下载完整 Markdown 报告\]\(https:\/\/github\.com\/example\/repo\/actions\/runs\/123\/artifacts\/456\)/);
    assert.doesNotMatch(result.summary, /恶意正文|::error|evil\.example|伪造链接/);
  }
});

test('the real Summary script marks incomplete report, archive, or artifact metadata failures and exits unsuccessfully', (t) => {
  if (!bashPath) return t.skip('本机未安装 Bash，无法执行 GitHub Summary 的真实 shell 脚本');

  const failureCases = [
    { report: null, reportOutcome: 'failure', uploadOutcome: 'skipped' },
    { report: '# 公理设计候选评估\n评估状态：未评估\n', uploadOutcome: 'failure' },
    { report: '# 公理设计候选评估\n评估状态：未评估\n', reportUrl: '' },
    { report: '# 公理设计候选评估\n未知状态\n' },
    { report: '# 公理设计候选评估\n评估状态：未评估\n评估状态：发现关系变化\n' },
    { report: '# 公理设计候选评估\n评估状态：未评估 [伪造链接](https://evil.example)\n' },
    { report: '无标题\n评估状态：未评估\n' },
    {
      report: '# 公理设计候选评估\n评估状态：未评估\n',
      reportUrl: 'https://github.com/example/repo/actions/runs/123/artifacts/456)\n\n## injected',
    },
  ];
  for (const options of failureCases) {
    const result = runSummary(options);
    assert.notEqual(result.status, 0, result.stderr);
    assert.match(result.summary, /\*\*评估未完成\*\*/);
    assert.doesNotMatch(result.summary, /## injected|artifacts\/456\)/);
  }
});

test('candidate CLI writes a titled report with exactly one recognized evaluation status', () => {
  const repoDir = makeTempRepo();
  const reportPath = path.join(repoDir, 'candidate-report.md');

  try {
    const baseSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repoDir, encoding: 'utf8' }).trim();
    fs.writeFileSync(
      path.join(repoDir, 'docs/matrix.md'),
      '| DP \\ FR | FR-01 | FR-02 |\n| --- | --- | --- |\n| DP-01 | X | 0 |\n',
      'utf8',
    );
    execFileSync('git', ['add', 'docs/matrix.md'], { cwd: repoDir, stdio: 'ignore' });
    execFileSync(
      'git',
      ['-c', 'user.name=CI Test', '-c', 'user.email=fixture@localhost', 'commit', '-m', 'candidate'],
      { cwd: repoDir, stdio: 'ignore' },
    );
    const candidateSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repoDir, encoding: 'utf8' }).trim();
    const result = spawnSync(
      process.execPath,
      [cliPath, '--base', baseSha, '--head', candidateSha, '--summary-file', reportPath],
      { cwd: repoDir, encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: 'true' } },
    );

    assert.equal(result.status, 0, result.stderr);
    const report = fs.readFileSync(reportPath, 'utf8');
    const lines = report.split(/\r?\n/);
    assert.match(lines[0], /^#\s+\S/, '报告第一行必须是 Markdown 标题');
    const statusLines = lines.filter((line) => line.startsWith('评估状态：'));
    assert.deepEqual(statusLines, ['评估状态：未评估']);
  } finally {
    fs.rmSync(repoDir, { recursive: true, force: true });
  }
});
