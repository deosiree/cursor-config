import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../../..');
const workflowDir = resolve(root, '.github/workflows');
const retiredRequiredCheck = 'Issue PR Loop repository contract tests';
const requiredCheck = 'Issue PR Loop 合约测试';
const hasChinese = /\p{Script=Han}/u;

function scalar(value) {
  const trimmed = value.trim();
  if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1).replaceAll("''", "'");
  }
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return JSON.parse(trimmed);
  }
  return trimmed;
}

function assertChineseName(value, location) {
  assert.match(value, hasChinese, location + ' 缺少中文名称：' + value);
}

test('所有 GitHub Actions 工作流标题、任务名与步骤名均为中文', () => {
  const files = readdirSync(workflowDir)
    .filter((file) => /\.(?:yml|yaml)$/i.test(file))
    .sort();
  assert.ok(files.length > 0, '未发现 GitHub Actions 工作流');

  const allJobNames = [];
  for (const file of files) {
    const lines = readFileSync(resolve(workflowDir, file), 'utf8').split(/\r?\n/);
    const workflowNames = lines
      .filter((line) => /^name:\s*/.test(line))
      .map((line) => scalar(line.replace(/^name:\s*/, '')));
    assert.equal(workflowNames.length, 1, file + ' 必须有且只有一个工作流标题');
    assertChineseName(workflowNames[0], file + ' 工作流标题');

    const runNames = lines
      .filter((line) => /^run-name:\s*/.test(line))
      .map((line) => scalar(line.replace(/^run-name:\s*/, '')));
    for (const runName of runNames) {
      assertChineseName(runName, file + ' 运行名称');
    }

    const jobsStart = lines.findIndex((line) => /^jobs:\s*$/.test(line));
    assert.notEqual(jobsStart, -1, file + ' 缺少 jobs');
    const jobsEnd = lines.findIndex((line, index) => index > jobsStart && /^[^\s#][^:]*:\s*$/.test(line));
    const jobRegion = lines.slice(jobsStart + 1, jobsEnd === -1 ? undefined : jobsEnd);
    const jobStarts = [];
    for (let index = 0; index < jobRegion.length; index += 1) {
      if (/^  [A-Za-z0-9_-]+:\s*$/.test(jobRegion[index])) jobStarts.push(index);
    }
    assert.ok(jobStarts.length > 0, file + ' 未定义任务');

    for (let index = 0; index < jobStarts.length; index += 1) {
      const start = jobStarts[index];
      const end = jobStarts[index + 1] ?? jobRegion.length;
      const block = jobRegion.slice(start, end);
      const jobNames = block
        .filter((line) => /^    name:\s*/.test(line))
        .map((line) => scalar(line.replace(/^    name:\s*/, '')));
      assert.equal(jobNames.length, 1, file + ' 的任务必须有且只有一个可见名称');
      allJobNames.push({ file, name: jobNames[0] });

      const steps = block.filter((line) => /^      - /.test(line));
      const stepNames = block
        .filter((line) => /^      - name:\s*/.test(line))
        .map((line) => scalar(line.replace(/^      - name:\s*/, '')));
      assert.equal(stepNames.length, steps.length, file + ' 的每个步骤都必须有名称');
      for (const stepName of stepNames) {
        assertChineseName(stepName, file + ' 步骤名称');
      }
    }
  }

  assert.equal(
    allJobNames.filter(({ name }) => name === retiredRequiredCheck).length,
    0,
    '不得再报告旧英文必需状态',
  );
  const requiredChecks = allJobNames.filter(({ name }) => name === requiredCheck);
  assert.equal(requiredChecks.length, 1, '必需检查必须使用唯一的中文合约状态');
  assert.ok(
    ['issue-pr-loop-validation.yml', 'issue-pr-loop-contract.yml'].includes(requiredChecks[0].file),
    '必需状态必须由 Issue PR Loop 合约工作流报告',
  );
  const requiredWorkflow = readFileSync(resolve(workflowDir, requiredChecks[0].file), 'utf8');
  assert.match(requiredWorkflow, /node --test [^\n]*specify-integration\.test\.mjs[^\n]*ci-workflow-names\.test\.mjs/);
  assert.doesNotMatch(requiredWorkflow, /needs: validate|VALIDATION_RESULT|localized-check/);

  for (const { file, name } of allJobNames) {
    assertChineseName(name, file + ' 任务名称');
  }
});

test('CI 指南列出公理设计候选评估工作流', () => {
  const index = readFileSync(resolve(root, 'docs/development/ci/README.md'), 'utf8');
  const guidePath = 'docs/development/ci/axiomatic-design-candidate-report.md';
  const guide = readFileSync(resolve(root, guidePath), 'utf8');

  assert.ok(index.includes('(axiomatic-design-candidate-report.md)'));
  assert.match(guide, /公理设计：本次合并请求差异评估/);
  assert.match(guide, /合并请求差异评估（仅报告）/);
});
