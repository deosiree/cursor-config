import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

const genericDocuments = [
  'agent-skills/muti-agents/SKILL.md',
  'agent-skills/muti-agents/README.md',
  'agent-skills/muti-agents/intention-skills/选择-多Agent协作方案/SKILL.md',
  'agent-skills/muti-agents/intention-skills/选择-多Agent协作方案/README.md',
  'agent-skills/muti-agents/intention-skills/识别-当前Agent与适配决策/SKILL.md',
  'agent-skills/muti-agents/intention-skills/识别-当前Agent与适配决策/README.md',
  'agent-skills/muti-agents/feature-skills/沉淀-新协作方案/SKILL.md',
  'agent-skills/muti-agents/feature-skills/沉淀-新协作方案/README.md',
  'agent-skills/muti-agents/references/scheme-authoring-guide.md',
  'agent-skills/muti-agents/references/agent-adapter-spec.md',
  'agent-skills/muti-agents/assets/阶段交接与门禁清单.md',
  'agent-skills/muti-agents/template/mvp/agent-check-record.md',
];

const adapterMechanics = /schemes-registry|delegate[-_]t3|delegate-to-luna|T3_ACP|ACP MCP/iu;

test('generic orchestration documents do not require T3 adapter mechanics', () => {
  for (const relativePath of genericDocuments) {
    const contents = readFileSync(resolve(relativePath), 'utf8');
    assert.doesNotMatch(contents, adapterMechanics, relativePath);
  }
});

test('the optional T3 adapter remains discoverable from the main entry points', () => {
  const adapterReadme = 'feature-skills/执行-T3Code分模型委派/README.md';
  const adapterSkill = 'feature-skills/执行-T3Code分模型委派/SKILL.md';
  const readme = readFileSync(resolve('agent-skills/muti-agents/README.md'), 'utf8');
  const skill = readFileSync(resolve('agent-skills/muti-agents/SKILL.md'), 'utf8');

  assert.ok(readme.includes(adapterReadme), 'README should expose the T3 adapter');
  assert.ok(skill.includes(adapterSkill), 'SKILL should expose the T3 adapter');
});
