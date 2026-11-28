# A-06 盘点：Git、Go、调试与审查 Skills

## 范围与方法

- 基线：外部克隆 `F:/Documents/Repertory/k3code/cursor-config-skill-reduction`，分支 `codex/skill-library-reduction`，HEAD `22cce36`。
- 仅读取 `git-skills/**`、`go-skills/**`、`debug-or-review-skills/**` 下受跟踪的 `SKILL.md`，共 76 条唯一路径；未检查其他分片盘点报告。
- 体量按 UTF-8 字节与物理行数统计；历史迭代数按当前分支可见的 `git log` 中触及该文件的提交数统计。提交数表示维护活动，不代表用户运行频率。
- 角色按路径、frontmatter 和同套件路由识别；运行时是否递归加载、独立触发或仅供父 Skill 调用，需结合真实发现器/宿主配置确认。
- 此表用于 HITL 选择保留项；年龄、体量、单次提交或未发现本地引用，均不能单独作为删除理由。

## 入口候选对比

下表覆盖 23 个目录级入口候选。`子文档数/累计体量`统计对应目录中的全部受跟踪 `SKILL.md`（包含子流程、样例或上游快照）；提交数仅计入口文件自身。名称相似度与重叠列是基于 frontmatter/正文边界的静态判断，不是实际触发日志。

| 入口 | 行数 / 字节 | 入口提交数 | Skill 文档数 / 累计行数 / 累计字节 | 重叠或选择依据 |
|---|---:|---:|---:|---|
| `debug-or-review-skills/commit-review-unblock/SKILL.md` | 80 / 4,025 | 1 | 1 / 80 / 4,025 | 提交 hook 阻塞与代码审查并行处理；与通用审查主题邻近，但切入条件较专。|
| `debug-or-review-skills/data-flow-check/SKILL.md` | 27 / 1,511 | 1 | 1 / 27 / 1,511 | 前端状态流及时序。与 `todolist` 的数据流清单有内容覆盖。|
| `debug-or-review-skills/dom-utils-check/SKILL.md` | 26 / 1,371 | 1 | 1 / 26 / 1,371 | DOM 生命周期、事件与测量。与 `todolist` 的 DOM 清单有内容覆盖。|
| `debug-or-review-skills/file-check/SKILL.md` | 28 / 1,477 | 1 | 1 / 28 / 1,477 | 文件路径、命名、引用和同步检查；跨领域用途较宽。|
| `debug-or-review-skills/jsdoc-cn-uncommitted/SKILL.md` | 101 / 4,686 | 1 | 1 / 101 / 4,686 | 未提交改动的 JSDoc 与业务注释，输入边界明确。|
| `debug-or-review-skills/post-mortem/SKILL.md` | 32 / 1,378 | 1 | 1 / 32 / 1,378 | 事故复盘与改进行动，和即时排障的目标不同。|
| `debug-or-review-skills/prod-risk-check/SKILL.md` | 26 / 1,242 | 1 | 1 / 26 / 1,242 | 发布前配置、数据、回滚、监控和容量风险；与 `todolist` 的生产检查清单有覆盖。|
| `debug-or-review-skills/todolist/SKILL.md` | 32 / 1,430 | 1 | 1 / 32 / 1,430 | 通用排障清单入口，显式列出 DOM、数据流、生产检查；和上面三个专项入口的路由/职责边界值得 HITL 选择。|
| `git-skills/daily-open-source-contribution/SKILL.md` | 34 / 2,829 | 1 | 1 / 34 / 2,829 | 每日开源 Issue 筛选及获授权贡献；实际自动化运行频次未知。|
| `git-skills/git-commit-batching-workflow/SKILL.md` | 98 / 7,560 | 1 | 11 / 850 / 51,286 | S1-S9 加执行器的多步编排，套件体量较大；父目录 README 仍引用 `.cursor/mySkills` 运行路径，入口在当前加载环境是否有效未知。|
| `git-skills/issue-pr-loop/SKILL.md` | 108 / 8,431 | 6 | 7 / 691 / 51,387 | Issue 到 PR 的外环；入口和多个子流程在 2026-11-24 至 2026-11-27 有连续修改，属于本批有直接维护活动的组。|
| `git-skills/llm-wiki-ingest/SKILL.md` | 35 / 3,005 | 1 | 1 / 35 / 3,005 | Obsidian Wiki 指定来源摄取，和 Git 操作类技能没有明显重叠。|
| `git-skills/merge临时分支到主分支并删除临时分支/SKILL.md` | 131 / 6,232 | 1 | 2 / 147 / 6,867 | 整支合并；与 cherry-pick、沙盒和草稿/revert 套件有交叉主题，但正文明确区分“整支合并”和其他场景。|
| `git-skills/创建沙盒分支/SKILL.md` | 94 / 5,042 | 1 | 14 / 831 / 25,931 | worktree 创建/安全删除；与分支收尾技能邻近，覆盖创建、stash 恢复及拆除子流程。|
| `git-skills/按顺序cherry-pick到其他分支/SKILL.md` | 121 / 5,641 | 6 | 2 / 148 / 6,605 | 按旧到新挑选已提交改动；名称和操作与整支 merge 区分，正文有双向路由边界。|
| `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/SKILL.md` | 295 / 16,502 | 2 | 23 / 1,525 / 60,228 | 最大的入口套件，覆盖草稿、审查、热修、revert 和最终发布多个阶段；入口自身迭代次数低于子流程累计数，需把体量与实际使用、维护负担一并交由 HITL 判断。|
| `go-skills/go-architecture-consensus-review/SKILL.md` | 39 / 1,490 | 1 | 1 / 39 / 1,490 | 汇总路由至下面六个 Go 专项；总入口的覆盖描述与子项触发描述存在显式重叠。|
| `go-skills/go-cross-cutting-interceptor/SKILL.md` | 32 / 1,379 | 1 | 1 / 32 / 1,379 | Go 拦截器/中间件横切逻辑。|
| `go-skills/go-distributed-lock-and-cron-singleton/SKILL.md` | 34 / 1,466 | 1 | 1 / 34 / 1,466 | Go 多实例并发保护与定时任务单实例。|
| `go-skills/go-error-i18n-manifest/SKILL.md` | 33 / 1,432 | 1 | 1 / 33 / 1,432 | Go 错误码与多语言文案映射。|
| `go-skills/go-grpc-client-lifecycle/SKILL.md` | 35 / 1,583 | 1 | 1 / 35 / 1,583 | Go gRPC client 初始化和连接复用。|
| `go-skills/go-semantic-task-id/SKILL.md` | 39 / 1,445 | 1 | 1 / 39 / 1,445 | Go 异步任务 ID、幂等与去重。|
| `go-skills/go-trace-context-propagation/SKILL.md` | 33 / 1,380 | 1 | 1 / 33 / 1,380 | Go context/trace 跨 RPC、MQ 与定时任务透传。|

### 可交给 HITL 的比较组

1. `todolist` 与 `data-flow-check`、`dom-utils-check`、`prod-risk-check`：有明确内容交叠。决策焦点是保留统一清单入口、保留独立专项入口，或两者都留但明确父子加载关系；不能因目录结构推断其均为独立触发入口。
2. `go-architecture-consensus-review` 与六个 Go 专项：入口描述覆盖所有专项领域，且正文路由到对应 Skill。可由 HITL 选择统一总入口或直接保留专项触发；实际运行时是否双重命中未知。
3. Git 分支操作组：`merge临时分支`、`按顺序cherry-pick`、`创建沙盒分支`、`推送草稿+revert草稿` 均处理分支/提交，但各自正文设置了不同前置条件和禁止事项。静态证据支持“相关但用途不同”，尚不足以判断哪个用户实际不用。
4. 高体量组：`推送草稿+revert草稿`（23 份 Skill 文档、60,228 字节）与 `git-commit-batching-workflow`（11 份、51,286 字节）。这是维护成本审查候选，不是低效/低使用结论；需和使用者选择、迭代成本一起评估。
5. `issue-pr-loop` 有近期开源可见维护活动（入口 6 次提交；目录内各 Skill 共 21 次文件触及），不列为首轮弱技能候选。提交活动不能证明高使用率，但可证明其仍在维护。

## 角色与完整路径清单

角色：`入口候选` 表示目录顶层 Skill；`子流程` 表示编排套件内部节点；`样例` 表示 few-shot；`上游快照` 是可追溯参考，不作为本地套件的规范入口。

### 调试与审查：8

- `debug-or-review-skills/commit-review-unblock/SKILL.md` — 入口候选
- `debug-or-review-skills/data-flow-check/SKILL.md` — 入口候选
- `debug-or-review-skills/dom-utils-check/SKILL.md` — 入口候选
- `debug-or-review-skills/file-check/SKILL.md` — 入口候选
- `debug-or-review-skills/jsdoc-cn-uncommitted/SKILL.md` — 入口候选
- `debug-or-review-skills/post-mortem/SKILL.md` — 入口候选
- `debug-or-review-skills/prod-risk-check/SKILL.md` — 入口候选
- `debug-or-review-skills/todolist/SKILL.md` — 入口候选

### Git：61

- `git-skills/daily-open-source-contribution/SKILL.md` — 入口候选
- `git-skills/git-commit-batching-workflow/SKILL.md` — 入口候选
- `git-skills/git-commit-batching-workflow/executor/SKILL.md` — 子流程
- `git-skills/git-commit-batching-workflow/s1-repo-targets/SKILL.md` — 子流程
- `git-skills/git-commit-batching-workflow/s2-subject-limit-detector/SKILL.md` — 子流程
- `git-skills/git-commit-batching-workflow/s3-git-change-scan/SKILL.md` — 子流程
- `git-skills/git-commit-batching-workflow/s4-session-context-reader/SKILL.md` — 子流程
- `git-skills/git-commit-batching-workflow/s5-external-markdown-ingest/SKILL.md` — 子流程
- `git-skills/git-commit-batching-workflow/s6-session-capability-merge/SKILL.md` — 子流程
- `git-skills/git-commit-batching-workflow/s7-commit-summary-assembler/SKILL.md` — 子流程
- `git-skills/git-commit-batching-workflow/s8-commit-batch-plan/SKILL.md` — 子流程
- `git-skills/git-commit-batching-workflow/s9-git-publish-command-emitter/SKILL.md` — 子流程
- `git-skills/issue-pr-loop/SKILL.md` — 入口候选
- `git-skills/issue-pr-loop/feature-skills/单Issue开发与PR闭环/SKILL.md` — 子流程
- `git-skills/issue-pr-loop/feature-skills/项目验收与文档收敛/SKILL.md` — 子流程
- `git-skills/issue-pr-loop/intention-skills/需求收敛与Backlog排程/SKILL.md` — 子流程
- `git-skills/issue-pr-loop/intention-skills/项目规划与Issue图谱/SKILL.md` — 子流程
- `git-skills/issue-pr-loop/references/upstream/mattpocock-triage/SKILL.md` — 上游快照
- `git-skills/issue-pr-loop/references/upstream/plan-to-issues-converter/SKILL.md` — 上游快照
- `git-skills/llm-wiki-ingest/SKILL.md` — 入口候选
- `git-skills/merge临时分支到主分支并删除临时分支/SKILL.md` — 入口候选
- `git-skills/merge临时分支到主分支并删除临时分支/assets/few-shot-example/SKILL.md` — 样例
- `git-skills/创建沙盒分支/SKILL.md` — 入口候选
- `git-skills/创建沙盒分支/assets/few-shot-example/SKILL.md` — 样例
- `git-skills/创建沙盒分支/feature-skills/切换agent工作区/SKILL.md` — 子流程
- `git-skills/创建沙盒分支/feature-skills/创建worktree与分支/SKILL.md` — 子流程
- `git-skills/创建沙盒分支/feature-skills/删除本地沙盒分支/SKILL.md` — 子流程
- `git-skills/创建沙盒分支/feature-skills/恢复stash到沙盒/SKILL.md` — 子流程
- `git-skills/创建沙盒分支/feature-skills/检查沙盒脏树与合并状态/SKILL.md` — 子流程
- `git-skills/创建沙盒分支/feature-skills/移除worktree/SKILL.md` — 子流程
- `git-skills/创建沙盒分支/feature-skills/解析沙盒路径与命名惯例/SKILL.md` — 子流程
- `git-skills/创建沙盒分支/feature-skills/输出验收报告/SKILL.md` — 子流程
- `git-skills/创建沙盒分支/intention-skills/分析-沙盒现状/SKILL.md` — 子流程
- `git-skills/创建沙盒分支/intention-skills/策略-创建或删除/SKILL.md` — 子流程
- `git-skills/创建沙盒分支/intention-skills/编排-创建沙盒/SKILL.md` — 子流程
- `git-skills/创建沙盒分支/intention-skills/编排-安全删除沙盒/SKILL.md` — 子流程
- `git-skills/按顺序cherry-pick到其他分支/SKILL.md` — 入口候选
- `git-skills/按顺序cherry-pick到其他分支/assets/few-shot-example/SKILL.md` — 样例
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/SKILL.md` — 入口候选
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/assets/few-shot-example/SKILL.md` — 样例
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/feature-skills/cherry-pick最终版并push/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/feature-skills/pull并revert草稿/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/feature-skills/stash审查WIP/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/feature-skills/切共享分支并对齐远端/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/feature-skills/创建临时分支并reset/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/feature-skills/删除临时分支/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/feature-skills/提交revert并push/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/feature-skills/提交并推送草稿/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/feature-skills/提交最终审查版/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/feature-skills/提交热修并多远端push/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/feature-skills/收回草稿与热修区间到审查工作区/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/feature-skills/确认共享分支与工作树/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/feature-skills/记录草稿SHA/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/feature-skills/输出验收报告/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/intention-skills/分析-流程现状/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/intention-skills/策略-选择阶段/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/intention-skills/编排-revert并推送最终版/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/intention-skills/编排-revert并收回本地审查/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/intention-skills/编排-审查中热修草稿/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/intention-skills/编排-推送草稿/SKILL.md` — 子流程
- `git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/intention-skills/编排-本地审查回滚/SKILL.md` — 子流程

### Go：7

- `go-skills/go-architecture-consensus-review/SKILL.md` — 入口候选
- `go-skills/go-cross-cutting-interceptor/SKILL.md` — 入口候选
- `go-skills/go-distributed-lock-and-cron-singleton/SKILL.md` — 入口候选
- `go-skills/go-error-i18n-manifest/SKILL.md` — 入口候选
- `go-skills/go-grpc-client-lifecycle/SKILL.md` — 入口候选
- `go-skills/go-semantic-task-id/SKILL.md` — 入口候选
- `go-skills/go-trace-context-propagation/SKILL.md` — 入口候选

## 未知项与边界

- 仓库内没有读取到宿主的实际触发/调用日志；入口触发频率、近期真实使用、用户是否仍需要各能力均未知。
- 本分片没有验证 Skill 加载器是否递归扫描子目录、是否把 `assets/few-shot-example` 或 `references/upstream` 中带 frontmatter 的文件当作入口；这 6 份仍按目录意图列为样例/上游参考。
- `git log` 仅反映此克隆可见历史。文件各 1 次提交不能说明低价值；目录提交总数也不能替代逐文件历史和用户选择。
- 尚未核对其他分片与这 76 项的跨目录能力重叠、外部仓库调用、个人触发记录或用户最终保留偏好。此文不产生删除/合并决定。

## 覆盖自检

- 路径集合核对：受跟踪路径 76 条、唯一 76 条；文中路径清单按目录计数 8 + 61 + 7 = 76。
- Frontmatter 核对：76 份均存在 `name` 与 `description`。
- 角色计数：入口候选 23、子流程 47、样例 4、上游快照 2；合计 76。
- 只读源范围：本报告生成前只读取 A-06 指定目录及项目 Goal、执行拓扑和 A-06 相关 Issue；没有修改或删除 Skill 源文件，也没有运行测试。
