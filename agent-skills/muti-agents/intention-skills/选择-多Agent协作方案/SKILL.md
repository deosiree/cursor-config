---
name: muti-agents-scheme-selection
description: 当需要为研发任务选择当前会话可用的 Orchestrator、Swarm、组合路由或明确的 T3 专用方案，并选择参与 Agent/角色和可选持久化目标时使用。
---

# 选择多 Agent 协作方案

## 任务

核验当前会话的路由能力，展示可用路由与参与 Agent/角色，让用户逐项选择本次路由及可选的 Agent 自有外层规则文档持久化目标。

## 输入

- 当前会话实际暴露的 Orchestrator、Swarm、组合交接和 Agent 能力证据。
- [Agent 注册表](../../assets/agents-registry.json) 中的支持信息。
- [方案注册表](../../assets/schemes-registry.json) 中的路由能力要求和 T3 专用方案。
- 研发任务、计划状态和验收要求。

## 流程

1. 对照注册表的 `requiredCapabilities` 核验当前会话能力；只有具备运行时证据的路由才可选择。组合路由要求单独的交接证据。
2. 展示可用路由及参与 Agent/角色；展示模型、level 和执行参数时仅引用当前运行时可见信息，不推断或设默认值。
3. 让用户选择本次路由、参与 Agent 与角色。Swarm 路由只提供目标、依赖、写集、安全约束和用户上限，由 Swarm 决定任务拆分及拓扑。
4. 默认只作用于本次请求。逐 Agent 展示其自有外层规则文档的准确路径、当前值和拟写入差异，让用户选择零个或多个持久化目标；默认全部关闭。共享、可复用的角色 Agent 定义（例如 `config/agents/` 下的文件）不作为策略持久化目标。路径或写入方式未知时标记 `unsupported`。
5. 只有用户明确选择 T3 专用方案时，才列出 S-01/S-02 参数并路由到“执行 T3 Code 分模型委派”；T3 执行命令必须显式传入 scheme ID。

## 输出

~~~text
availableRoutes: [{ id, requiredCapabilities, evidence, participants }]
selectedRouteId: 用户选择的路由 ID 或 null
selectedParticipants: [{ agentId, role }]
policyScope: current-request | selected-agent-rule-documents
persistenceTargets: [{ agentId, ruleDocumentPath, proposedDiff }] 或 []
nextAction: dispatch | single-agent | author-scheme | wait
openQuestions: 尚缺字段
~~~

## 边界

- 不设置默认路由；注册表、列表顺序或 Agent 之前的选择不构成本次授权。
- 组合交接能力未证实前不可选；未知能力不推断为 supported。
- 不把路由策略写入未被用户逐项选中的 Agent 自有规则文档或共享角色定义。
- 不在此节点创建分支、改注册表、发送委派请求或承诺模型可用。
- 多模型并发调度的 HTTP API 批处理需求不属于本节点。

## 示例

当前会话分别暴露 Orchestrator 与 Swarm，但没有 Orchestrator 到 Swarm 的交接证据。可列出经核实的独立路由，不显示组合路由为可用；说明组合状态为 `unknown`，请用户从可用路由中选择。配置持久化默认关闭，只列出本次可核实的 Agent 自有外层规则文档供用户逐项选择。

## 路由

- 用户明确选择 T3 专用方案：[执行 T3 Code 分模型委派](../../feature-skills/执行-T3Code分模型委派/SKILL.md)
- 要新增 T3 专用方案：[沉淀新方案](../../feature-skills/沉淀-新协作方案/SKILL.md)
