# Develop Plan：I-02 / FR、DP 与矩阵归并

## 状态与锚点

- 复验基线：`main@35d7794`；交付分支：`docs/issue-23-fr-dp-5x5` → `main`
- 当前状态（2026-12-01 读回）：Issue #23 为 closed / `Done`；PR [#48](https://github.com/deosiree/cursor-config/pull/48) 已合并至 `main`。PR 创建前的 `awaiting_review` 状态保留为历史交接记录。
- GitHub：[Issue #23](https://github.com/deosiree/cursor-config/issues/23)；PR [#48](https://github.com/deosiree/cursor-config/pull/48)；前置 [#22](https://github.com/deosiree/cursor-config/issues/22) 已关闭
- Goal：[[../../goal.md]]（baseline `1`）
- 图谱：[[../../issue-graph.md]]
- Goal 验收 ID：`G-01, G-02`
- 前置依赖：I-01 十个报告全部齐全

## 输入、输出与环境

- 输入：`inventory/part-01.md` 至 `inventory/part-10.md`。
- 输出：[设计矩阵](../../design-matrix.md)、[候选比较](../../candidate-comparisons.md)；分别由单一写者维护，协调者统一复核。
- 约定：X 表示 DP 对 FR 有可观察的实质贡献或调整会改变 FR 满足情况；0 表示当前证据下无直接实质影响。
- 方法：先给出全量能力矩阵；再识别独立 FR、冗余/缺失 DP，并提出精简后的有效子矩阵和 DP 调整顺序。候选记录保留名称、文件体量、历史迭代和实际能力/使用/评测证据，迭代次数与用户提供的使用频率分开记录。

## 文件边界与接口

- 允许写入：`design-matrix.md`、`candidate-comparisons.md` 及 #23 的实施计划和依赖图记录。
- 只读：十份 inventory 报告、历史 8×8 高层矩阵说明。
- 禁止：改技能源码、改 FR 定义以迎合矩阵、隐藏行列或把未知写成 0。

## 实施步骤

| Node | 改动 | 验收条件 | 验证方法 | 状态 |
| --- | --- | --- | --- | --- |
| N-01 | 合并重名/近义能力并划分层级 | 候选路径可追溯到十份报告；全库覆盖 733 条且无重复 | 路径集合交并核对、候选逐项回查 | `done` |
| N-02 | 提取独立用户 FR 和候选 DP | FR 可独立验收，DP 对应仓库中的真实能力 | 逐条评审定义与源文档 | `done` |
| N-03 | 构造并检查矩阵，记录解耦可行性 | X/0 有理由；若三角不可达，说明结构性阻塞 | 矩阵结构脚本及人工复核 | `done` |
| N-04 | 按 5×5 复验并同步候选追溯 | 现行 FR/DP 与候选映射一致，每个 FR 有保留能力证据；历史决策与实际处置可区分 | 逐组核对候选与实际入口、逐格复核矩阵、运行路由和分片检查 | HITL-1 已批准；PR 阶段见 #23 |

## #23 复验记录

验证基于 `docs/issue-23-fr-dp-5x5` 工作树和 `origin/main@35d7794`；PR 创建前运行：

| 命令 / 检查 | 结果 |
| --- | --- |
| `npm run test:axiomatic` | 23 项通过，0 失败。 |
| `npm run axiomatic:check` | 通过；L1 静态检查，12 项均为已登记基线，0 阻塞。 |
| `node scripts/check-write-skill-routing-direction.mjs` | 通过；2 个退役包不存在，339 份 write-skill Markdown 无退役名称，17 条路由边无环，矩阵为 5×5 下三角。 |
| `node scripts/check-skill-inventory-coverage.mjs` | 通过；733 条冻结基线路径在十份分片中各出现一次。 |
| `git diff --check` | 退出码 0。 |
| 候选映射定向解析 | 28 个唯一候选 ID 与映射行一一对应，FR1–FR5 均有保留能力锚点，9 张 Markdown 表格列数一致，本地链接可解析；矩阵为 5×5、主对角线全 `X`、上三角全 `0`。 |

## 独立审查意见处理与复验

- **FR1 / DP1：** README 快速开始补充本地仓库运行 `git pull --ff-only` 的更新步骤，矩阵与候选映射引用该可执行入口；5×5 定义和矩阵数值不变。
- **FR2 / DP2：** 候选映射明确将 `agents.md` 与 `system-skills/my-skills/SKILL.md` 作为保留能力基准，不新增删减候选 ID。
- **Issue 图谱：** 依赖表分隔行补齐 10 列；提交 PR #48 前，#23 为 open / `In review`、PR 为 open / `awaiting_review`。之后 PR #48 已合并，#23 已关闭。

| 命令 / 检查 | 审查反馈修正后的结果 |
| --- | --- |
| `npm run test:axiomatic` | 23 项通过，0 失败。 |
| `npm run axiomatic:check` | L1 静态检查通过；0 阻塞，12 项为已登记基线。 |
| `node scripts/check-write-skill-routing-direction.mjs` | 通过；339 份 write-skill Markdown、17 条路由边无环，矩阵为 5×5 下三角。 |
| `node scripts/check-skill-inventory-coverage.mjs` | 通过；733 条冻结基线路径在十份分片中各出现一次。 |
| 候选与 Markdown 定向解析 | 28 个唯一候选映射 ID，FR1–FR5 均有保留能力锚点；五份目标文档共 18 张表格列数一致，本地链接有效。 |
| `node scripts/pr-hygiene-check.mjs --base origin/main --mode=warn` | 通过，未发现告警。 |
| `git diff --check` | 退出码 0。 |

## 原精简交付记录

- [x] 基线矩阵、FR/DP 字典和条件候选投影完整；用户选择后已复核实际精简矩阵 `M1 = M0`，所选局部删除未改变高层 FR/DP 能力契约。
- [x] 用户确认独立的“查找/选择”与“目录/路由”功能不再需要后，重建的 5×5 矩阵为等维下三角；旧矩阵不单独作为删除依据。
- [x] 未匹配 DP 和 FR 分别以潜在冗余和能力缺口记录，不通过矩形矩阵规避。
- [x] 给出可解释的替代/删除候选及其 FR 覆盖，不基于单一格式指标排序。
- [x] 每个进入短名单的候选至少记录名称、文件体量、历史迭代次数和能力/使用/评测证据；不可得数据标为未知。
- [x] 已记录真实 FR/DP 边界和路由证据；没有隐藏行列或仅按矩阵耦合裁决删除。

## 当前结论

- 十份路径清单完整覆盖冻结基线；`design-matrix.md` 已记录 M0、逐项 X 依据、0 判定口径与候选矩阵投影。
- 历史 8×8 分别建模了“找到并复用”与“按任务选择”，也分别建模了“技能目录”与“发现/路由”。用户确认这些内容无需作为独立验收维度，并在 #23 复验的 HITL-1 选定现行 5×5。历史矩阵保留作对照，不以维数或矩阵外形判定候选去留。
- 实际路由审查发现 `分析-skill现状` 与 `子skill路由决策` 双向回派；经用户确认删除两个完整 Skill 包并清理活动引用后，`design-matrix.md` 的 M0/M1 为等维 5×5 下三角，路由门禁确认无环。
- #23 复验统一五项 FR 的保留能力与候选影响证据，并以 [PR #37 合并差异](https://github.com/deosiree/cursor-config/pull/37/files) 核实旧翻译目录及资料已删除。原资料保留要求不作为已达成的结论；#25–#27 按原验收条件另行复验。

2026-12-01 终验状态读回：PR #48 已合并且关闭 #23；#24、#25、#26 也已分别验收并关闭。#27 的最终全库验收见 [[../I-06/develop.md]] 与 [[../../final-audit.md]]。
