import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const workflowPath = '.github/workflows/axiomatic-design-full-scan.yml';
const workflow = fs.readFileSync(path.join(root, workflowPath), 'utf8');
const existingWorkflow = fs.readFileSync(path.join(root, '.github/workflows/axiomatic-design-check.yml'), 'utf8');
const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const docPath = 'docs/development/axiomatic-design-check.md';
const doc = fs.readFileSync(path.join(root, docPath), 'utf8');

test('full-scan workflow parses as YAML', () => {
  const python = spawnSync('python', ['-c', 'import sys, yaml; yaml.safe_load(sys.stdin.read())'], {
    input: workflow,
    encoding: 'utf8',
  });
  assert.equal(python.status, 0, `Python YAML parse failed: ${python.stderr}`);
});

test('full-scan is a separate report workflow and does not mask execution errors', () => {
  assert.match(workflow, /^name: Axiomatic Design Full Scan/m);
  assert.match(workflow, /pull_request:/);
  assert.match(workflow, /push:/);
  assert.match(workflow, /contents: read/);
  assert.match(workflow, /run: npm run axiomatic:report/);
  assert.doesNotMatch(workflow, /continue-on-error\s*:/);
  assert.doesNotMatch(workflow, /required\s*:/i);
  assert.equal(packageJson.scripts['axiomatic:report'], 'node scripts/axiomatic-design-check.mjs --full-scan');
  assert.match(existingWorkflow, /run: npm run axiomatic:check/);
  assert.match(existingWorkflow, /run: npm run test:axiomatic/);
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
