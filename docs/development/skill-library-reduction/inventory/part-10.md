# A-10 分片盘点：proj-skills 与 role-skills

## 范围与覆盖

- 仓库：`deosiree/cursor-config`
- 基线：`codex/skill-library-reduction@22cce36cf3a799becc76de0d4d90257d3831b75f`
- 唯一输入分片：`proj-skills/**`、`role-skills/**`
- 输入命令：`git -c core.quotepath=false ls-files -- '*/SKILL.md' 'SKILL.md'` 后按上述两个目录前缀筛选
- Git 跟踪输入：40 条；唯一输入：40 条；报告路径表：40 条；遗漏：0；多余：0；重复：0
- 分类汇总：18 个 `proj-skills` 文件（3 个套件/独立入口、11 个子流程、4 个功能层技能）；22 个 `role-skills` 文件（6 个独立角色入口、1 个角色技能生成器入口、15 个角色样例）
- 边界：只读取本分片源码与其本地套件资料；未读取其他分片报告；未修改技能源码；未运行测试或行为评测。

## 逐路径能力清单

| 路径 | 层级 | 用户可观察能力/用途 |
|---|---|---|
| `proj-skills/打包本地项目/SKILL.md` | 独立入口 | 将 Windows 本地项目打成 ZIP 供个人设备迁移；默认保留本地文件，仅排除已安装依赖目录。 |
| `proj-skills/问题和修复记录/SKILL.md` | 套件入口 | 编排发版前问题记录核对；读取问题记录、扫描固定 Git refs、按用户指定列生成只读 Markdown 报告。 |
| `proj-skills/问题和修复记录/intention-skills/编排-版本前问题核对/SKILL.md` | 子流程 | 按输入、记录范围、仓库 refs、证据列与报告写入检查点串行组织完整核对流程。 |
| `proj-skills/问题和修复记录/feature-skills/读取问题记录文档/SKILL.md` | 子流程 | 从用户提供的问题记录来源提取筛选记录与上下文。 |
| `proj-skills/问题和修复记录/feature-skills/扫描参考仓库/SKILL.md` | 子流程 | 在指定 refs 中只读扫描一个或多个参考仓库，定位记录相关的代码证据。 |
| `proj-skills/问题和修复记录/feature-skills/生成指定列报告/SKILL.md` | 子流程 | 按用户给定列名和顺序，将记录与代码证据组织为人工填写报告。 |
| `proj-skills/项目结构-py-langGraph/SKILL.md` | 套件入口 | 对 FastAPI + LangGraph Agent 项目结构任务作 Single Dispatch；覆盖新建项目、加图域/服务域、结构重构和 README。 |
| `proj-skills/项目结构-py-langGraph/intention-skills/路由-结构任务/SKILL.md` | 子流程 | 用户描述结构任务但意图不明时，选择唯一的新建、增域或重构意图。 |
| `proj-skills/项目结构-py-langGraph/intention-skills/策略-新建Agent项目/SKILL.md` | 子流程 | 从零搭建 Agent 项目目录骨架。 |
| `proj-skills/项目结构-py-langGraph/intention-skills/策略-新增图域/SKILL.md` | 子流程 | 在现有 Agent 中建立新的 LangGraph 工作域。 |
| `proj-skills/项目结构-py-langGraph/intention-skills/策略-新增服务域/SKILL.md` | 子流程 | 在现有 Agent 中建立 services 业务领域包。 |
| `proj-skills/项目结构-py-langGraph/intention-skills/策略-重构反模式/SKILL.md` | 子流程 | 整理 orchestration/services 重叠或 graph 根目录平铺等结构反模式。 |
| `proj-skills/项目结构-py-langGraph/feature-skills/搭建-graph工作域包/SKILL.md` | 功能层技能 | 按约定创建含 state、builder、runner、nodes、edges、domain、utils、prompts、tests 的 graph 域包。 |
| `proj-skills/项目结构-py-langGraph/feature-skills/搭建-services领域包/SKILL.md` | 功能层技能 | 创建以 service 编排入口及 mapper、测试组成的 services 领域包。 |
| `proj-skills/项目结构-py-langGraph/feature-skills/搭建-测试共置与mock/SKILL.md` | 功能层技能 | 规范 Agent 测试共置位置及 LangGraph/LLM/Repository mock 方式。 |
| `proj-skills/项目结构-py-langGraph/feature-skills/撰写-graph域README双轨Mermaid/SKILL.md` | 功能层技能 | 编写带源码结构与中文业务流程两轨 Mermaid 的 graph 域 README。 |
| `proj-skills/项目结构-py-langGraph/feature-skills/撰写-项目根README/SKILL.md` | 功能层技能 | 生成 Agent 项目根 README 的技术栈、目录树、分层与测试说明。 |
| `proj-skills/项目结构-py-langGraph/feature-skills/沉淀-历史样本为few-shot/SKILL.md` | 功能层技能 | 从真实项目回填 few-shot 结构样本。 |
| `role-skills/elon-musk-skill/SKILL.md` | 独立角色入口 | 以公开资料提炼的马斯克思维模型分析成本、第一性原理、迭代与技术决策。 |
| `role-skills/feynman-skill/SKILL.md` | 独立角色入口 | 以费曼视角支持科学解释、学习、教学与问题拆解。 |
| `role-skills/karpathy-skill/SKILL.md` | 独立角色入口 | 以 Karpathy 视角支持 AI、工程、教育与开源相关分析。 |
| `role-skills/munger-skill/SKILL.md` | 独立角色入口 | 以芒格的多元思维模型、逆向思考和决策框架分析问题。 |
| `role-skills/polanyi-skill/SKILL.md` | 独立角色入口 | 以波兰尼的隐性知识、个人知识与科学哲学框架分析问题。 |
| `role-skills/steve-jobs-skill/SKILL.md` | 独立角色入口 | 以乔布斯公开表达和决策模式分析产品、设计、聚焦与战略。 |
| `role-skills/nuwa-skill/SKILL.md` | 独立生成器入口 | 从目标人物资料进行调研、心智模型提炼、质量检查并生成角色顾问技能；另含脚本、参考框架和多个演示角色样例。 |
| `role-skills/nuwa-skill/examples/andrej-karpathy-perspective/SKILL.md` | 样例 | 女娲生成的 Karpathy 角色示例；与独立 `karpathy-skill` 文件 SHA-256 完全一致。 |
| `role-skills/nuwa-skill/examples/elon-musk-perspective/SKILL.md` | 样例 | 女娲生成的马斯克角色示例；与独立 `elon-musk-skill` 文件 SHA-256 完全一致。 |
| `role-skills/nuwa-skill/examples/feynman-perspective/SKILL.md` | 样例 | 女娲生成的费曼角色示例；与独立 `feynman-skill` 文件 SHA-256 完全一致。 |
| `role-skills/nuwa-skill/examples/ilya-sutskever-perspective/SKILL.md` | 样例 | 女娲生成的 Ilya Sutskever 角色示例。 |
| `role-skills/nuwa-skill/examples/mrbeast-perspective/SKILL.md` | 样例 | 女娲生成的 MrBeast 角色示例。 |
| `role-skills/nuwa-skill/examples/munger-perspective/SKILL.md` | 样例 | 女娲生成的芒格角色示例；与独立 `munger-skill` 文件 SHA-256 完全一致。 |
| `role-skills/nuwa-skill/examples/naval-perspective/SKILL.md` | 样例 | 女娲生成的 Naval 角色示例。 |
| `role-skills/nuwa-skill/examples/paul-graham-perspective/SKILL.md` | 样例 | 女娲生成的 Paul Graham 角色示例。 |
| `role-skills/nuwa-skill/examples/steve-jobs-perspective/SKILL.md` | 样例 | 女娲生成的乔布斯角色示例；与独立 `steve-jobs-skill` 文件 SHA-256 完全一致。 |
| `role-skills/nuwa-skill/examples/sun-yuchen-perspective/SKILL.md` | 样例 | 女娲生成的孙宇晨角色示例。 |
| `role-skills/nuwa-skill/examples/taleb-perspective/SKILL.md` | 样例 | 女娲生成的塔勒布角色示例。 |
| `role-skills/nuwa-skill/examples/trump-perspective/SKILL.md` | 样例 | 女娲生成的特朗普角色示例。 |
| `role-skills/nuwa-skill/examples/x-mastery-mentor/SKILL.md` | 样例 | 女娲生成的 X 内容增长导师示例。 |
| `role-skills/nuwa-skill/examples/zhang-yiming-perspective/SKILL.md` | 样例 | 女娲生成的张一鸣角色示例。 |
| `role-skills/nuwa-skill/examples/zhangxuefeng-perspective/SKILL.md` | 样例 | 女娲生成的张雪峰角色示例。 |

## 能力边界、路由与候选

### 套件内部关系

- `项目结构-py-langGraph` 根技能明确路由到唯一 intention，并进一步调用具体 feature；其策略层和功能层职责不同，现有文件证据支持保留为父子路由结构。结构搭包、测试 mock、README 与 few-shot 虽有共同项目上下文，但不是同一输出。
- `问题和修复记录` 父入口负责边界与检查点，单一 intention 编排三个职责分开的功能层节点。现有评测文件定义触发/拒绝和流程边界；这类协作关系不能单凭名字相近判为重复。
- `打包本地项目` 是独立的个人设备迁移归档能力；不与以上两个项目结构/发版核对套件重复。

### 高置信内容重复候选（需用户勾选，不自动删除）

| 候选组 | 独立入口 | 女娲样例路径 | 两侧文件量/历史 | 内容证据 | 初步判断/缺口 |
|---|---|---|---|---|---|
| R-01 马斯克 | `role-skills/elon-musk-skill/SKILL.md` | `role-skills/nuwa-skill/examples/elon-musk-perspective/SKILL.md` | 各 24,028 字节、384 行；各 1 个可见提交触及 | SHA-256 相同；frontmatter 名称相同 | 同一内容有独立入口与生成器示例两条路径。用户调用量未知；运行时是否把嵌套 examples 当触发入口也未知。 |
| R-02 费曼 | `role-skills/feynman-skill/SKILL.md` | `role-skills/nuwa-skill/examples/feynman-perspective/SKILL.md` | 各 24,148 字节、447 行；各 1 个可见提交触及 | SHA-256 相同；frontmatter 名称相同 | 同上。 |
| R-03 Karpathy | `role-skills/karpathy-skill/SKILL.md` | `role-skills/nuwa-skill/examples/andrej-karpathy-perspective/SKILL.md` | 各 27,364 字节、456 行；各 1 个可见提交触及 | SHA-256 相同；frontmatter 名称相同 | 同上。 |
| R-04 芒格 | `role-skills/munger-skill/SKILL.md` | `role-skills/nuwa-skill/examples/munger-perspective/SKILL.md` | 各 25,006 字节、418 行；各 1 个可见提交触及 | SHA-256 相同；frontmatter 名称相同 | 同上。 |
| R-05 乔布斯 | `role-skills/steve-jobs-skill/SKILL.md` | `role-skills/nuwa-skill/examples/steve-jobs-perspective/SKILL.md` | 各 23,651 字节、380 行；各 1 个可见提交触及 | SHA-256 相同；frontmatter 名称相同 | 同上。 |

五组独立入口合计 124,197 字节、2,085 行；对应五份女娲示例必须与独立入口分别作为“可触发性”和“示例保留价值”评估，不能仅因内容重复直接删除示例。每个候选组由用户选择：保留独立入口、只保留女娲示例路径所承载的内容，或因两种使用场景都需要而保留两者。未获得用户选择前不建议变更。

`nuwa-skill` 的其余十个角色示例与本分片内其他独立入口不完全相同；示例目录和 README 将它们定位为生成结果/使用样本。不能因为它们也有 frontmatter 就认定均为独立入口或均可删除。

### 不足以判重复的近邻

- 女娲可以按任意人物生成顾问能力；马斯克、费曼、Karpathy、芒格、波兰尼和乔布斯的独立角色技能面向特定人物。生成器与具体生成结果是不同用户任务。若要评测生成器能否替代长期维护的特定角色入口，需为各候选准备相同任务和质量检查项，目前没有这类对照结果。
- 不同人物角色使用相近的章节结构和思维模型栏目，但主题、证据来源和输出侧重点不同；未发现可将这些人物互换的证据。
- 项目结构套件的“新增图域/服务域/重构/写 README”策略技能与相应落地功能技能存在显式路由，候选层级应按用户结果和父子关系建模，不将子流程当作重复独立入口。

## 评测、引用与使用证据

- `项目结构-py-langGraph` 有 `evals/evals.json` 与 `test-prompts.json`，包含触发/拒绝和三条流程提示；`darwin-results.tsv` 记录 dry-run 评分由 64.0 到 85.4 的维护过程，其中一条仍为 `pending`。这不是本轮执行的行为评测，不能证明真实项目交付质量或对子技能的独立覆盖。
- `问题和修复记录` 有 `evals/evals.json`、Darwin `test-prompts.json` 与 `results.tsv`。评测资产能说明设计边界；本轮未执行 E2，历史记录不能当成本轮结果。
- 本分片未找到 Nuwa 角色根技能或其角色样例的 eval/test 资产。测试资产缺失不是删除依据。
- 所有技能的真实调用频率、运行时目录扫描与递归加载规则、个人安装方式均无直接证据，记为 `unknown`。不能把文件路径存在、frontmatter 存在或 README 安装说明当作实际调用量。
- 用户只明确指出 `写skill` 是高频使用；该技能不在 A-10 范围内。本分片没有用户提供的角色技能使用偏好清单。

## 分片结论

1. 40 条路径均完成分类。15 个嵌套角色文件属于女娲示例材料，不据其 `SKILL.md` 文件名直接断定它们会独立触发。
2. 五组独立角色入口与女娲示例为精确字节级副本，是本分片最有证据的精简候选；由于可触发规则、用户调用量和样例保留需求未知，须由候选比较文档呈现并等待用户逐组勾选。
3. `项目结构-py-langGraph` 与 `问题和修复记录` 套件中的父子流程职责可从入口路由和输出契约区分，没有足够证据建议删减。
4. 除精确副本组外，角色技能之间目前没有足够替代性证据；不因目录、篇幅或低提交触及数排序淘汰。
