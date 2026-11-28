# A-01：写技能与 Darwin 入口盘点

## 盘点基线与口径

- 基线：22cce36cf3a799becc76de0d4d90257d3831b75f，分支 codex/skill-library-reduction；目录路径和计数在该克隆复核。
- 范围：只统计受跟踪、文件名恰为 SKILL.md 的文件，路径前缀为 agent-skills/write-skill、agent-skills/write-skill-single、darwin-skill/。不把嵌套样例自动当作可触发入口。
- 复核命令：git -c core.quotepath=false ls-files -- '*/SKILL.md' 'SKILL.md'。筛选谓词为 GetFileName(path) 等于 SKILL.md，且 path 以 agent-skills/write-skill 或 darwin-skill/ 开头；前缀匹配同时覆盖 write-skill-single。
- A-01 共 74 条：agent-skills/write-skill/ 67 条，agent-skills/write-skill-single/ 5 条，darwin-skill/ 2 条。前者由主入口 1、lite 入口 1、intention/feature 子入口 23、样例与模板 42 组成；single 套件由主入口 1 与支持样例 4 组成；Darwin 由主入口 1 与样例 1 组成。
- 先前得到的 76 是 glob git ls-files '*SKILL.md' 按后缀匹配的结果。多出的两项文件名实际为 gen-README-SKILL.md，不符合本次 exact basename 口径，因此不纳入 74 条：agent-skills/write-skill/assets/few-shot-example/suite-cases/gen-README/update-skill/gen-README-SKILL.md、agent-skills/write-skill/feature-skills/主SKILL瘦身与下沉/assets/few-shot-example/example-01/gen-README-SKILL.md。
- 唯一缺 YAML frontmatter 的条目是 agent-skills/write-skill/assets/few-shot-example/suite-cases/ai-interview-coach/add-skill/template/mvp/SKILL.md；它位于 few-shot 的模板样例内，不据此判为缺陷或删除候选。

## 完整路径清单

清单按 Git 路径排序，层级依据路径位置标注，不代表运行时触发行为。共 74 条：入口 4、子流程 23、样例模板 7、参考层级 40。

| 路径 | 层级 |
|---|---|
| agent-skills/write-skill-single/assets/few-shot-example/SKILL.md | 参考层级：single 套件 few-shot |
| agent-skills/write-skill-single/SKILL.md | 入口：独立套件入口 |
| agent-skills/write-skill-single/template/after/SKILL.md | 样例模板：更新后样本 |
| agent-skills/write-skill-single/template/before/SKILL.md | 样例模板：更新前样本 |
| agent-skills/write-skill-single/template/new-skill-example/SKILL.md | 样例模板：新增技能样本 |
| agent-skills/write-skill/assets/few-shot-example/SKILL.md | 参考层级：父入口案例索引 |
| agent-skills/write-skill/assets/few-shot-example/suite-cases/ai-interview-coach/add-skill/template/mvp/SKILL.md | 样例模板：嵌套套件 MVP 样本 |
| agent-skills/write-skill/assets/few-shot-example/suite-cases/gen-README/extracted-subskills/子技能路由决策/assets/few-shot-example/SKILL.md | 参考层级：案例中提取子技能的 few-shot |
| agent-skills/write-skill/assets/few-shot-example/suite-cases/gen-README/extracted-subskills/子技能路由决策/SKILL.md | 参考层级：案例中提取的子技能 |
| agent-skills/write-skill/assets/few-shot-example/suite-cases/i18n-server/extracted-subskills/分析-i18n链路/assets/few-shot-example/SKILL.md | 参考层级：案例中提取子技能的 few-shot |
| agent-skills/write-skill/assets/few-shot-example/suite-cases/i18n-server/extracted-subskills/分析-i18n链路/SKILL.md | 参考层级：案例中提取的子技能 |
| agent-skills/write-skill/assets/few-shot-example/suite-cases/i18n-server/extracted-subskills/新i18n-Vue模板中使用$t()/assets/few-shot-example/SKILL.md | 参考层级：案例中提取子技能的 few-shot |
| agent-skills/write-skill/assets/few-shot-example/suite-cases/i18n-server/extracted-subskills/新i18n-Vue模板中使用$t()/SKILL.md | 参考层级：案例中提取的子技能 |
| agent-skills/write-skill/feature-skills/历史版本回填为few-shot/assets/few-shot-example/example-01/assets/few-shot-example/SKILL.md | 参考层级：few-shot 案例中的参考样本 |
| agent-skills/write-skill/feature-skills/历史版本回填为few-shot/assets/few-shot-example/example-01/SKILL.md | 参考层级：few-shot 成品样本 |
| agent-skills/write-skill/feature-skills/历史版本回填为few-shot/assets/few-shot-example/SKILL.md | 参考层级：feature few-shot |
| agent-skills/write-skill/feature-skills/历史版本回填为few-shot/SKILL.md | 子流程：feature 功能节点 |
| agent-skills/write-skill/feature-skills/模板类型判定/assets/few-shot-example/SKILL.md | 参考层级：feature few-shot |
| agent-skills/write-skill/feature-skills/模板类型判定/SKILL.md | 子流程：feature 功能节点 |
| agent-skills/write-skill/feature-skills/真实历史样本型模板-基于GREEN写after/assets/few-shot-example/SKILL.md | 参考层级：feature few-shot |
| agent-skills/write-skill/feature-skills/真实历史样本型模板-基于GREEN写after/SKILL.md | 子流程：feature 功能节点 |
| agent-skills/write-skill/feature-skills/真实历史样本型模板-基于RED写before/assets/few-shot-example/SKILL.md | 参考层级：feature few-shot |
| agent-skills/write-skill/feature-skills/真实历史样本型模板-基于RED写before/SKILL.md | 子流程：feature 功能节点 |
| agent-skills/write-skill/feature-skills/真实历史样本型模板-写mvp/assets/few-shot-example/SKILL.md | 参考层级：feature few-shot |
| agent-skills/write-skill/feature-skills/真实历史样本型模板-写mvp/SKILL.md | 子流程：feature 功能节点 |
| agent-skills/write-skill/feature-skills/真实历史样本型模板-写snapshot/assets/few-shot-example/SKILL.md | 参考层级：feature few-shot |
| agent-skills/write-skill/feature-skills/真实历史样本型模板-写snapshot/SKILL.md | 子流程：feature 功能节点 |
| agent-skills/write-skill/feature-skills/中文技能命名收敛/assets/few-shot-example/example-01/assets/few-shot-example/SKILL.md | 参考层级：few-shot 案例中的参考样本 |
| agent-skills/write-skill/feature-skills/中文技能命名收敛/assets/few-shot-example/example-01/SKILL.md | 参考层级：few-shot 成品样本 |
| agent-skills/write-skill/feature-skills/中文技能命名收敛/assets/few-shot-example/SKILL.md | 参考层级：feature few-shot |
| agent-skills/write-skill/feature-skills/中文技能命名收敛/SKILL.md | 子流程：feature 功能节点 |
| agent-skills/write-skill/feature-skills/主SKILL瘦身与下沉/assets/few-shot-example/SKILL.md | 参考层级：feature few-shot |
| agent-skills/write-skill/feature-skills/主SKILL瘦身与下沉/SKILL.md | 子流程：feature 功能节点 |
| agent-skills/write-skill/feature-skills/子skill路由决策/assets/few-shot-example/SKILL.md | 参考层级：feature few-shot |
| agent-skills/write-skill/feature-skills/子skill路由决策/SKILL.md | 子流程：feature 功能节点 |
| agent-skills/write-skill/feature-skills/子skill上提与中间层删除/assets/few-shot-example/example-01/assets/few-shot-example/SKILL.md | 参考层级：few-shot 案例中的参考样本 |
| agent-skills/write-skill/feature-skills/子skill上提与中间层删除/assets/few-shot-example/example-01/SKILL.md | 参考层级：few-shot 成品样本 |
| agent-skills/write-skill/feature-skills/子skill上提与中间层删除/assets/few-shot-example/SKILL.md | 参考层级：feature few-shot |
| agent-skills/write-skill/feature-skills/子skill上提与中间层删除/SKILL.md | 子流程：feature 功能节点 |
| agent-skills/write-skill/feature-skills/common-skills查重与增强/SKILL.md | 子流程：feature 功能节点 |
| agent-skills/write-skill/feature-skills/Darwin-集成评估闭环/SKILL.md | 子流程：feature 功能节点 |
| agent-skills/write-skill/feature-skills/darwin质量评估与迭代/assets/few-shot-example/SKILL.md | 参考层级：feature few-shot |
| agent-skills/write-skill/feature-skills/darwin质量评估与迭代/SKILL.md | 子流程：feature 功能节点 |
| agent-skills/write-skill/feature-skills/Markdown格式规范收尾/assets/few-shot-example/SKILL.md | 参考层级：feature few-shot |
| agent-skills/write-skill/feature-skills/Markdown格式规范收尾/SKILL.md | 子流程：feature 功能节点 |
| agent-skills/write-skill/feature-skills/references与evals补全/assets/few-shot-example/SKILL.md | 参考层级：feature few-shot |
| agent-skills/write-skill/feature-skills/references与evals补全/SKILL.md | 子流程：feature 功能节点 |
| agent-skills/write-skill/intention-skills/编排-skill质量迭代/assets/few-shot-example/SKILL.md | 参考层级：intention few-shot |
| agent-skills/write-skill/intention-skills/编排-skill质量迭代/SKILL.md | 子流程：intention 路由节点 |
| agent-skills/write-skill/intention-skills/策略-升级旧skill/assets/few-shot-example/SKILL.md | 参考层级：intention few-shot |
| agent-skills/write-skill/intention-skills/策略-升级旧skill/SKILL.md | 子流程：intention 路由节点 |
| agent-skills/write-skill/intention-skills/策略-新建skill/assets/few-shot-example/SKILL.md | 参考层级：intention few-shot |
| agent-skills/write-skill/intention-skills/策略-新建skill/SKILL.md | 子流程：intention 路由节点 |
| agent-skills/write-skill/intention-skills/分析-skill现状/assets/few-shot-example/SKILL.md | 参考层级：intention few-shot |
| agent-skills/write-skill/intention-skills/分析-skill现状/SKILL.md | 子流程：intention 路由节点 |
| agent-skills/write-skill/intention-skills/迁移-拆分意图层与功能层/assets/few-shot-example/example-01/assets/few-shot-example/SKILL.md | 参考层级：few-shot 案例中的参考样本 |
| agent-skills/write-skill/intention-skills/迁移-拆分意图层与功能层/assets/few-shot-example/example-01/SKILL.md | 参考层级：few-shot 成品样本 |
| agent-skills/write-skill/intention-skills/迁移-拆分意图层与功能层/assets/few-shot-example/SKILL.md | 参考层级：intention few-shot |
| agent-skills/write-skill/intention-skills/迁移-拆分意图层与功能层/SKILL.md | 子流程：intention 路由节点 |
| agent-skills/write-skill/intention-skills/迁移-主skill改造为agent/assets/few-shot-example/example-01/assets/few-shot-example/SKILL.md | 参考层级：few-shot 案例中的参考样本 |
| agent-skills/write-skill/intention-skills/迁移-主skill改造为agent/assets/few-shot-example/example-01/SKILL.md | 参考层级：few-shot 成品样本 |
| agent-skills/write-skill/intention-skills/迁移-主skill改造为agent/assets/few-shot-example/SKILL.md | 参考层级：intention few-shot |
| agent-skills/write-skill/intention-skills/迁移-主skill改造为agent/SKILL.md | 子流程：intention 路由节点 |
| agent-skills/write-skill/intention-skills/诊断-自我能力评估/SKILL.md | 子流程：intention 路由节点 |
| agent-skills/write-skill/intention-skills/主文档反空心化验收/assets/few-shot-example/SKILL.md | 参考层级：intention few-shot |
| agent-skills/write-skill/intention-skills/主文档反空心化验收/SKILL.md | 子流程：intention 路由节点 |
| agent-skills/write-skill/intention-skills/主文档反空心化验收/template/after/sample-node/assets/few-shot-example/SKILL.md | 参考层级：模板内 few-shot 样例 |
| agent-skills/write-skill/intention-skills/主文档反空心化验收/template/after/sample-node/SKILL.md | 样例模板：after 中的示例节点 |
| agent-skills/write-skill/intention-skills/主文档反空心化验收/template/after/SKILL.md | 样例模板：after 成品 |
| agent-skills/write-skill/intention-skills/主文档反空心化验收/template/before/SKILL.md | 样例模板：before 问题态 |
| agent-skills/write-skill/SKILL.md | 入口：父级主入口 |
| agent-skills/write-skill/write-skill-lite/SKILL.md | 入口：快速参考入口 |
| darwin-skill/assets/few-shot-example/SKILL.md | 参考层级：Darwin few-shot 样例 |
| darwin-skill/SKILL.md | 入口：独立评估与优化入口 |

## 入口体量与历史信号

本节 `SKILL.md` 字节按当前 Windows 工作树计，行数为非空物理行数；Git 全局 `core.autocrlf=true`，因此字节值可能因换行转换而不同于 Git blob。`git log --follow` 统计的是该路径可追溯到的提交次数，不代表版本号或使用频率；目录体量包含 templates、assets、references、evals 等支持材料，不能直接当作实现复杂度或删除收益。

| 入口 | SKILL.md 字节 / 非空行 | 路径提交数 | 所在套件的跟踪文件 / 字节 | 初步含义 |
|---|---:|---:|---:|---|
| 写skill | 8,203 / 156 | 7 | 758 / 2,278,269 | 父级路由；frontmatter version 为 2.0.0 |
| 写skill-lite | 1,974 / 38 | 1 | 内嵌于上方 758 个文件 | 快速入口，README 将其定位为新用户优先阅读、完整流程仍走父入口 |
| 写skill-single | 7,203 / 134 | 6 | 15 / 36,982 | 独立 TDD 套件入口，也是父级当前的规范基线 |
| 达尔文式技能优化 | 6,142 / 136 | 1 | 49 / 5,267,804 | 独立评估/试跑/优化入口；目录体量主要反映资产规模 |

写skill 的 23 个 intention/feature 子入口如下。绝大多数路径只有 1 次提交记录；只有 references与evals补全、主SKILL瘦身与下沉、编排-skill质量迭代 各有 2 次。低提交数可以作为复核线索，不能单独作为删除理由。

| 子入口 | SKILL.md 字节 / 行 | 路径提交数 |
|---|---:|---:|
| intention-skills/主文档反空心化验收 | 2,518 / 45 | 1 |
| intention-skills/分析-skill现状 | 1,213 / 29 | 1 |
| intention-skills/策略-升级旧skill | 2,000 / 42 | 1 |
| intention-skills/策略-新建skill | 1,812 / 41 | 1 |
| intention-skills/编排-skill质量迭代 | 1,568 / 39 | 2 |
| intention-skills/诊断-自我能力评估 | 1,591 / 41 | 1 |
| intention-skills/迁移-主skill改造为agent | 1,452 / 31 | 1 |
| intention-skills/迁移-拆分意图层与功能层 | 1,405 / 31 | 1 |
| feature-skills/Darwin-集成评估闭环 | 1,615 / 43 | 1 |
| feature-skills/Markdown格式规范收尾 | 1,230 / 31 | 1 |
| feature-skills/common-skills查重与增强 | 2,613 / 55 | 1 |
| feature-skills/darwin质量评估与迭代 | 1,380 / 35 | 1 |
| feature-skills/references与evals补全 | 1,462 / 32 | 2 |
| feature-skills/中文技能命名收敛 | 1,457 / 33 | 1 |
| feature-skills/主SKILL瘦身与下沉 | 1,502 / 32 | 2 |
| feature-skills/历史版本回填为few-shot | 1,723 / 39 | 1 |
| feature-skills/子skill上提与中间层删除 | 1,430 / 32 | 1 |
| feature-skills/子skill路由决策 | 1,708 / 38 | 1 |
| feature-skills/模板类型判定 | 1,155 / 30 | 1 |
| feature-skills/真实历史样本型模板-写mvp | 927 / 25 | 1 |
| feature-skills/真实历史样本型模板-写snapshot | 934 / 25 | 1 |
| feature-skills/真实历史样本型模板-基于GREEN写after | 981 / 26 | 1 |
| feature-skills/真实历史样本型模板-基于RED写before | 1,094 / 27 | 1 |

## 重叠与依赖候选

这部分是交给 HITL 勾选的候选关系，不是删除结论。

| 候选组 | 证据与边界 | 建议 HITL 判断 |
|---|---|---|
| 写skill / 写skill-single | 两者触发描述都覆盖新建与升级中文 skill。父级负责任务分类、分层路由和质量入口；write-skill-single 提供 TDD 与固定交付约束。父级 SKILL.md 明确声明受 single 约束，并引用其 guardrails；agent-skills/QA转面经/references/write-skill-callback.md 还复制了这份规范。用户明确表示 写skill 使用频繁，但迭代次数一般。 | 优先保留 写skill 为主入口；评估是否移除 写skill-single 的独立触发入口。若移除，先把仍需的 guardrails 固化在保留入口，并更新 QA 摘录引用。不能把 6 次提交直接解释为使用率。 |
| 写skill / 写skill-lite | Lite 描述覆盖新建、升级、拆层、评估等同一任务面；README 说它是快速阅读入口，完整流程仍由 写skill 处理。 | 可以把 lite 内容并入父入口的短参考或 README，再由 HITL 决定是否撤掉独立触发入口；用户遥测未知。 |
| 四个 真实历史样本型模板-* 子入口 | 分别产出 RED before、GREEN after、新增型 MVP、完整 Snapshot。各文件约 0.9–1.1 KB、25–27 行，路径提交数均为 1；输出状态不同，但共同任务是把历史样本整理为模板。 | 可评估合并为一个带类型选择的样本整理入口；保留四类模板及示例资料，避免删除造成输出类型缺失。 |
| Darwin 三个相关入口 | 独立 达尔文式技能优化 提供评分、受控试跑、keep/revert；Darwin-集成评估闭环 是写完后的桥接/回退节点；darwin质量评估与迭代 承担显式质量迭代。写作父入口会按请求路由质量流程。语义相邻，但执行时机和用户意图有差异；仓库内已有外部引用。 | 暂保留独立 Darwin 引擎，待全库引用图核实；评估把写作套件内的桥接与显式评估折叠成一个子流程。不要直接删除外部引擎。 |
| common-skills查重与增强 / 诊断-自我能力评估 | 二者分别约 2.6 KB / 55 行和 1.6 KB / 41 行、各 1 次路径提交。前者说明被“策略-新建skill”调用，但新建策略目前列出的配套节点没有链接它；后者被“编排-skill质量迭代”调用，但不在 intention README 节点清单中。父级 SKILL.md 未直接链接这两项。 | 作为弱入口或目录漂移候选。可考虑把查重内嵌到新建策略，把自评纳入质量迭代编排；先确认它们是否有独立触发需求。 |
| 主文档反空心化验收 / 主SKILL瘦身与下沉 | 一项判定文档是否空心并决定回流，一项执行主文档瘦身与下沉；名称相近且关注同一类文档，职责一为验收/路由、一为修改方案。 | 保留判定与执行的边界；如果删一个独立入口，应把判定条件和执行步骤合并到单一路由中，不宜把相邻职责当成相同能力。 |

## 路由、引用与评测证据

- agent-skills/write-skill/SKILL.md 对 23 个 intention/feature 目录中的 19 个有直接链接。未在该主入口直接链接的四项是：诊断-自我能力评估、中文技能命名收敛、子skill上提与中间层删除、common-skills查重与增强。前两项仍分别可从质量编排与新建策略间接进入；后两项是否仍作为可触发入口需要核对。
- 两份子目录索引存在漂移：intention-skills/README.md 没列诊断节点；feature-skills/README.md 没列 Darwin 集成和 common-skills 查重两个节点。父级主入口对 Darwin 集成有路由，但对 common-skills 查重没有直接路由。
- 明确外部引用包括：agent-skills/迁移类vscode的扩展/SKILL.md 的 related_skills 与 README 都引用 write-skill、darwin-skill；agent-skills/批量设计多元语料/SKILL.md:190 指向质量迭代编排；common-skills/方法论skills/SKILL.md 声明由 write-skill 调用；agent-skills/QA转面经/references/write-skill-callback.md 引用 single guardrails。删除或折叠入口时需更新这些引用和保留的规则副本。
- agent-skills/write-skill/test-prompts.json 有 5 条提示，根级 results.tsv 有 6 条 write-skill 记录，均标为 dry_run；记录分数从 73.2 到 86.0，不能当作真实运行通过。agent-skills/write-skill-single/evals/evals.json 有 11 条定义用例。Darwin 主套件有 6 条 stage-1 prompt；其 results.tsv 的 full-test/dry-run 项主要评估其他技能，不是对 Darwin 自身触发可靠性的直接证据。

## HITL 待选项与未知

1. 是否把 写skill 确认为写技能任务唯一主入口，并将 write-skill-single 的规范能力保留为内部规则而非独立入口。
2. 是否把 写skill-lite 转成普通参考文档，保留内容但去掉独立触发。
3. 是否把四个历史样本模板 skill 合并成一个按 RED、GREEN、MVP、Snapshot 分类的入口，底层样本和模板继续保留。
4. 是否将 common-skills 查重与自我能力评估折叠进现有意图编排节点，并修齐入口索引。
5. Darwin 独立入口和写作套件内两个 Darwin 子节点的最终保留路径。

尚无各入口的运行遥测、最近调用量，也无法从路径提交数推断真实使用率。当前用户证据只确认 写skill 使用频繁、迭代次数一般；write-skill-single、lite、各子技能与 Darwin 的独立调用频率均未知。提交次数、文件体量、名称相似度只作为排序线索，最终保留项需由 HITL 勾选。本轮未改任何 skill 或评测资产，也未运行行为评测。
