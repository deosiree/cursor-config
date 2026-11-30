# 技能精简候选比较

## 状态与证据口径

- Goal：[[docs/development/skill-library-reduction/goal.md]]；I-01 至 I-05 的盘点、矩阵、用户选择、候选变更和共享入口 Fan-in 已完成；I-06 终验已记录 G-02/G-04 限制和外部状态未知项。
- 冻结盘点基线：`main@22cce36`；PR #37 的执行基线为 `main@4eae3db`，执行期间曾快进至 `origin/main@f1fe7f6`。这些提交号是历史基线，不表示当前分支位置。
- 十份分片合计覆盖 733 条唯一路径。表中只列可能影响入口、能力替代或维护成本的候选组；不是 733 条文件的删除清单。
- 长名单中的体量和行数沿用各分片冻结报告，仅作初筛；分片的行数和工作树换行口径不完全一致，不据此跨组排名。统一指标采用 Git blob 字节、物理总行数和路径提交触及数，均为历史基线测量。
- Git 触及次数表示可见提交，不等同于发布版本、语义迭代或使用频率；用户直接提供的使用证据只记在能力证据中，不由 Git 次数推导。
- `unknown` 表示无可核实数据；不得把它解释为零。用户提供的直接使用证据单独列出。
- “比较优先级”表示需要的评估深度，不是删除概率。`replacement` 只表示存在值得验证的承接关系，不代表已证明可替代。
- PR #37 按用户确认删除了旧 `agent-skills/translate/` 目录及其资料；不恢复这些文件。此前“资料全部保留”的标准不是已达成的验收结论，后续如确实缺少材料，先经 HITL 确认。

## 候选长名单

| ID | 候选能力 / 相关路径 | 比较信号（字节 / 行 / Git 触及） | 能力、替代证据与未知 | 级别 |
| --- | --- | --- | --- | --- |
| C-01 | `写skill` / `write-skill-single` / `write-skill-lite` | `写skill` 8,203 / 156 / 7；single 7,203 / 134 / 6；lite 1,974 / 38 / 1 | 父入口负责分类、分层路由和质量入口；single 提供 TDD 与固定交付约束；lite 是快速阅读入口。用户确认 `写skill` 经常使用、迭代次数一般；其他入口的调用频率 `unknown`。 | P1；必须保留 `写skill` 的高频使用证据 |
| C-02 | 四个“真实历史样本型模板”入口 | 每项 927–1,094 / 25–27 / 1 | 分别产出 RED before、GREEN after、MVP、Snapshot；输出状态不同，不是已证实的同一 FR。 | P2；可比较入口粒度，底层样本须留存 |
| C-03 | `map-prompt2skill` / `写skill` | `map-prompt2skill` 5,273 / 167 / 2；`写skill` 8,203 / 156 / 7 | 前者把已有 prompt 单个/批量映射成标准 Skill；后者处理需求澄清、设计、实现、质量流程。输入与交付边界不同。 | P2；尚无完全替代证据 |
| C-04 | Spec Kit 原生命令 / `speckit-loop` | 原生命令套件 137,215 B / 9 份；`speckit-loop` 21,598 B / 7 份；`speckit-specify` 19,382 / 346 / 1；loop 主入口 7,251 / 110 / 1 | 原生命令分阶段处理 Spec/Plan/Tasks；本地 loop 编排阶段门禁、审查和回退。用户本轮明确使用 `speckit-specify`；真实长期调用率 `unknown`。 | 保留为不同层；先核实加载方式，不按名称合并 |
| C-05 | `plan-test-analysis` / `speckit-loop` | `plan-test-analysis` 1,322 / 28 / 2；loop 主入口 7,251 / 110 / 1 | 前者是轻量计划—验证—分析；后者覆盖多阶段项目。可以是复杂度路由，不足以证明冗余。 | P2；代表轻任务与复杂项目再比较 |
| C-06 | `agent-skills/translate` / `translateTool-skills/translate` | 旧目录 24 个文件；新目录 106 个文件（均排除 node_modules）；旧入口 1,456 / 35 / 6；新套件 8 份 `SKILL.md`、32,909 B、715 行、12 次文件触及 | 冻结盘点时，旧目录相对路径都在新目录存在；12 个同相对路径文件哈希不同，82 个新目录独有文件。旧 `SKILL.md` 另要求每次 Web 检索并引用 2 个来源；新入口承担 CSV/XLSX 多模式与防错位。静态材料不能证明能力等价或真实运行时可达。PR #37 随后删除旧目录及其资料；以上差异仅作冻结基线证据。 | PR #37 已按用户确认删除旧目录及资料，保留新入口；未来如有实际资料缺口，走 HITL 确认，不恢复旧目录。 |
| C-07 | 旧 `translate` 模型探测 / 多模型调度新探测 / 旧 `agent-skills` 镜像 | 旧 1,746 / 35 / 1；新 2,054 / 45 / 1；镜像 2,054 / 45 / 1 | 冻结盘点中，旧入口明确写已迁移；`agent-skills` 镜像与新入口的基线 Git blob 完全相同。新入口额外覆盖路权和定价状态。 | 用户选择 B 已执行：两个旧入口已删除，新探测入口保留且父路由改指该入口；仓库外运行时可达状态未知。 |
| C-08 | 路由鉴权前缀模糊匹配 / 迭代剥离匹配 | 旧 716 / 12 / 2；新 8,595 / 133 / 1 | 冻结盘点时，旧技能和 README 明确标为废弃并指向新技能；旧算法为单次前缀回退，新算法有迭代剥离及拒绝边界。运行时外部引用 `unknown`。 | 用户选择 B 已执行：旧前缀匹配入口已删除，迭代剥离匹配保留，当前 README 和路由已更新。 |
| C-09 | VSCode 扩展持续同步、批量部署 | 父入口 8,267 / 219 / 1；两个未完成子入口各 1,218 / 49 / 1 | 冻结盘点时，父入口仍把 `continuous` / `batch` 路由描述为可用，两个子入口正文末尾标“待实现”；README 仍给操作步骤，测试提示/eval 仍有正向期望。一次性迁移和其他原子功能仍存在。实际需求频率 `unknown`。 | 用户选择 A 已执行：两个未完成入口已删除，父入口和 README 只保留已支持的一次性迁移场景；套件其他可用入口保留。 |
| C-10 | UI 用例 v1 已退役路由 / v2 整文件导出流程 | v1 493 / 10 / 3；v2 2,948 / 70 / 5 | v1 入口和当前操作引用已按用户选择 A 移除；父入口及当前配置说明只使用 v2，eval/报告保留 v1 历史名称。 | 用户选择 A 已执行：删除 v1 入口和活动引用；v2 流程及历史评测保留。 |
| C-11 | `common-skills/wiki-skills/` 残留 | 没有纳入 733 条清单的受跟踪 `SKILL.md`；README 与 `.gitmodules` 有历史声明 | 冻结盘点时，`agents.md` 已标记由 `obsidian-skills` 取代，旧目录没有受跟踪的 Skill 入口。PR #37 删除旧 README 和两条旧子模块登记；现存 `obsidian-skills` 路由与资料仍在。外部加载状态 `unknown`。 | 用户选择 A 已执行：清理旧目录说明和安装登记；这只表示旧登记/说明被移除，不表示 Obsidian 实际能力被删除。 |
| C-12a | 马斯克独立角色入口 / Nuwa 示例 | 两份均 24,028 / 384 / 1；SHA-256 相同 | 冻结盘点时两份内容完全相同；是否触发嵌套示例 `unknown`。 | 用户选择删除两份已执行；相关研究材料及 README 保留，外部加载器状态未知。 |
| C-12b | 费曼独立角色入口 / Nuwa 示例 | 两份均 24,148 / 447 / 1；SHA-256 相同 | 冻结盘点时两份内容完全相同；独立调用量和嵌套加载规则 `unknown`。 | 用户选择删除两份已执行；方法论索引改为保留来源说明，不再链接已删入口；其他研究材料保留。 |
| C-12c | Karpathy 独立角色入口 / Nuwa 示例 | 两份均 27,364 / 456 / 1；SHA-256 相同 | 冻结盘点时两份内容完全相同；是否有外部入口 `unknown`。 | 用户选择删除两份已执行；其他研究材料和 README 保留，外部加载器状态未知。 |
| C-12d | 芒格独立角色入口 / Nuwa 示例 | 两份均 25,006 / 418 / 1；SHA-256 相同 | 冻结盘点时两份内容完全相同；调用量和嵌套加载规则 `unknown`。 | 用户选择删除两份已执行；其他研究材料和 README 保留，外部加载器状态未知。 |
| C-12e | 乔布斯独立角色入口 / Nuwa 示例 | 两份均 23,651 / 380 / 1；SHA-256 相同 | 冻结盘点时两份内容完全相同；示例路径也可能用于生成器演示，实际用途 `unknown`。 | 用户选择删除两份已执行；其他研究材料和 README 保留，外部加载器状态未知。 |
| C-13 | 飞书下载旧入口处置 | `feishu2md-下载到本地/SKILL.md`：10,446 B / 258 行 / 2 次 Git 触及（A-09 冻结分片中的本地 C-01 指标；不含包内其他文件） | CLI 下载 Markdown/媒体并覆盖 wiki；有 3 个 test prompts 和两轮评分记录（58→84，目标 85），但不等同于独立行为评测通过。用户明确表示旧入口无人使用并单独授权删除；该使用证据与 Git 触及次数分开。 | 已按用户指示移除当前入口和活动路由；公共 OpenCLI/浏览器路径保留，不读取或输出凭据，不做行为评测 |
| C-14 | 网页剪藏 / Wiki ingest / `route-obsidian` | 6,341 / 174 / 2；12,774 / 278 / 1；6,088 / 132 / 2 | 一个强调来源网页和 Clippings，一个是多动词知识摄入，路由器已有意区分；输入元数据、媒体和输出不同。 | P2；相邻能力，不按父子路由判重 |
| C-15 | Obsidian vault 写入 / Wiki save | vault 8,092 / 284 / 3；Wiki 12,774 / 278 / 1 | 当前路由把 vault 写入设为首选、Wiki save 作可行性失败时回退；独有编辑/目录能力未对齐。 | P2；若评测，限定相同保存任务 |
| C-16 | 通用 `todolist` / DOM、数据流、生产风险专项检查 | todolist 1,430 / 32 / 1；data-flow 1,511 / 27 / 1；DOM 1,371 / 26 / 1；prod-risk 1,242 / 26 / 1 | 通用入口正文包含专项清单，专项入口有各自诊断深度。实际父子加载与直接调用频率 `unknown`。 | P2；比较统一入口价值与专项深度 |
| C-17 | VPN/TUN 诊断与完整修复子流程 | 根入口 7,179 / 213 / 1；完整修复编排 8,570 / 335 / 1；部分诊断节点 1,157–4,822 B | 端到端编排、拓扑分析、路由分析、状态检查及连通性验证职责不同；报告发现多个失效子技能引用。 | P2；先修复引用目标识别，不把断链当作冗余证据 |
| C-18 | 权限 E2E 通用、双会话、CSV 工作流 | 3,090 / 62 / 1；10,936 / 177 / 2；3,520 / 68 / 1；编排入口 4,893 / 91 / 1 | 分别覆盖浏览器运行时检查、admin/test 单轮会话、结果落 CSV 和重复权限点编排；当前是不同流程层。 | P2；按真实任务比较，不按“权限测试”名称合并 |
| C-19 | HTTP pytest / CSV 驱动 hytests | 8,148 / 174 / 2；10,095 / 202 / 1 | 一个写 `tests/` 的 Gateway 黑盒测试，一个写 `hytests/` 并映射 CSV case ID、registry 和 case report；双方根入口互相分流。 | 暂保留；没有替代证据 |
| C-20 | Git 大体量多阶段套件 | `推送草稿+revert草稿` 16,502 / 295 / 2、23 份 Skill 文件/60,228 B；`git-commit-batching-workflow` 7,560 / 98 / 1、11 份/51,286 B | 体量和维护负担值得审阅；提交/推送阶段、整支合并、cherry-pick、sandbox 的前置条件不同。`issue-pr-loop` 主入口 8,431 / 108 / 6 且近期持续维护，不列首轮弱项。 | P2 maintenance review；高体量不等于弱或低使用 |
| C-21 | Go 总入口 / 六个 Go 专项 | 总入口 1,490 / 39 / 1；各专项约 1,379–1,583 B / 1 次 | 总入口路由到不同技术主题；路由说明和子技能有范围交叠，但不证明专项功能可合并。 | P2；先核实运行时是否重复触发 |
| C-22 | i18n 组件、迁移和 I18nInput 相邻能力 | 根入口 7,382 / 193 / 3；单步路由 6,172 / 127 / 5；子技能数 19 | 有模板、纯 TS、动态回调、locale key、缓存投影等明确技术边界；多项 dry-run 结果不能当作真实项目成功率。 | P2；只对影响独立 FR 的短名单做 E2 |
| C-23 | qiankun before/after 与 few-shot 样例 | 两个 before/after 对为 1,455–2,579 B / 46–73 行 / 1；few-shot 2,406–2,514 B / 76–80 行 / 1 | 样本存在代码重叠，但 few-shot 还含触发话术和 traceability；更像重复维护成本，不是应删掉用户场景。 | P2 maintenance review；保留场景与验收证据 |
| C-24 | Transfer v1/v2 页面接入近似项 | 父 7,855 / 121 / 2；v1 9,593 / 167 / 2；v2 6,176 / 100 / 1 | v1 只在明确要求或 v2 不适配时用；v2 是默认多列壳。不同 props、样本和验收。 | 暂保留；名称相似是误报 |

## 待选组统一指标

以下数值基于执行基线 `origin/main@4eae3db`。单项格式为 Git blob UTF-8 字节 / 物理总行数 / `git log --follow` 路径触及次数；套件汇总的触及数为逐文件相加，可能重复计算同一提交。它们是体量和维护活动信号，不代表质量或使用频率。

| 组 | 统一指标 | 说明 |
| --- | --- | --- |
| C-01 | `写skill` 8,012 / 191 / 7；single 7,046 / 157 / 6；lite 1,922 / 52 / 1 | 用户选择 B：保留 `写skill` 主入口，single 规范内化到 `references/callback-guardrails.md`，single/lite 独立入口移除。E-01 没有评测当前内化后的主 Skill。 |
| C-06 | 旧主入口 1,421 / 35 / 6；新主入口 14,116 / 243 / 5；新套件 8 份 `SKILL.md` 合计 32,194 / 715 / 12 | 均为冻结执行基线的历史值，套件汇总不含非 `SKILL.md` 资料；PR #37 有意删除旧 `agent-skills/translate/` 目录及资料，不以这些基线指标表示资料仍存在或旧保留标准已达成。 |
| C-07 | 旧翻译探测 1,746 / 35 / 1；新探测 2,054 / 45 / 1；旧 `agent-skills` 镜像 2,054 / 45 / 1 | 后两者在执行基线的 Git blob 完全相同；PR #37 删除旧入口和镜像，保留 `translateTool-skills/多模型并发调度` 下的新入口。 |
| C-08 | 旧前缀匹配 700 / 16 / 2；迭代剥离 8,411 / 184 / 1 | 新入口明显更大，不能单凭体量认定更好；表内能力差异与引用审计另列。 |
| C-09 | 父入口 8,048 / 219 / 1；持续同步 1,169 / 49 / 1；批量部署 1,165 / 49 / 1 | 均为冻结执行基线值；两个未实现入口已按用户选择删除，父入口按 PR #37 收敛到当前支持的一次性迁移。 |
| C-10 | 已退役 v1 483 / 10 / 3；v2 2,878 / 70 / 5 | 用户选择 A：移除 v1 触发入口和当前操作引用；历史 eval 与报告保留。 |
| C-11 | `wiki-skills/README.md` 3,621 / 89 / 1 | `.gitmodules` 另有两条旧目录声明；该组不是可触发 Skill 选择。 |
| C-12a | 马斯克独立入口与 Nuwa 示例各 23,644 / 384 / 1 | 两份 Git blob SHA-256 相同。 |
| C-12b | 费曼独立入口与 Nuwa 示例各 23,701 / 447 / 1 | 两份 Git blob SHA-256 相同。 |
| C-12c | Karpathy 独立入口与 Nuwa 示例各 26,908 / 456 / 1 | 两份 Git blob SHA-256 相同。 |
| C-12d | 芒格独立入口与 Nuwa 示例各 24,588 / 418 / 1 | 两份 Git blob SHA-256 相同。 |
| C-12e | 乔布斯独立入口与 Nuwa 示例各 23,271 / 380 / 1 | 两份 Git blob SHA-256 相同。 |
| C-13 | —（用户单独授权处置，不作为替代比较；入口 Skill 的冻结分片指标见长名单） | PR #37 删除旧入口包八项文件；官方 Skill/MVP、OpenCLI 与内置浏览器的周报文本获取路径保留。历史凭据后台状态未知；用户要求忽略，不作为阻塞项。 |

## 保留能力基准与候选 FR/DP 直接映射

映射沿用 [[docs/development/skill-library-reduction/design-matrix.md]] 的 5×5 FR1–FR5 / DP1–DP5 定义。下列候选列出其直接承载的 FR 与 DP；通用规则 DP2 对 FR3–FR5 的系统级约束仍按设计矩阵记录，不重复算作每个候选的直接改动。FR1、FR2 的直接保留入口作为基准候选能力纳入验收，不虚构对应的删减候选 ID。

- **FR1 / DP1 — 取得并更新助手配置：** 根 `README.md` 的快速开始提供克隆入口，并说明在本地仓库根目录运行 `git pull --ff-only` 获取更新；添加单个 Skill 时按平台说明同步更新。这是当前可执行的获取/更新入口。
- **FR2 / DP2 — 遵守当前适用规则：** 保留能力候选基准为 `agents.md` 与 `system-skills/my-skills/SKILL.md`；前者提供技能适用判断、优先级、发现顺序和唯一规则源，后者承载 B 端编码规则。`CHATGPT.md`、`GEMINI.md`、`CLAUDE.md`、`.cursorrules`、`.codexrules` 承载模型/工具入口适配。此项没有被列为删减组，也不新增删减候选 ID。
- **FR3 / DP3 — 工程或领域实现与验证：** 保留的 `speckit-specify` / `speckit-loop`、`translateTool-skills/translate/SKILL.md`、`nebula-skills/gen-perms-apis/feature-skills/路由鉴权迭代剥离匹配/SKILL.md`、UI v2 流程及 `vue-skills/` 提供可执行任务流程；单个候选结果不替代该 FR 的完整覆盖。
- **FR4 / DP4 — 配置版本、审查与 PR 交付：** `git-skills/issue-pr-loop/` 保留 Issue/PR 的追溯、审查和交付流程。候选 C-20 的 Git 子流程直接映射到此 FR。
- **FR5 / DP5 — Skill 生命周期：** `agent-skills/write-skill/SKILL.md` 与 `darwin-skill/` 保留 Skill 创建、升级、评估和改进流程；C-01 至 C-03 涉及生命周期模板或入口，不能仅因目录/入口重叠而认定整个 FR 可删。

| 组 | 直接受影响 FR | 直接受影响 DP | 当前处置和证据边界 |
| --- | --- | --- | --- |
| C-01 | FR5 | DP5 | 用户确认 `写skill` 经常使用，这是直接使用证据；选择 B 已执行，保留主入口并内化 single 规范，移除 single/lite 入口。E-01 评估的是变更前快照，当前主 Skill 的版本变化后行为未复测，见 G-04 限制。 |
| C-02 | FR5 | DP5 | RED、GREEN、MVP、Snapshot 是不同 Skill 产物状态；本组不作为删除项，四类入口及样本保留。 |
| C-03 | FR5 | DP5 | prompt 映射与完整 Skill 设计流程的输入和交付不同；保留两种流程，尚无完全替代证据。 |
| C-04 | FR3 | DP3 | Spec Kit 阶段命令负责工程规格工作，loop 负责多阶段编排；用户本轮明确使用 `speckit-specify`，长期调用率 `unknown`，按用户明确用途保留。 |
| C-05 | FR3 | DP3 | 轻量计划/验证与多阶段项目流程面向不同复杂度；没有足够替代证据，保留。 |
| C-06 | FR3 | DP3 | 用户选择 A 已执行：`translateTool-skills/translate/SKILL.md` 是保留入口，新增每次 Web 检索并引用至少两个来源的要求；PR #37 删除旧 `agent-skills/translate/` 全目录及资料。旧资料保留标准不标为达标；以后确有资料缺口走 HITL，不恢复旧目录。 |
| C-07 | FR3 | DP3 | 用户选择 B 已执行：只保留 `translateTool-skills/多模型并发调度/feature-skills/探测-模型可用性/SKILL.md`；两个旧探测入口及父路由已按 PR #37 清理。仓库外运行时可达状态 `unknown`。 |
| C-08 | FR3 | DP3 | 用户选择 B 已执行：删除旧前缀模糊匹配入口，保留 `nebula-skills/gen-perms-apis/feature-skills/路由鉴权迭代剥离匹配/SKILL.md`；当前 README 和路由指向保留算法。 |
| C-09 | FR3 | DP3 | 用户选择 A 已执行：删除持续同步、批量部署两个未完成入口；父入口只保留已支持的一次性迁移场景。 |
| C-10 | FR3 | DP3 | 用户选择 A 已执行：移除 UI v1 入口和当前操作引用，v2 承接当前流程；历史 eval/报告保留。 |
| C-11 | FR1 | DP1 | 用户选择 A 已执行：删除旧 `wiki-skills` README 和两条 `.gitmodules` 子模块登记，属于安装登记/说明清理。`common-skills/obsidian-skills/intention-skills/route-obsidian/SKILL.md` 等实际能力仍在；不据旧登记的删除推断 Obsidian 能力被删。外部子模块运行时状态 `unknown`。 |
| C-12a | FR3 | DP3 | 用户确认从未主动使用并选择删除两份，PR #37 已删除马斯克独立入口和 Nuwa 示例；没有要求其他 Skill 承接。其他研究资料保留；外部加载器状态 `unknown`。 |
| C-12b | FR3 | DP3 | 用户确认从未主动使用并选择删除两份，PR #37 已删除费曼独立入口和 Nuwa 示例；方法论来源说明保留且不再链接已删入口。外部加载器状态 `unknown`。 |
| C-12c | FR3 | DP3 | 用户确认从未主动使用并选择删除两份，PR #37 已删除 Karpathy 独立入口和 Nuwa 示例；其他研究资料保留。外部加载器状态 `unknown`。 |
| C-12d | FR3 | DP3 | 用户确认从未主动使用并选择删除两份，PR #37 已删除芒格独立入口和 Nuwa 示例；其他研究资料保留。外部加载器状态 `unknown`。 |
| C-12e | FR3 | DP3 | 用户确认从未主动使用并选择删除两份，PR #37 已删除乔布斯独立入口和 Nuwa 示例；其他研究资料保留。外部加载器状态 `unknown`。 |
| C-13 | FR3 | DP3 | 用户单独明确授权删除旧飞书下载包和活动引用；周报文本/checkbox 流程改由当前官方 Skill/MVP、OpenCLI 或内置浏览器承载。图片/Wiki 下载不作为用户仍需要的保留能力；公开历史凭据后台状态仍未知且按用户指示不阻塞。 |
| C-14 | FR3 | DP3 | 网页剪藏、Wiki ingest、route-obsidian 的输入元数据、媒体和输出不同；保留，未证实可相互替代。 |
| C-15 | FR3 | DP3 | vault 写入与 Wiki save 有首选/失败回退关系，独有编辑能力未对齐；保留。 |
| C-16 | FR3 | DP3 | 通用待办与 DOM/数据流/生产风险专项诊断深度不同；父子加载和直接调用频率 `unknown`，保留。 |
| C-17 | FR3 | DP3 | VPN/TUN 子流程各有诊断边界；已知失效引用是修复问题，不是删除证据，保留。 |
| C-18 | FR3 | DP3 | 通用运行时、双会话、CSV 与权限点编排处于不同阶段；外部 CSV 依赖未对齐，保留。 |
| C-19 | FR3 | DP3 | Gateway pytest 与 CSV case-ID/hytests 的输入和输出不同；两种工程测试流程保留。 |
| C-20 | FR4 | DP4 | 提交/推送、整支合并、cherry-pick 与 sandbox 的前置条件不同；体量不构成淘汰依据，配置交付路径保留。 |
| C-21 | FR3 | DP3 | Go 总入口与专题入口有路由重叠，但双触发和独立调用情况 `unknown`；保留。 |
| C-22 | FR3 | DP3 | i18n 子能力对应不同源码环境、迁移状态和任务流程；dry-run 不代表生产成功率，保留。 |
| C-23 | FR3 | DP3 | qiankun before/after 与 few-shot 存在代码重叠，但 few-shot 还含触发话术和追溯信息；属于工程任务样本维护，不删场景。 |
| C-24 | FR3 | DP3 | Transfer v1/v2 的适用条件、props、样本和验收不同；保留两种工程接入路径。 |

### 映射判读边界

- **潜在冗余 DP：** 当前 5×5 矩阵的 DP1–DP5 都有已保留 FR 的直接覆盖，没有孤立 DP 证据。C-12a–e 的字节级重复是候选内容层面的重叠，不等于 DP3 整体冗余；DP2 对 FR3–FR5 的通用规则影响也不因这些删除而消失。
- **缺失 FR：** 当前没有证据证明 FR1–FR5 中有未覆盖项，也没有足够依据新增独立 FR。FR1/FR2 的真实基准入口列在上方，不将它们伪造成删除候选。C-06 删除旧资料后的细分需求缺口尚未知，实际遇到缺料时按 HITL 决定。
- **历史与超范围：** 8×8 旧映射、733 路径基线和体量/触及值是历史记录；当前候选影响只按已确认 5×5 模型解释。PR #37 的实际结果见下方；Issue #25–#27 的原验收不在本文件改写范围，保持原记录。

## 十片建议处置归并

| 盘点分片 | 全局候选归并 | 未列入删除组的建议及当前处置 |
| --- | --- | --- |
| A-01 | C-01、C-02、C-03 | Darwin 独立引擎保留；写作套件内查重/自评、反空心化/瘦身能力的独立调用未知，暂不删。 |
| A-02 | C-03、C-04、C-05、C-06、C-09、C-16、C-17 | 单执行器与多模型调度职责不同；tracker 的 hook/部署未知；B 端规则唯一源保留；不把缺少本仓调用证据解释为零使用。 |
| A-03 | C-22 | i18n 相关能力按现有技术边界保留；没有其他删除建议。 |
| A-04 | C-08、C-18 | 路由匹配与权限测试阶段能力保留，C-08 已单列用户决策；没有其他删除建议。 |
| A-05 | C-23、C-24 | HTML/formRules 只提出维护负担复核，没有替代者；hook-loading、列设置和操作列有不同状态/阶段，暂不删。 |
| A-06 | C-16、C-20、C-21 | Git/Go 相关重叠仅为维护审查或路由疑点；职责边界明确或使用未知，保留。 |
| A-07 | C-10、C-19 | 不同测试套件的 Darwin 子流程有不同提示集、对象和 rubric；仅共享协议可比较，不删具体测试场景。 |
| A-08 | C-06、C-07 | Excel 与 JSON 长文本翻译的输入结构和校验契约不同，当前保留。 |
| A-09 | C-11、C-13、C-14、C-15 | part-09 的本地 C-01 飞书下载项对应本表全局 C-13；它仅处置旧 `feishu2md` 入口和周报活动路由。通用 OpenCLI/浏览器保留，不表示整个飞书下载能力被替代。 |
| A-10 | C-12a 至 C-12e | 用户确认五组从未主动使用并选择删除两侧入口；保留研究材料，不保留角色 Skill 路由。 |

其他未进入 C-01 至 C-24 的盘点建议均因职责差异、没有替代证据或真实使用未知而暂时保留；若后续证据显示会删除独立 FR，再单独进入用户决策门。

## 候选决策与 PR #37 结果

下表保留 I-03 冻结时的候选路径，并标出 PR #37 后的状态。C-13 另有用户单独明确的删除指示；C-01、C-06 至 C-11 与 C-12a 至 C-12e 的勾选是已作出的用户选择。C-02 是明确保留的参考项，不进入删除选择。

| 候选组 | 候选路径 |
| --- | --- |
| C-01 | `agent-skills/write-skill/SKILL.md`（必须保留）；`agent-skills/write-skill-single/SKILL.md`；`agent-skills/write-skill/write-skill-lite/SKILL.md` |
| C-06 | `agent-skills/translate/SKILL.md`（旧目录及资料已删除）；`translateTool-skills/translate/SKILL.md`（保留入口）。 |
| C-07 | `translateTool-skills/translate/feature-skills/探测-模型可用性/SKILL.md`（已删除）；`agent-skills/多模型并发调度/feature-skills/探测-模型可用性/SKILL.md`（已删除）；`translateTool-skills/多模型并发调度/feature-skills/探测-模型可用性/SKILL.md`（保留入口） |
| C-08 | `nebula-skills/gen-perms-apis/feature-skills/路由鉴权前缀模糊匹配/SKILL.md`（已删除）；`nebula-skills/gen-perms-apis/feature-skills/路由鉴权迭代剥离匹配/SKILL.md`（保留） |
| C-09 | `agent-skills/迁移类vscode的扩展/intention-skills/持续同步/SKILL.md`（已删除）；`agent-skills/迁移类vscode的扩展/intention-skills/批量部署/SKILL.md`（已删除）；父入口 `agent-skills/迁移类vscode的扩展/SKILL.md`（更新） |
| C-10 | `test-skills/输出csv的测试用例/intention-skills/边开发边输出UI用例/SKILL.md`（已删除）；替代流程 `test-skills/输出csv的测试用例/intention-skills/基于源码+口述生成/SKILL.md`（保留） |
| C-11 | `common-skills/wiki-skills/README.md`（已删除）；`.gitmodules` 中 `common-skills/wiki-skills/*` 两条旧子模块登记（已删除）；`common-skills/obsidian-skills/intention-skills/route-obsidian/SKILL.md`（仍存在） |
| C-12a | `role-skills/elon-musk-skill/SKILL.md`（已删除）；`role-skills/nuwa-skill/examples/elon-musk-perspective/SKILL.md`（已删除） |
| C-12b | `role-skills/feynman-skill/SKILL.md`（已删除）；`role-skills/nuwa-skill/examples/feynman-perspective/SKILL.md`（已删除） |
| C-12c | `role-skills/karpathy-skill/SKILL.md`（已删除）；`role-skills/nuwa-skill/examples/andrej-karpathy-perspective/SKILL.md`（已删除） |
| C-12d | `role-skills/munger-skill/SKILL.md`（已删除）；`role-skills/nuwa-skill/examples/munger-perspective/SKILL.md`（已删除） |
| C-12e | `role-skills/steve-jobs-skill/SKILL.md`（已删除）；`role-skills/nuwa-skill/examples/steve-jobs-perspective/SKILL.md`（已删除） |
| C-13 | 已授权目录 `common-skills/探索skills/feature-skills/feishu2md-下载到本地/` 下的 `SKILL.md`、`evals/evals.json`、`references/feishu2md-config.md`、`references/wiki-settings-url.md`、`script/feishu2md-v2.4.5-windows-amd64/README.md`、`script/feishu2md-v2.4.5-windows-amd64/feishu2md.exe`、`template/mvp/download-output.md`、`test-prompts.json`（PR #37 已删除）；通用 OpenCLI 和内置浏览器下载入口保留。 |

### PR #37 实际变更范围

下表根据 PR #37 合并差异记录实际变更。路径状态和资料留存以合并差异及当前仓库文件为准；仓库外加载器或凭据后台状态无证据时标为 `unknown`。

| 组 | PR #37 实际变更 | 结果证据与未知项 |
| --- | --- | --- |
| C-01 | 保留 `写skill` 主入口；single 规范内化为主套件参考，single/lite 独立入口移除。 | E-01 未评测内化后的当前主 Skill 版本；具体结论仍受 G-04 限制。 |
| C-06 | 保留 `translateTool-skills/translate/SKILL.md`，加入每次 Web 检索并引用至少两个来源的要求；删除旧 `agent-skills/translate/` 全目录，包括入口、脚本、术语、样例、输入和输出资料。 | 删除是 PR #37 的实际有意变更；旧“全部资料保留”要求未达成，不能写成验收通过，也不恢复。以后若出现真实资料缺口，走 HITL；没有证据说明缺口前不推断具体损失。 |
| C-07 | 删除两个旧模型探测入口；保留新多模型探测入口，并更新 `agents.md`、新旧套件 README/路由和命令路径。 | 仓库外运行时可达状态 `unknown`。 |
| C-08 | 删除旧前缀匹配入口，更新 `nebula-skills/gen-perms-apis/README.md` 和活动路由；保留迭代剥离匹配。 | 外部运行时引用状态 `unknown`；本地替代入口存在。 |
| C-09 | 删除持续同步、批量部署两个未完成入口，更新父 Skill 与 README 的当前能力说明。 | 一次性迁移及其他已实现功能保留；真实需求频率 `unknown`。 |
| C-10 | 删除 UI v1 触发入口，更新套件 README、配置 schema 和当前操作引用，保留 v2 流程。 | 历史 eval、报告、旧脚本/模板/配置保留为历史材料。 |
| C-11 | 删除 `wiki-skills` README、两条旧 `.gitmodules` 登记及 `agents.md` 中已过期的目录声明。 | `.gitmodules` 仍登记 `obsidian-skills` 子模块；`route-obsidian` 入口仍存在。PR #37 对 Obsidian 参考/模板的改动是链接文本格式修正，没有证据表明实际能力被删除；外部子模块加载状态 `unknown`。 |
| C-12a–e | 删除五个独立角色入口和 Nuwa 下五个重复示例，共十个 `SKILL.md`；更新 Nuwa 目录和 C-12b 来源说明。 | 其他 README、LICENSE、研究/演示资产保留；本地 caller 未发现，外部加载器状态 `unknown`。 |
| C-13 | 删除旧飞书下载 Skill 包八项文件，并清理周报活动引用。 | 通用 OpenCLI 下载、内置浏览器回退和周报文本/checkbox 处理保留；历史凭据后台状态 `unknown`，按用户指示不阻塞。 |

### 用户决策记录

| 组 | 用户选择 | 选择内容 |
| --- | --- | --- |
| C-01 | B | 保留 `写skill`；将 single 规范内化为主套件参考，停用 single 与 lite 独立入口。 |
| C-06 | A | 以 `translateTool-skills/translate` 为唯一入口，并吸收旧入口 Web 检索和来源引用要求；旧目录资料的删除是后续明确确认的实际结局，见上表。 |
| C-07 | B | 只保留 `translateTool-skills/多模型并发调度` 下的新探测入口，清理旧入口和镜像。 |
| C-08 | B | 删除前缀模糊匹配入口，保留迭代剥离匹配。 |
| C-09 | A | 删除持续同步、批量部署两个未完成入口；父级只描述当前支持的迁移场景。 |
| C-10 | A | 删除 UI v1 触发入口，清理当前活动路由与操作引用，不添加迁移说明。 |
| C-11 | A | 删除 `wiki-skills` 残留及两条子模块登记，保留 `obsidian-skills` 实际入口。 |
| C-12a–e | 全部删除 | 删除五组独立入口和 Nuwa 重复示例；其他研究/演示资料不在删除范围。 |
| C-13 | 删除 | 删除旧飞书下载入口包并清理活动路由；历史凭据状态仍未知。 |

以下复选框保留 I-03 当时的用户决策记录；勾选项是已确认选择，未勾选项是未选方案，不表示待执行工作。当前实际结果以 PR #37 变更表为准。

### C-01 `写skill`、single 与 lite

- [ ] 必须保留 `写skill` 主入口；single 与 lite 也保留为独立入口
- [x] 必须保留 `写skill` 主入口；single 作为内部规则/参考，lite 不再独立触发
- [ ] 必须保留 `写skill` 主入口；single 保持独立入口，lite 不再独立触发
- [ ] 其他组合或暂缓，注明：

说明：`写skill` 的高频使用是用户直接提供的证据；迭代次数一般单独记录，不得降低其保留优先级。用户已选择 B 并在 PR #37 执行；E-01 的评测结果不替代该选择。

Darwin E0 对三项入口均未报错误。它对中文 `name` 与英文目录 slug 的格式/不一致告警是通用规则与本仓库命名约定的差异，不能直接作为质量缺陷。主入口现有 5 条测试提示均无 holdout；single 和 lite 没有各自的测试集。主入口还有若干未被其正文直接提及的 references，E0 不能证明这些资料无用。E-01 已按用户确认的四条隔离任务（2 条 dev、2 条 holdout）完成，共生成 12 组两两盲评；票据只保存总通过数。按冻结检查项复核时，single 在 W-01 未说明 intention/feature 职责分层，完整套件通过；逐项证据与限制见 [[docs/development/skill-library-reduction/evaluations/E-01-check-item-audit.md]] 和 [[docs/development/skill-library-reduction/evaluations/E-01-darwin-report.md]]。该评测提供质量证据，不改变用户已作出的入口选择。

### C-02 四类历史样本阶段（暂不作为删除组）

RED、GREEN、MVP、Snapshot 分别表达不同交付状态；盘点没有证明它们互相替代，因此本轮不请求删除选择。四份完整样本原样保留，只有后续证据显示某入口没有独立调用价值时才重新提出。

### C-06 翻译套件唯一主入口

- [x] 选择 `translateTool-skills/translate/SKILL.md` 为唯一主入口；将旧入口“每次 Web 检索并引用至少 2 个来源”的要求纳入新入口，再停用旧触发入口
- [ ] 选择 `agent-skills/translate/SKILL.md` 为唯一主入口；由旧入口路由新套件 CSV/XLSX、占位符和防错位能力，并停用新根触发入口
- [ ] 两个入口继续独立触发，并在文档中明确不同任务边界；本选项暂不满足单一主入口目标
- [ ] 暂缓，待补齐差异/引用证据

I-03 的原始选择条件曾要求两目录资料保留原路径；PR #37 的实际差异按用户确认删除了整个旧 `agent-skills/translate/` 目录。该旧条件没有达成，不作为已通过的验收项；不恢复已删除资料。以后确有资料缺口时先走 HITL。

### C-07 翻译模型探测

- [ ] 保留旧、新探测入口，并注明各自仍需独立存在的调用场景
- [x] 只保留 `translateTool-skills/多模型并发调度` 的新入口；退役旧翻译入口和 `agent-skills` 镜像，并迁移全部父级路由
- [ ] 暂缓

说明：C-07 的选择只处理模型探测入口和路由。旧翻译目录资料是否存在由 C-06 的实际处置决定；PR #37 已删除旧 `agent-skills/translate/` 目录及其资料。

### C-08 路由鉴权匹配算法

- [ ] 保留旧入口作为明确的迁移提示，并阻止其被当作有效算法
- [x] 删除旧技能入口及其过时目录引用，保留并使用迭代剥离匹配
- [ ] 暂缓

### C-09 VSCode 未完成场景

- [x] 从可触发路径移除持续同步和批量部署，并同步父级能力描述
- [ ] 保留两个条目但设为不可触发的不可用说明；父入口停止路由，README 明确当前不执行
- [ ] 近期需要另行讨论；本选项只记录待后续确认，不实施、不创建任务或 Issue
- [ ] 暂缓

### C-10 已退役 UI v1 路由

- [x] 删除 v1 `SKILL.md` 触发入口，清理当前活动路由和文档引用；保留 v2 流程及历史评测/报告
- [ ] 保留迁移说明于 `test-skills/输出csv的测试用例/README.md`，删除 v1 的 `SKILL.md` 触发入口，明确指向 v2
- [ ] 暂缓

### C-11 wiki-skills 历史残留

- [x] 删除废弃 `wiki-skills` 目录残留和 `.gitmodules` 声明，并同步入口文档
- [ ] 仅删无效子模块登记，保留 README 作为迁移说明
- [ ] 暂缓

### C-12a 至 C-12e 五组完全相同的角色内容

每组单独选择：

| 组 | A：保留两份 | B：仅保留独立入口 | C：仅保留 Nuwa 示例 | D：删除两份 | E：暂缓 | 用户选择 |
| --- | --- | --- | --- | --- | --- | --- |
| C-12a 马斯克 | [ ] | [ ] | [ ] | [x] | [ ] | D：删除两份 |
| C-12b 费曼 | [ ] | [ ] | [ ] | [x] | [ ] | D：删除两份 |
| C-12c Karpathy | [ ] | [ ] | [ ] | [x] | [ ] | D：删除两份 |
| C-12d 芒格 | [ ] | [ ] | [ ] | [x] | [ ] | D：删除两份 |
| C-12e 乔布斯 | [ ] | [ ] | [ ] | [x] | [ ] | D：删除两份 |

### C-13 飞书文档下载入口

- [x] 删除不再使用的旧入口和活动调用；周报提取改为优先使用当前可用的飞书官方 Skill/MVP，回退到 OpenCLI 或内置浏览器

说明：周报提取已改用通用全文缓存；本地解析会忽略图片行，OpenCLI 下载器只提取文本。仓库公开历史中的凭据后台状态未核实；用户表示账号未加入真实企业并要求忽略，不将其作为阻塞项。未读取凭据值、未检查外部配置、未使用真实账号或生产会话。

### 其他候选

- C-03 至 C-05、C-14 至 C-24：目前缺少同任务替代证据或存在清楚的层级/输入差异；不构成本轮删除组，保持现状。
- `common-skills/探索skills/feature-skills/OpenCLI-下载飞书文档/node_modules/.../SKILL.md` 等嵌套依赖说明、OpenCLI 内部流程、模板、few-shot 和缺少 frontmatter 的样例，不因文件名而作为独立删除候选。
- 未勾选、暂缓或用户不接受的候选按原决定保留；PR #37 中的候选删除项均有用户选择记录。

## I-03 定向评测记录

| Eval ID | 候选 | 检查的任务边界 | 方法 / 状态 |
| --- | --- | --- | --- |
| E-01 | C-01 `写skill` 主套件 / `write-skill-single` | 相同中文 Skill 新建、升级、拆层和评估任务能否保留用户目的并产出可核验交付 | W-01 至 W-04 使用合成输入；完整套件、standalone `write-skill-single`、裸跑三种条件完成两两盲评。结果见 [[docs/development/skill-library-reduction/evaluations/E-01-darwin-report.md]]。用户选择 B 已决定 single/lite 不再作为独立入口；E-01 未评测内化后的当前主 Skill，因此 G-04 状态见终审记录。 |
| E-02 | C-06 翻译主入口迁移 | 新旧入口的输入/输出、校验边界、脚本和有效引用差异 | 已完成静态差异与引用核对；未对真实样例、术语或输入输出资料做 E2，未运行外部翻译服务。 |
| E-03 | C-07 模型探测迁移 | 旧入口的已迁移声明、主路由和新入口的完整能力 | 已完成静态引用和代码路径核对；未调用外部 API，仓库外真实可达状态保持未知。 |
| E-04 | C-08 已废弃路由鉴权入口 | 旧入口的自述废弃状态、替代链接、全库引用与新算法的已有测试边界 | 已完成静态引用和现有测试资产核对；未另造行为胜负结论。 |
| E-05 | C-09、C-10、C-11、C-12 | 未完成路由、退役声明、登记/引用状态、字节级相同内容及路径用途 | 已完成静态检查并保留历史 eval/报告。C-13 未运行真实账号或生产环境测试。 |
| E-06 | C-13 下载入口安全与引用审阅 | 公开历史凭据状态、周报路由和文本/checkbox 契约；不使用真实账号/API | 已完成静态核对；用户已选择删除旧入口，周报活动路由已切到通用下载流程；后台凭据状态仍未知，但用户要求忽略且不阻塞。 |

E-01/C-01 的冻结测试协议见 [[docs/development/skill-library-reduction/evaluations/test-set-proposal.md]]，实测结果见 [[docs/development/skill-library-reduction/evaluations/E-01-darwin-report.md]]；当前主入口的后续评测见 G-04 r03 协议与终验记录。E-02 至 E-06 对应仓库内静态核对，结果见 [[docs/development/skill-library-reduction/evaluations/static-reference-audit.md]]。C-13 已按用户指示移除当前入口和活动路由；不对其运行行为评测。后台凭据状态仍未知，用户已明确要求忽略且不作为阻塞。其他候选若出现会改变独立 FR 覆盖的证据，再补入短名单；没有可比输入或加载器信息时标记 `unknown/blocker`，不以口头推演代替 E2。
