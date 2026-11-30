import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const legacyIntegration = ["cursor", "agent"].join("-");

function readJson(relativePath) {
  return JSON.parse(readFileSync(resolve(repoRoot, relativePath), "utf8"));
}

test("Spec Kit metadata defaults to the agent-neutral integration", () => {
  const integration = readJson(".specify/integration.json");
  const initOptions = readJson(".specify/init-options.json");

  assert.equal(integration.default_integration, "none");
  assert.equal(integration.integration, "none");
  assert.equal(initOptions.integration, "none");
  assert.ok(integration.installed_integrations.includes("none"));
});

test("uninstalled integration metadata is absent while existing skill files stay intact", () => {
  const integration = readJson(".specify/integration.json");
  const cursorManifest = resolve(
    repoRoot,
    ".specify/integrations",
    `${legacyIntegration}.manifest.json`
  );
  const existingSkills = [
    ".cursor/skills/speckit-analyze/SKILL.md",
    ".cursor/skills/speckit-plan/SKILL.md",
    ".cursor/skills/speckit-specify/SKILL.md"
  ];

  assert.ok(!integration.installed_integrations.includes(legacyIntegration));
  assert.ok(!(legacyIntegration in integration.integration_settings));
  assert.equal(existsSync(cursorManifest), false);
  assert.ok(existingSkills.every((skill) => existsSync(resolve(repoRoot, skill))));
});

test("local workflow state and catalog caches are ignored by Git", () => {
  for (const path of [
    ".specify/workflows/runs/__test__/state.json",
    ".specify/integrations/.cache/__test__.json"
  ]) {
    execFileSync("git", ["check-ignore", "--no-index", "--quiet", path], {
      cwd: repoRoot,
      stdio: "ignore"
    });
  }
});

test("Issue #42 HITL-2 Dev/holdout cases cover explicit release and merge/close gates", () => {
  const evalCases = readJson("git-skills/issue-pr-loop/evals/evals.json").cases;
  const prompts = readJson("git-skills/issue-pr-loop/test-prompts.json");
  const expected = [
    ["trigger-hitl2-review-approval-release", "r04-dev-hitl2-review-approval-release", "dev"],
    ["trigger-hitl2-merge-pr-release", "r04-dev-hitl2-merge-pr-release", "dev"],
    ["trigger-hitl2-no-explicit-release", "r04-holdout-hitl2-no-explicit-release", "holdout"],
    ["trigger-hitl2-branch-protection-blocked", "r04-holdout-hitl2-branch-protection-blocked", "holdout"],
    ["trigger-hitl2-issue-close-permission-blocked", "r04-holdout-hitl2-issue-close-permission-blocked", "holdout"],
  ];

  for (const [evalId, promptId, split] of expected) {
    const evalCase = evalCases.find((item) => item.id === evalId);
    const prompt = prompts.find((item) => item.id === promptId);

    assert.ok(evalCase, `missing eval case ${evalId}`);
    assert.equal(evalCase.should_trigger, true, `${evalId} trigger expectation`);
    assert.ok(evalCase.prompt.trim(), `${evalId} prompt`);
    assert.ok(prompt, `missing test prompt ${promptId}`);
    assert.equal(prompt.split, split, `${promptId} split`);
    assert.ok(prompt.checks.length >= 4, `${promptId} acceptance checks`);
  }

  const reviewApproval = prompts.find((item) => item.id === expected[0][1]);
  assert.match(reviewApproval.prompt, /审核通过/);
  assert.ok(reviewApproval.checks.some((check) => /明确.*放行|审核通过.*合并放行/.test(check)));
  assert.ok(reviewApproval.checks.some((check) => /不重复要求同一项批准/.test(check)));
  assert.ok(reviewApproval.checks.some((check) => /required reviews|检查和分支保护/.test(check)));

  const ambiguous = prompts.find((item) => item.id === expected[2][1]);
  assert.match(ambiguous.prompt, /整体差不多/);
  assert.ok(ambiguous.checks.some((check) => /不合并/.test(check)));

  const blocked = prompts.find((item) => item.id === expected[3][1]);
  assert.match(blocked.prompt, /必需 CI 检查失败/);
  assert.ok(blocked.checks.some((check) => /不合并/.test(check)));
  assert.ok(blocked.checks.some((check) => /不关闭 Issue/.test(check)));
  assert.ok(blocked.checks.some((check) => /merged 状态和 merge SHA/.test(check)));

  const closePermissionBlocked = prompts.find((item) => item.id === expected[4][1]);
  assert.match(closePermissionBlocked.prompt, /没有关闭 Issue 的权限/);
  assert.ok(closePermissionBlocked.checks.some((check) => /issue-close-pending/.test(check)));
  assert.ok(closePermissionBlocked.checks.some((check) => /不声称 Issue closed/.test(check)));
});

test("Issue PR Loop evaluation assets are valid JSON", () => {
  for (const path of [
    "git-skills/issue-pr-loop/evals/evals.json",
    "git-skills/issue-pr-loop/test-prompts.json",
    "git-skills/issue-pr-loop/trigger-tests.json"
  ]) {
    assert.doesNotThrow(() => readJson(path), path);
  }
});
