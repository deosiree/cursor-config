import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

import {
  DEFAULT_BASELINE_REL_PATH,
  FORBIDDEN_PHRASES,
  MAX_EVIDENCE_LENGTH,
  computeFindingId,
  detectOrphanShells,
  evaluateBaseline,
  formatCliReport,
  formatGithubAnnotations,
  formatGithubSummary,
  isActiveSkillPath,
  parseReadmeSkillRoots,
  runAxiomaticCheck,
  runCli,
  sanitizeEvidence,
  scanForbiddenPhrases,
  serializeBaseline,
} from './axiomatic-design-check.mjs';

const SAMPLE_README = `# 通用 AI Skills 库

## 目录

| 分类 | 内容 |
| --- | --- |
| \`agent-skills/\`、\`common-skills/\` | 通用协作与跨项目复用技能 |
| \`debug-or-review-skills/\`、\`dev-skills/\`、\`git-skills/\`、\`test-skills/\` | 调试、开发、Git 与测试工作流 |
| \`darwin-skill/\` | 技能质量评估与迭代 |
| \`docs/\`、\`scripts/\`、\`specs/\` | 文档、维护脚本与规格资料 |

## 使用
`;

function createTempRepo(files, { readme = SAMPLE_README } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'axiomatic-check-test-'));
  const allFiles = { 'README.md': readme, ...files };
  for (const [rel, content] of Object.entries(allFiles)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
  return dir;
}

function cleanupDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

test('parseReadmeSkillRoots parses skill roots from README and excludes non-skill directories', () => {
  const roots = parseReadmeSkillRoots(SAMPLE_README);
  assert.deepEqual(roots, [
    'agent-skills',
    'common-skills',
    'debug-or-review-skills',
    'dev-skills',
    'git-skills',
    'test-skills',
    'darwin-skill',
  ]);
  assert.equal(roots.includes('docs'), false);
  assert.equal(roots.includes('scripts'), false);
  assert.equal(roots.includes('specs'), false);
});

test('parseReadmeSkillRoots supports "## 内容导航" 3-column linked inventory and excludes docs/specs/scripts/reports', () => {
  const navReadme = `# 通用 AI Skills 库

## 内容导航

| 主题 | 适合查找 | 目录 |
| --- | --- | --- |
| 通用协作与复用能力 | 任务分析与工作流 | [\`agent-skills/\`](agent-skills/)、[\`common-skills/\`](common-skills/) |
| 开发与交付 | 开发与 IDE 工作流 | [\`debug-or-review-skills/\`](debug-or-review-skills/)、[\`dev-skills/\`](dev-skills/)、[\`git-skills/\`](git-skills/)、[\`test-skills/\`](test-skills/)、[\`harness-skills/\`](harness-skills/)、[\`IDE-skill/\`](IDE-skill/) |
| 技术栈与项目领域 | 领域相关技能 | [\`go-skills/\`](go-skills/)、[\`vue-skills/\`](vue-skills/)、[\`nebula-skills/\`](nebula-skills/)、[\`proj-skills/\`](proj-skills/)、[\`translateTool-skills/\`](translateTool-skills/) |
| 文档、格式与内容 | 角色与系统能力 | [\`html-skills/\`](html-skills/)、[\`md-skills/\`](md-skills/)、[\`role-skills/\`](role-skills/)、[\`system-skills/\`](system-skills/) |
| 评估与仓库资料 | Skill 质量评估，以及维护文档、规格和脚本 | [\`darwin-skill/\`](darwin-skill/)、[\`docs/\`](docs/)、[\`specs/\`](specs/)、[\`scripts/\`](scripts/)、[\`reports/\`](reports/) |
`;
  const roots = parseReadmeSkillRoots(navReadme);
  assert.equal(roots.length, 18);
  assert.equal(roots.includes('darwin-skill'), true);
  assert.equal(roots.includes('IDE-skill'), true);
  for (const excluded of ['docs', 'specs', 'scripts', 'reports']) {
    assert.equal(roots.includes(excluded), false, `不应包含非 Skill 目录 ${excluded}`);
  }
});

test('parseReadmeSkillRoots throws when README directory inventory is missing', () => {
  assert.throws(() => parseReadmeSkillRoots('# Empty Repo\n\nNo table here.\n'), /README/i);
});

test('isActiveSkillPath enforces README inventory and excludes non-active paths and detector tests', () => {
  const roots = ['agent-skills', 'git-skills', 'test-skills', 'darwin-skill'];

  // Active skill paths
  assert.equal(isActiveSkillPath('darwin-skill/SKILL.md', roots), true);
  assert.equal(isActiveSkillPath('git-skills/issue-pr-loop/SKILL.md', roots), true);
  assert.equal(
    isActiveSkillPath('git-skills/issue-pr-loop/feature-skills/需求分析与公理设计/SKILL.md', roots),
    true,
  );
  assert.equal(
    isActiveSkillPath('test-skills/输出csv的测试用例/intention-skills/基于源码+口述生成/SKILL.md', roots),
    true,
  );

  // Excluded: outside README skill inventory (including detector/tests & reserved .cursor/.agents)
  assert.equal(isActiveSkillPath('scripts/axiomatic-design-check.mjs', roots), false);
  assert.equal(isActiveSkillPath('scripts/axiomatic-design-check.test.mjs', roots), false);
  assert.equal(isActiveSkillPath('scripts/SKILL.md', roots), false);
  assert.equal(isActiveSkillPath('docs/SKILL.md', roots), false);
  assert.equal(isActiveSkillPath('specs/002-axiomatic-design-analysis/SKILL.md', roots), false);
  assert.equal(isActiveSkillPath('.cursor/skills/speckit-plan/SKILL.md', roots), false);
  assert.equal(isActiveSkillPath('.agents/skills/speckit-plan/SKILL.md', roots), false);

  // Excluded: non-SKILL.md files inside skill roots
  assert.equal(isActiveSkillPath('git-skills/issue-pr-loop/README.md', roots), false);
  assert.equal(isActiveSkillPath('agent-skills/write-skill/gen-README-SKILL.md', roots), false);

  // Excluded: non-active assets/templates/examples/references/evals/node_modules inside skill roots
  assert.equal(
    isActiveSkillPath('agent-skills/write-skill/assets/few-shot-example/SKILL.md', roots),
    false,
  );
  assert.equal(
    isActiveSkillPath('agent-skills/write-skill/template/before/SKILL.md', roots),
    false,
  );
  assert.equal(
    isActiveSkillPath('agent-skills/write-skill/examples/demo/SKILL.md', roots),
    false,
  );
  assert.equal(
    isActiveSkillPath('git-skills/issue-pr-loop/references/upstream/foo/SKILL.md', roots),
    false,
  );
  assert.equal(
    isActiveSkillPath('agent-skills/foo/node_modules/pkg/SKILL.md', roots),
    false,
  );
});

test('scanForbiddenPhrases detects all six phrases across frontmatter, body, and code blocks with accurate locations', () => {
  assert.deepEqual(FORBIDDEN_PHRASES, [
    '已退役',
    '已迁移',
    '原套件定位',
    '不再定义',
    '承接原',
    '已内化',
  ]);

  const content = [
    '---',
    'name: demo',
    'description: "[已退役] 旧入口"',
    '---',
    '# Demo Skill',
    '本能力已迁移至新目录，且已迁移到主仓。',
    '原套件定位说明与不再定义旧规则。',
    '```md',
    '承接原流程并已内化为内置步骤',
    '```',
  ].join('\n');

  const findings = scanForbiddenPhrases([
    { file: 'git-skills/demo/SKILL.md', content },
  ]);

  // 7 hits total: 已退役(1), 已迁移(2 on same line), 原套件定位(1), 不再定义(1), 承接原(1), 已内化(1)
  assert.equal(findings.length, 7);

  const byPhrase = new Map();
  for (const f of findings) {
    assert.equal(f.ruleId, 'deprecated-phrase');
    assert.equal(f.file, 'git-skills/demo/SKILL.md');
    assert.equal(f.targetType, 'file');
    assert.equal(f.basename, 'SKILL.md');
    assert.equal(f.directory, 'git-skills/demo');
    assert.equal(typeof f.id, 'string');
    assert.ok(f.id.length > 0);
    assert.equal(typeof f.line, 'number');
    assert.equal(typeof f.column, 'number');
    assert.ok(f.detail.includes(f.phrase));
    assert.ok(f.suggestion.length > 0);
    assert.ok(f.evidence.includes(f.phrase));
    if (!byPhrase.has(f.phrase)) byPhrase.set(f.phrase, []);
    byPhrase.get(f.phrase).push(f);
  }

  // Frontmatter hit on line 3
  assert.equal(byPhrase.get('已退役')[0].line, 3);
  assert.equal(byPhrase.get('已退役')[0].column, 'description: "['.length + 1);

  // Two hits of 已迁移 on line 6 with distinct columns and distinct stable IDs
  const migrated = byPhrase.get('已迁移');
  assert.equal(migrated.length, 2);
  assert.equal(migrated[0].line, 6);
  assert.equal(migrated[1].line, 6);
  assert.ok(migrated[1].column > migrated[0].column);
  assert.notEqual(migrated[0].id, migrated[1].id);

  // Remaining four phrases
  assert.equal(byPhrase.get('原套件定位')[0].line, 7);
  assert.equal(byPhrase.get('不再定义')[0].line, 7);
  assert.equal(byPhrase.get('承接原')[0].line, 9);
  assert.equal(byPhrase.get('已内化')[0].line, 9);
});

test('detectOrphanShells flags directories missing active SKILL.md that still retain tracked files', () => {
  const skillRoots = ['common-skills', 'git-skills', 'test-skills', 'darwin-skill'];
  const trackedFiles = [
    // Active root skill with supporting subdirs -> NOT orphan
    'darwin-skill/SKILL.md',
    'darwin-skill/docs/index.html',
    'darwin-skill/scripts/screenshot.mjs',
    'darwin-skill/evals/evals.json',

    // Top-level orphan shell (SKILL.md removed, README.md & ref left behind) -> ORPHAN
    'common-skills/wiki-skills/README.md',
    'common-skills/wiki-skills/references/guide.md',

    // Top-level infra dir under skillRoot -> NOT orphan
    'common-skills/evals/evals.json',
    'common-skills/references/setup.md',

    // Active parent skill with an orphan sub-skill under intention-skills -> sub-skill ORPHAN
    'test-skills/csv-cases/SKILL.md',
    'test-skills/csv-cases/intention-skills/active-sub/SKILL.md',
    'test-skills/csv-cases/intention-skills/removed-sub/README.md',
    'test-skills/csv-cases/intention-skills/removed-sub/evals/cases.json',

    // Active skill removed, leaving only a non-active assets few-shot SKILL.md -> ORPHAN
    'git-skills/legacy-tool/assets/few-shot-example/SKILL.md',
    'git-skills/legacy-tool/README.md',

    // Sibling grouping directory: active sibling exists, deleted sibling retains README.md -> ORPHAN
    'common-skills/browser-group/tool-a/SKILL.md',
    'common-skills/browser-group/tool-b/README.md',

    // Submodule-style sub-skill containing nested .claude/skills/.../SKILL.md -> NOT orphan
    'common-skills/obsidian-skills/SKILL.md',
    'common-skills/obsidian-skills/feature-skills/vault-pack/.claude/skills/lint/SKILL.md',

    // Outside README skill roots -> NOT orphan
    'docs/guide.md',
    'scripts/axiomatic-design-check.mjs',
  ];

  const findings = detectOrphanShells(trackedFiles, skillRoots);
  const orphanDirs = findings.map((f) => f.directory).sort();

  assert.deepEqual(orphanDirs, [
    'common-skills/browser-group/tool-b',
    'common-skills/wiki-skills',
    'git-skills/legacy-tool',
    'test-skills/csv-cases/intention-skills/removed-sub',
  ]);

  const wikiFinding = findings.find((f) => f.directory === 'common-skills/wiki-skills');
  assert.equal(wikiFinding.ruleId, 'orphan-skill-shell');
  assert.equal(wikiFinding.file, 'common-skills/wiki-skills');
  assert.equal(wikiFinding.targetType, 'directory');
  assert.equal(wikiFinding.basename, 'wiki-skills');
  assert.equal(wikiFinding.line, null);
  assert.equal(wikiFinding.column, null);
  assert.equal(wikiFinding.trackedFileCount, 2);
  assert.deepEqual(wikiFinding.trackedFiles, [
    'common-skills/wiki-skills/README.md',
    'common-skills/wiki-skills/references/guide.md',
  ]);
  assert.equal(wikiFinding.id, 'orphan-skill-shell:common-skills/wiki-skills');
  assert.ok(wikiFinding.suggestion.includes('git rm -r'));
});

test('stable finding IDs are invariant to line-number shifts for both phrase and matrix findings', () => {
  const baseContent = [
    '# Skill',
    '这一能力已迁移到新方案。',
    '',
    '| DP \\\\ FR | FR-01 |',
    '| --- | --- |',
    '| DP-01 | INVALID |',
  ].join('\n');

  const shiftedContent = ['\n'.repeat(12), '<!-- extra header comment -->\n', baseContent].join('');

  const [phraseA] = scanForbiddenPhrases([{ file: 'git-skills/a/SKILL.md', content: baseContent }]);
  const [phraseB] = scanForbiddenPhrases([{ file: 'git-skills/a/SKILL.md', content: shiftedContent }]);

  assert.notEqual(phraseA.line, phraseB.line);
  assert.equal(phraseA.id, phraseB.id);

  const matrixA = {
    ruleId: 'axiomatic-matrix-invalid-cell',
    file: 'git-skills/a/SKILL.md',
    line: 6,
    column: 11,
    detail: 'line 6: invalid matrix cell value "INVALID"',
    suggestion: 'Use X, 0, or ?',
    evidence: '| DP-01 | INVALID |',
  };
  const matrixB = {
    ...matrixA,
    line: 20,
    detail: 'line 20: invalid matrix cell value "INVALID"',
  };

  assert.equal(computeFindingId(matrixA), computeFindingId(matrixB));
});

test('evaluateBaseline enforces exact subset semantics: resolved passes, new fails even when total count is unchanged', () => {
  const findingOld1 = {
    id: 'deprecated-phrase:git-skills/a/SKILL.md:已退役:111111111111#1',
    ruleId: 'deprecated-phrase',
    file: 'git-skills/a/SKILL.md',
    detail: 'old 1',
  };
  const findingOld2 = {
    id: 'orphan-skill-shell:common-skills/old',
    ruleId: 'orphan-skill-shell',
    file: 'common-skills/old',
    detail: 'old 2',
  };
  const findingNew = {
    id: 'deprecated-phrase:git-skills/b/SKILL.md:已迁移:222222222222#1',
    ruleId: 'deprecated-phrase',
    file: 'git-skills/b/SKILL.md',
    detail: 'new 1',
  };

  const baseline = JSON.parse(serializeBaseline([findingOld1, findingOld2]));
  assert.equal(baseline.version, 1);
  assert.equal(baseline.entries.length, 2);
  // Ensure baseline does not persist line numbers or raw evidence
  for (const entry of baseline.entries) {
    assert.equal('line' in entry, false);
    assert.equal('column' in entry, false);
    assert.equal('evidence' in entry, false);
  }

  // 1. Exact match -> PASS
  const exact = evaluateBaseline([findingOld1, findingOld2], baseline);
  assert.equal(exact.passed, true);
  assert.equal(exact.newFindings.length, 0);
  assert.equal(exact.baselinedFindings.length, 2);
  assert.equal(exact.resolvedBaselineIds.length, 0);

  // 2. Baseline shrinks (one resolved) -> PASS, resolved entry disappears automatically
  const reduced = evaluateBaseline([findingOld1], baseline);
  assert.equal(reduced.passed, true);
  assert.equal(reduced.newFindings.length, 0);
  assert.equal(reduced.baselinedFindings.length, 1);
  assert.deepEqual(reduced.resolvedBaselineIds, [findingOld2.id]);
  const updatedBaseline = JSON.parse(serializeBaseline([findingOld1]));
  assert.deepEqual(
    updatedBaseline.entries.map((e) => e.id),
    [findingOld1.id],
  );

  // 3. New finding added -> FAIL
  const added = evaluateBaseline([findingOld1, findingOld2, findingNew], baseline);
  assert.equal(added.passed, false);
  assert.deepEqual(
    added.newFindings.map((f) => f.id),
    [findingNew.id],
  );

  // 4. Total count UNCHANGED (resolved old2, introduced new) -> MUST FAIL
  const swapped = evaluateBaseline([findingOld1, findingNew], baseline);
  assert.equal(swapped.passed, false);
  assert.equal(swapped.newFindings.length, 1);
  assert.equal(swapped.newFindings[0].id, findingNew.id);
  assert.deepEqual(swapped.resolvedBaselineIds, [findingOld2.id]);
});

test('runAxiomaticCheck integrates README scope, git ls-files orphan detection, matrix scanner, and baseline end-to-end', () => {
  const repoDir = createTempRepo({
    'git-skills/active-ok/SKILL.md': '# Active OK\nNormal content.\n',
    'git-skills/legacy-phrase/SKILL.md': '# Legacy\n此技能已内化到核心流程。\n',
    'git-skills/deleted-skill/SKILL.md': '# To be deleted\n',
    'git-skills/deleted-skill/README.md': '# Leftover readme\n',
    // Untracked-only folder should not be flagged as tracked orphan
    'git-skills/untracked-only/README.md': '# Untracked\n',
    // Non-active paths containing forbidden phrases must be ignored
    'docs/notes.md': '已退役 已迁移 原套件定位',
    'scripts/axiomatic-design-check.test.mjs': '// 已退役 已迁移',
    'git-skills/active-ok/assets/few-shot-example/SKILL.md': '示例：已退役',
  });

  try {
    execFileSync('git', ['init'], { cwd: repoDir, stdio: 'ignore' });
    execFileSync(
      'git',
      [
        'add',
        'README.md',
        'git-skills/active-ok/SKILL.md',
        'git-skills/active-ok/assets/few-shot-example/SKILL.md',
        'git-skills/legacy-phrase/SKILL.md',
        'git-skills/deleted-skill/SKILL.md',
        'git-skills/deleted-skill/README.md',
        'docs/notes.md',
        'scripts/axiomatic-design-check.test.mjs',
      ],
      { cwd: repoDir, stdio: 'ignore' },
    );
    // Remove SKILL.md via git rm -f, leaving tracked README.md behind as orphan shell
    execFileSync('git', ['rm', '-f', 'git-skills/deleted-skill/SKILL.md'], {
      cwd: repoDir,
      stdio: 'ignore',
    });

    const receivedMatrixInputs = [];
    const stubMatrixScanner = (files) => {
      receivedMatrixInputs.push(...files);
      return [
        {
          ruleId: 'axiomatic-matrix-invalid-cell',
          file: 'git-skills/active-ok/SKILL.md',
          line: 2,
          column: 5,
          detail: 'invalid cell value "Y"',
          suggestion: 'Use X, 0, or ?',
          evidence: '| DP-01 | Y |',
        },
      ];
    };

    const result = runAxiomaticCheck({
      rootDir: repoDir,
      matrixScanner: stubMatrixScanner,
    });

    // Active SKILL.md files and tracked non-excluded Markdown files are passed to matrix scanner
    assert.deepEqual(
      receivedMatrixInputs.map((x) => x.file).sort(),
      [
        'README.md',
        'docs/notes.md',
        'git-skills/active-ok/SKILL.md',
        'git-skills/deleted-skill/README.md',
        'git-skills/legacy-phrase/SKILL.md',
      ],
    );
    assert.equal(result.activeSkillFiles.length, 2);

    // Expect 3 findings: 1 deprecated-phrase + 1 orphan-skill-shell + 1 matrix finding
    assert.equal(result.passed, false);
    assert.equal(result.findings.length, 3);
    assert.deepEqual(
      result.findings.map((f) => f.ruleId).sort(),
      ['axiomatic-matrix-invalid-cell', 'deprecated-phrase', 'orphan-skill-shell'],
    );

    // Write baseline and re-run -> should PASS
    const baselinePath = path.join(repoDir, DEFAULT_BASELINE_REL_PATH);
    fs.mkdirSync(path.dirname(baselinePath), { recursive: true });
    fs.writeFileSync(baselinePath, serializeBaseline(result.findings), 'utf8');

    const passResult = runAxiomaticCheck({
      rootDir: repoDir,
      matrixScanner: stubMatrixScanner,
    });
    assert.equal(passResult.passed, true);
    assert.equal(passResult.newFindings.length, 0);
    assert.equal(passResult.baselinedFindings.length, 3);
  } finally {
    cleanupDir(repoDir);
  }
});

test('diagnostics, GitHub annotations, and summary truncate overly long source text and handle directory findings cleanly', () => {
  const secretLongPrefix = 'A'.repeat(400);
  const secretLongSuffix = 'Z'.repeat(400);
  const longLine = `${secretLongPrefix} 这里标注已退役请处理 ${secretLongSuffix}`;

  const [phraseFinding] = scanForbiddenPhrases([
    { file: 'git-skills/long/SKILL.md', content: longLine },
  ]);

  assert.ok(phraseFinding.evidence.length <= MAX_EVIDENCE_LENGTH);
  assert.ok(phraseFinding.evidence.includes('这里标注已退役请处理'));
  assert.equal(phraseFinding.evidence.includes('A'.repeat(150)), false);
  assert.equal(phraseFinding.evidence.includes('Z'.repeat(150)), false);

  // Also verify tail-end hit preserves phrase in GitHub annotation
  const [tailHit] = scanForbiddenPhrases([
    { file: 'git-skills/tail/SKILL.md', content: `${'B'.repeat(200)} | ✅ 已迁移 |` },
  ]);
  const [tailAnnotation] = formatGithubAnnotations({ newFindings: [tailHit] });
  assert.ok(tailAnnotation.includes('已迁移'));
  assert.equal(tailAnnotation.includes('B'.repeat(100)), false);

  // Also test sanitizeEvidence directly on multi-line huge payload
  const sanitized = sanitizeEvidence(`line1\n${'X'.repeat(500)}\nline3`);
  assert.ok(sanitized.length <= MAX_EVIDENCE_LENGTH);
  assert.equal(sanitized.includes('\n'), false);

  const [orphanFinding] = detectOrphanShells(
    ['common-skills/orphan-dir/README.md'],
    ['common-skills'],
  );

  const mockResult = {
    passed: false,
    skillRoots: ['common-skills', 'git-skills'],
    activeSkillFiles: ['git-skills/long/SKILL.md'],
    trackedFileCount: 2,
    baselinePath: DEFAULT_BASELINE_REL_PATH,
    baselineExists: true,
    findings: [phraseFinding, orphanFinding],
    newFindings: [phraseFinding, orphanFinding],
    baselinedFindings: [],
    resolvedBaselineIds: ['deprecated-phrase:git-skills/fixed/SKILL.md:已迁移:abcdef012345#1'],
  };

  // CLI report
  const cliText = formatCliReport(mockResult);
  assert.ok(cliText.includes('FAIL'));
  assert.ok(cliText.includes('L1'));
  assert.ok(cliText.includes('不证明'));
  assert.ok(cliText.includes('git-skills/long/SKILL.md:1:'));
  assert.ok(cliText.includes('common-skills/orphan-dir'));
  assert.ok(cliText.includes('git rm -r'));
  assert.equal(cliText.includes('A'.repeat(150)), false);
  assert.equal(cliText.includes('Z'.repeat(150)), false);

  // GitHub annotations
  const annotations = formatGithubAnnotations(mockResult);
  assert.equal(annotations.length, 2);
  assert.match(annotations[0], /^::error file=git-skills\/long\/SKILL\.md,line=1,col=\d+,title=deprecated-phrase::/);
  assert.equal(annotations[0].includes('A'.repeat(150)), false);
  // Directory-level finding omits fake line/col
  assert.match(annotations[1], /^::error file=common-skills\/orphan-dir,title=orphan-skill-shell::/);
  assert.equal(annotations[1].includes('line='), false);

  // GitHub summary
  const summary = formatGithubSummary(mockResult);
  assert.ok(summary.includes('## Axiomatic Design Check'));
  assert.ok(summary.includes('L1'));
  assert.ok(summary.includes('不证明'));
  assert.ok(summary.includes('deprecated-phrase'));
  assert.ok(summary.includes('orphan-skill-shell'));
  assert.ok(summary.includes('已解决'));
  assert.equal(summary.includes('A'.repeat(150)), false);
  assert.equal(summary.includes('Z'.repeat(150)), false);
});

test('runAxiomaticCheck uses real matrix scanner across active SKILL.md and docs/specs without phrase false positives', () => {
  const repoDir = createTempRepo({
    'git-skills/valid/SKILL.md': [
      '# Valid Skill',
      '| DP \\\\ FR | FR-01 |',
      '| --- | --- |',
      '| DP-01 | X |',
    ].join('\n'),
    'docs/plan.md': [
      '# Plan（包含已退役字样但属于 docs，不触发短语检查）',
      '| DP \\\\ FR | FR-01 | FR-02 |',
      '| --- | --- | --- |',
      '| DP-01 | X |  |',
    ].join('\n'),
  });

  try {
    execFileSync('git', ['init'], { cwd: repoDir, stdio: 'ignore' });
    execFileSync('git', ['add', 'README.md', 'git-skills/valid/SKILL.md', 'docs/plan.md'], {
      cwd: repoDir,
      stdio: 'ignore',
    });

    const result = runAxiomaticCheck({ rootDir: repoDir });
    assert.equal(result.passed, false);
    assert.equal(result.findings.length, 1);
    assert.equal(result.findings[0].ruleId, 'design-matrix-invalid-cell');
    assert.equal(result.findings[0].file, 'docs/plan.md');
    assert.equal(result.findings[0].line, 4);
  } finally {
    cleanupDir(repoDir);
  }
});

test('full-scan summary renders matrix classification, visible cells, and DP adjustment order', () => {
  const matrix = [
    '| DP \\ FR | FR-01 | FR-02 |',
    '| --- | --- | --- |',
    '| DP-01 | X | 0 |',
    '| DP-02 | X | X |',
  ].join('\n');
  const repoDir = createTempRepo({ 'docs/lower-triangular.md': `${matrix}\n` });
  try {
    execFileSync('git', ['init'], { cwd: repoDir, stdio: 'ignore' });
    execFileSync('git', ['add', 'README.md', 'docs/lower-triangular.md'], { cwd: repoDir, stdio: 'ignore' });
    const result = runAxiomaticCheck({ rootDir: repoDir, fullScan: true });
    const summary = formatGithubSummary(result);
    assert.match(summary, /下三角/);
    assert.match(summary, /DP-02.*DP-01/);
    assert.match(summary, /FR-01.*FR-02/);
    assert.match(summary, /\| DP-01 \| X \| 0 \|/);
    assert.match(summary, /不证明 FR\/DP 的业务语义/);
  } finally {
    cleanupDir(repoDir);
  }
});

test('full-scan reports structural issues with evidence and does not change the baseline gate', () => {
  const badCellFile = `docs/${'nested-directory/'.repeat(7)}bad-cell.md`;
  const repoDir = createTempRepo({
    'docs/coupled.md': '| DP \\ FR | FR-1 | FR-2 |\n| --- | --- | --- |\n| DP-1 | X | X |\n| DP-2 | X | X |\n',
    'docs/unknown.md': '| DP \\ FR | FR-1 |\n| --- | --- |\n| DP-1 | ? |\n',
    'docs/non-square.md': '| DP \\ FR | FR-1 | FR-2 |\n| --- | --- | --- |\n| DP-1 | X | 0 |\n',
    [badCellFile]: '| DP \\ FR | FR-1 |\n| --- | --- |\n| DP-1 | Y |\n',
    'docs/examples/out-of-scope.md': '| DP \\ FR | FR-1 |\n| --- | --- |\n| DP-1 | ? |\n',
  });
  const reportPath = path.join(repoDir, 'report.md');
  try {
    execFileSync('git', ['init'], { cwd: repoDir, stdio: 'ignore' });
    execFileSync('git', ['add', 'README.md', 'docs'], { cwd: repoDir, stdio: 'ignore' });
    const gate = runAxiomaticCheck({ rootDir: repoDir });
    assert.deepEqual(gate.newFindings.map(({ file }) => file), [badCellFile]);
    assert.equal(gate.passed, false);
    const withBaseline = runAxiomaticCheck({ rootDir: repoDir, baseline: { entries: gate.findings } });
    assert.equal(withBaseline.passed, true);

    const out = [];
    const code = runCli(['--root', repoDir, '--full-scan', '--summary-file', reportPath], {
      stdout: (text) => out.push(text), env: { GITHUB_ACTIONS: 'true' },
    });
    assert.equal(code, 0);
    const report = fs.readFileSync(reportPath, 'utf8');
    assert.match(report, /发现：4/);
    assert.match(report, /design-matrix-coupled.*docs\/coupled\.md:1.*重新设计/);
    assert.match(report, /design-matrix-unknown.*docs\/unknown\.md:1.*证据/);
    assert.match(report, /design-matrix-non-square.*docs\/non-square\.md:1.*DP=1.*补齐/);
    assert.ok(report.includes(`\`design-matrix-invalid-cell\` | \`${badCellFile}:3:`));
    assert.match(report, /排除.*examples/);
    assert.doesNotMatch(report, /out-of-scope\.md/);
    assert.ok(out.join('').includes(`::warning file=${badCellFile},line=3`));
    assert.doesNotMatch(out.join(''), /::error/);
  } finally {
    cleanupDir(repoDir);
  }
});

test('full-scan cannot write its findings into the existing baseline', () => {
  const repoDir = createTempRepo({ [DEFAULT_BASELINE_REL_PATH]: '{"version":1,"entries":[]}\n' });
  const err = [];
  try {
    const baselinePath = path.join(repoDir, DEFAULT_BASELINE_REL_PATH);
    const previousBaseline = fs.readFileSync(baselinePath, 'utf8');
    execFileSync('git', ['init'], { cwd: repoDir, stdio: 'ignore' });
    execFileSync('git', ['add', 'README.md', DEFAULT_BASELINE_REL_PATH], { cwd: repoDir, stdio: 'ignore' });
    const code = runCli(['--root', repoDir, '--full-scan', '--update-baseline'], {
      stdout() {}, stderr: (text) => err.push(text), env: {},
    });
    assert.equal(code, 2);
    assert.match(err.join(''), /--full-scan.*--update-baseline/);
    assert.equal(fs.readFileSync(baselinePath, 'utf8'), previousBaseline);
  } finally {
    cleanupDir(repoDir);
  }
});

test('full-scan execution errors fail without reporting a clean scan', (t) => {
  const repoDir = createTempRepo({ 'docs/matrix.md': '# matrix\n' });
  const out = [];
  const err = [];
  try {
    execFileSync('git', ['init'], { cwd: repoDir, stdio: 'ignore' });
    execFileSync('git', ['add', 'README.md', 'docs/matrix.md'], { cwd: repoDir, stdio: 'ignore' });
    const readFile = fs.readFileSync;
    t.mock.method(fs, 'readFileSync', (file, ...args) => {
      if (file === path.join(repoDir, 'docs/matrix.md')) throw new Error('无法读取矩阵文件');
      return readFile(file, ...args);
    });
    const code = runCli(['--root', repoDir, '--full-scan'], {
      stdout: (text) => out.push(text), stderr: (text) => err.push(text), env: {},
    });
    assert.equal(code, 2);
    assert.match(err.join(''), /扫描未完成/);
    assert.match(err.join(''), /docs\/matrix\.md.*无法读取矩阵文件/);
    assert.equal(out.join(''), '');
  } finally { cleanupDir(repoDir); }
});

test('full-scan cannot report completion when its requested report file cannot be written', () => {
  const repoDir = createTempRepo({});
  const out = [];
  const err = [];
  try {
    execFileSync('git', ['init'], { cwd: repoDir, stdio: 'ignore' });
    const code = runCli(['--root', repoDir, '--full-scan', '--summary-file', repoDir], {
      stdout: (text) => out.push(text), stderr: (text) => err.push(text), env: {},
    });
    assert.equal(code, 2);
    assert.match(err.join(''), /扫描未完成/);
    assert.equal(out.join(''), '');
  } finally {
    cleanupDir(repoDir);
  }
});

test('full-scan fails when a tracked Markdown file is missing from the working tree', () => {
  const file = 'docs/matrix.md';
  const repoDir = createTempRepo({ [file]: '# Matrix\n' });
  const summaryPath = path.join(repoDir, 'report.md');
  const out = [];
  const err = [];
  try {
    execFileSync('git', ['init'], { cwd: repoDir, stdio: 'ignore' });
    execFileSync('git', ['add', 'README.md', file], { cwd: repoDir, stdio: 'ignore' });
    fs.unlinkSync(path.join(repoDir, file));
    const code = runCli(['--root', repoDir, '--full-scan', '--summary-file', summaryPath], {
      stdout: (text) => out.push(text), stderr: (text) => err.push(text), env: {},
    });
    assert.equal(code, 2);
    assert.match(err.join(''), /扫描未完成：docs\/matrix\.md/);
    assert.equal(out.join(''), '');
    assert.equal(fs.existsSync(summaryPath), false);
  } finally {
    cleanupDir(repoDir);
  }
});

test('runCli writes summary file, emits annotations, updates baseline, and returns expected exit codes', () => {
  const repoDir = createTempRepo({
    'git-skills/sample/SKILL.md': '# Sample\n此方案不再定义旧接口。\n',
  });
  const summaryPath = path.join(repoDir, 'summary.md');

  try {
    execFileSync('git', ['init'], { cwd: repoDir, stdio: 'ignore' });
    execFileSync('git', ['add', 'README.md', 'git-skills/sample/SKILL.md'], {
      cwd: repoDir,
      stdio: 'ignore',
    });

    const out1 = [];
    const err1 = [];
    const code1 = runCli(
      ['--root', repoDir, '--github-annotations', '--summary-file', summaryPath],
      {
        stdout: (s) => out1.push(s),
        stderr: (s) => err1.push(s),
        env: {},
        matrixScanner: () => [],
      },
    );
    assert.equal(code1, 1);
    assert.ok(out1.join('').includes('::error file=git-skills/sample/SKILL.md'));
    assert.ok(fs.existsSync(summaryPath));
    assert.ok(fs.readFileSync(summaryPath, 'utf8').includes('不再定义'));

    // Update baseline via CLI
    const out2 = [];
    const code2 = runCli(['--root', repoDir, '--update-baseline'], {
      stdout: (s) => out2.push(s),
      stderr: () => {},
      env: {},
      matrixScanner: () => [],
    });
    assert.equal(code2, 0);
    assert.ok(fs.existsSync(path.join(repoDir, DEFAULT_BASELINE_REL_PATH)));

    // Subsequent run passes with exit code 0 and JSON format works
    const out3 = [];
    const code3 = runCli(['--root', repoDir, '--format', 'json'], {
      stdout: (s) => out3.push(s),
      stderr: () => {},
      env: {},
      matrixScanner: () => [],
    });
    assert.equal(code3, 0);
    const parsed = JSON.parse(out3.join(''));
    assert.equal(parsed.passed, true);
    assert.equal(parsed.baselinedFindings.length, 1);

    // Explicit missing custom baseline returns exit code 2
    const err4 = [];
    const code4 = runCli(['--root', repoDir, '--baseline', 'missing-baseline.json'], {
      stdout: () => {},
      stderr: (s) => err4.push(s),
      env: {},
      matrixScanner: () => [],
    });
    assert.equal(code4, 2);
    assert.ok(err4.join('').length > 0);
  } finally {
    cleanupDir(repoDir);
  }
});
