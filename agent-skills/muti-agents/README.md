# muti-agents

面向研发阶段的多 Agent 角色协作与委派 Skill。它负责核验当前会话的路由能力，让用户选择 Orchestrator、Swarm、经核验的组合及参与 Agent/角色，并在授权后核对结果。

## 跨机器安装

1. **同步来源仓库**：克隆或同步本仓库，确认 agent-skills/muti-agents/ 内包含主文档、子 Skill、已跟踪的 assets/、scripts/ 和 references/。`assets/schemes-registry.json` 是本机可选的 T3 方案缓存，不随仓库分发。
2. **安装到宿主搜索目录**：将整个 muti-agents 文件夹放入当前 Agent runtime 支持的 Skill 目录。可按项目配置选择 .agents/skills/、.claude/skills/、.codex/skills/、.cursor/skills/ 或 .gemini/skills/ 等目录；用户级目录随 runtime 和操作系统而异，以宿主当前文档为准。保留原有目录结构与 assets/、scripts/、references/。
3. **上下文兜底**：若宿主没有 Skill 自动发现机制，把 SKILL.md 读入当前 Agent 上下文；涉及具体分支时再读取相应子目录的 SKILL.md。此方式不会安装脚本，也不会证明宿主具有委派能力。

## 支持状态

路由只依据当前会话实际暴露的工具和运行时说明核验。机器上存在脚本、适配器配置或本机缓存，不代表当前会话能执行相应能力；只有用户选择的路由需要适配器时，才读取对应适配信息。

| 路由 | 可选条件 | 选择方式 |
|---|---|---|
| 单 Agent | 当前会话可完成任务 | 每次由用户选择 |
| 原生 Orchestrator | 当前会话证明该能力可用 | 用户选择参与 Agent 和角色 |
| 原生 Swarm | 当前会话证明该能力可用 | 用户选择参与 Agent 和角色；Swarm 自行拆分及调度 |
| Orchestrator + Swarm | 当前会话证明组合交接可用 | 用户选择参与 Agent 和角色 |

路由策略默认只作用于当前请求。用户可以选择将策略逐项写入 Agent 自有的外层规则文档；目标默认空集，必须展示准确路径和差异后才写入。共享、可复用的角色 Agent 定义不作为策略写入目标。平台适配细节只在用户选择该路由后查阅对应子 Skill。

T3 专用委派是可选适配路径，其方案运行缓存 `assets/schemes-registry.json` 只保存在本机并被 Git 忽略，不是通用路由选择的前提，也不随 Skill 安装或 PR 分发。

## 使用示例

请求：“这次用 Swarm 实现已确认的菜单修复计划；只允许修改 src/menu/，完成后运行 npm test -- src/menu。”

Agent 应核验当前会话实际 Swarm 能力，列出参与 Agent/角色供用户选择，并把计划、依赖、写集和安全约束交给 Swarm 自行拆分和调度。策略只作用于本次请求，除非用户逐项选择了 Agent 自有外层规则文档作为持久化目标。明确授权后才执行；验收报告列出改动文件、测试命令与结果。

用户明确选择 Plan/Exec/Swarm 时，若由 Gemini 担任 Planner，计划保存在项目根目录 `.gemini/plan/`，经用户批准后再交给所选执行路由；Swarm 自行决定执行拓扑。

## 目录

- [入口与四步流程](SKILL.md)
- [阶段交接清单](assets/阶段交接与门禁清单.md)
- [宿主识别与路由](intention-skills/识别-当前Agent与适配决策/README.md)
- [协作方案选择](intention-skills/选择-多Agent协作方案/README.md)
- [执行 T3 委派](feature-skills/执行-T3Code分模型委派/README.md)
- [扩展新宿主](feature-skills/扩展-新Agent适配Loop/README.md)
- [沉淀新方案](feature-skills/沉淀-新协作方案/README.md)
- [参考资料](references/agent-adapter-spec.md)
- [模板与真实样本](template/mvp/README.md)、[运行快照](template/snapshot/README.md)

## 静态检查与回归

在仓库根目录执行：

~~~sh
node --test agent-skills/muti-agents/scripts/delegate-t3-task.test.mjs
git diff --check
~~~

脚本回归使用临时合成方案数据，不读取本机缓存。Skill 结构评估由 Darwin check 完成；测试集和触发用例见 test-prompts.json、trigger-tests.json 与 evals/evals.json。回归时确认覆盖能力证据、用户选择、配置持久化默认关闭、Swarm 自主调度和相邻批处理 Skill 边界。

## 扩展

- 新 Agent：按 [适配器规范](references/agent-adapter-spec.md) 探测宿主能力，先展示提案并等待确认，再实现最小适配与烟雾验证。
- T3 专用适配：用户选择该路径后再按 [T3 委派流程](feature-skills/执行-T3Code分模型委派/SKILL.md) 核验能力；本机方案缓存不提交。
- 调整流程：保留可核对证据并更新对应测试；不要将未知能力写成已支持。
