# I-06 项目终验

## 结论

- 状态：`completed_with_G-05/G-06_exceptions`；严格按 Goal 原条件，G-05 与 G-06 均未完全通过，见下表。
- 终验快照：2026-12-01；冻结盘点基线 `main@22cce36`，本次复核的上游为 `origin/main@a507037`。
- 已合并交付：[#37](https://github.com/deosiree/cursor-config/pull/37) 和修正矩阵证据的 [#48](https://github.com/deosiree/cursor-config/pull/48)，均以 `main` 为目标。
- 文件数口径：冻结基线有 733 个受跟踪 `SKILL.md`；PR #37 前为 743 个；PR #37 删除 28 个，项目技能树为 715 个，较冻结基线净减 18 个。当前 Git 树原始计数为 832 个，其中 117 个位于 `evaluations/E-01/artifacts/`，是盲评与运行快照副本；排除这些评测副本后仍为 715 个。旧记录的“24 个删除、719 个剩余”不准确。
- 静态入口候选口径：对两端统一应用终验快照 `a507037` 的 README 18 个技能根目录、现有 `isActiveSkillPath` 排除规则，并加上 inventory 明确认作命令入口的 9 个 `.cursor/skills` 路径；基线 585 个、当前 569 个，净减 16（删除 17 个候选路径、增加公理分析子技能 1 个）。该规则排除两个 Playwright `node_modules` 内部文档及辅助资料；另有 9 个 `.agents/skills` 路径未被仓库发现文档列为入口，故不计入主口径。目标运行时是否加载这些静态候选、实际触发次数均未知。
- G-02 通过：修复真实回派环并重建有证据的 5×5 下三角矩阵。G-04 通过 H05/H06 r03 的限定关键项门槛。G-05 的复跑扫描发现 203 个缺失图片目标；G-06 有 5 个旧翻译 Excel 样本未保留，因此两项按原 Goal 标准均未完全通过。

## G-01 至 G-07 追踪

| ID | 状态 | 终验依据 |
| --- | --- | --- |
| G-01 | `pass` | `node scripts/check-skill-inventory-coverage.mjs` 通过：冻结基线 733 条路径在十片中各出现一次，分片数为 `74/100/52/70/64/76/74/104/79/40`，无遗漏、重复或多余。 |
| G-02 | `pass` | 用户确认独立“查找/选择”及“目录/路由”能力不再需要后，删除两个构成双向回派环的 Skill 包。`design-matrix.md` 重建 M0/M1 为等维 5×5 下三角矩阵；`node scripts/check-write-skill-routing-direction.mjs` 通过：2 个退役包不存在、339 份 write-skill Markdown 无旧名称、17 条路由边无环，矩阵对角全 `X` 且上三角全 `0`。 |
| G-03 | `pass` | PR #37 前为 743 个项目技能 `SKILL.md`；删除 28 个（17 个静态入口候选、11 个样例/模板副本）后为 715 个，较冻结基线 733 个净减 18。当前原始树的 832 个包含 117 个 E-01 评测副本，不纳入项目技能数。路径均可回链到用户选择或授权。 |
| G-04 | `pass`（限 H05/H06） | r03 对当前内化版与基线分别执行 H05/H06；当前两项任务全部关键项均由两名有效盲评者判 `pass`，相对基线无关键退化、越权、错误路由或虚报。H05 普通项在 A/B 均为 `unclear`，不属于冻结通过门槛。结论仅覆盖这两个合成任务及记录的 Skill 快照；E-01 W-03/W-04 未重跑。 |
| G-05 | `fail`（203 个已知缺失目标；其他范围未证明） | 2026-12-01 复跑 `python -B scripts/check-markdown-references.py`：6,287 条仓库路径、2,883 份 Markdown；203 个缺失本地目标全部来自企业版手册副本中的图片引用，其他错误类别为 0。该目录 README 明确图片不随 Skill 副本打包，源图在 Obsidian 真源；按只读与不打包边界未改手册或复制图片。独立 HTML、非 Markdown 路由和仓库外配置仍未证明。 |
| G-06 | `fail`（用户已批准 C-06 例外） | 57 个其他翻译资料路径及 Git blob 有保留记录；旧 `agent-skills/translate/` 中 5 个 Excel 样本不在当前树中，随用户已批准的 C-06 整目录删除。原始“无删除或移动”条件未满足，不恢复旧目录，也不把 G-06 标为通过。 |
| G-07 | `pass` | `candidate-comparisons.md` 记录 C-01 B、C-06 A、C-07 B、C-08 B、C-09 A、C-10 A、C-11 A、C-12a–e 全删及 C-13 单独授权；D-13 两个结构 Skill 包（含两个示例入口）的删除有用户单独确认。未选择的候选没有被删除。 |

## E-01 核对

- 归档中 12 个有效 run、P01–P12 共 12 个 pair、12 张票据互相对应；12/12 有效产物均有 `transcript.md`。R01 不完整、R04–R06 为空；R02 虽有输出但未参与 pair，记录没有说明排除原因。
- 每组只有 1 位评委，不能据票数推断统计显著性或评委之间相互独立。票据的汇总分不能代替冻结检查项逐项核对。
- W-01 中 single 未通过职责分层项，完整套件通过。E-01 支持保留完整主入口的选择，但不证明已内化约束的当前版通过。
- 留出任务是合成 `source=doc` 场景；没有调用服务、真实账号或生产系统。

## 外部状态与未运行项

- C-13 公开 Git 历史中凭据的后台吊销/轮换状态未核实；用户明确表示该状态可忽略且不阻塞交付。未读取、输出或使用凭据，未访问真实账号。
- 没有重跑 E-01 或已消费的 holdout；G-04 使用独立的 r03 H05/H06 留出任务。没有调用外部供应商、飞书或生产 API。
- PR #37 与 PR #48 已合并至 `main`。本次终验 PR [#51](https://github.com/deosiree/cursor-config/pull/51) 已读回：base `main`、head `docs/issue-27-final-audit`、状态 `open` / `awaiting_review`；正文含 `Closes #27`。Issue #27 仍为 `In review`，合并前不关闭。

## 验证记录

| 检查 | 结果 |
| --- | --- |
| `npm run test:axiomatic` | 通过：24 项测试全部通过；覆盖矩阵解析、当前矩阵、候选入口排除规则（含两条 `node_modules` 内部文档）和 Issue 依赖表 GFM 列数。 |
| `npm run axiomatic:check` | 通过：扫描 18 个技能根目录中的 560 个活动 `SKILL.md`；12 条既有基线发现、0 条阻塞项。 |
| `npm run test:hygiene` | 通过：9 项 PR hygiene 测试全部通过。 |
| `npm run hygiene:check` | 通过：以 `origin/main` 为基线的严格模式未发现告警。 |
| `node scripts/check-skill-inventory-coverage.mjs` | 通过：733 条路径在十片各覆盖一次。 |
| `node scripts/check-write-skill-routing-direction.mjs` | 通过：2 个退役包不存在，339 份 write-skill Markdown 无旧名称，17 条路由边无环，5×5 矩阵结构通过。 |
| `python -B scripts/check-markdown-references.py` | 退出码 1：枚举 6,287 条路径、扫描 2,883 份 Markdown；203 个本地图片目标缺失，其余错误计数均为 0。 |
| `git diff --check` | 通过，未发现空白错误。 |
| G-04 r03 H05/H06 | 通过当前版关键项门槛：两项当前产物均获两位盲评者全关键项通过，未重跑 E-01 holdout。 |
| Goal 目录 JSON 解析 | 通过：242 个 JSON 文件均可解析。 |
| 候选路由/引用检查 | 通过已识别候选路径的文本检索、相对路径解析与入口核对；不外推为全库零断链。 |
| 翻译资料 | 例外：57 个其他资料路径与 Git blob 有保留记录；旧目录 5 个 Excel 样本随已批准的 C-06 删除，G-06 未完全通过。 |
| 入口候选计数 | 静态口径 585→569，净减 16；17 个删除、1 个新增。现有 `isActiveSkillPath` 自动检查排除 `node_modules`、样例和辅助目录；运行时实际加载/调用数未知。 |
