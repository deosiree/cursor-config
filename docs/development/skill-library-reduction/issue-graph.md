# Issue 依赖图：技能库瘦身与解耦

## 图谱元数据

- Goal：[[goal.md]] (`skill-library-reduction` / baseline `1`)
- 仓库：`deosiree/cursor-config`
- 诊断基线：`main@22cce36`
- 预期 PR 目标：`main`（用户已授权推送功能分支并创建 PR；禁止合并）
- Issue 状态最近核对于 `2026-11-28`：#17、#22 至 #27 开放。PR 状态于 `2026-11-29` 读回：[#37](https://github.com/deosiree/cursor-config/pull/37) 开放，base `main`，head `codex/skill-library-reduction-pr`。
- 本地图现状：HITL-1 已通过；六个项目 Issue 已创建并逐条读回核对；I-01 完成，冻结基线 733 条路径经十片复算无遗漏、重复或多余；I-02 基线归并完成但全局下三角目标存在结构性阻塞；E-01 已按确认测试集完成 12 次有效执行、12 组单评委盲评与计票；I-03 的逐组选择及 C-13 单独删除授权均已记录；I-04 与 I-05 已完成；I-06 终验记录见 `final-audit.md`，G-02 阻塞、G-04 当前版未验证、G-05 全库零断链未获可靠扫描证明；C-13 公开历史凭据的后台吊销/轮换状态未知
- 依赖事实源：下方 Issue 表；Mermaid 图只作展示
- Issue 作者：主协调者在 HITL-1 通过后使用当前 `gh` 身份创建
- 实现者：主协调者负责编排与合入；十个只读审查分片由运行时派发的独立代理执行，后续写节点按互斥写集分派
- PR 作者：创建时使用当前 `gh` 身份并读回确认
- Reviewer：用户（创建 PR 后人工审查）
- 合并决策者：用户；当前未授权合并

## 节点与依赖

| Local ID | GitHub Issue | 标题/职责 | Goal IDs | Blocked by | Wave | 并行组 | 文件所有权 | 本地执行 | GitHub |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I-01 | [#22](https://github.com/deosiree/cursor-config/issues/22) | 十个互斥路径分片并行盘点全部跟踪技能文件 | G-01 | — | 1 | A-01..A-10 / 最多 3 个子代理同时运行 | `inventory/part-01.md`..`part-10.md` | `completed` | `OPEN` |
| I-02 | [#23](https://github.com/deosiree/cursor-config/issues/23) | 单一协调节点归并证据，提取 FR/DP 并建立基线与候选矩阵 | G-01, G-02 | I-01 | 2 | 串行单写者 | `design-matrix.md`、`candidate-comparisons.md`（候选长名单） | `completed_with_blocker` | `OPEN` |
| I-03 | [#24](https://github.com/deosiree/cursor-config/issues/24) | 并列比较重叠/弱能力候选、定向评测并提交用户勾选保留项 | G-02, G-03, G-04, G-07 | I-02 | 3 | 独立候选簇，最多 3 个并发评测 | `evaluations/<cluster>/**`、`candidate-comparisons.md`（单写者汇总） | `completed_with_user_choices` | `OPEN` |
| I-04 | [#25](https://github.com/deosiree/cursor-config/issues/25) | 仅按用户逐组勾选结果删除冗余/弱技能并调整局部父子路由 | G-03, G-04, G-07 | I-03 + 候选保留决策门 | 4 | 仅对互斥技能目录使用独立工作区 | `*-skills/<user-approved-paths>/**` | `completed_with_G-04_limit` | `OPEN` |
| I-05 | [#26](https://github.com/deosiree/cursor-config/issues/26) | 单写者汇总入口、发现说明、共享索引和登记 | G-05, G-06 | I-04 | 5 | Fan-in 单写者 | `agents.md`、`README.md`、`.gitmodules`、共享路由/索引 | `completed` | `OPEN` |
| I-06 | [#27](https://github.com/deosiree/cursor-config/issues/27) | 复核最终矩阵、能力覆盖、用户选择、资料保留和全库有效引用 | G-01..G-07 | I-05 | 6 | 多只读检查，单一验收汇总 | `final-audit.md`、`design-matrix.md`（如需纠正仅协调者写） | `completed_with_blockers` | `OPEN` |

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
- 当前执行节点：I-01 至 I-05 已完成；I-06 终验记录已形成，G-02/G-04 存在明确阻塞，G-05 全库零断链未获可靠扫描证明。候选改动已推送，PR #37 保持开放并等待用户审查；C-13 公开历史凭据的后台吊销/轮换状态未知。

## Issue 发布与授权

本批六份 Issue 正文位于 `issues/I-01/issue.md` 至 `issues/I-06/issue.md`，编号映射为 I-01→#22、I-02→#23、I-03→#24、I-04→#25、I-05→#26、I-06→#27；标题、正文和开放状态均已用 `gh issue view` 读回核对。I-03 与 I-04 之间另设候选保留决策门：每个替代组必须有用户明确勾选；未勾选组不删。PR #37 的 base 为 `main`，head 为 `codex/skill-library-reduction-pr`，当前开放并等待用户审查，不合并。
