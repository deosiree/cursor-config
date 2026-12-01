import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../../..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');

function workflow(path) {
  assert.ok(existsSync(resolve(root, path)), `workflow missing: ${path}`);
  return read(path);
}

test('Issue PR Loop and routing checks are independent PR workflows', () => {
  const contract = workflow('.github/workflows/issue-pr-loop-contract.yml');
  const routing = workflow('.github/workflows/multi-agent-routing-boundary.yml');

  assert.match(contract, /^name: Issue PR Loop 合约检查$/m);
  assert.match(contract, /pull_request:\s*\n\s+branches:\s*\n\s+- main/);
  assert.match(contract, /contents: read/);
  assert.match(contract, /name: Issue PR Loop 合约测试/);
  assert.match(contract, /node --test git-skills\/issue-pr-loop\/tests\/specify-integration\.test\.mjs git-skills\/issue-pr-loop\/tests\/ci-workflow-contract\.test\.mjs git-skills\/issue-pr-loop\/tests\/ci-workflow-names\.test\.mjs/);
  assert.doesNotMatch(contract, /Issue PR Loop repository contract tests/);
  assert.doesNotMatch(contract, /generic-routing-boundary/);

  assert.match(routing, /^name: 多 Agent 路由边界检查$/m);
  assert.match(routing, /pull_request:\s*\n\s+branches:\s*\n\s+- main/);
  assert.match(routing, /contents: read/);
  assert.match(routing, /node --test agent-skills\/muti-agents\/scripts\/generic-routing-boundary\.test\.mjs/);
  assert.doesNotMatch(routing, /specify-integration/);

  assert.equal(existsSync(resolve(root, '.github/workflows/issue-pr-loop-validation.yml')), false);
});

test('CI guidance uses the required Chinese status name', () => {
  for (const file of [
    '.github/workflows/issue-pr-loop-contract.yml',
    'docs/development/ci/issue-pr-loop-contract.md',
    'git-skills/issue-pr-loop/CI验收SOP.md',
  ]) {
    assert.doesNotMatch(read(file), /Issue PR Loop repository contract tests/, `${file} contains the retired status name`);
  }
  assert.match(read('docs/development/ci/issue-pr-loop-contract.md'), /Issue PR Loop 合约测试/);
  assert.match(read('git-skills/issue-pr-loop/CI验收SOP.md'), /Issue PR Loop 合约测试/);
});

test('CI documentation index and home README link to the CI guide', () => {
  const readme = read('README.md');
  const index = read('docs/development/ci/README.md');
  assert.match(readme, /\]\(docs\/development\/ci\/README\.md\)/);
  for (const file of [
    'issue-pr-loop-contract.md',
    'multi-agent-routing-boundary.md',
    'axiomatic-design-static-check.md',
    'axiomatic-design-candidate-report.md',
    'pr-hygiene.md',
  ]) {
    assert.ok(existsSync(resolve(root, 'docs/development/ci', file)), `CI doc missing: ${file}`);
    assert.ok(index.includes(`(${file})`), `CI index does not link ${file}`);
  }
});
