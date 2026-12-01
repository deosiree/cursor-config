import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./axiomatic-design-candidate.mjs', import.meta.url));
const root = 'agent-skills/write-skill';
const feature = `${root}/feature-skills/主SKILL瘦身与下沉/SKILL.md`;
const intention = `${root}/intention-skills/迁移-主skill改造为agent/SKILL.md`;
const matrix = 'docs/development/skill-library-reduction/design-matrix.md';
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' });

function repository(t) {
  const directory = mkdtempSync(path.join(tmpdir(), 'axiomatic-candidate-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  git(directory, 'init', '-q');
  git(directory, 'config', 'user.email', 'fixture@localhost');
  git(directory, 'config', 'user.name', 'Candidate Test');
  git(directory, 'config', 'core.autocrlf', 'false');
  const write = (file, contents) => {
    const target = path.join(directory, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, contents);
  };
  const commit = () => {
    git(directory, 'add', '-A');
    git(directory, 'commit', '-qm', 'Test snapshot');
    return git(directory, 'rev-parse', 'HEAD').trim();
  };
  const paths = git(process.cwd(), 'ls-files', '-z', '--', root, matrix).split('\0');
  for (const file of paths) {
    if (file === matrix || new RegExp(`^${root}/(?:(?:intention-skills|feature-skills)/)?(?:[^/]+/)?(?:SKILL|README)\\.md$`).test(file)) {
      write(file, readFileSync(file, 'utf8').replaceAll('\r\n', '\n'));
    }
  }
  const base = commit();
  function report(head, options = [], baseline = base) {
    return spawnSync(process.execPath, [script, '--base', baseline, '--head', head, ...options], {
      cwd: directory,
      encoding: 'utf8',
    });
  }
  return { directory, base, write, commit, report };
}

test('真实写skill路线新增回派，仅变更一个源文件即可定位关系和双向依赖；恢复后消失', (t) => {
  const { directory, base, write, commit, report } = repository(t);
  const original = readFileSync(path.join(directory, feature), 'utf8');
  const route = '- 缺少策略时，交给 `[[../../intention-skills/迁移-主skill改造为agent/SKILL.md]]` 重新分类。';
  const changed = original.replace('## 使用示例', `${route}\n\n## 使用示例`);
  assert.notEqual(original, changed, '回派必须插入实际执行指令而非示例区');
  const line = changed.split('\n').indexOf(route) + 1;
  write(feature, changed);
  const head = commit();
  assert.equal(git(directory, 'diff', '--name-only', '-z', base, head), `${feature}\0`);
  const added = report(head);
  assert.equal(added.status, 0, added.stderr);
  assert.match(added.stdout, /评估状态：发现关系变化/);
  assert.match(added.stdout, /DP-I \/ FR-F：0 → X/);
  assert.match(added.stdout, /新增层间双向依赖：DP-I \/ FR-F 与 DP-F \/ FR-I/);
  const cycle = added.stdout.split('新增调用环：')[1]?.split('## 调用证据差异')[0] ?? '';
  assert.ok(cycle.includes(`\`${feature}\` → \`${intention}\` → \`${feature}\``));
  assert.ok(cycle.includes(`${feature}:${line}`));
  assert.ok(cycle.includes(`${intention}:27`));
  assert.ok(added.stdout.includes(base) && added.stdout.includes(head));

  write(feature, original);
  const strategy = readFileSync(path.join(directory, intention), 'utf8');
  const clarified = strategy.replace('如果问题只是主文件示例过多', '如果仅主文件的使用示例过多');
  assert.notEqual(strategy, clarified);
  write(intention, clarified);
  const restoredHead = commit();
  const restored = report(restoredHead);
  assert.equal(restored.status, 0, restored.stderr);
  assert.match(restored.stdout, /评估状态：未发现关系变化/);
  assert.match(restored.stdout, /DP-F → DP-I → DP-R/);
  assert.doesNotMatch(restored.stdout, /0 → X|新增调用环：/);

  const reportFile = path.join(directory, 'candidate.md');
  const removed = report(restoredHead, ['--summary-file', reportFile], head);
  assert.equal(removed.status, 0, removed.stderr);
  const reportText = readFileSync(reportFile, 'utf8');
  assert.match(reportText, /DP-I \/ FR-F：X → 0/);
  assert.doesNotMatch(reportText, /新增调用环：/);
});

test('无法解析的路由不写作零；范围外文件单独列出', (t) => {
  const { directory, write, commit, report } = repository(t);
  const original = readFileSync(path.join(directory, feature), 'utf8');
  write(feature, original.replace('## 使用示例', '- 条件满足时，交给 `[[../../intention-skills/不存在/SKILL.md]]`。\n\n## 使用示例'));
  write('outside.txt', '本版本未建模的实现');
  const result = report(commit());
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /评估状态：未评估/);
  assert.match(result.stdout, /DP-I \/ FR-F：0 → \?/);
  assert.match(result.stdout, /证据不足/);
  assert.match(result.stdout, /未评估[\s\S]*outside\.txt/);
  assert.doesNotMatch(result.stdout, /候选 DP 调整顺序/);
});

test('仅改旧矩阵或仓库其他文件标为未评估，不作为当前关系证据', (t) => {
  const { write, commit, report } = repository(t);
  write(matrix, '| DP \\ FR | FR-F |\n| --- | --- |\n| DP-I | X |\n');
  const result = report(commit());
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /评估状态：未评估/);
  assert.ok(result.stdout.includes(matrix));
  assert.doesNotMatch(result.stdout, /0 → X/);
});

test('活动路由中的无结构改动没有被当成零影响', (t) => {
  const { directory, write, commit, report } = repository(t);
  const original = readFileSync(path.join(directory, feature), 'utf8');
  write(feature, original.replace('## 使用示例', '- 缺少必要决策时改走另一条工作流。\n\n## 使用示例'));
  const result = report(commit());
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /评估状态：未评估/);
  assert.match(result.stdout, /DP-I \/ FR-F：0 → \?/);
  assert.match(result.stdout, /存在无法映射的改动/);
});

test('上三角从最上方 DP 开始，有未知关系时不输出调整顺序', async () => {
  const { classifyRoutingMatrix } = await import('./axiomatic-design-routing-matrix.mjs');
  const upper = [['X', 'X', '0'], ['0', 'X', 'X'], ['0', '0', 'X']]
    .map((row) => row.map((value) => ({ value })));
  assert.deepEqual(classifyRoutingMatrix(upper), { label: '上三角', order: ['DP-R', 'DP-I', 'DP-F'] });
  upper[2][0].value = '?';
  assert.match(classifyRoutingMatrix(upper).label, /证据不足/);
  assert.equal(classifyRoutingMatrix(upper).order, undefined);
});

test('无法解析 Git 版本或写入报告时返回失败，不输出完成状态', (t) => {
  const { directory, base, report } = repository(t);
  for (const result of [report('nonexistent-ref'), report(base, ['--summary-file', directory])]) {
    assert.equal(result.status, 1);
    assert.match(result.stderr, /评估未完成/);
    assert.equal(result.stdout, '');
  }
});
