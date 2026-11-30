# 技能库 FR/DP 设计矩阵

## 状态与建模边界

- Goal：[[docs/development/skill-library-reduction/goal.md]]（`skill-library-reduction`，baseline `1`）。
- #23 HITL-1：用户审核并确认按当前目标采用 5×5 FR/DP；历史 8×8 仅用于对照，不作为当前候选去留依据。
- 执行前基线：`main@4eae3db`；冻结盘点基线：`main@22cce36`，733 个受跟踪且 basename 精确为 `SKILL.md` 的文件。
- 输入：Goal 的 U-01 至 U-03、用户逐组保留决定、`README.md`、`agents.md`、实际 Skill 执行路径及十份互斥清单。
- `X` 表示改变 DP 会直接改变该 FR 的可观察结果；`0` 表示没有该种直接依赖。一般规则约束或文件共处目录本身不算直接贡献。
- 本文用现有架构证据重建用户功能模型。调用次数没有遥测，不用更新时间或缺少调用记录代替用户价值。

## 已授权的结构修复

在执行基线 `4eae3db` 中，`agent-skills/write-skill/intention-skills/分析-skill现状/README.md` 把“只缺 feature 组合”路由到 `子skill路由决策`；`agent-skills/write-skill/feature-skills/子skill路由决策/SKILL.md` 又规定在任务分类不明时返回 `分析-skill现状`。这是有向回派：

```text
分析-skill现状 --只缺 feature 组合--> 子skill路由决策
      ^                                  |
      └-------------分类不明-------------┘
```

两个 Skill 都是独立的查找/选择入口，根级 `写skill` 已经拥有任务分类、目标文件检查和子节点目录。用户进一步明确确认，独立的“查找/选择”和“目录/路由”能力都不再需要；旧矩阵只作建模参考，不能单凭矩阵耦合作为删除依据。本次删除依据是实际存在的双向回派环及用户对这两个入口的明确授权。已删除两个完整 Skill 包及其 README、模板、评测、检查清单和参考材料；同步移除了活动引用。`写skill` 根入口现在直接读取目标文件、选择一个适用 intention 或直接进入明确的 feature；缺少影响分类的信息时询问用户并停止，不再在两个路由器之间往返。

`agents.md` 的宿主技能发现顺序和各技能目录仍承担加载已保留能力所需的实现职责；它们不再作为单独的用户 FR 或设计 DP，也不再由一个独立的 feature 选择器维护。当前边界由 `scripts/check-write-skill-routing-direction.mjs` 检查。

## 修订后的用户功能与设计参数

| ID | 用户功能需求（FR） | 可观察结果 | 证据来源 |
| --- | --- | --- | --- |
| FR1 | 取得并更新助手配置 | 项目维护者能按仓库说明复制、安装或同步配置 | 根 `README.md` |
| FR2 | 让助手遵守当前适用的规则 | 根级与项目级规则按既定范围和优先级在任务中生效 | `agents.md`、模型入口文件、`system-skills/my-skills/SKILL.md` |
| FR3 | 完成工程或领域实现与验证任务 | 助手按相应的工程、工具或领域流程完成工作项；不包括配置仓库的 Issue/PR 交付（FR4）和 Skill 生命周期（FR5） | Goal 的 U-02、保留的任务型 Skill 与十份 inventory；配置交付和 Skill 生命周期分别由 FR4、FR5 定义 |
| FR4 | 版本化、审查并交付配置变更 | 变更可通过 Issue/PR 追溯、审查和交付 | `git-skills/issue-pr-loop/` |
| FR5 | 创建、升级、评估或改进 Skill | Skill 产物和评测证据可按写作与 Darwin 流程生成、比较和记录 | `agent-skills/write-skill/`、`darwin-skill/` |

在用户确认的现行范围内，旧 FR3“找到并复用”和旧 FR4“按任务选择”不再分别验收；旧 DP3“Skill 目录”和旧 DP4“发现/路由”分别描述同一加载过程的文件组织和控制步骤。相关物理目录与宿主读取顺序仍承载保留功能。规则内容、适用范围和优先级共同决定助手是否遵守当前有效规则；本 Goal 没有单独验收“冲突裁决”这一用户结果，因此 FR2 将其作为同一结果的适用条件，不把它另列为独立 FR。

| ID | 设计参数（DP） | 责任边界 | 证据来源 |
| --- | --- | --- | --- |
| DP1 | 配置分发与安装约定 | 提供取得、复制、安装和同步配置的入口 | 根 `README.md` |
| DP2 | 根级规则层级与入口适配 | 规定通用行为、项目边界、优先级、唯一源及模型入口适配 | `agents.md`、`.cursorrules`、`.codexrules`、`CLAUDE.md`、`GEMINI.md`、`CHATGPT.md`、`system-skills/my-skills/SKILL.md` |
| DP3 | 工程与领域任务流程 | 承载一般任务的可执行步骤；不含 Skill 编写/评估和 Issue/PR 交付 | `agent-skills/`、`test-skills/`、`vue-skills/`、`translateTool-skills/` 等 |
| DP4 | Issue/版本/PR 交付流程 | 管理需求、版本追踪、审查和远端交付 | `git-skills/issue-pr-loop/` 与 Git 工作流 |
| DP5 | Skill 编写与评估流程 | 承载新建、升级、必要的拆层、Darwin 评估和结果记录 | `agent-skills/write-skill/`、`darwin-skill/` |

## 修订后基线矩阵 M0 与精简后矩阵 M1

M0 是在本次用户明确的功能范围下、应用局部删除前的基线投影；M1 是局部删除后的投影。已由用户确认不需要的独立查找/选择和目录/路由结果不属于 M0 或 M1 的独立 FR/DP。用户的删除决定不减少“创建/升级/评估 Skill”这一独立能力，因为该职责由保留的 `写skill` 根入口及必要子流程继续承担。

```text
       DP1 DP2 DP3 DP4 DP5
FR1     X   0   0   0   0
FR2     0   X   0   0   0
FR3     0   X   X   0   0
FR4     0   X   0   X   0
FR5     0   X   0   0   X
```

| FR | X 项 | 0 项与判定 |
| --- | --- | --- |
| FR1 | DP1：根 README 提供克隆取得配置、在本地仓库运行 `git pull --ff-only` 更新，以及按平台说明添加单个 Skill 的步骤。 | DP2–DP5 不承载仓库安装或同步步骤。 |
| FR2 | DP2：根级规则与入口适配直接规定规则内容、范围和优先级。 | DP1、DP3–DP5 不定义助手通用/项目规则及其优先关系。 |
| FR3 | DP2：项目规则和优先级会改变任务执行必须遵守的约束。DP3：任务 Skill 给出具体执行流程。 | DP1 只提供配置获取；FR3 的范围排除 Issue/PR 交付（FR4/DP4）和 Skill 生命周期（FR5/DP5）。 |
| FR4 | DP2：根级规则要求向 GitHub 等公开平台发送消息前取得授权，直接约束 Issue/PR 交付动作；DP4：Issue/PR 流程提供版本化、审查和交付步骤。 | DP1 只提供配置获取；DP3 只承载工程与领域任务；DP5 只承载 Skill 生命周期。 |
| FR5 | DP2：根级规则约束 Skill 产物的适用范围和格式。DP5：写作与 Darwin 流程直接生成 Skill 产物及评测记录。 | DP1 不安装项目配置；DP3 不负责 Skill 生命周期；DP4 仅在用户另行要求发布时处理交付，不是本 FR 的必要条件。 |

文档中展示的方阵同时代表 M0 与 M1，逐格满足 `M0 = M1`。两者均为 5×5，主对角线全为 `X`，主对角线上方全为 `0`，属于解耦的下三角矩阵。按当前列顺序调整时，先确定 DP2 的适用规则，再调整 DP3、DP4、DP5；DP2 直接约束 FR3、FR4、FR5，因此不能把现行矩阵视为对角矩阵。经授权删除后的实际回派环数为 0，目标路由边只从 `写skill`/intention 指向具体 feature；feature 不得再向 intention 回派。矩阵形状不是通过删除真实独立需求获得：用户明确取消了独立的查找/选择结果；规则遵循、范围与优先级在本 Goal 中作为一个可观察结果建模；配置交付和 Skill 生命周期仍分别保留为独立 FR。

## 旧 8×8 模型的处理

[历史 8×8 矩阵及逐格依据](https://github.com/deosiree/cursor-config/blob/39304f82/docs/development/skill-library-reduction/design-matrix.md) 分别列出旧 FR3“找到并复用”与 FR4“按任务选择”、旧 DP3“技能目录”与 DP4“发现/路由”。该模型在这四个维度上出现全 `X` 子块；13 个非零完美匹配均未找到无环顺序。这个结论限于旧范围，不能定位具体 Skill 或决定删减。实际路由语句定位了两个 Skill 的双向回派；用户确认无需保留独立入口后，项目据此收敛范围并重建 5×5。#23 复验沿用这套定义，矩阵维数本身不代表需求粒度或质量。

其余维度按可观察结果追溯：旧 FR1/DP1 保留为现行 FR1/DP1；旧 FR2、FR6 和旧 DP2、DP6 分别进入现行 FR2 与 DP2，适用范围和优先级决定规则遵循的结果；旧 FR5/DP5 的任务执行归现行 FR3/DP3，交付流程归现行 FR4/DP4（旧 FR8/DP8）。旧 FR7/DP7 的评估与改进连同 Skill 新建和升级由现行 FR5/DP5 承载。Skill 产物需要版本审查和 PR 时，仍通过 FR4/DP4 的交付流程。

## 验收

- 形状：M0、M1 均为等维 5×5，主对角线全 `X`，上三角全 `0`；FR4/DP2 是规则对 Issue/PR 公开动作边界的真实影响，已标为 `X`。
- 路由：删除前发现 `分析-skill现状` 与 `子skill路由决策` 的双向回派；删除后两个入口不存在，活动引用已清理；根入口负责直接分类，缺少必要输入时停在用户澄清。
- 静态门禁：运行 `node scripts/check-write-skill-routing-direction.mjs`，并复核当前 `agent-skills/write-skill/` 内的真实调用边。
- 该矩阵是仓库文档、用户目标和明确选择下的结构建模，不声称由运行时调用日志测得。

矩阵分类按 MIT OpenCourseWare 的公理设计材料：对角矩阵为 uncoupled，按依赖顺序形成的三角矩阵为 decoupled，全耦合矩阵应避免。[MIT OCW: Requirements Driven Systems Design, Lecture 6](https://ocw.mit.edu/courses/esd-33-systems-engineering-summer-2010/93a63108bb30c1041d93b024e4cbcf35_MITESD_33SUM10_lec06.pdf)。
