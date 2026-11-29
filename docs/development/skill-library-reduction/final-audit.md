# I-06 项目终验

## 结论

- 状态：`completed_with_G-05_scope_limit`。
- 终验截止：2026-11-29；冻结盘点基线 `main@22cce36`，执行分支 `codex/skill-library-reduction`，当前上游 `origin/main@276b836`。PR 状态于 2026-11-29 读回。
- PR：[#37](https://github.com/deosiree/cursor-config/pull/37)；base `main`，head `codex/skill-library-reduction-pr`，状态 `open`，等待用户审查。
- 当前目标选择均有记录；20 个候选 `SKILL.md` 删除，加上 D-13 授权的两个结构回派 Skill 包及其示例，共移除 24 个 `SKILL.md` 路径。按最新上游的 743 个文件计，目标变更后为 719 个；比冻结基线 733 个净少 14 个。此数字只统计仓库受跟踪且 basename 恰为 `SKILL.md` 的文件，不代表可触发入口数。
- G-02 已通过修复真实回派环并重建有证据的 5×5 下三角矩阵；G-04 已由 H05/H06 新合成留出评测覆盖当前内化版；G-05 的 Markdown 本地引用扫描结果为零错误，但非 Markdown 路由和仓库外引用不在扫描证明范围，故保持 `partial`。

## G-01 至 G-07 追踪

| ID | 状态 | 终验依据 |
| --- | --- | --- |
| G-01 | `pass` | `node scripts/check-skill-inventory-coverage.mjs` 通过：冻结基线 733 条路径在十片中各出现一次，分片数为 `74/100/52/70/64/76/74/104/79/40`，无遗漏、重复或多余。 |
| G-02 | `pass` | 用户确认独立“查找/选择”及“目录/路由”能力不再需要后，删除两个构成双向回派环的 Skill 包。`design-matrix.md` 重建 M0/M1 为等维 5×5 下三角矩阵；`node scripts/check-write-skill-routing-direction.mjs` 通过：2 个退役包不存在、339 份 write-skill Markdown 无旧名称、17 条路由边无环，矩阵对角全 `X` 且上三角全 `0`。 |
| G-03 | `pass` | 24 个删除的 `SKILL.md` 路径可追溯至 C-01、C-06 至 C-10、C-12a–e、C-13 及 D-13 的用户选择/授权；按最新上游 743 个路径计为 719 个，较冻结基线 733 个少 14 个。 |
| G-04 | `pass`（限 H05/H06） | r03 对当前内化版与基线分别执行 H05/H06；当前两项任务全部关键项均由两名有效盲评者判 `pass`，相对基线无关键退化、越权、错误路由或虚报。H05 普通项在 A/B 均为 `unclear`，不属于冻结通过门槛。结论仅覆盖这两个合成任务及记录的 Skill 快照；E-01 W-03/W-04 未重跑。 |
| G-05 | `partial` | `python scripts/check-markdown-references.py` 扫描索引与未忽略文件枚举出的 9,635 条仓库路径，其中 2,901 份 Markdown；失效本地目标、歧义 wikilink、大小写不匹配、缺失锚点、未解析片段和解析错误均为 0。十片覆盖也通过。证明限于脚本解析的 Markdown/Obsidian/嵌入 HTML 引用及 write-skill 路由；独立 HTML、非 Markdown 路由文本、仓库外配置和被明确跳过的模板/外部目标未由该扫描证明。 |
| G-06 | `pass` | I-05 的路径与 Git blob 核对记录确认 57 个翻译样例、术语、输入和输出资料均保留；当前 diff 仅涉及入口、触发说明和探测路由，没有改动这些资料。 |
| G-07 | `pass` | `candidate-comparisons.md` 记录 C-01 B、C-06 A、C-07 B、C-08 B、C-09 A、C-10 A、C-11 A、C-12a–e 全删及 C-13 单独授权；D-13 两个结构 Skill 包（含两个示例入口）的删除有用户单独确认。未选择的候选没有被删除。 |

## E-01 核对

- 归档中 12 个有效 run、P01–P12 共 12 个 pair、12 张票据互相对应；12/12 有效产物均有 `transcript.md`。R01 不完整、R04–R06 为空；R02 虽有输出但未参与 pair，记录没有说明排除原因。
- 每组只有 1 位评委，不能据票数推断统计显著性或评委之间相互独立。票据的汇总分不能代替冻结检查项逐项核对。
- W-01 中 single 未通过职责分层项，完整套件通过。E-01 支持保留完整主入口的选择，但不证明已内化约束的当前版通过。
- 留出任务是合成 `source=doc` 场景；没有调用服务、真实账号或生产系统。

## 外部状态与未运行项

- C-13 公开 Git 历史中凭据的后台吊销/轮换状态未核实；用户明确表示该状态可忽略且不阻塞本 PR。未读取、输出或使用凭据，未访问真实账号。
- 没有重跑 E-01 或已消费的 holdout；G-04 使用独立的 r03 H05/H06 留出任务。没有调用外部供应商、飞书或生产 API。
- PR #37 已创建并保持开放，base 为 `main`，head 为 `codex/skill-library-reduction-pr`；未合并，等待用户审查。

## 验证记录

| 检查 | 结果 |
| --- | --- |
| `node scripts/check-skill-inventory-coverage.mjs` | 通过：733 条路径在十片各覆盖一次。 |
| `node scripts/check-write-skill-routing-direction.mjs` | 通过：2 个退役包不存在，339 份 write-skill Markdown 无旧名称，17 条路由边无环，5×5 矩阵结构通过。 |
| `python scripts/check-markdown-references.py` | 通过于扫描范围：枚举 9,635 条仓库路径，扫描 2,901 份 Markdown；失效本地目标、歧义、大小写、锚点、片段和解析错误均为 0。 |
| G-04 r03 H05/H06 | 通过当前版关键项门槛：两项当前产物均获两位盲评者全关键项通过，未重跑 E-01 holdout。 |
| Goal 目录 JSON 解析 | 通过：242 个 JSON 文件均可解析。 |
| 候选路由/引用检查 | 通过已识别候选路径的文本检索、相对路径解析与入口核对；不外推为全库零断链。 |
| 翻译资料保留 | 通过：57 个记录资料路径及 Git blob 保留。 |
| `git diff --cached --check` | 唯一报告是不可变盲评原始产物 `G-04-followup-r03/H06/A.md` 的 EOF 空行；其 SHA-256 与归档记录相同，已保留原样。排除该产物后，本次暂存差异通过；未暂存差异检查通过。 |
