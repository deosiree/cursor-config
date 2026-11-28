# Develop Plan：I-03 / 定向行为评测

## 状态与锚点

- 状态：`completed_with_user_choices`
- Goal：[[../../goal.md]]（baseline `1`）
- 图谱：[[../../issue-graph.md]]
- Goal 验收 ID：`G-02, G-03, G-04, G-07`
- 前置依赖：I-02 候选矩阵与重叠簇完成

## 输入、输出与环境

- 输入：`candidate-comparisons.md` 中影响独立 FR 或矩阵结构且证据不足的簇，以及其现有 eval。
- 输出：必要候选簇的 Darwin E2 报告、静态引用核对和更新后的 `candidate-comparisons.md`；所有逐组保留项由用户在证据完成后勾选。
- 样本：优先真实场景；开发集用于筛选，holdout 只用于终验。
- 评委：独立盲评；不得由修改/选择候选的同一执行者自评。

## 文件边界与接口

- 评测产物：`evaluations/<cluster>/`，各簇互斥。
- 候选比较文档由协调者单写汇总；用户作出的保留选择原样记录。
- I-03 曾暂停于候选保留决策门；用户已明确选择 C-01、C-06 至 C-11 和 C-12a 至 C-12e，并单独明确要求删除 C-13。I-04 只可执行这些已授权写入范围。
- Darwin Phase 1 的测试集须先由用户确认；未确认前不启动 E2 执行者或盲评者。测试集草案：[[../../evaluations/test-set-proposal.md]]。
- 不修改技能源码，不运行会发布、推送、触达生产或真实账号的测试。

## 实施步骤

| Node | 改动 | 验收条件 | 验证方法 | 状态 |
| --- | --- | --- | --- | --- |
| E-00 | C-01 `写skill` / single / lite Darwin E0 | 三项入口静态体检完成，警告按项目命名约定解释；不据此删除 | Darwin `check --json` 对三个目标目录只读检查 | `done` |
| E-01 | C-01 `写skill` / single / lite | 提供 2 条开发集和至少 2 条留出集，盲评检查项有证据 | 用户确认后按 Darwin E2 执行；12 次执行及 12 组盲评计票见 [[../../evaluations/E-01-darwin-report.md]] | `done` |
| E-02 | C-06 翻译主入口迁移静态核对 | 路径、入口能力差异和入站引用可回查 | [[../../evaluations/static-reference-audit.md]] | `done` |
| E-03 | C-07 模型探测迁移静态核对 | 旧、新入口和路由引用可回查；运行时可达状态标为未知 | [[../../evaluations/static-reference-audit.md]] | `done` |
| E-04 | C-08 已废弃鉴权入口静态核对 | 废弃声明、替代链接和历史测试用途可区分 | [[../../evaluations/static-reference-audit.md]] | `done` |
| E-05 | C-09 至 C-12 静态核对 | 未完成/退役状态、登记、内容重复和路径用途可回查 | [[../../evaluations/static-reference-audit.md]] | `done` |
| E-06 | 下载入口安全与引用审阅 | 记录公开历史凭据风险、周报活动路由和文本/checkbox 契约；不调用真实账号/API | 静态核对完成；用户选择删除旧入口，活动周报路由改为通用下载流程；历史凭据轮换状态仍未知 | `done_user_selected_removal` |
| N-01 | 协调者合并证据、检查项和剩余不确定性 | 每个候选决定有证据状态和用户选择栏 | E-01 报告、静态核对和用户逐组选择已同步至候选表 | `done` |

## 验收与交付物

- [x] 所有高影响歧义候选有 E2 证据或标记为阻塞。
- [ ] 淘汰候选的每个已确认 FR 均由保留 DP 承接，或被标记为经确认不再需要。
- [ ] 任何检查项倒退均阻止自动淘汰优胜候选。
- [ ] 候选文档列出每组指标、未知项和用户勾选；未勾选组明确阻塞删除。
- [ ] holdout 结果没有被用于开发集调优。

## 静态核对记录

2026-11-28 完成 C-06 至 C-12 仓库内引用、路径和 Git 子模块登记核对，并对 C-13 做 Skill 文档级安全与引用审阅，详见 [[../../evaluations/static-reference-audit.md]]。`gh repo view` 确认公开仓库基线含硬编码凭据；未保存其值、未登录或执行外部操作。另对 C-01 三项入口运行 Darwin E0 只读体检，均无错误；E-01 已使用用户确认的合成测试集完成 12 次有效执行和 12 组单评委盲评。仓库外已安装副本、调用和凭据轮换状态仍未知。

2026-11-28 复核 E-01 测试快照时发现 W-01 与 W-04 的相同提示存在于现有根级及嵌套 `test-prompts.json`。已修订测试集草案：临时快照递归排除 `test-prompts.json` 和 `trigger-tests.json`，每个条件使用独立执行上下文，并在启动前扫描题目、夹具和验收项是否泄漏。用户确认后完成了 E-01；结果与限制见 [[../../evaluations/E-01-darwin-report.md]]。评委报告的 transcript 缺失指控经原始运行目录核验为盲评脱敏造成的误报。
