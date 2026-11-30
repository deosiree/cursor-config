import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import {
  buildTaskPayload,
  dispatchRequest,
  loadSchemeRegistry,
  parseArgs,
  serializeAsciiJson,
} from './delegate-t3-task.mjs';
import {
  detectAgentEnvironment,
  loadAgentRegistry,
} from './detect-agent-env.mjs';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = resolve(SCRIPT_DIR, '../assets');

function createSyntheticRegistryDir() {
  const registryDir = mkdtempSync(path.join(tmpdir(), 'muti-agents-synthetic-registry-'));
  const registry = {
    schemaVersion: 'test',
    selectionPolicy: { defaultRouteId: null, defaultScope: 'current-request' },
    schemes: [{
      code: 'TEST-01',
      id: 'synthetic-worker-route',
      name: 'Synthetic worker route',
      summary: 'Test fixture only',
      delegation: {
        providerInstanceId: 'test-provider',
        model: 'test-worker',
        role: 'implementation',
        interactionMode: 'default',
        isolation: 'worktree',
        mode: 'wait',
        options: [{ id: 'reasoningEffort', value: 'low' }],
      },
    }],
  };
  writeFileSync(path.join(registryDir, 'schemes-registry.json'), JSON.stringify(registry), 'utf8');
  return registryDir;
}

/**
 * 校验显式方案加载与参数覆盖。
 * @param {import('node:test').TestContext} testContext 当前测试上下文
 * @returns {void}
 */
function testSchemeLoading(testContext) {
  const registryDir = createSyntheticRegistryDir();
  try {
    const registry = loadSchemeRegistry(registryDir);
    assert.equal(registry.selectionPolicy.defaultRouteId, null);
    assert.equal(registry.selectionPolicy.defaultScope, 'current-request');
    const options = parseArgs([
      '--scheme', 'synthetic-worker-route', '--task', 'smoke', '--plan', 'plan.md',
      '--provider', 'override-provider', '--model', 'override-worker',
      '--reasoning-effort', 'max', '--service-tier', 'priority', '--client-request-id', 'test-id',
    ]);
    const payload = buildTaskPayload(options, registry);
    assert.equal(payload.clientRequestId, 'test-id');
    assert.equal(payload.target.providerInstanceId, 'override-provider');
    assert.equal(payload.target.model, 'override-worker');
    assert.equal(payload.task.includes('plan.md'), true);
    assert.equal(payload.target.options.find((option) => option.id === 'reasoningEffort').value, 'max');
    assert.equal(payload.target.options.find((option) => option.id === 'serviceTier').value, 'priority');
    testContext.diagnostic('使用临时合成方案验证适配器参数覆盖');
  } finally {
    rmSync(registryDir, { recursive: true, force: true });
  }
}

/**
 * 校验 Unicode JSON 的 ASCII 转义可逆。
 * @returns {void}
 */
function testUnicodeSerialization() {
  const value = { task: '中文任务 🚀', nested: ['雪', { label: '验收' }] };
  const asciiJson = serializeAsciiJson(value);
  assert.match(asciiJson, /^[\x00-\x7F]*$/);
  assert.deepEqual(JSON.parse(asciiJson), value);
}

/**
 * 校验非法 CLI 参数会在执行前被拒绝。
 * @returns {void}
 */
function testInvalidArguments() {
  assert.throws(() => parseArgs(['--task', 'smoke', '--mode', 'immediate']), /mode/);
  assert.throws(() => parseArgs(['--task']), /缺少/);
  assert.throws(() => parseArgs(['--mode', 'async']), /--task/);
  assert.throws(() => parseArgs(['--task', 'smoke']), /此 T3 适配器需要 --scheme/);
  assert.throws(() => parseArgs(['--registry-dir']), /缺少 --registry-dir/);
}

/**
 * 校验缺失 ACP 环境与不存在的可执行文件退出码。
 * @returns {void}
 */
function testMissingEnvironmentAndExecutable() {
  const tempDir = mkdtempSync(path.join(tmpdir(), 'muti-agents-env-'));
  try {
    const missingEnvironment = dispatchRequest({ task: 'smoke' }, { platform: 'win32', env: {} });
    assert.equal(missingEnvironment.status, 2);

    const missingExecutable = dispatchRequest({ task: 'smoke' }, {
      platform: 'win32',
      env: { T3_ACP_MCP_CALL: path.join(tempDir, 'missing.exe') },
    });
    assert.equal(missingExecutable.status, 3);
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

/**
 * 校验实际 mock 可执行文件收到 ASCII JSON 且透传退出码。
 * @returns {void}
 */
function testMockExecutableDispatch() {
  const tempDir = mkdtempSync(path.join(tmpdir(), 'muti-agents-call-'));
  try {
    const readerPath = path.join(tempDir, 'mock-reader.mjs');
    const commandPath = path.join(tempDir, 'mock-acp-mcp-call.cmd');
    const nodeCommand = process.execPath.replace(/"/g, '""');
    writeFileSync(readerPath, [
      'let body = "";',
      'process.stdin.setEncoding("utf8");',
      'process.stdin.on("data", (chunk) => { body += chunk; });',
      'process.stdin.on("end", () => { process.stdout.write(body); process.exitCode = 17; });',
      '',
    ].join('\n'), 'utf8');
    writeFileSync(commandPath, [
      '@echo off',
      `"${nodeCommand}" "%~dp0mock-reader.mjs"`,
      'exit /b %errorlevel%',
      '',
    ].join('\r\n'), 'utf8');

    const expectedPayload = { task: '中文任务', clientRequestId: 'mock-id' };
    const result = dispatchRequest(expectedPayload, {
      platform: 'win32',
      env: { ...process.env, T3_ACP_MCP_CALL: commandPath },
    });
    assert.equal(result.status, 17);
    assert.deepEqual(JSON.parse(result.stdout), expectedPayload);
    assert.equal(result.stderr, '');
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

/**
 * 校验跟踪的 Agent 适配信息以及临时方案缓存。
 * @param {import('node:test').TestContext} testContext 当前测试上下文
 * @returns {void}
 */
function testRegistryContracts(testContext) {
  const agents = loadAgentRegistry(ASSETS_DIR);
  assert.equal(agents.schemaVersion, '1.0.0');
  assert.equal(agents.agents.length, 1);
  assert.equal(agents.agents[0].id, 't3-code');
  assert.deepEqual(agents.agents[0].platforms, ['windows', 'darwin', 'linux']);
  assert.deepEqual(agents.agents[0].transports, [
    'native_mcp',
    'acp_mcp_call_windows',
    'acp_mcp_call_posix',
  ]);
  assert.equal(agents.unsupportedBehavior.maxRoundsWithoutProgress, 2);
  assert.equal(agents.unsupportedBehavior.forbidSilentDowngrade, true);

  const registryDir = createSyntheticRegistryDir();
  try {
    const schemes = loadSchemeRegistry(registryDir);
    assert.deepEqual(schemes.schemes.map((scheme) => scheme.code), ['TEST-01']);
    assert.equal(schemes.selectionPolicy.defaultRouteId, null);
  } finally {
    rmSync(registryDir, { recursive: true, force: true });
  }
  const emptyDir = mkdtempSync(path.join(tmpdir(), 'muti-agents-missing-cache-'));
  try {
    assert.throws(() => loadSchemeRegistry(emptyDir), /缺少本机 schemes-registry\.json 缓存/);
  } finally {
    rmSync(emptyDir, { recursive: true, force: true });
  }
  testContext.diagnostic('Agent 适配信息与合成方案缓存满足各自的数据契约');
}

/**
 * 运行 CLI 并捕获其退出码和标准输出。
 * @param {string[]} args 委派器命令行参数
 * @returns {{status: number | null, stdout: string, stderr: string}} 子进程结果
 */
function runCli(args) {
  const result = spawnSync(process.execPath, [resolve(SCRIPT_DIR, 'delegate-t3-task.mjs'), ...args], {
    encoding: 'utf8',
  });
  return {
    status: result.status,
    stdout: result.stdout || '',
    stderr: result.stderr || '',
  };
}

/**
 * 校验方案列表命令返回临时合成方案。
 * @param {import('node:test').TestContext} testContext 当前测试上下文
 * @returns {void}
 */
function testCliListsSchemes(testContext) {
  const registryDir = createSyntheticRegistryDir();
  try {
    const result = runCli(['--registry-dir', registryDir, '--list-schemes']);
    assert.equal(result.status, 0, result.stderr);
    const schemes = JSON.parse(result.stdout);
    assert.deepEqual(schemes.map((scheme) => scheme.code), ['TEST-01']);
    assert.deepEqual(schemes.map((scheme) => scheme.id), ['synthetic-worker-route']);
    testContext.diagnostic('--list-schemes 读取测试临时缓存');
  } finally {
    rmSync(registryDir, { recursive: true, force: true });
  }
}

/**
 * 校验显式选择合成方案后的 dry-run 请求负载。
 * @param {import('node:test').TestContext} testContext 当前测试上下文
 * @returns {void}
 */
function testCliBuildsSyntheticPayload(testContext) {
  const registryDir = createSyntheticRegistryDir();
  try {
    const result = runCli([
      '--registry-dir', registryDir,
      '--scheme', 'synthetic-worker-route',
      '--task', 'synthetic smoke',
      '--plan', 'plan.md',
      '--dry-run',
    ]);
    assert.equal(result.status, 0, result.stderr);
    const payload = JSON.parse(result.stdout);
    assert.equal(payload.target.providerInstanceId, 'test-provider');
    assert.equal(payload.target.model, 'test-worker');
    assert.deepEqual(payload.target.options, [{ id: 'reasoningEffort', value: 'low' }]);
    assert.equal(payload.isolation, 'worktree');
    assert.equal(payload.mode, 'wait');
    assert.match(payload.task, /synthetic smoke/);
    testContext.diagnostic('DryRun 使用合成缓存生成适配请求');
  } finally {
    rmSync(registryDir, { recursive: true, force: true });
  }
}

/**
 * 校验探测结果脱敏，且通用环境探测不依赖方案缓存。
 * @returns {void}
 */
function testEnvironmentDetectionAndRedaction() {
  const registryDir = mkdtempSync(path.join(tmpdir(), 'muti-agents-agent-registry-'));
  try {
    writeFileSync(path.join(registryDir, 'agents-registry.json'), JSON.stringify(loadAgentRegistry(ASSETS_DIR)), 'utf8');
    const privateValues = {
      T3_ACP_MCP_CALL: 'private-call-token',
      T3_ACP_MCP_NODE: 'private-node-path',
      T3_ACP_MCP_ENTRYPOINT: 'private-entrypoint-path',
    };
    const detected = detectAgentEnvironment({
      registryDir,
      env: privateValues,
      platform: 'win32',
      arch: 'x64',
      nodeVersion: 'v-test',
      shell: 'pwsh',
    });
    const output = JSON.stringify(detected);
    assert.equal(detected.detectedAgent, 't3-code');
    assert.equal(detected.transportRecommendation, 'acp_mcp_call_windows');
    assert.equal(detected.signals.hasT3AcpMcpCall, true);
    assert.equal(detected.signals.hasT3AcpMcpNode, true);
    assert.equal(detected.signals.hasT3AcpMcpEntrypoint, true);
    assert.equal(detected.supportedAgents[0].id, 't3-code');
    assert.equal('availableSchemes' in detected, false);
    for (const secret of Object.values(privateValues)) assert.equal(output.includes(secret), false);

    const unknown = detectAgentEnvironment({ registryDir, env: {}, platform: 'linux' });
    assert.equal(unknown.detectedAgent, 'unknown');
    assert.equal(unknown.transportRecommendation, 'native_mcp_or_manual_confirm');
  } finally {
    rmSync(registryDir, { recursive: true, force: true });
  }
}

/**
 * 校验 POSIX 节点通道的 Electron 环境和参数选择。
 * @returns {void}
 */
function testPosixNodeFallback() {
  const tempDir = mkdtempSync(path.join(tmpdir(), 'muti-agents-posix-'));
  try {
    const entrypoint = path.join(tempDir, 'entrypoint.mjs');
    writeFileSync(entrypoint, '', 'utf8');
    let captured;
    const env = { T3_ACP_MCP_NODE: '/mock/node', T3_ACP_MCP_ENTRYPOINT: entrypoint };
    const result = dispatchRequest({ task: 'smoke' }, {
      platform: 'linux',
      env,
      commandAvailable: () => true,
      spawnSyncImpl: (command, args, options) => {
        captured = { command, args, options };
        return { status: 0, stdout: '', stderr: '' };
      },
    });
    assert.equal(result.status, 0);
    assert.equal(captured.command, '/mock/node');
    assert.deepEqual(captured.args.slice(0, 2), [entrypoint, 'delegate_task']);
    assert.equal(captured.args[2].startsWith('{'), true);
    assert.equal(captured.options.env.ELECTRON_RUN_AS_NODE, '1');
    assert.equal(captured.options.input, undefined);
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

test('loads an explicitly selected scheme and applies CLI overrides', testSchemeLoading);
test('serializes Unicode as reversible ASCII JSON escapes', testUnicodeSerialization);
test('rejects invalid or incomplete CLI parameters', testInvalidArguments);
test('returns exit 2 without ACP environment and exit 3 for a missing executable', testMissingEnvironmentAndExecutable);
test('pipes JSON through a mock executable and preserves its exit code', testMockExecutableDispatch);
test('validates the adapter registry and synthetic cache fixtures', testRegistryContracts);
test('lists schemes from a temporary synthetic cache through the CLI', testCliListsSchemes);
test('builds an explicit synthetic adapter payload from a temporary cache', testCliBuildsSyntheticPayload);
test('detects environment signals without exposing their values', testEnvironmentDetectionAndRedaction);
test('selects the POSIX node fallback and sets Electron mode', testPosixNodeFallback);
