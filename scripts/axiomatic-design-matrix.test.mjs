import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyDesignMatrix,
  scanDesignMatrices,
  scanDesignMatricesDetailed,
} from './axiomatic-design-matrix.mjs';

const REQUIRED_FINDING_KEYS = [
  'ruleId',
  'file',
  'line',
  'column',
  'detail',
  'suggestion',
  'evidence',
];

function assertFindingShape(finding) {
  for (const key of REQUIRED_FINDING_KEYS) {
    assert.ok(key in finding, `finding 缺少字段 ${key}`);
  }
  assert.equal(typeof finding.ruleId, 'string');
  assert.ok(finding.ruleId.length > 0);
  assert.equal(typeof finding.file, 'string');
  assert.ok(finding.file.length > 0);
  assert.equal(typeof finding.line, 'number');
  assert.ok(Number.isInteger(finding.line) && finding.line >= 1);
  assert.equal(typeof finding.column, 'number');
  assert.ok(Number.isInteger(finding.column) && finding.column >= 1);
  assert.equal(typeof finding.detail, 'string');
  assert.ok(finding.detail.length > 0);
  assert.equal(typeof finding.suggestion, 'string');
  assert.ok(finding.suggestion.length > 0);
  assert.equal(typeof finding.evidence, 'string');
  assert.ok(finding.evidence.length > 0);
}

test('有效标准 pipe 设计矩阵（含 DP \\\\ FR、DP \\ FR、空格、非方阵与全耦合）返回空数组', () => {
  const content = [
    '# 示例',
    '',
    '| DP \\\\ FR | FR-01 | FR-02 | FR-03 |',
    '| :--- | :---: | ---: | --- |',
    '| DP-01 |   X   |  0  |   ?   |',
    '| DP-02 |\tX\t| X | X |',
    '',
    '|   DP  \\  FR  | FR-A |',
    '| --- | --- |',
    '| DP-A | 0 |',
    '| DP-B | ? |',
    '| DP-C | X |',
  ].join('\n');

  const findings = scanDesignMatrices([
    { file: 'git-skills/issue-pr-loop/SKILL.md', content },
  ]);

  assert.deepEqual(findings, []);
});

test('支持可选首尾 pipe（无首尾、仅首、仅尾、混用）及表头首格规范化', () => {
  const content = [
    'DP\\FR | FR-01 | FR-02',
    '--- | :---: | ---:',
    'DP-01 | X | 0',
    '',
    '| dp \\\\ fr | FR-01',
    '| --- | ---',
    '| DP-01 | ?',
    '',
    '**DP \\\\ FR** | FR-01 |',
    '--- | --- |',
    'DP-01 | X |',
  ].join('\n');

  const findings = scanDesignMatrices([
    { file: 'docs/matrix.md', content },
  ]);

  assert.deepEqual(findings, []);
});

test('正确处理 escaped pipe（\\| 不拆列，\\\\| 正常拆列，末尾 \\| 不当作尾 pipe）', () => {
  const validContent = [
    '| DP \\ FR | FR-01 \\| 核心 | FR-02 |',
    '| --- | --- | --- |',
    '| DP-01 \\| 路由 | X | 0 |',
    '| DP-02 \\\\| ? | X |',
    'DP \\ FR | FR-A \\|',
    '--- | ---',
    'DP-01 | X',
  ].join('\n');

  const validFindings = scanDesignMatrices([
    { file: 'docs/escaped-valid.md', content: validContent },
  ]);
  assert.deepEqual(validFindings, []);

  // 数据单元格包含 escaped pipe（X\|0）视为单个无效单元格而非两列
  const invalidCellContent = [
    '| DP \\ FR | FR-01 | FR-02 |',
    '| --- | --- | --- |',
    '| DP-01 | X\\|0 | 0 |',
  ].join('\n');

  const invalidFindings = scanDesignMatrices([
    { file: 'docs/escaped-invalid.md', content: invalidCellContent },
  ]);
  assert.equal(invalidFindings.length, 1);
  assertFindingShape(invalidFindings[0]);
  assert.equal(invalidFindings[0].ruleId, 'design-matrix-invalid-cell');
  assert.equal(invalidFindings[0].file, 'docs/escaped-invalid.md');
  assert.equal(invalidFindings[0].line, 3);
  assert.equal(invalidFindings[0].column, 11); // "| DP-01 | X\|0 | 0 |" 中 X 在第 11 列
});

test('无效单元格值（小写 x、空单元格、纯空格、数字 1、符号）精确定位到具体单元格', () => {
  const content = [
    '# 矩阵检查',
    '| DP \\ FR | FR-01 | FR-02 | FR-03 |',
    '| --- | --- | --- | --- |',
    '| DP-01 | x |   | 1 |',
    '| DP-02 || ? | yes |',
  ].join('\r\n');

  const findings = scanDesignMatrices([
    { file: 'skills/demo/SKILL.md', content },
  ]);

  assert.equal(findings.length, 5);
  for (const finding of findings) {
    assertFindingShape(finding);
    assert.equal(finding.ruleId, 'design-matrix-invalid-cell');
    assert.equal(finding.file, 'skills/demo/SKILL.md');
  }

  // line 4: "| DP-01 | x |   | 1 |"
  // 1-based cols: 1='|', 9='|', 11='x', 13='|', 14=' ', 17='|', 19='1'
  assert.deepEqual(
    findings.map((f) => ({ line: f.line, column: f.column })),
    [
      { line: 4, column: 11 }, // x
      { line: 4, column: 14 }, // 纯空格空单元格起点
      { line: 4, column: 19 }, // 1
      { line: 5, column: 10 }, // || 紧邻空单元格起点
      { line: 5, column: 16 }, // yes
    ],
  );
});

test('超长无效单元格内容在 evidence 中截断，不泄露超长原文', () => {
  const longValue = 'INVALID_'.repeat(30);
  const content = [
    '| DP \\ FR | FR-01 |',
    '| --- | --- |',
    `| DP-01 | ${longValue} |`,
  ].join('\n');

  const findings = scanDesignMatrices([
    { file: 'skills/long/SKILL.md', content },
  ]);

  assert.equal(findings.length, 1);
  assertFindingShape(findings[0]);
  assert.equal(findings[0].ruleId, 'design-matrix-invalid-cell');
  assert.ok(findings[0].evidence.length < 120, 'evidence 必须保持精简有界');
  assert.ok(!findings[0].evidence.includes(longValue), 'evidence 不得泄露完整超长原文');
});

test('分隔行列数不等与 DP 数据行列数不等分别定位到对应结构行', () => {
  const content = [
    '| DP \\ FR | FR-01 | FR-02 |',
    '  | --- | --- |',
    '| DP-01 | X |',
    '| DP-02 | 0 | X | 0 |',
    '| DP-03 | X | 0 |',
  ].join('\n');

  const findings = scanDesignMatrices([
    { file: 'skills/mismatch/SKILL.md', content },
  ]);

  assert.equal(findings.length, 3);
  for (const finding of findings) {
    assertFindingShape(finding);
  }

  assert.equal(findings[0].ruleId, 'design-matrix-separator-column-mismatch');
  assert.equal(findings[0].line, 2);
  assert.equal(findings[0].column, 3); // 前导两个空格后的 '|'

  assert.equal(findings[1].ruleId, 'design-matrix-row-column-mismatch');
  assert.equal(findings[1].line, 3);
  assert.equal(findings[1].column, 1);

  assert.equal(findings[2].ruleId, 'design-matrix-row-column-mismatch');
  assert.equal(findings[2].line, 4);
  assert.equal(findings[2].column, 1);
});

test('缺少 DP 数据行（遇空行、正文或 EOF）报告错误并定位到分隔行', () => {
  const content = [
    '## 表一（后接空行）',
    '| DP \\ FR | FR-01 |',
    '| --- | --- |',
    '',
    '普通正文段落',
    '',
    '## 表二（位于文件末尾）',
    'DP \\ FR | FR-01 | FR-02',
    '--- | --- | ---',
  ].join('\n');

  const findings = scanDesignMatrices([
    { file: 'skills/no-dp/SKILL.md', content },
  ]);

  assert.equal(findings.length, 2);
  for (const finding of findings) {
    assertFindingShape(finding);
    assert.equal(finding.ruleId, 'design-matrix-missing-dp-rows');
  }

  assert.equal(findings[0].line, 3);
  assert.equal(findings[0].column, 1);
  assert.equal(findings[1].line, 9);
  assert.equal(findings[1].column, 1);
});

test('表头只有 DP \\ FR 而缺少 FR 列时报告结构错误', () => {
  const content = [
    '| DP \\ FR |',
    '| --- |',
    '| DP-01 |',
  ].join('\n');

  const findings = scanDesignMatrices([
    { file: 'skills/no-fr/SKILL.md', content },
  ]);

  assert.equal(findings.length, 1);
  assertFindingShape(findings[0]);
  assert.equal(findings[0].ruleId, 'design-matrix-missing-fr-columns');
  assert.equal(findings[0].line, 1);
  assert.equal(findings[0].column, 1);
});

test('普通表、非 DP \\ FR 表、Setext 标题和围栏代码块内表格均不误报', () => {
  const content = [
    '# 普通表格',
    '| 请求类型 | 默认路径 |',
    '| --- | --- |',
    '| 单点问题 | 精简流程 |',
    '',
    '# 行列颠倒的表（非 DP \\ FR）',
    '| FR \\ DP | DP-01 |',
    '| --- | --- |',
    '| FR-01 | invalid |',
    '',
    '# 正斜杠表（非 DP \\ FR）',
    '| DP / FR | FR-01 |',
    '| --- | --- |',
    '| DP-01 | bad |',
    '',
    '# 中文表头表（非 DP \\ FR）',
    '| 设计参数 \\\\ 功能需求 | FR-01 |',
    '| --- | --- |',
    '| DP-01 | bad |',
    '',
    '# Setext 标题不是表格',
    'DP \\ FR',
    '---',
    '',
    '# 普通行含管道符但无分隔行',
    '| DP \\ FR | FR-01 |',
    '普通文本行',
    '',
    '# 围栏代码块里的示例不解析为正文表格',
    '```markdown',
    '| DP \\ FR | FR-01 |',
    '| --- | --- |',
    '| DP-01 | INVALID |',
    '```',
    '',
    '~~~md',
    '| DP \\ FR | FR-01 |',
    '| --- | --- |',
    '~~~',
  ].join('\n');

  const findings = scanDesignMatrices([
    { file: 'docs/ordinary.md', content },
  ]);

  assert.deepEqual(findings, []);
});

test('多文件与同文件多矩阵扫描按输入顺序汇总且互不干扰', () => {
  const files = [
    {
      file: 'a/SKILL.md',
      content: [
        '| 普通列 | 值 |',
        '| --- | --- |',
        '| A | 123 |',
        '',
        '| DP \\ FR | FR-01 |',
        '| --- | --- |',
        '| DP-01 | bad |',
      ].join('\n'),
    },
    {
      file: 'b/SKILL.md',
      content: [
        '| DP \\ FR | FR-01 |',
        '| --- | --- |',
        '| DP-01 | X |',
        '',
        '| DP \\ FR | FR-01 |',
        '| --- | --- |',
      ].join('\n'),
    },
  ];

  const findings = scanDesignMatrices(files);
  assert.equal(findings.length, 2);
  assert.equal(findings[0].file, 'a/SKILL.md');
  assert.equal(findings[0].ruleId, 'design-matrix-invalid-cell');
  assert.equal(findings[0].line, 7);
  assert.equal(findings[0].column, 11);

  assert.equal(findings[1].file, 'b/SKILL.md');
  assert.equal(findings[1].ruleId, 'design-matrix-missing-dp-rows');
  assert.equal(findings[1].line, 6);
  assert.equal(findings[1].column, 1);
});

test('空输入列表返回空数组和详细空结果', () => {
  assert.deepEqual(scanDesignMatrices([]), []);
  assert.deepEqual(scanDesignMatricesDetailed([]), { findings: [], matrices: [] });
});

test('矩阵分类：已知下三角给出自下向上的 DP 顺序', () => {
  const result = classifyDesignMatrix({
    dpLabels: ['DP-1', 'DP-2', 'DP-3'],
    frLabels: ['FR-1', 'FR-2', 'FR-3'],
    rows: [['X', '0', '0'], ['X', 'X', '0'], ['0', 'X', 'X']],
  });
  assert.equal(result.status, 'lower-triangular');
  assert.deepEqual(result.adjustmentOrder, ['DP-3', 'DP-2', 'DP-1']);
  assert.ok(result.evidence.length > 0);
  assert.ok(result.limitations.length > 0);
});

test('矩阵分类：已知上三角给出自上向下的 DP 顺序', () => {
  const result = classifyDesignMatrix({
    dpLabels: ['DP-1', 'DP-2'],
    frLabels: ['FR-1', 'FR-2'],
    rows: [['X', 'X'], ['0', 'X']],
  });
  assert.equal(result.status, 'upper-triangular');
  assert.deepEqual(result.adjustmentOrder, ['DP-1', 'DP-2']);
});

test('矩阵分类：非方阵、未知关系和耦合分别显式分类且不宣称解耦', () => {
  const base = { dpLabels: ['DP-1', 'DP-2'], frLabels: ['FR-1', 'FR-2'] };
  assert.equal(classifyDesignMatrix({
    dpLabels: ['DP-1', 'DP-2'], frLabels: ['FR-1'], rows: [['X'], ['0']],
  }).status, 'non-square');
  const unknown = classifyDesignMatrix({ ...base, rows: [['X', '?'], ['0', 'X']] });
  assert.equal(unknown.status, 'unknown');
  assert.deepEqual(unknown.adjustmentOrder, []);
  assert.equal(classifyDesignMatrix({ ...base, rows: [['X', 'X'], ['X', 'X']] }).status, 'coupled');
});

test('矩阵分类：非法格式独立于结构类别', () => {
  assert.equal(classifyDesignMatrix({
    dpLabels: ['DP-1'], frLabels: ['FR-1'], rows: [['?bad']],
  }).status, 'invalid-format');
});

test('explicit DP \\ FR header without a separator reports missing format and preserves data rows', () => {
  const result = scanDesignMatricesDetailed([{
    file: 'docs/missing-separator.md',
    content: [
      '| DP \\ FR | FR-1 | FR-2 |',
      '',
      '| DP-1 | X | 0 |',
      '| DP-2 | X | X |',
    ].join('\n'),
  }]);
  assert.equal(result.matrices.length, 1);
  assert.equal(result.matrices[0].status, 'invalid-format');
  assert.deepEqual(result.matrices[0].dpLabels, ['DP-1', 'DP-2']);
  assert.deepEqual(result.matrices[0].rows, [['X', '0'], ['X', 'X']]);
  assert.equal(result.findings.length, 1);
  assertFindingShape(result.findings[0]);
  assert.equal(result.findings[0].ruleId, 'design-matrix-missing-separator');
  assert.equal(result.findings[0].line, 2);
});

test('ordinary text after a DP \\ FR-like row is not treated as a matrix without separator or DP rows', () => {
  const result = scanDesignMatricesDetailed([{
    file: 'docs/ordinary.md',
    content: [
      '| DP \\ FR | FR-1 |',
      '普通文本行',
      '',
      '| DP \\ FR | FR-1 |',
      '这是正文 | 仍然是正文',
      '',
      '| 普通表 | 值 |',
      '| --- | --- |',
      '| DP \\ FR | FR-1 |',
      '| DP-1 | X |',
    ].join('\n'),
  }]);
  assert.deepEqual(result.findings, []);
  assert.deepEqual(result.matrices, []);
});

test('完整 pipe 边界内的损坏 DP 行仍可报告，标签不要求以 DP 开头', () => {
  const { findings, matrices } = scanDesignMatricesDetailed([{
    file: 'docs/custom-labels.md',
    content: '| DP \\ FR | FR-1 |\n| 通知服务 | BAD |\n',
  }]);
  assert.deepEqual(matrices[0]?.dpLabels, ['通知服务']);
  assert.deepEqual(findings.map(({ ruleId }) => ruleId), [
    'design-matrix-missing-separator', 'design-matrix-invalid-cell',
  ]);
});

test('详细扫描保留损坏分隔行之后的证据，不吞掉相邻矩阵，旧门禁仍只报告原有问题', () => {
  const files = [{
    file: 'docs/adjacent.md',
    content: [
      '| DP \\ FR | FR-1 | FR-2 |',
      '| --- | --- | --- |',
      '| DP-1 | BAD | 0 |',
      '| DP \\ FR | FR-3 | FR-4 |',
      '| ::: | --- |',
      '| DP-3 | X | BAD |',
      '| DP-4 | X | X |',
      '',
      '| DP \\ FR | FR-5 |',
      '| --- |',
    ].join('\n'),
  }];

  const result = scanDesignMatricesDetailed(files);
  assert.deepEqual(result.matrices.map(({ line, status, rows }) => ({ line, status, rows })), [
    { line: 1, status: 'invalid-format', rows: [['BAD', '0']] },
    { line: 4, status: 'invalid-format', rows: [['X', 'BAD'], ['X', 'X']] },
    { line: 9, status: 'invalid-format', rows: [] },
  ]);
  assert.deepEqual(result.findings.map(({ ruleId, line }) => [ruleId, line]), [
    ['design-matrix-invalid-cell', 3],
    ['design-matrix-invalid-separator', 5],
    ['design-matrix-invalid-cell', 6],
    ['design-matrix-separator-column-mismatch', 10],
    ['design-matrix-missing-dp-rows', 10],
  ]);
  assert.match(result.findings[1].evidence, /:::/);

  assert.deepEqual(scanDesignMatrices(files).map(({ ruleId, line }) => [ruleId, line]), [
    ['design-matrix-invalid-cell', 3],
    ['design-matrix-invalid-cell', 4],
    ['design-matrix-invalid-cell', 4],
    ['design-matrix-row-column-mismatch', 5],
    ['design-matrix-invalid-cell', 6],
    ['design-matrix-separator-column-mismatch', 10],
    ['design-matrix-missing-dp-rows', 10],
  ]);
});

test('矩阵分类：完整对角矩阵无顺序依赖，缺失对角 X 不单独判为耦合', () => {
  const dpLabels = ['DP-1', 'DP-2'];
  const frLabels = ['FR-1', 'FR-2'];
  const diagonal = classifyDesignMatrix({ dpLabels, frLabels, rows: [['X', '0'], ['0', 'X']] });
  const incomplete = classifyDesignMatrix({ dpLabels, frLabels, rows: [['0', 'X'], ['0', 'X']] });
  assert.equal(diagonal.status, 'diagonal');
  assert.deepEqual(diagonal.adjustmentOrder, []);
  assert.equal(incomplete.status, 'incomplete-diagonal');
  assert.deepEqual(incomplete.adjustmentOrder, []);
});

test('detailed 扫描提供矩阵原始结构与分类，legacy API 保持 findings 数组', () => {
  const files = [{
    file: 'docs/sample.md',
    content: [
      '| DP \\ FR | FR-1 | FR-2 |',
      '| --- | --- | --- |',
      '| DP-1 | X | 0 |',
      '| DP-2 | X | X |',
    ].join('\n'),
  }];
  const detailed = scanDesignMatricesDetailed(files);
  assert.deepEqual(scanDesignMatrices(files), detailed.findings);
  assert.equal(detailed.matrices.length, 1);
  assert.equal(detailed.matrices[0].file, 'docs/sample.md');
  assert.equal(detailed.matrices[0].line, 1);
  assert.deepEqual(detailed.matrices[0].dpLabels, ['DP-1', 'DP-2']);
  assert.deepEqual(detailed.matrices[0].frLabels, ['FR-1', 'FR-2']);
  assert.deepEqual(detailed.matrices[0].rows, [['X', '0'], ['X', 'X']]);
  assert.equal(detailed.matrices[0].classification.status, 'lower-triangular');
});
