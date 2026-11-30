---
name: muti-agents-agent-recognition
description: 当需要确认当前会话的 Agent 身份、核验多 Agent 路由能力或检查所选平台适配器时使用。
---

# 识别当前 Agent 与适配决策

## 任务

从当前会话可见的运行时身份和工具中确认 Agent 与路由能力，供用户选择可用协作路由。Orchestrator、Swarm、组合能力和参与 Agent 均按本会话证据判断；只有用户选择的平台路由需要适配器时，才核对该适配器。

## 输入

- 当前会话环境与可用工具清单。
- 仅在所选路由需要对应适配器时，读取该适配器的配置或注册信息。
- 需要时执行 [环境探测脚本](../../scripts/detect-agent-env.mjs) 得到的脱敏结果。

## 流程

1. 优先采用当前运行时提供的 Agent 身份和工具清单；已由会话元数据确认时不再要求用户重复确认。
2. 分别核验 Orchestrator、Swarm、参与 Agent/角色和 Orchestrator→Swarm 交接能力，记录 `supported`、`unsupported` 或 `unknown` 及证据。
3. 用户选择的平台路由需要适配器时，才检查对应的注册状态、通道与参数；探测输出不得包含环境变量值。未选择适配器路由时，不运行平台专属探测脚本。
4. 路由能力可用时进入[选择多 Agent 协作方案](../选择-多Agent协作方案/SKILL.md)；组合未证实时不提供为可选路由。所选适配器未登记或通道未验证时，才进入相应适配流程。
5. 用户已经指定的路由能力 unknown/unsupported 时，报告具体缺项并返回 wait；不静默改用其他路由。

## 输出

~~~text
currentAgent: 当前会话已确认的 Agent 或 unknown
routeCapabilities: [{ routeId, status, evidence }]
selectedAdapter: supported | absent | not-required | unknown
availableParticipants: 当前运行时可见的 Agent/角色或 unknown
decision: choose | adapt | wait
evidence: 可核对的运行时工具或探测信号，不含敏感值
~~~

## 边界与失败处理

- 不把 Agent 注册表条目或本机脚本存在当作当前路由可调用的证据。
- 原生 Orchestrator、Swarm 不要求登记到任何平台专用适配器。
- Orchestrator 和 Swarm 分别可用不等于组合可用；必须核验交接。
- 探测脚本失败时说明命令和错误；不伪造能力或静默切换路由。
- 不自动安装依赖、不改 Agent 配置、不写注册表。

## 示例

当前运行时已明确暴露 Orchestrator 和 Swarm，但没有交接工具或说明。分别记录两者为 `supported`、组合为 `unknown`；展示可验证的独立选项，请用户选择。没有选择平台适配路由时，不运行平台专属探测脚本。

## 路由

- 能力核实后：[选择多 Agent 协作方案](../选择-多Agent协作方案/SKILL.md)
- 所选平台适配器未支持：[扩展新 Agent 适配 Loop](../../feature-skills/扩展-新Agent适配Loop/SKILL.md)
