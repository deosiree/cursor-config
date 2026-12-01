import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { collectWriteSkillRouteEvidence, writeSkillRoot } from './write-skill-route-evidence.mjs';
import { buildRoutingMatrix, classifyRoutingMatrix, compareRoutingEdges, newLayerCouplings, routingRole, routingRoles } from './axiomatic-design-routing-matrix.mjs';

function git(...args) {
  return execFileSync('git', ['--literal-pathspecs', ...args], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
}

function readRevision(ref) {
  if (!ref) throw new Error('必须指定 --base 和 --head 两个 Git 版本。');
  return git('rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`).trim();
}

function snapshot(commit) {
  const entries = git('ls-tree', '-r', '--full-tree', '-z', commit, '--', writeSkillRoot).split('\0');
  const files = entries.filter((entry) => /^100(?:644|755) blob /.test(entry)).map((entry) => entry.slice(entry.indexOf('\t') + 1));
  return collectWriteSkillRouteEvidence(files, (file) => git('cat-file', 'blob', `${commit}:${file}`));
}

function diffLines(base, head, file) {
  const patch = git('diff', '--no-color', '--no-ext-diff', '--no-textconv', '--no-renames', '--text', '--unified=0', '--inter-hunk-context=0', base, head, '--', file);
  const lines = [];
  let before;
  let after;
  for (const text of patch.split('\n')) {
    const hunk = text.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (hunk) {
      before = Number(hunk[1]);
      after = Number(hunk[2]);
    } else if (before !== undefined && text.startsWith('-')) {
      lines.push({ version: 'base', line: before++, text: text.slice(1) });
    } else if (after !== undefined && text.startsWith('+')) {
      lines.push({ version: 'head', line: after++, text: text.slice(1) });
    } else if (text.startsWith(' ') && before !== undefined) {
      before++;
      after++;
    }
  }
  return lines;
}

function assessChangedFiles(base, head, previous, candidate) {
  const changed = git('diff', '--name-only', '--no-renames', '--ignore-submodules=none', '-z', base, head).split('\0').filter(Boolean);
  const assessed = [];
  const outside = [];
  const gaps = { base: [], head: [] };
  const byVersion = Object.fromEntries([['base', previous], ['head', candidate]].map(([version, { edges }]) => [
    version, new Set(edges.map(({ path, line }) => `${path}:${line}`)),
  ]));
  for (const file of changed) {
    if (!previous.documents.has(file) && !candidate.documents.has(file)) {
      outside.push({ path: file, reason: '范围外文件' });
      continue;
    }
    const lines = diffLines(base, head, file);
    const meaningful = lines.filter(({ text }) => text.trim() && !/^\s*<!--(?:(?!-->).)*-->\s*$/.test(text));
    const unmapped = meaningful.filter(({ version, line }) => !byVersion[version].has(`${file}:${line}`));
    if (unmapped.length || !lines.length) {
      outside.push({ path: file, reason: '存在无法映射的改动' });
      if (routingRole(file)) {
        const changes = unmapped.length ? unmapped : [{ version: 'head', line: 1 }];
        for (const { line, version } of changes) {
          gaps[version].push({ from: file, path: file, line, reason: '变更未映射到可验证的派发指令' });
        }
      }
    }
    if (lines.length && (!unmapped.length || meaningful.length > unmapped.length)) assessed.push(file);
  }
  return { changed, assessed, outside, gaps };
}

function code(text) {
  const safe = String(text).replace(/[\p{Cc}\p{Cf}]/gu, '�');
  const delimiter = '`'.repeat(1 + Math.max(0, ...[...safe.matchAll(/`+/g)].map(([match]) => match.length)));
  return `${delimiter}${delimiter.length > 1 ? ` ${safe} ` : safe}${delimiter}`;
}

const location = ({ path, line }) => code(`${path}:${line}`);
const call = (edge) => `${code(edge.from)} → ${code(edge.to)}（${location(edge)}）`;
const cellName = ({ dp, fr }) => `DP-${dp} / FR-${fr}`;

function matrixSection(title, matrix) {
  const { label, order } = classifyRoutingMatrix(matrix);
  return [
    `### ${title}`, '',
    `| DP \\ FR | ${routingRoles.map(({ id }) => `FR-${id}`).join(' | ')} |`,
    '| --- | --- | --- | --- |',
    ...matrix.map((row) => `| DP-${row[0].dp} | ${row.map(({ value }) => value).join(' | ')} |`),
    '', `结构：${label}。`,
    ...(order ? [`${title} DP 调整顺序：${order.join(' → ')}。`] : []), '',
  ];
}

function cellEvidence(cell, snapshotLabel) {
  const evidence = cell.evidence.map((item) => {
    const position = item.from && item.to ? call(item) : location(item);
    return `  - ${snapshotLabel}：${position}${item.reason ? ` — ${code(item.reason)}` : ''}`;
  });
  if (evidence.length) return evidence;
  if (cell.value === '0') {
    return [`  - ${snapshotLabel}：已核对 ${cell.inspected.length} 份该层活动路由文档，未找到指向该 DP 的派发（见文档索引）。`];
  }
  return [`  - ${snapshotLabel}：缺少相应层的可执行职责或派发证据。`];
}

function evaluate(base, head) {
  const previous = snapshot(base);
  const candidate = snapshot(head);
  const { changed, assessed, outside, gaps } = assessChangedFiles(base, head, previous, candidate);
  const before = buildRoutingMatrix(previous, gaps.base);
  const after = buildRoutingMatrix(candidate, gaps.head);
  const candidateCells = after.flat();
  const cells = before.flat().map((cell, index) => [cell, candidateCells[index]])
    .filter(([left, right]) => left.value !== right.value);
  const { added, removed, cycles } = compareRoutingEdges(previous.edges, candidate.edges);
  const couplings = newLayerCouplings(before, after);
  const knownChanges = cells.some(([left, right]) => left.value !== '?' && right.value !== '?');
  const incompleteComparison = outside.length || [...before.flat(), ...candidateCells].some(({ value }) => value === '?');
  let status = '未发现关系变化';
  if (knownChanges || cycles.length) status = '发现关系变化';
  else if (incompleteComparison) status = '未评估';

  return [
    '# 公理设计候选矩阵与差异报告', '',
    `评估状态：${status}`, '',
    `- 基线版本：${code(base)}`, `- 候选版本：${code(head)}`,
    `- 评估范围：${code(writeSkillRoot)} 的活动入口、intention 与 feature 路由；基线读取 ${previous.documents.size} 份路由文档，候选读取 ${candidate.documents.size} 份。`,
    `- 本次变更 ${changed.length} 个文件；${assessed.length} 个包含已评估的路由或格式变更，${outside.length} 个完全或部分未评估。`,
    '- 本报告评估 FR5/DP5 的路由验收点。依赖来自底层职责与实际派发，旧矩阵不参与推断。',
    '- `X`：存在职责声明或可定位调用；`0`：在已检查的活动派发中验证没有该依赖；`?`：证据不足。该结论只涉及声明的路由，未执行 Skill 或测量调用频率。', '',
    '## 路由验收点', '',
    ...routingRoles.map(({ id, fr, dp }) => `- FR-${id}：${fr}；DP-${id}：${dp}。`), '',
    '## 两版候选矩阵', '',
    ...matrixSection('基线', before), ...matrixSection('候选', after),
    '## 变化单元格', '',
    ...(cells.length ? cells.flatMap(([left, right]) => [
      `- ${cellName(left)}：${left.value} → ${right.value}`,
      ...cellEvidence(left, '基线'), ...cellEvidence(right, '候选'),
      ...(right.value === '?' ? ['  - 建议：补齐明确的职责或派发目标后重新评估。'] : []),
    ]) : [status === '未评估' ? '此次没有可比较的变更。' : '未发现关系变化。']), '',
    '## 新增耦合与调用路径', '',
    ...couplings.flatMap(([forward, reverse]) => [
      `- 新增层间双向依赖：${cellName(forward)} 与 ${cellName(reverse)}。`,
      ...cellEvidence(forward, cellName(forward)), ...cellEvidence(reverse, cellName(reverse)),
      '  - 建议：把跨层决策保留在入口或编排层，调用功能时传入已确定的输入。',
    ]),
    ...(cycles.length ? cycles.flatMap((cycle) => [
      `- 新增调用环：${[cycle[0].from, ...cycle.map(({ to }) => to)].map(code).join(' → ')}`,
      ...cycle.map((edge) => `  - ${call(edge)}`),
      '  - 建议：去掉回派边，由入口或编排层先收集分类结果并作为输入交给功能层；信息不足时向用户确认。',
    ]) : ['未发现新增调用环。']), '',
    '## 调用证据差异', '',
    ...added.map((edge) => `- 候选新增：${call(edge)}`),
    ...removed.map((edge) => `- 基线存在、候选消失：${call(edge)}`),
    ...(!added.length && !removed.length ? ['没有可解析的调用路径增删。'] : []), '',
    '## 证据不足与未评估', '',
    ...previous.unresolved.map((item) => `- 基线：${location(item)} — ${code(item.reason)}`),
    ...candidate.unresolved.map((item) => `- 候选：${location(item)} — ${code(item.reason)}`),
    ...gaps.base.map((item) => `- 基线未评估：${location(item)} — ${item.reason}`),
    ...gaps.head.map((item) => `- 候选未评估：${location(item)} — ${item.reason}`),
    ...outside.map((item) => `- 未评估：${code(item.path)} — ${item.reason}`),
    ...(!outside.length && !previous.unresolved.length && !candidate.unresolved.length ? ['没有未评估的改动或未解析的派发。'] : []), '',
    '## 活动路由文档索引', '',
    ...[...new Set([...previous.documents.keys(), ...candidate.documents.keys()])].sort().map((file) => {
      const versions = [previous.documents.has(file) && '基线', candidate.documents.has(file) && '候选'].filter(Boolean).join('、');
      return `- ${code(file)}（${versions}）`;
    }), '',
  ].join('\n');
}

try {
  const { values } = parseArgs({ options: { base: { type: 'string' }, head: { type: 'string' }, 'summary-file': { type: 'string' } } });
  const report = evaluate(readRevision(values.base), readRevision(values.head));
  if (values['summary-file'] !== undefined) writeFileSync(values['summary-file'], report, 'utf8');
  else process.stdout.write(report);
} catch (error) {
  console.error(`评估未完成：${error.message}`);
  process.exitCode = 1;
}
