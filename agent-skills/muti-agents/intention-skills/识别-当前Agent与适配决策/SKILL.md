---
name: muti-agents-agent-recognition
description: 当需要确认当前会话的 Agent 身份、核验 Orchestrator/Swarm 路由能力或检查 T3 专用适配器时使用。
---

# 识别当前 Agent 与适配决策

## 任务

从当前会话可见的运行时身份和工具中确认 Agent 与路由能力，供用户选择可用协作路由。原生 Orchestrator、Swarm 和组合能力按本会话证据判断；只有 T3 专用 delegate 才要求适配器注册。

## 输入

- 当前会话环境与可用工具清单。
- [方案注册表](../../assets/schemes-registry.json) 中的路由能力要求。
- 仅在选择 T3 专用 delegate 时使用 [Agent 注册表](../../assets/agents-registry.json)。
- 需要时执行 [环境探测脚本](../../scripts/detect-agent-env.mjs) 得到的脱敏结果。

## 流程

1. 优先采用当前运行时提供的 Agent 身份和工具清单；已由会话元数据确认时不再要求用户重复确认。
2. 分别核验 Orchestrator、Swarm、参与 Agent/角色和 Orchestrator→Swarm 交接能力，记录 `supported`、`unsupported` 或 `unknown` 及证据。
3. 只有用户选择 T3 专用 delegate 时，才运行 `node scripts/detect-agent-env.mjs --json` 并核对 `t3-code` 注册状态、delegate_task/ACP 通道与参数。探测结果只展示布尔信号，不输出环境变量值。
4. 原生路由能力可用时进入[选择多 Agent 协作方案](../选择-多Agent协作方案/SKILL.md)；组合未证实时不提供为可选路由。T3 adapter 未登记或通道未验证时，才进入[新 Agent 适配 Loop](../../feature-skills/扩展-新Agent适配Loop/SKILL.md)。
5. 用户已经指定的路由能力 unknown/unsupported 时，报告具体缺项并返回 wait；不静默改用其他路由。

## 输出

~~~text
currentAgent: 当前会话已确认的 Agent 或 unknown
routeCapabilities: [{ routeId, status, evidence }]
t3Adapter: supported | absent | not-required | unknown
availableParticipants: 当前运行时可见的 Agent/角色或 unknown
decision: choose | adapt | wait
evidence: 可核对的运行时工具或探测信号，不含敏感值
~~~

## 边界与失败处理

- 不把 Agent 注册表条目或本机脚本存在当作当前路由可调用的证据。
- 原生 Orchestrator、Swarm 不要求加入 T3 adapter registry。
- Orchestrator 和 Swarm 分别可用不等于组合可用；必须核验交接。
- 探测脚本失败时说明命令和错误；不伪造能力或静默切换路由。
- 不自动安装依赖、不改 Agent 配置、不写注册表。

## 示例

当前运行时已明确暴露 Orchestrator 和 Swarm，但没有交接工具或说明。分别记录两者为 `supported`、组合为 `unknown`；展示可验证的独立选项，请用户选择。除非用户明确选 T3 专用方案，否则不运行 ACP 探测脚本。

## 路由

- 能力核实后：[选择多 Agent 协作方案](../选择-多Agent协作方案/SKILL.md)
- T3 adapter 未支持且用户选了 T3 专用方案：[扩展新 Agent 适配 Loop](../../feature-skills/扩展-新Agent适配Loop/SKILL.md)
