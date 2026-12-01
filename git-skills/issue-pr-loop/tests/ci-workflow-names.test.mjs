import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../../..');
const workflowDir = resolve(root, '.github/workflows');
const legacyRequiredCheck = 'Issue PR Loop repository contract tests';
const localizedTransitionCheck = 'Issue PR Loop 合约测试';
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

  const legacyChecks = allJobNames.filter(({ name }) => name === legacyRequiredCheck);
  if (legacyChecks.length > 0) {
    assert.equal(legacyChecks.length, 1, '旧必需状态只能在迁移工作流中保留一份');
    assert.ok(
      ['issue-pr-loop-validation.yml', 'issue-pr-loop-contract.yml'].includes(legacyChecks[0].file),
      '旧必需状态只能出现在 Issue PR Loop 合约工作流中',
    );
    assert.equal(
      allJobNames.filter(({ name }) => name === localizedTransitionCheck).length,
      1,
      '保留旧必需状态时，必须同时生成中文过渡状态',
    );
    const legacyWorkflowText = readFileSync(resolve(workflowDir, legacyChecks[0].file), 'utf8');
    assert.ok(legacyWorkflowText.includes('needs: validate'), '中文状态必须依赖旧必需状态');
    assert.ok(legacyWorkflowText.includes('VALIDATION_RESULT: ${{ needs.validate.result }}'));
    assert.ok(legacyWorkflowText.includes('if [[ "$VALIDATION_RESULT" != "success" ]]'));
    assert.ok(legacyWorkflowText.includes('exit 1'));
  }

  for (const { file, name } of allJobNames) {
    if (name === legacyRequiredCheck) continue;
    assertChineseName(name, file + ' 任务名称');
  }
});
