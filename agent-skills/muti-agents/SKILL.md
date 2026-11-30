---
name: muti-agents
description: 当需要多个 Agent 或运行时编排器按角色协作、执行原生 Orchestrator/Swarm 或使用经验证的分模型方案时使用。muti-agents、multi-agent、多Agent协作、Swarm、Orchestrator、Plan/Exec 分工；先核对当前会话能力，再由用户选择路由、参与 Agent 与角色。用于研发角色协作，不用于批处理 HTTP API 路权并发。
---

# muti-agents

## 目标

按用户本次选择的协作路由和角色完成研发协作，保留用户对参与 Agent、配置持久化及外部写入的控制。原生 Orchestrator、原生 Swarm 与 T3 专用 delegate 方案分别核验；不设固定路由默认值，不把某个模型或脚本作为 Swarm 回退。

## 何时使用

- 需要多个 Agent 在研发阶段按角色分工、交接上下文或独立复核。
- 需要复用已记录的分模型 Plan/Exec/Verify 方案。
- 需要跨机器发现支持状态，或为未登记宿主提出适配。
- 需要把已验证的 Agent 角色组合沉淀为可复用方案。

## 何时不要使用

- 用户要把大量独立请求分发到多个模型，以 HTTP API 并发和模型路权执行翻译、批量审查或测试时，使用兄弟 Skill [多模型并发调度](../多模型并发调度/SKILL.md)。它处理批处理 API 调度；本 Skill 处理研发过程中的 Agent 角色分工与委派。
- 任务只需当前 Agent 完成，且没有并行工作、独立审查或跨模型需求时，不创建无必要的委派。
- 仅询问模型价格、API 可用性或并发路权时，不触发本 Skill。

## 输入契约

开始前收集或从当前对话提取以下字段；缺少关键项时只询问缺少项：

| 字段 | 必需 | 说明 |
|---|---|---|
| task | 是 | 可独立验收的研发任务与完成定义 |
| currentAgent | 是 | 当前会话所在宿主及能力证据；运行时模式不要求预先登记为适配器 |
| route | 多 Agent 时 | 本次选择的原生 Orchestrator、Swarm、已核验组合或明确的 T3 专用方案 |
| participants/roles | 多 Agent 时 | 用户选择的参与 Agent 与角色；按当前运行时实际配置读取 |
| targetAgent/model | 视已选路由 | 目标 Agent、模型及角色；不可推测能力 |
| plan | 视方案 | 已确认计划文件或明确范围 |
| constraints | 是 | 文件所有权、禁止操作、环境和凭据边界 |
| acceptance | 是 | 测试、静态检查和需要回报的证据 |
| approval | 是 | 是否授权本次外部协作及其具体范围 |
| persistenceTargets | 否 | 若用户选择持久化，逐 Agent 列出该 Agent 自有的外层规则文档；默认空集，共享、可复用的角色定义不作为策略写入目标 |

不要把密钥、令牌、个人路径或不相关对话放进委派简报。探测结果只能包含信号是否存在，不得输出环境变量原值。

## RED · 失败基线

| 失败信号 | 风险 | 安全处置 |
|---|---|---|
| 当前宿主未确认或探测结果为 unknown | 方案可能在错误宿主执行 | 停在宿主确认状态，不构造委派请求 |
| 用户选择的原生模式或 adapter 能力未证实 | 可能启动错误路由或把能力推断成事实 | 标记 unknown/blocked；提供证据并让用户选择已核实的独立路由 |
| 已选择的路由在当前会话不可调用 | 任务会被错误地当作已派发 | 说明缺项并停止；不静默改为单 Agent、固定模型、T3 脚本或其他通道 |
| 计划、所有权或验收条件缺失 | 子 Agent 可能改错范围或无法验收 | 补齐简报后重新过人工门禁 |
| 异步委派尚无完成通知 | 把启动误报成完成 | 等待宿主完成事件，不轮询 task_status；未完成时如实报告等待状态 |
| 子任务结果没有可核对证据 | 无法确认完成质量 | 主 Agent 对照差异、测试输出与验收项；未验证项单列 |
| 用户未授权本次委派 | 产生未批准的外部执行 | 停在 🔴 CHECKPOINT，等待明确确认 |

这里的安全处置是停止并说明下一步，不代表可自动尝试其他传输方式。

## 失败模式 fallback 表

“回退”指回到上一个有效决策状态或明确停止，不是自动换模型、换宿主或改为本地执行。

| 失败点 | 返回状态 | 可继续的条件 |
|---|---|---|
| 宿主探测不一致 | identify | 用户确认名称并有可核对的环境证据 |
| 用户选了未登记的 adapter Agent | capability → adapter | 完成适配提案并通过修改门禁；原生运行时模式依实际工具核验，不要求写入适配器注册表 |
| 已选的注册方案不支持当前宿主 | choose | 展示能力证据并请用户改选可用路由 |
| 当前会话没有已选路由所需能力 | capability → blocked | 恢复该路由能力或请用户选择已核实的独立路由 |
| ACP 进程报错或返回非零码 | dispatch → failed | 根因解决且用户重新确认同一范围 |
| 异步任务没有完成通知 | dispatch → waiting | 宿主发出完成或失败事件 |
| 改动超过文件所有权 | review → blocked | 用户审阅偏差并重新授权范围 |
| 验收命令失败 | review → failed | 根据失败证据修复并重新运行同一验收 |

每次回流都保留之前已确认的字段，只询问或重做失效部分。重新授权前不重复发送外部任务。

## 任务拆分与交接

按已选路由确定 Planner、Executor、Verifier 与 Worker 的参与 Agent 及角色。选择原生 Swarm 时，Planner/Coordinator 提供目标、验收、依赖、写集、环境限制和运行时已知容量，由 Swarm 自行拆分任务并决定串行/并行、Worker 数量与分配；Planner 不预排固定波次或要求占满槽位。选择已核验的组合路由时，Orchestrator Planner/Executor 整理计划和约束并交给 Swarm，Swarm 调度 Worker 实际执行，Verifier 核对返回产物。

- 把依赖、共享文件和互斥资源作为 Swarm 的安全约束输入；并发写入不得同时修改同一文件，消费者须等依赖产物通过验收后再运行。
- 若用户选择单 Agent 或 Orchestrator 而没有选择 Swarm，不声称 Swarm 已拆分或调度任务。
- 需要独立复核时，审查者只读被测差异，不兼任实现者。
- 每个简报都写唯一责任人、写入路径、禁止动作、阻塞时如何回报。
- 不把整个对话转发给子 Agent；仅附完成任务所需的上下文和必要证据。

最小交接内容示例：

~~~text
任务：实现计划中的菜单状态映射
所有权：只允许写 src/menu/
禁止：提交、推送、改配置或修改其他目录
验收：npm test -- src/menu；回报完整文件清单与退出码
阻塞：缺少接口或环境时停止并报告，不扩大范围
~~~

## 验收判定

验证证据按来源分开记录，不将推测、旧运行结果或委派者摘要写成当前执行结果。

| 证据 | 能证明什么 | 不能单独证明什么 |
|---|---|---|
| 静态检查 | 文档、格式、链接或类型约束满足 | 运行逻辑正确或外部工具可用 |
| 自动化测试 | 被覆盖的行为通过本次测试 | 未覆盖路径、真实宿主通知可用 |
| DryRun/mock | 请求结构与测试桩的传输行为符合预期 | 真实委派已发送或已完成 |
| 完成通知与差异复核 | 子任务返回且改动可检查 | 验收命令全部通过，除非有结果证据 |

报告要注明执行环境、命令、退出状态和时间；跳过的检查写明原因。若测试本身修改了工作树，先检查产生的文件再判断是否属于任务范围。

## GREEN · 四步交互引导状态机

每步只在当前状态所需输入齐备后前进；记录状态和未满足项，避免跳过确认。

### 1. 识别并确认宿主

运行 `node scripts/detect-agent-env.mjs` 并读取 `assets/agents-registry.json`；若用户已明确报告远端/当前环境缺少全部委派通道，可直接停在阻塞状态，无需再做冲突的本机探测。报告宿主、平台、建议传输和信号布尔值，请用户确认“当前 Agent 是什么”，探测不到时不猜测。

### 2. 核验当前会话的路由能力

先读取 `assets/schemes-registry.json` 的路由要求，再检查当前会话实际暴露的原生 Orchestrator、Swarm、Verifier 和参与 Agent；分别记录 `supported`、`unsupported` 或 `unknown` 与证据。原生能力以当前会话实际暴露的工具或运行时说明为准，不要求先写入 T3 Agent 适配器注册表。Orchestrator + Swarm 只有在当前运行时存在明确交接能力时才标记为 supported，不能从两个模式分别存在推断组合可用。

仅当用户选择 T3 专用 delegate 方案时，才按 Agent 注册表核验 `t3-code`、`orchestrator_capabilities`、delegate_task 或 ACP 参数；原生运行时路由不要求写入该 adapter registry。

### 3. 展示并选择路由与参与 Agent

先展示当前已核实可用的原生路由：单 Agent、Orchestrator、Swarm，以及仅在交接证据通过后显示的 Orchestrator + Swarm。若能力为 `unknown` 或 `unsupported`，不得列为可选路由；用户已经点名该路由时，报告 `blocked/not-run` 并请用户从已核验路由中选择。让用户逐项选择本次路由、参与 Agent 与角色；不得固定 Planner/Executor 的 provider/model，也不从列表顺序推断默认值。

只有用户明确选择 T3 专用 delegate 时才展示 `schemes-registry.json` 中的 S-01/S-02 及其固定 provider/model 参数。它们是显式 T3 方案，不是默认路由或 Swarm 回退；必须传入明确选择的 scheme ID，不能从注册表或脚本推导默认方案。

#### 用户明确选择 Plan/Exec/Swarm 流程时

- 由用户选择的 Planner 先独立形成计划；若用户选择 Gemini 担任 Planner，由 Gemini 负责调研、分析和计划。
- 将计划保存为项目根目录 `.gemini/plan/` 下的 Markdown 文件；同一对话汇总为一个文件，内容按执行顺序组织且便于阅读。
- 展示计划并等待用户明确批准后，才启动 Executor/Swarm 或开始实现。只读路由探针不生成计划文件，也不等待计划审批。
- 获批后，把计划、依赖、写集、约束和验收交给用户选择的执行 Agent。若选择 Swarm 且当前运行时能力已核验，由 Swarm 自行决定任务拆分、串行/并行、Worker 数量与分配；Planner 不预设拓扑，也不因任务不能并行而回退到固定单模型或自定义脚本。
- Planner 不替 Worker 执行实现。Worker Agent/model 按用户本次选择确定；Gemini 被选为 Verifier 时，核对汇总后的差异和测试证据。

路由策略默认只作用于本次请求。HITL-1 另列可持久化的 Agent 自有外层规则文档，每个目标显示 Agent、角色、准确路径、当前值和拟写入差异；用户可逐项选择零个或多个目标，默认全部关闭。共享、可复用的角色 Agent 定义（例如 `config/agents/` 下的文件）不属于策略持久化目标。Gemini 委派任务必须将用户选中的外层规则文档列入允许写入路径，并明确禁止修改 `config/agents/` 下的角色定义。无法核实目标或写入方式时标记 `unsupported`，不得猜路径或把当前请求选择自动保存。

### 4. 按所选路由确认、执行与验收

展示最终简报：所选路由、逐 Agent 参与角色、能力证据、计划、写入范围、禁止事项、验收标准，以及逐项选择的外层规则文档目标（未选择时明确写 `当前请求`）与风险。🔴 CHECKPOINT 等待对本次外部协作及所选规则文档写入的明确授权。

选择原生 Orchestrator 时遵循会话已配置并由用户选择的 Planner/Executor/Verifier，不转换为 Codex delegate_task。选择 Swarm 时提交任务目标、依赖、写集、环境约束和用户并发上限，让运行时决定 Worker 拆分和执行拓扑。组合模式按“Orchestrator 计划与约束 → Swarm Worker 执行 → Orchestrator Verifier 核验”交接，且只使用已验证的内置连接。只有用户显式选了 T3 专用方案时，才调用对应 delegate_task 或已核验 ACP 适配路径。只有明确选择并授权的 Agent 自有规则文档可以持久写入。

收到完成通知后由 Coordinator 核对文件清单、差异、测试和静态检查并按证据汇报；标准流程无需重复通读所有子 Skill，T3 专用委派按需下钻 [T3 Code 分模型委派](feature-skills/执行-T3Code分模型委派/SKILL.md)。

### 状态转移摘要

| 状态 | 成功条件 | 下一状态 | 停止或回流 |
|---|---|---|---|
| identify | 探测结果已展示且人类确认宿主 | capability | 信息未知时留在本状态 |
| capability | 所需原生路由和参与 Agent 有当前会话能力证据 | choose | 未知或不支持时阻塞并给出能力证据；仅 T3 adapter 缺失时转适配 Loop |
| choose | 用户选择路由、参与 Agent/角色及可选外层规则文档目标 | checkpoint | 新 T3 方案需求转方案沉淀；未选持久目标即只作用于本次请求 |
| checkpoint | 授权范围覆盖当前委派 | dispatch-and-review | 无授权则停止，不发送请求 |

## 🔴 CHECKPOINT · 人工门禁

在下列动作之前先给出具体变更或执行预览，并等待用户明确同意：

- 调用另一个 Agent，或向外部宿主发送任务内容。
- 新建或修改适配器、注册表、委派脚本和方案资产。
- 执行可能改动仓库、创建分支、提交、推送、开 Issue/PR 或合并的操作。
- 发送包含用户数据、私有代码或敏感上下文的简报。

确认只覆盖被展示的宿主、任务、范围和动作。沉默、模糊回应或对另一项工作的授权不算本次确认。

## 反例黑名单

- 不把“注册表里有宿主”当成当前会话已具备执行工具。
- 不预设 Orchestrator 与 Swarm 组合可用；逐次核验交接能力。
- 不由 Planner 固定 Swarm 的任务拆分、串并行拓扑或 Worker 数。
- 不把请求路由或角色写入未被用户逐项选中的 Agent 自有规则文档或共享角色定义。
- 不把子任务已创建、进入等待或收到文本回复当成代码已验收。
- 不用同模型、低能力模型或本地执行冒充目标 Agent。
- 不在不支持的宿主上静默降级，也不泄漏环境变量值。
- 不把批量 HTTP API 的并发调度误路由到本 Skill。
- 不要求用户粘贴凭据，不把凭据写入计划、任务简报或测试输出。

## REFACTOR · 复盘

每次方案运行后，按证据检查输入是否足够、路由是否准确、交接是否完整、验收是否可重复。发现问题时先确定属于描述、能力登记、方案、脚本还是测试资产，再只修改所属层并补一个可客观核对的回归案例。任何新增能力先走人工门禁；不可用“增加更多兜底”掩盖未验证通道。

新增宿主遵循 [适配器规范](references/agent-adapter-spec.md) 与 [新 Agent 适配 Loop](feature-skills/扩展-新Agent适配Loop/SKILL.md)；新增方案遵循 [方案编写指南](references/scheme-authoring-guide.md) 与 [新方案沉淀](feature-skills/沉淀-新协作方案/SKILL.md)。

## 输出契约

一次完整协作至少回报：

~~~text
host: 已确认宿主 / 平台 / 已验证传输
route: 路由 ID / capability evidence
participants: Agent ID / role / model (only when runtime exposes it)
scheme: 明确选择的 T3 专用方案 ID，或 none
policyScope: current-request | selected-agent-rule-documents
persistenceTargets: 用户逐项选择的 Agent 自有外层规则文档或 []
approval: 已确认的动作和范围
handoff: 委派请求 ID 或明确的未派发原因
changes: 文件清单与摘要
verification: 命令、通过/失败结果、未验证项
status: complete | waiting | blocked | failed
~~~

只有在收到完成结果并完成主 Agent 验收后才能标记 complete。证据缺失时使用 waiting 或 blocked 并说明阻塞条件。

## 使用示例

用户说：“请按 S-02 将当前修复交给实现 Agent，计划文件已确认，允许只改 src/menu/ 并运行指定单测。”

正确响应核验 T3 专用路由和当前委派能力，展示 S-02 的 Plan/Exec/Verify 角色、模型与 level、src/menu/ 所有权和单测命令；S-02 只因用户明确选中才可用，且执行命令需显式传入其完整 scheme ID。得到本次授权后按方案派发 Exec。完成后报告真实文件差异及单测输出；如果异步通知尚未到达，则报告 waiting，不声称完成。若用户希望持久保存策略，先逐项展示参与 Agent 自有的外层规则文档，默认不写入共享角色定义。

## 子 Skill 与资源索引

- 判断宿主：[识别当前 Agent 与适配决策](intention-skills/识别-当前Agent与适配决策/SKILL.md)
- 选择方案：[选择多 Agent 协作方案](intention-skills/选择-多Agent协作方案/SKILL.md)
- 执行与演进：[T3 Code 分模型委派](feature-skills/执行-T3Code分模型委派/SKILL.md)、[扩展新 Agent](feature-skills/扩展-新Agent适配Loop/SKILL.md)、[沉淀新方案](feature-skills/沉淀-新协作方案/SKILL.md)
- 操作清单：[阶段交接与门禁清单](assets/阶段交接与门禁清单.md)
- 协议参考：[T3 委派协议](references/t3-code-delegation-protocol.md)、[适配器规范](references/agent-adapter-spec.md)、[方案编写指南](references/scheme-authoring-guide.md)
- 模板与样本：[MVP 简报](template/mvp/README.md)、[运行样本](template/snapshot/README.md)
- 评估资产：[评估定义](evals/evals.json)、[测试提示](test-prompts.json)、[触发测试](trigger-tests.json)
