# A-02 技能库盘点

## 范围与口径

- 基线：`main@22cce36`，按 `git ls-files -- '*/SKILL.md' 'SKILL.md'` 的冻结清单复核本分片归属。
- 覆盖：100 条唯一路径，其中 `agent-skills/` 89 条（排除 `write-skill*`）、`.cursor/skills/` 9 条、`system-skills/` 2 条。
- Frontmatter：97 条以 YAML frontmatter 开始；3 条没有 frontmatter，分别是 QA few-shot 样例与两个 MCP Server 模板，均属辅助材料，不判作独立入口缺陷。
- 证据分级：A = 文件明示的能力、父子路由、代码或评测资产；B = 仓库文档中的自述或历史结果，尚需复核运行条件；U = 本地证据不能确认。
- 历史口径：`git log --follow` 的路径修改提交数是可复核的历史信号，不等于发布版本数或语义迭代轮数。本分片 89 条路径各仅 1 个路径提交，8 条为 2 个，另有 1 条各为 4、5、6 个；该仓库历史对多数条目的版本强弱区分度很低。
- 使用证据：仓库没有可供本分片核实的实际运行时调用遥测。用户在本任务中明确调用了 `speckit-specify`，并要求多 Agent 盘点；这只证明当前任务的直接使用，不外推长期频率。其他条目的实际使用频率为 `unknown`。
- 路径表中的能力取自对应 frontmatter 描述；父子关系取自目录层级和显式路由。除 9 个 `.cursor/skills/speckit-*` 命令入口外，agent 子技能是否会被当前运行时独立加载仍为 U，不能只凭 frontmatter 推断实际可触发性。
- 本报告只提出进一步比较项，不作删除授权或矩阵验收。样例、模板、翻译资料均不应因入口格式或年龄而被删。

## 候选比较队列

| 候选组 | 体量与 Git 历史信号 | 能力边界、证据及名称相似度 | 当前建议 |
|---|---|---|---|
| `.cursor/skills/speckit-*` 与 `agent-skills/speckit-loop` | `.cursor` 9 条合计 137,215 B / 2,380 行，每条 1 个路径提交；`speckit-loop` 7 条合计 21,598 B / 350 行，每条 1 个路径提交。单看父入口：前者 `speckit-specify` 19,382 B / 346 行 / 1 次；后者 7,251 B / 110 行 / 1 次。 | 名称及流程阶段相似度高。`.cursor` 是按命令拆分的上游 Spec Kit 阶段指令，元数据记为 `github-spec-kit`、`templates/commands/*`、`1.4.5`；本地 loop 提供阶段门禁、子技能编排、独立审查和内嵌回退（`agent-skills/speckit-loop/SKILL.md:2-4, 35-44`）。用户在本轮明确调用 `speckit-specify`；loop 目录另有 baseline/trial/final eval 资产。两者流程交叠，但不是已证实的完全替代。 | 建议比较“原生命令能力”与“本地编排/门禁”后决定保留组合；先核对运行时加载规则及当前 Speckit 初始化支持。不可仅因阶段名字重复删一套。 |
| `muti-agents` 与 `多模型并发调度` | 前者 6 条共 29,027 B / 449 行；父入口 13,771 B / 190 行 / 5 次路径提交。后者 6 条共 17,111 B / 452 行；父入口 4,174 B / 92 行 / 1 次。 | 名称相似度中；职责说明有意划界：前者做研发 Agent 角色委派，明确将 HTTP API 批处理路权交给兄弟技能；后者做多供应商 API 批次和车道限流（`muti-agents/SKILL.md:2-3, 19-23`，`多模型并发调度/SKILL.md:17-24, 54-68`）。两套都有 eval/results；`muti-agents` 另有委派脚本和脚本测试。用户要求的 10 路盘点属于当前直接使用线索，但不说明历史频率。 | 名字相近但没有直接替代证据，暂列“边界/误路由评估”，不是删除组；保留其不同的 FR，除非代表任务证明可由单一 DP 承接。 |
| `reasonix-dispatcher` 与多 Agent/多模型调度 | `reasonix-dispatcher` 7,947 B / 193 行 / 1 次路径提交；执行脚本和桥接脚本均存在。 | “分发”概念有表面重叠，名称相似度低至中。Reasonix skill 将 code/QA/analysis 路由到单个 Reasonix 执行器，并留 Hermes fallback；`muti-agents` 是有用户门禁的研发角色协作，`多模型并发调度` 是批处理 API 并行（`reasonix-dispatcher/SKILL.md:2-8, 88-98`）。本仓库有 script 与 test prompts/results，但安装到当前运行环境的证据为 U。 | 比较“自动单执行器路由”与“多角色委派/批次路权”的用户 FR 及成本、安全边界；不按分发一词判重。 |
| `skill-tracker` 与使用/收尾类流程 | `skill-tracker` 10,214 B / 204 行 / 1 次路径提交；仓库仅见 `scripts/skill-rebalance.sh`，另有提示词和 results 资产。 | 描述声称依赖 Hermes 原生 `skill_view` hook 和 `~/.hermes/scripts/skill-increment.py` 自动递增；这些集成文件不在本分片仓库中，`references/hook-integration.md` 也描述了对 Hermes 核心代码的外部补丁。运行时是否部署、是否有 `skill-track.tsv` 数据为 U。与 `hermes-session-harvest` 名称相似度低，功能分别是调用计数淘汰与会话内容沉淀。 | 先核实生产运行时集成与真实数据；无部署证据不能等同于零使用，也不能仅以脚本不在仓库判废。 |
| `plan-test-analysis` 与 Spec Kit 流程 | `plan-test-analysis` 1,322 B / 28 行 / 2 次路径提交；`speckit-loop` 父入口 7,251 B / 110 行 / 1 次。 | 名称相似度低，流程职责相交：前者提供轻量计划—验证—分析闭环，后者包括需求澄清、Plan/Tasks、实现、独立审查和收敛。`speckit-loop` 的 `何时不要使用` 明确要求清晰单点任务按最小阶段处理（`speckit-loop/SKILL.md:12-21, 35-44`）。本地无直接使用频率证据。 | 可能适合作为不同复杂度的两档路由，不足以判定冗余。比较代表性轻任务与复杂项目后再决定。 |
| `map-prompt2skill` 与写 Skill 类能力 | `map-prompt2skill` 5,273 B / 167 行 / 2 次路径提交。 | 它将单个/批量 Markdown prompt 转成标准 Skill，并按 `name` 去重（`map-prompt2skill/SKILL.md:2-3, 7-18`）；与 A-01 范围的 `write-skill*` 可能在新建 Skill 的结果上相交，但输入是既有 prompt 批量映射。当前没有直接使用证据。 | 作为跨分片比较候选交给协调节点；需由 A-01 同时核对输入契约、产物差异和重叠覆盖，不能单看“创建 skill”。 |
| `agent-skills/translate` 与 `translateTool-skills/translate` | 本分片旧路径 `SKILL.md` 1,456 B / 35 行 / 6 次路径提交。 | 名称完全相同；`agents.md` 声称旧路径已迁到 `translateTool-skills/translate`。旧套件中实际存在 `translateCsv.js`、术语、输入和输出资料；新路径的能力差异由 A-08 共同盘点。本任务明确确认这些样例、术语和输入/输出资料全部保留。多模型调度引用旧代码路径，同时 modelCatalog 只在新路径存在，迁移引用需核对。 | 这是迁移归属核对，不是单纯的删除候选；等待 A-08 并列比较后确认唯一 Skill 主入口，完整保留资料路径。 |
| VPN/TUN 父级、编排与诊断/验证子流程 | 20 条共 95,102 B / 3,467 行，绝大多数每条 1 次路径提交。父入口 7,179 B / 213 行 / 1 次；完整修复编排 8,570 B / 335 行 / 1 次；`诊断-网络拓扑分析` 4,822 B / 162 行 / 1 次，`诊断-网络拓扑` 1,651 B / 72 行 / 1 次；`分析-路由表与优先级` 4,674 B / 149 行 / 1 次，`诊断-TUN状态` 1,157 B / 62 行 / 1 次；两项验证分别为 5,648 B / 216 行与 2,269 B / 104 行，各 1 次。 | 名称/流程相似度中至高；父级与完整修复编排都描述端到端流程，拓扑及路由诊断、连通性验证也存在相似名称。源文档区分“采集接口/目标网段”“路由根因分析”“命令级状态检查”“完整自动编排”。目录有 evals 与 Darwin baseline/final 报告；仓库文档自述不可视为本轮重新运行。另发现多个对子 Skill 的失效引用，见“路径与路由风险”。 | 优先核对每个能力是否为独立可验收 FR；只比较重叠子集，不把完整 20 条当作整体删除单元。失效路由应在后续共享入口/引用修复阶段处置。 |
| VSCode 扩展迁移的未完成场景 | 9 条共 34,635 B / 1,099 行；父入口 8,267 B / 219 行，批量部署 1,214 B / 49 行，持续同步 1,218 B / 49 行，各 1 次路径提交。 | 父入口描述支持一次性迁移、持续同步、批量部署（`迁移类vscode的扩展/SKILL.md:2-3, 105-121`）；两个意图入口明确标 `(待实现)`，正文也标记“流程设计（待实现）”和“待实现”（`intention-skills/持续同步/SKILL.md:2-3, 18, 49`；`intention-skills/批量部署/SKILL.md:2-3, 18, 49`）。一次性迁移及部分原子功能存在。该套件有 test-cases、results、Darwin baseline/analysis 文件；baseline 明示多项场景未测。长期调用频率 U。 | 高优先级不完整项；若近期无需该能力，应在候选比较及用户勾选后从可触发入口移除这两个场景，并同步父描述；若需求仍在，需实现并做定向评测。不能宣称该套件整体废弃。 |

## 其他独立能力与证据

- `QA转面经`：父级编排框架库、QA 体量分析、写作组装、知识关系图和方法论。包含 10 个 Skill 文件，另有 `evals/evals.json`、`results.tsv`、test-run 摘录、Darwin baseline/trial。辅助 few-shot 不含 frontmatter，按样例处理。
- `create-MCP-Server`：父级端到端 MCP Server 创建；3 个 intention 和 5 个 feature 提供需求、传输协议、FastMCP、Agent 注册、配置、启动、安全沙箱能力；2 个无 frontmatter 模板为代码样板。包含 evals 和可运行 test client 样例。
- `hermes-session-harvest`：会话结束时识别新命令序列、未覆盖场景和可清理产物；有父子文件但本次未找到其专属行为评测结果。实际 OpenCLI/Hermes 接入状态 U。
- `多模型并发调度`：有 `lib/laneDispatcher.js`、`scripts/probe-models.js`、模型配置、evals 和结果，不是只有概念说明；外部 API 凭据/实时可达状态未在本次检查。
- `批量设计多元语料`：围绕 RAG 语料挖掘、跨模块旅程、格式导出、门禁和续跑，8 个 Skill 文件；有 eval prompts/results 与 Darwin 报告。与通用计划/测试能力的关系是局部流程复用，未见整组替代者。
- `system-skills/my-skills`：B 端规则来源，`agents.md` 明确作为编码/改码规则唯一源；应按系统级共享能力单独评估，不与普通业务 Skill 混为候选。
- `karpathy-guidelines`：外部来源的通用代码行为约束，仓库使用/运行时加载证据 U；与本地 B 端规则部分表面相近，但目标用户、规则细节与生效方式尚未比较。
- `conversation-summary`：会话状态的结构化续接摘要；`ai-collaboration-rules`：多步协作的范围、证据与交付约束；`gen-debugskills`：生成调试 Skill。都可能与跨分片通用流程或 A-01 的写 Skill 流程有局部相交，暂缺替代证据。

## 路径与路由风险

以下为静态路径核对中确认不存在的目标；不能推断为有意废弃，后续须检查是否迁移后遗漏，并在实现前补齐或改写引用：

1. MCP 创建流程引用 `feature-skills/封装FastMCP工具/SKILL.md` 等路径时，源文件在 `intention-skills/策略-新建MCP-Server/SKILL.md:18-22`；少了一层 `../`。父 Skill 的 Hermes 教程引用写成 `references/Hermes+迷你主机搭建教程.md`，仓库实际文件是 `references/Hermes+迷你主机搭建MCP Server教程.md`（`create-MCP-Server/SKILL.md:109`）。
2. 多模型调度父/子文件部分引用 `translate/lib/modelCatalog.js`；目标在当前相对路径不存在，新目录实际为 `translateTool-skills/translate/lib/modelCatalog.js`。同一套件对子路径 `translateCsv.js` 的旧目录引用仍可解析，说明迁移指向不一致。
3. VPN/TUN 的 `SKILL.md:115-116` 指向不存在的 `feature-skills/执行-配置系统代理/SKILL.md`、`执行-重启服务/SKILL.md`；`intention-skills/策略-配置方案决策/SKILL.md:170-171` 也指向这两项不存在的技能。
4. VPN/TUN 的 `intention-skills/分析-路由表与优先级/SKILL.md:52,144` 指向不存在的 `feature-skills/执行-查询路由表/SKILL.md`；`intention-skills/验证-网络连通性测试/SKILL.md:63,199` 指向不存在的 `feature-skills/执行-连通性测试/SKILL.md`；`feature-skills/故障排查-常见问题决策树/SKILL.md:213` 指向不存在的 `feature-skills/执行-配置系统代理/SKILL.md`。当前相邻目录有 `执行-查询网络状态` 与 `验证-访问测试`，但不能据名字假设它们可无损替代。

此外，VPN/TUN 的 `README.md` 和 `feature-skills/README.md` 列出不在冻结 Skill 文件清单中的上述执行技能；这些是路由/目录漂移证据，非本分片遗漏路径。

## 完整路径覆盖清单

以下 100 条路径均从本分片冻结清单读取，每条恰好列出一次。路径类型按父/子/辅助用途说明；辅助路径不计作独立触发入口。

### `.cursor/skills/`（9）

| 路径 | 角色 / 用户可观察能力 |
|---|---|
| `.cursor/skills/speckit-analyze/SKILL.md` | 命令入口：Spec、Plan、Tasks 一致性分析 |
| `.cursor/skills/speckit-checklist/SKILL.md` | 命令入口：生成需求质量检查表 |
| `.cursor/skills/speckit-clarify/SKILL.md` | 命令入口：澄清需求并更新 Spec |
| `.cursor/skills/speckit-constitution/SKILL.md` | 命令入口：创建或更新项目 Constitution |
| `.cursor/skills/speckit-converge/SKILL.md` | 命令入口：对照实现差距并补充任务 |
| `.cursor/skills/speckit-implement/SKILL.md` | 命令入口：执行 `tasks.md` 实现任务 |
| `.cursor/skills/speckit-plan/SKILL.md` | 命令入口：生成技术规划产物 |
| `.cursor/skills/speckit-specify/SKILL.md` | 命令入口：从自然语言建立/更新 Spec |
| `.cursor/skills/speckit-tasks/SKILL.md` | 命令入口：生成有依赖顺序的任务清单 |

### `agent-skills/QA转面经/`（10）

| 路径 | 角色 / 用户可观察能力 |
|---|---|
| `agent-skills/QA转面经/SKILL.md` | 父入口：把技术 QA 沉淀为面经风格经验贴 |
| `agent-skills/QA转面经/assets/few-shot-example/SKILL.md` | 辅助 few-shot 样例，无 frontmatter |
| `agent-skills/QA转面经/feature-skills/写入-经验贴文档/SKILL.md` | 子 Skill：按框架、方法论和关系图组装经验贴 |
| `agent-skills/QA转面经/feature-skills/建模-知识关系图谱/SKILL.md` | 子 Skill：建立知识点关系图谱 |
| `agent-skills/QA转面经/feature-skills/提炼-文档参考框架/SKILL.md` | 子 Skill：提炼可复用文档框架 |
| `agent-skills/QA转面经/feature-skills/选择-嵌入学习方法论/SKILL.md` | 子 Skill：选择费曼等学习方法嵌入方式 |
| `agent-skills/QA转面经/intention-skills/分析-QA体量与doc_type/SKILL.md` | 子 Skill：分析知识点体量、快问数量及文档类型 |
| `agent-skills/QA转面经/intention-skills/分析-参考框架就绪/SKILL.md` | 子 Skill：加载或推荐参考框架 |
| `agent-skills/QA转面经/intention-skills/编排-QA沉淀为经验贴/SKILL.md` | 子 Skill：编排框架、分析、写作与组装 |
| `agent-skills/QA转面经/references/方法论库/SKILL.md` | 内部参考：写作方法选择规则 |

### 独立通用能力（8）

| 路径 | 角色 / 用户可观察能力 |
|---|---|
| `agent-skills/ai-collaboration-rules/SKILL.md` | 多步协作的澄清、范围、验证和交付规则 |
| `agent-skills/conversation-summary/SKILL.md` | 保存结构化会话续接摘要 |
| `agent-skills/gen-debugskills/SKILL.md` | 生成或改造专项调试 Skill |
| `agent-skills/map-prompt2skill/SKILL.md` | 单个/批量 prompt 转标准 Skill 并按 name 去重 |
| `agent-skills/plan-test-analysis/SKILL.md` | 轻量计划—验证—分析闭环 |
| `agent-skills/reasonix-dispatcher/SKILL.md` | 自动路由到 Reasonix 单执行器并处理 fallback |
| `agent-skills/skill-tracker/SKILL.md` | Hermes Skill 调用计数、Top-30 与 LFU 重平衡 |
| `agent-skills/translate/SKILL.md` | 批量翻译 CSV 英文列并做质检 |

### `agent-skills/create-MCP-Server/`（11）

| 路径 | 角色 / 用户可观察能力 |
|---|---|
| `agent-skills/create-MCP-Server/SKILL.md` | 父入口：完整创建 MCP Server 并注册到 Agent |
| `agent-skills/create-MCP-Server/feature-skills/封装FastMCP工具/SKILL.md` | 子 Skill：把 Python 函数封装为 FastMCP tool |
| `agent-skills/create-MCP-Server/feature-skills/注册到Agent/SKILL.md` | 子 Skill：注册到 Reasonix、OpenCode、Hermes 或 Claude Code |
| `agent-skills/create-MCP-Server/feature-skills/生成mcp配置/SKILL.md` | 子 Skill：生成 `.mcp.json` |
| `agent-skills/create-MCP-Server/feature-skills/生成启动脚本/SKILL.md` | 子 Skill：生成平台启动脚本/Dockerfile |
| `agent-skills/create-MCP-Server/feature-skills/配置安全沙箱/SKILL.md` | 子 Skill：配置白名单、大小和权限边界 |
| `agent-skills/create-MCP-Server/intention-skills/分析-需求理解/SKILL.md` | 子 Skill：提炼工具清单、Schema 与安全边界 |
| `agent-skills/create-MCP-Server/intention-skills/策略-新建MCP-Server/SKILL.md` | 子 Skill：组装 MCP Server 生成流程 |
| `agent-skills/create-MCP-Server/intention-skills/策略-选择传输协议/SKILL.md` | 子 Skill：选择 HTTP/SSE/stdio |
| `agent-skills/create-MCP-Server/template/FastMCP-Server模板/SKILL.md` | 辅助代码模板，无 frontmatter |
| `agent-skills/create-MCP-Server/template/最小HTTP-Server模板/SKILL.md` | 辅助代码模板，无 frontmatter |

### `agent-skills/hermes-session-harvest/`（4）

| 路径 | 角色 / 用户可观察能力 |
|---|---|
| `agent-skills/hermes-session-harvest/SKILL.md` | 父入口：扫描会话经验并沉淀或清理产物 |
| `agent-skills/hermes-session-harvest/feature-skills/检测新增命令序列/SKILL.md` | 子 Skill：识别可复用命令序列 |
| `agent-skills/hermes-session-harvest/feature-skills/检测未覆盖场景/SKILL.md` | 子 Skill：识别路由表未覆盖场景 |
| `agent-skills/hermes-session-harvest/feature-skills/清理废弃产物/SKILL.md` | 子 Skill：产出待用户确认的清理候选 |

### `agent-skills/muti-agents/`（6）

| 路径 | 角色 / 用户可观察能力 |
|---|---|
| `agent-skills/muti-agents/SKILL.md` | 父入口：核实宿主、选择研发协作方案、经授权委派并验收 |
| `agent-skills/muti-agents/feature-skills/执行-T3Code分模型委派/SKILL.md` | 子 Skill：按已选方案委派至 T3 Code |
| `agent-skills/muti-agents/feature-skills/扩展-新Agent适配Loop/SKILL.md` | 子 Skill：受控适配新 Agent 宿主 |
| `agent-skills/muti-agents/feature-skills/沉淀-新协作方案/SKILL.md` | 子 Skill：确认后登记新协作方案 |
| `agent-skills/muti-agents/intention-skills/识别-当前Agent与适配决策/SKILL.md` | 子 Skill：识别宿主和委派通道 |
| `agent-skills/muti-agents/intention-skills/选择-多Agent协作方案/SKILL.md` | 子 Skill：列出方案并交用户选择 |

### `agent-skills/speckit-loop/`（7）

| 路径 | 角色 / 用户可观察能力 |
|---|---|
| `agent-skills/speckit-loop/SKILL.md` | 父入口：按阶段编排需求、规划、实现、审查和收敛 |
| `agent-skills/speckit-loop/feature-skills/Analyze与Converge/SKILL.md` | 子 Skill：检查规格一致性与实现差距 |
| `agent-skills/speckit-loop/feature-skills/TDD实现与独立审查/SKILL.md` | 子 Skill：TDD 实现并分离审查者 |
| `agent-skills/speckit-loop/feature-skills/计划拆分与依赖排程/SKILL.md` | 子 Skill：制定 Plan、Tasks 与并行边界 |
| `agent-skills/speckit-loop/feature-skills/需求采访与规格澄清/SKILL.md` | 子 Skill：收集需求并形成/澄清 Spec |
| `agent-skills/speckit-loop/intention-skills/流程密度与需求门禁/SKILL.md` | 子 Skill：按影响和不确定性选流程密度 |
| `agent-skills/speckit-loop/intention-skills/阶段编排与回流/SKILL.md` | 子 Skill：跨开发阶段路由和失败回流 |

### 网络、批处理、迁移套件（43）

| 路径 | 角色 / 用户可观察能力 |
|---|---|
| `agent-skills/vpn和tun模式绕过内网/SKILL.md` | 父入口：FlClash TUN 内网/外网诊断、决策、配置流程 |
| `agent-skills/vpn和tun模式绕过内网/feature-skills/修复-TUN路由排除/SKILL.md` | 子 Skill：配置 TUN 内网路由排除 |
| `agent-skills/vpn和tun模式绕过内网/feature-skills/修复-fake-ip过滤/SKILL.md` | 子 Skill：调整 fake-ip-filter 防 DNS 劫持 |
| `agent-skills/vpn和tun模式绕过内网/feature-skills/修复-静态路由/SKILL.md` | 子 Skill：配置静态路由方案 |
| `agent-skills/vpn和tun模式绕过内网/feature-skills/执行-查询网络状态/SKILL.md` | 子 Skill：读取网卡、IP、网关和 metric |
| `agent-skills/vpn和tun模式绕过内网/feature-skills/执行-添加静态路由/SKILL.md` | 子 Skill：执行 Windows 静态路由添加 |
| `agent-skills/vpn和tun模式绕过内网/feature-skills/执行-调整网卡跃点数优先级/SKILL.md` | 子 Skill：调整 Windows 网卡 metric |
| `agent-skills/vpn和tun模式绕过内网/feature-skills/执行-配置FlClash/SKILL.md` | 子 Skill：设置 FlClash 出站接口和排除路由 |
| `agent-skills/vpn和tun模式绕过内网/feature-skills/故障排查-常见问题决策树/SKILL.md` | 子 Skill：按故障症状定位常见原因 |
| `agent-skills/vpn和tun模式绕过内网/feature-skills/诊断-DNS配置/SKILL.md` | 子 Skill：检查 DNS/fake-ip 配置 |
| `agent-skills/vpn和tun模式绕过内网/feature-skills/诊断-TUN状态/SKILL.md` | 子 Skill：读取 TUN 网卡、路由及 metric |
| `agent-skills/vpn和tun模式绕过内网/feature-skills/诊断-网络拓扑/SKILL.md` | 子 Skill：判断本机/目标网段及网关关系 |
| `agent-skills/vpn和tun模式绕过内网/feature-skills/验证-访问测试/SKILL.md` | 子 Skill：用 ping/路由/访问验证修复 |
| `agent-skills/vpn和tun模式绕过内网/intention-skills/决策-解决方案选择/SKILL.md` | 子 Skill：按根因挑选修复策略 |
| `agent-skills/vpn和tun模式绕过内网/intention-skills/分析-网络问题类型/SKILL.md` | 子 Skill：区分 DNS、路由、拓扑或复合问题 |
| `agent-skills/vpn和tun模式绕过内网/intention-skills/分析-路由表与优先级/SKILL.md` | 子 Skill：分析路由表、metric、代理与配置根因 |
| `agent-skills/vpn和tun模式绕过内网/intention-skills/策略-配置方案决策/SKILL.md` | 子 Skill：编排待执行配置及顺序 |
| `agent-skills/vpn和tun模式绕过内网/intention-skills/编排-完整修复流程/SKILL.md` | 子 Skill：自动串联诊断、配置和验证闭环 |
| `agent-skills/vpn和tun模式绕过内网/intention-skills/诊断-网络拓扑分析/SKILL.md` | 子 Skill：识别网卡角色和 TUN 拓扑 |
| `agent-skills/vpn和tun模式绕过内网/intention-skills/验证-网络连通性测试/SKILL.md` | 子 Skill：验证内网、外网和浏览器连通性 |
| `agent-skills/多模型并发调度/SKILL.md` | 父入口：提议模型、路权分配和批次调度 |
| `agent-skills/多模型并发调度/feature-skills/执行-车道限流调度/SKILL.md` | 子 Skill：按模型 lane 限流执行批次 |
| `agent-skills/多模型并发调度/feature-skills/探测-模型可用性/SKILL.md` | 子 Skill：探测模型连通和定价状态 |
| `agent-skills/多模型并发调度/intention-skills/分析-任务分类与模型提案/SKILL.md` | 子 Skill：分类任务并提案模型池 |
| `agent-skills/多模型并发调度/intention-skills/分析-路权判定/SKILL.md` | 子 Skill：计算 lane 和批次路权 |
| `agent-skills/多模型并发调度/intention-skills/编排-加权调度/SKILL.md` | 子 Skill：组装加权调度 CLI 执行方案 |
| `agent-skills/批量设计多元语料/SKILL.md` | 父入口：从语料 Goal 到验收 PASS 的 RAG 数据流程 |
| `agent-skills/批量设计多元语料/feature-skills/导出-多格式raw与数据集/SKILL.md` | 子 Skill：导出多格式 raw 和数据集 |
| `agent-skills/批量设计多元语料/feature-skills/挖掘-模块语料/SKILL.md` | 子 Skill：从 UI 源码挖掘单模块语料 |
| `agent-skills/批量设计多元语料/feature-skills/挖掘-跨模块旅程/SKILL.md` | 子 Skill：挖掘跨模块端到端旅程 |
| `agent-skills/批量设计多元语料/feature-skills/核验-门禁脚本与续跑/SKILL.md` | 子 Skill：跑门禁并按失败续跑 |
| `agent-skills/批量设计多元语料/feature-skills/落盘-门禁与看板/SKILL.md` | 子 Skill：落盘评测门禁、目标和看板 |
| `agent-skills/批量设计多元语料/intention-skills/分析-语料缺口与阈值提案/SKILL.md` | 子 Skill：分析覆盖缺口并提案调整阈值 |
| `agent-skills/批量设计多元语料/intention-skills/编排-语料Goal到门禁PASS/SKILL.md` | 子 Skill：编排模块挖掘、导出、门禁闭环 |
| `agent-skills/迁移类vscode的扩展/SKILL.md` | 父入口：在类 VS Code 编辑器间迁移扩展 |
| `agent-skills/迁移类vscode的扩展/feature-skills/兼容性检测/SKILL.md` | 子 Skill：人工检查目标扩展兼容性 |
| `agent-skills/迁移类vscode的扩展/feature-skills/冗余扩展识别/SKILL.md` | 子 Skill：筛选冗余扩展并预览删除影响 |
| `agent-skills/迁移类vscode的扩展/feature-skills/失效扩展分析/SKILL.md` | 子 Skill：分析失效扩展并生成重装建议 |
| `agent-skills/迁移类vscode的扩展/feature-skills/扩展目录复制/SKILL.md` | 子 Skill：生成扩展目录复制脚本 |
| `agent-skills/迁移类vscode的扩展/feature-skills/清理脚本生成/SKILL.md` | 子 Skill：按用户选择生成清理脚本 |
| `agent-skills/迁移类vscode的扩展/intention-skills/一次性迁移/SKILL.md` | 子 Skill：单次完整迁移扩展 |
| `agent-skills/迁移类vscode的扩展/intention-skills/批量部署/SKILL.md` | 子 Skill：批量部署入口，明确标为待实现 |
| `agent-skills/迁移类vscode的扩展/intention-skills/持续同步/SKILL.md` | 子 Skill：持续同步入口，明确标为待实现 |

### `system-skills/`（2）

| 路径 | 角色 / 用户可观察能力 |
|---|---|
| `system-skills/andrej-karpathy-skills/skills/karpathy-guidelines/SKILL.md` | 系统级通用代码行为指导 |
| `system-skills/my-skills/SKILL.md` | 系统级 B 端编码规则；项目说明指定为唯一规则来源 |

## 交接建议

1. 先把本报告中确认的断链与候选组带入单一协调节点的全库矩阵，不在本分片修复共享路由或修改 Skill。
2. Speckit、VPN/TUN、Reasonix/Agent 调度等候选按真实 FR/DP 和代表任务继续比较；使用频率缺失项标为 `unknown`。
3. 翻译迁移候选必须等待 A-08；完整保留翻译目录样例、术语、输入和输出资料。
4. VSCode 批量部署/持续同步仅在 I-03 逐组比较、用户勾选后决定移除入口或补全实现。

## 自检

- 覆盖数量：100 条；分区计数 `89 + 9 + 2 = 100`。
- 唯一路径：本报告清单按 Git 路径逐项复核，无重复。
- 缺少 frontmatter：3 条且均归辅助样例/模板。
- 技能源码、共享入口、Goal/Issue 正文：未修改。
- 测试与 Darwin 评测：本分片未运行；仅登记仓库现存评测资产及其自述，运行结果需在 I-03 定向复核。
