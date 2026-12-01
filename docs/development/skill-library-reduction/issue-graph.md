# Issue 依赖图：技能库瘦身与解耦

## 图谱元数据

- Goal：[[docs/development/skill-library-reduction/goal.md]] (`skill-library-reduction` / baseline `1`)
- 仓库：`deosiree/cursor-config`
- 诊断基线：`main@22cce36`
- 预期 PR 目标：`main`（用户已授权推送功能分支并创建 PR；禁止合并）
- 远端复验状态（2026-12-01 读回）：#22–#26 均为 closed / `Done`；#23 的 5×5 矩阵修正由 [PR #48](https://github.com/deosiree/cursor-config/pull/48) 合并交付。#27 最终验收 PR [#51](https://github.com/deosiree/cursor-config/pull/51) 已创建并读回，base `main`，状态 `open` / `awaiting_review`；Issue 保持 `In review`，合并后才关闭。
- 原精简 PR [#37](https://github.com/deosiree/cursor-config/pull/37) 已合入 `main`（`fb7f8d8`）；#23 的复验修正独立审查。
- 原精简交付记录：I-01 的十片覆盖冻结基线 733 条路径，无遗漏、重复或多余；I-02 的 5×5 结构见 `design-matrix.md`；E-01 的 12 次有效执行、12 组单评委盲评和计票已归档，G-04 另有 H05/H06 r03 留出评测；I-03 记录候选选择与 C-13 的单独授权；I-04 至 I-06 当时的实施及终验见 `final-audit.md`，G-05 在记录范围内仍为 `partial`。
- 依赖事实源：下方 Issue 表；Mermaid 图只作展示
- Issue 作者：主协调者在 HITL-1 通过后使用当前 `gh` 身份创建
- 实现者：主协调者负责编排与合入；十个只读审查分片由运行时派发的独立代理执行，后续写节点按互斥写集分派
- PR 作者：创建时使用当前 `gh` 身份并读回确认
- Reviewer：用户（创建 PR 后人工审查）
- 合并决策者：用户；当前未授权合并

## 节点与依赖

| Local ID | GitHub Issue | 标题/职责 | Goal IDs | Blocked by | Wave | 并行组 | 文件所有权 | 本地执行 | GitHub |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I-01 | [#22](https://github.com/deosiree/cursor-config/issues/22) | 十个互斥路径分片并行盘点全部跟踪技能文件 | G-01 | — | 1 | A-01..A-10 / 最多 3 个子代理同时运行 | `inventory/part-01.md`..`part-10.md` | `completed` | `closed` |
| I-02 | [#23](https://github.com/deosiree/cursor-config/issues/23) | 单一协调节点归并证据，提取 FR/DP 并建立基线与候选矩阵 | G-01, G-02 | I-01 | 2 | 协调者汇总，矩阵/比较文档分别单写 | `design-matrix.md`、`candidate-comparisons.md`（候选长名单） | [5×5 复验及交付](issues/I-02/develop.md) | Issue：closed / `Done`；PR [#48](https://github.com/deosiree/cursor-config/pull/48)：merged |
| I-03 | [#24](https://github.com/deosiree/cursor-config/issues/24) | 并列比较重叠/弱能力候选、定向评测并提交用户勾选保留项 | G-02, G-03, G-04, G-07 | I-02 | 3 | 独立候选簇，最多 3 个并发评测 | `evaluations/<cluster>/**`、`candidate-comparisons.md`（单写者汇总） | `completed_with_user_choices` | closed / `Done` |
| I-04 | [#25](https://github.com/deosiree/cursor-config/issues/25) | 仅按用户逐组勾选结果删除冗余/弱技能并调整局部父子路由 | G-03, G-04, G-07 | I-03 + 候选保留决策门 | 4 | 仅对互斥技能目录使用独立工作区 | `*-skills/<user-approved-paths>/**` | `completed_with_G-06_exception` | closed / `Done` |
| I-05 | [#26](https://github.com/deosiree/cursor-config/issues/26) | 单写者汇总入口、发现说明、共享索引和登记 | G-05, G-06 | I-04 | 5 | Fan-in 单写者 | `agents.md`、`README.md`、`.gitmodules`、共享路由/索引 | `completed_with_G-05/G-06_exceptions` | closed / `Done` |
| I-06 | [#27](https://github.com/deosiree/cursor-config/issues/27) | 复核最终矩阵、能力覆盖、用户选择、资料保留和全库有效引用 | G-01..G-07 | I-05 | 6 | 多只读检查，单一验收汇总 | `final-audit.md`、`design-matrix.md`（如需纠正仅协调者写） | `completed_with_G-05/G-06_exceptions` | Issue open / `In review`；PR [#51](https://github.com/deosiree/cursor-config/pull/51) open / `awaiting_review` |

### 依赖类型

- `blocked_by` 表示实现前置；I-02 必须等十份报告齐全，I-03 必须等基线矩阵完成，I-04 必须等候选比较/必要评测完成且用户对所有待删候选组明确勾选保留项，I-05 必须等目录级变更汇总，I-06 必须等共享入口合入。
- `related` 只记信息关联，不形成阻塞边。GitHub #17、#19 属于相关的 `issue-pr-loop` Skill 改造，不是本项目治理 Issue。
- I-04 的实际候选写集由 I-03 产物及用户勾选结果展开；未勾选、暂缓或用户不接受的候选均不得写入删除清单。若存在写集重叠，则强制拆分或串行。共享入口不进入 I-04 写集，由 I-05 Fan-in 独占。

## 依赖关系图

```mermaid
flowchart TD
  I01["I-01 十路并行盘点"] --> I02["I-02 单写者归并与矩阵"]
  I02 --> I03["I-03 并列比较、定向评测与决策表"]
  I03 --> HC{"用户逐组勾选保留项"}
  HC --> I04["I-04 仅执行获准瘦身"]
  I04 --> I05["I-05 共享入口 Fan-in"]
  I05 --> I06["I-06 全库终验"]
```

## Goal 覆盖

| Goal 验收 ID | Issue / 项目级验收 | 状态 |
| --- | --- | --- |
| G-01 | I-01、I-02、I-06 | `mapped` |
| G-02 | I-02、I-03、I-06 | `mapped` |
| G-03 | I-03、I-04、I-06 | `mapped` |
| G-04 | I-03、I-04、I-06 | `mapped` |
| G-05 | I-05、I-06 | `mapped` |
| G-06 | I-05、I-06 | `mapped` |
| G-07 | I-03、I-04、I-06 | `mapped` |

## 图谱检查结果

- 唯一节点 ID：`pass`（I-01 至 I-06）
- 缺失节点引用：`none`
- 环检测：`pass`（线性依赖）
- 未映射 Goal ID：`none`
- 路径/接口冲突：`I-04 写集按已选候选展开；补入 C-07 字节级镜像路径后互斥；共享入口固定归 I-05`
- 可安全并行的节点及依据：`I-01 的 A-01..A-10 源路径互斥、报告路径互斥；运行时最多 3 个子代理同时活动并滚动补位`
- 当前复验节点：I-06。#22–#26 已逐项验收并关闭；G-05 的 203 个企业版手册图片目标及 G-06 的 5 个用户批准删除样本按 Goal 原条件公开记录为未完全通过，不更改 Goal 标准、不恢复已批准删除资料。最终 PR 创建并读回后停在 HITL-2。

## Issue 发布与授权

本批六份 Issue 正文位于 `issues/I-01/issue.md` 至 `issues/I-06/issue.md`，编号见上表。I-03 与 I-04 之间的候选保留决策门已解除。PR #48 已合并，#23 已读回关闭，因此下游依赖已释放；#22–#26 均已读回关闭。#27 最终验收 PR 以 `main` 为目标，创建并读回后停在 HITL-2，不在该阶段合并。
