import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  collectWriteSkillRouteEvidence,
  writeSkillRoot,
} from './write-skill-route-evidence.mjs';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const trackedWriteSkillFiles = execFileSync('git', ['ls-files', '-z', '--', writeSkillRoot], {
  cwd: repositoryRoot,
  encoding: 'utf8',
}).split('\0').filter(Boolean);

function readRepositoryFile(relativePath) {
  return readFileSync(path.join(repositoryRoot, relativePath), 'utf8');
}

function fixture(filesByPath) {
  const files = [...filesByPath.keys()];
  return collectWriteSkillRouteEvidence(files, (relativePath) => filesByPath.get(relativePath));
}

test('real write-skill routes include root categories and intention-to-feature calls', () => {
  const evidence = collectWriteSkillRouteEvidence(trackedWriteSkillFiles, readRepositoryFile);

  assert.equal(evidence.nodes.has(`${writeSkillRoot}/SKILL.md`), true);
  assert.equal(evidence.nodes.has(`${writeSkillRoot}/feature-skills/模板类型判定/SKILL.md`), true);
  assert.equal(evidence.documents.has(`${writeSkillRoot}/SKILL.md`), true);
  assert.equal(evidence.documents.has(`${writeSkillRoot}/README.md`), true);
  assert.equal(evidence.documents.has(`${writeSkillRoot}/intention-skills/策略-新建skill/SKILL.md`), true);
  assert.equal(evidence.documents.has(`${writeSkillRoot}/intention-skills/策略-新建skill/README.md`), true);
  const rootTargets = new Set(evidence.edges
    .filter((edge) => edge.from === `${writeSkillRoot}/SKILL.md`)
    .map((edge) => edge.to));
  for (const route of [
    'intention-skills/策略-新建skill',
    'intention-skills/策略-升级旧skill',
    'intention-skills/迁移-主skill改造为agent',
    'intention-skills/迁移-拆分意图层与功能层',
    'intention-skills/主文档反空心化验收',
    'intention-skills/编排-skill质量迭代',
    'feature-skills/模板类型判定',
    'feature-skills/历史版本回填为few-shot',
    'feature-skills/主SKILL瘦身与下沉',
    'feature-skills/真实历史样本型模板-基于RED写before',
    'feature-skills/真实历史样本型模板-基于GREEN写after',
    'feature-skills/真实历史样本型模板-写mvp',
    'feature-skills/真实历史样本型模板-写snapshot',
    'feature-skills/references与evals补全',
    'feature-skills/Markdown格式规范收尾',
    'feature-skills/darwin质量评估与迭代',
    'feature-skills/Darwin-集成评估闭环',
  ]) {
    assert.equal(rootTargets.has(`${writeSkillRoot}/${route}/SKILL.md`), true, route);
  }
  assert.equal(evidence.edges.some((edge) => (
    edge.from === `${writeSkillRoot}/intention-skills/策略-新建skill/SKILL.md`
    && edge.to === `${writeSkillRoot}/feature-skills/模板类型判定/SKILL.md`
  )), true);
});

test('missing and external route candidates stay unresolved while non-calls stay out', () => {
  const rootSkill = `${writeSkillRoot}/SKILL.md`;
  const rootReadme = `${writeSkillRoot}/README.md`;
  const intentionIndex = `${writeSkillRoot}/intention-skills/README.md`;
  const featureIndex = `${writeSkillRoot}/feature-skills/README.md`;
  const intentionSkill = `${writeSkillRoot}/intention-skills/router/SKILL.md`;
  const intentionReadme = `${writeSkillRoot}/intention-skills/router/README.md`;
  const featureSkill = `${writeSkillRoot}/feature-skills/feature/SKILL.md`;
  const evidence = fixture(new Map([
    [rootSkill, [
      '# Router',
      '## 意图层路由',
      '- New task: [[intention-skills/router/SKILL.md]]',
      '## 背景',
      '- 相关能力见 [[feature-skills/feature/SKILL.md]]。',
      '- 不要调用 [[feature-skills/feature/SKILL.md]]。',
      '## 使用示例',
      '- 调用 [[feature-skills/feature/SKILL.md]]。',
      '```md',
      '- 调用 [[feature-skills/feature/SKILL.md]]。',
      '```',
      '<!-- 调用 [[feature-skills/feature/SKILL.md]]。 -->',
    ].join('\n')],
    [rootReadme, '# Background\n- Related: [[intention-skills/router/SKILL.md]]'],
    [intentionIndex, '# intention-skills\n- router: [[router/SKILL.md]]'],
    [featureIndex, '# Feature routing\n- Dispatch [[feature-skills/feature/SKILL.md]]'],
    [intentionSkill, [
      '# Router intention',
      '## 常用配套',
      '- [[../../feature-skills/missing/SKILL.md]]',
      '- Invoke [external skill](https://example.com/skills/external).',
      '- 进入 template/few-shots 后补充案例。',
      '## 使用示例',
      '- 调用 [[../../feature-skills/missing/SKILL.md]]。',
    ].join('\n')],
    [intentionReadme, '# Router\n- Related files: [[../../feature-skills/feature/SKILL.md]]'],
    [featureSkill, [
      '# Feature',
       '## 边界',
       '- 如果入口分类缺失，返回 [[../../SKILL.md]]。',
       '- 不要返回 [[../../SKILL.md]]。',
       '- 不要返回 [[../../SKILL.md]]；如果缺少职责判断，转到 [[../../intention-skills/router/SKILL.md]]。',
       '- router 是手动调用入口，仅在文档中介绍。',
       '- 调用 [[../../intention-skills/ROUTER/SKILL.md]]。',
    ].join('\n')],
  ]));

  assert.deepEqual(evidence.edges.map(({ from, to, line }) => ({ from, to, line })), [
    { from: rootSkill, to: intentionSkill, line: 3 },
    { from: rootSkill, to: featureSkill, line: 2 },
    { from: featureSkill, to: rootSkill, line: 3 },
    { from: featureSkill, to: intentionSkill, line: 5 },
  ]);
  assert.deepEqual(evidence.unresolved.map(({ from, line }) => ({ from, line })), [
    { from: featureSkill, line: 7 },
    { from: intentionSkill, line: 3 },
    { from: intentionSkill, line: 4 },
  ]);
  assert.match(evidence.unresolved[0].reason, /ROUTER/);
  assert.match(evidence.unresolved[1].reason, /missing/);
  assert.match(evidence.unresolved[2].reason, /external/);
  assert.equal(evidence.documents.has(intentionIndex), false);
  assert.equal(evidence.documents.has(featureIndex), true);
  assert.equal(evidence.documents.has(intentionReadme), true);
});
