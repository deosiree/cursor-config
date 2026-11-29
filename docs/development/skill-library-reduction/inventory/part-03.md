# A-03 盘点：nebula-skills/i18n-server

## 范围与统计口径

- 基线：`main@22cce36cf3a799becc76de0d4d90257d3831b75f`，当前只读检查的 `HEAD` 与该基线一致。
- 清单：`git -c core.quotepath=false ls-files -- 'nebula-skills/i18n-server/**/SKILL.md' 'nebula-skills/i18n-server/SKILL.md'`，共 52 条唯一 Git 跟踪路径：总入口 1、意图层 6、功能层 19、few-shot 样例 26。
- 52 份文件都有 YAML frontmatter；其中 26 份位于 `assets/few-shot-example/`，是样例资产，不应计作 26 个额外可触发入口。
- 文件体量按 UTF-8 文件字节数和实际文本行数统计；Git 触及次数按截至基线的 `git log --follow --format=%H -- <路径>` 计数。触及次数只表示有提交改动，不等同于真实使用频率或技能质量。
- 合计 96,799 字节、2,296 行；单文件为 416–7,382 字节、11–193 行。39 份文件仅有 1 次 Git 触及、9 份有 2 次、4 份有 3 次及以上。
- 本分片未发现直接调用遥测或可验证的实际触发记录。README、示例和 `test-prompts.json` 说明设计用途，不是调用证据。该范围内没有用户明确声明高频使用的技能；“写skill”的高频证据属于其他分片，不适用于本表。

## 能力边界与比较候选

总入口承担会话级多轮观察、状态判定、人工门禁和意图路由；6 个意图技能分别负责链路分析、新方案新增策略、多方案编排、有中间态收敛、先退化再新增、单步功能路由。根层与单步路由器名字相近，但前者保留跨轮状态，后者只选一个当前功能节点，现有职责描述不同。

19 个功能技能按用户可观察的工作拆分如下：

| 能力簇 | 技能 | 当前边界 | 判断 |
| --- | --- | --- | --- |
| 新方案准备 | 新i18n-安装插件；新i18n-样板代码；新i18n-基座-语言选择器；新i18n-微服务-语言选择器 | 分别处理依赖、项目骨架、基座入口和微服务全局入口 | 安装与骨架可能连续执行；基座与微服务入口目标不同。未见可据此直接合并的证据。 |
| 消费与词条 | 新i18n-Vue模板中使用$t()；新i18n-ts或script setup中使用t()；新i18n-纯ts中用i18n.global.t；新i18n-动态拼接：业务层回调t到函数定义；新i18n-编译宏外的定义点包trans+消费点包t；新i18n-补充翻译json | 按模板、组件运行时、纯 TS 全局实例、动态业务回调、抽词定义/消费边界、locale JSON 修复区分 | 目标都与国际化消费有关，适合作为相邻候选比较；源码上下文及所需 API 不同。`trans` 与补 JSON 有明确前提：抽词未发现新 key 时先检查定义点标记，不能只按缺翻译表象合并。 |
| 旧方案迁移 | 旧i18n-清理自定义的i18n函数；旧i18n-硬切静态化；迁移i18n-变量改写为中文再包t；迁移i18n-壳层接缝保留；迁移i18n-微服务-qiankun | 分别清理自定义包装、先硬切为静态文本、改写旧变量 key、保留过渡壳层、桥接主子应用语言状态 | 名称均涉及迁移，但处理状态和产出不同；“有中间态/无中间态”的意图技能也以 legacy 复杂度和是否接受中间态区分。 |
| I18nInput 生命周期 | 新增-i18nInput-表单字段；更新-i18nInput-localeKey归一；新增-i18nInput-读侧展示；更新-i18nInput-缓存投影 | 分别处理 wire 首次接线、locale key 规范化、读侧解码展示、缓存投影刷新 | 属于相邻生命周期阶段，不等于重复能力。前三类（除 localeKey 评测较弱）有较清楚的反例分流证据；需要在全局矩阵中核对组合任务是否值得保留独立入口。 |

建议进入全局候选比较、但不在本分片认定删除的组：

1. **状态级路由与迁移策略**：多轮总入口、单步功能路由、分析前置、总方案编排、两种迁移策略和纯新增策略。优先比较状态契约与输出产物；不能把意图名称相似当作替代关系。
2. **模板 / 组件 / 纯 TS / 动态回调的翻译消费**：都处理文案进入新 runtime，但消费环境及 API 不同。代表任务应覆盖同一业务文案分别位于 template、`script setup`、纯 TS helper 和规则函数的边界。
3. **`trans` 定义点与 JSON 补词**：当前有触发前提和反例规则，需验证 extract 零新增、定义点不在模板、locale JSON 本身缺 key 等相邻场景。
4. **I18nInput 四阶段**：当前流程存在前后依赖；比较时要区分“组合为一个更强入口”和“保留单阶段可独立路由”两种用户任务，不因可串行执行就视作重复。
5. **迁移态功能技能**：硬切、逐步改写、保留壳层、清理 wrapper 和 qiankun 桥接应按 legacy 状态与目标组件拆分代表任务。

当前证据不足以证明某项功能可被另一项完整承接，也没有足够的实际使用证据标记“无明确用途”。基于文件体量、名称相似度或单次提交数可排序复核优先级，但不能单独决定删除。

## 评测证据

- 总入口评测表含 1 条 76 分 dry-run baseline 和 8 条 `trial_pass` 路由记录；这些记录均标为 `dry_run`，检查的是意图路由一致性，不是运行时调用或端到端迁移效果。
- 6 个意图层评测表各含结构评分 baseline 和 3 条左右 dry-run 路由样例。分数跨 Skill 的评测口径相同度不足，不建议据原始分数横向判强弱。
- 功能层各有 eval 资产，但多份记录是 dry-run 路由或结构评分。`trans+消费t` 有 5 个 dry-run prompt 及结构评分；不能据此推断真实项目成功率。
- I18nInput 表单字段、读侧展示和缓存投影的 `darwin-results.tsv` 记录 `blind_trigger_9of9`；各自结果表展示正向及邻接技能反例路由。该证据支持“触发边界可区分”，不证明调用频率或端到端代码质量。
- localeKey 归一目前结果表只有 baseline 记录；对应 Darwin 文档明确标为 `dry_run`，使用 3 个干跑路由 prompt，且没有独立 judge agent。证据弱于另外三个 I18nInput 节点，应在 I-03 定向复核。
- `test-prompts.json`、`evals.json`、结构分和路由干跑都是测试/评测材料，不是生产或用户调用遥测。原始逐项路径及统计列见下表。

## 逐文件清单

表中“分类”区分触发入口和样例资产；“角色/判断”是本次静态审查意见，不是删除决定。

| 路径 | 分类 | 字节 / 行 | Git触及 | 角色 / 判断 |
| --- | --- | ---: | ---: | --- |
| `nebula-skills/i18n-server/SKILL.md` | 总入口 | 7382 / 193 | 3 | 会话级多轮路由；与单步路由器边界不同。 |
| `nebula-skills/i18n-server/intention-skills/分析-i18n链路/SKILL.md` | 意图入口 | 3811 / 127 | 1 | 还原现状与提供公共链路事实。 |
| `nebula-skills/i18n-server/intention-skills/策略-新增新i18n/SKILL.md` | 意图入口 | 3529 / 92 | 3 | 无旧 runtime 或退化完成后的新增策略。 |
| `nebula-skills/i18n-server/intention-skills/编排-i18n迁移/SKILL.md` | 意图入口 | 3180 / 118 | 1 | 比较多方案、改动面和功能序列。 |
| `nebula-skills/i18n-server/intention-skills/路由-选择功能子skill/SKILL.md` | 意图入口 | 6172 / 127 | 5 | 一次只选一个源码级功能节点；评测记录覆盖多条反例边界。 |
| `nebula-skills/i18n-server/intention-skills/迁移-收敛旧到新-有中间态/SKILL.md` | 意图入口 | 2165 / 69 | 1 | legacy 负担较轻且接受中间态时逐步收敛。 |
| `nebula-skills/i18n-server/intention-skills/迁移-退化到新增-无中间态/SKILL.md` | 意图入口 | 2358 / 71 | 1 | legacy 负担重时先退化并显式交接新增阶段。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-安装插件/SKILL.md` | 功能入口 | 1521 / 38 | 1 | 对齐依赖，为新 runtime 和抽词提供基础。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-样板代码/SKILL.md` | 功能入口 | 1569 / 38 | 1 | 建立 runtime 入口和统一接入骨架。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-基座-语言选择器/SKILL.md` | 功能入口 | 1297 / 30 | 1 | 基座语言常量和入口交互迁移。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-微服务-语言选择器/SKILL.md` | 功能入口 | 1352 / 30 | 1 | 微服务全局组件入口切换至新消费边界。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-Vue模板中使用$t()/SKILL.md` | 功能入口 | 1411 / 36 | 1 | Vue template 静态文案与消费方式收口。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-ts或script setup中使用t(),可以包变量/SKILL.md` | 功能入口 | 2016 / 42 | 2 | 组件 script setup、computed、通知等运行时文案。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-纯ts中用i18n.global.t/SKILL.md` | 功能入口 | 4788 / 81 | 3 | 非组件 TS 模块直接使用全局 i18n 实例。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-动态拼接：业务层回调t到函数定义/SKILL.md` | 功能入口 | 1699 / 38 | 1 | 动态拼接由业务层传入 `t` 回调。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-编译宏外的定义点包trans+消费点包t/SKILL.md` | 功能入口 | 5419 / 110 | 2 | 编译宏外定义点标记 key，消费点翻译。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-补充翻译json/SKILL.md` | 功能入口 | 1496 / 31 | 2 | 补 locale JSON key/value，并要求先检查 extract 和定义点。 |
| `nebula-skills/i18n-server/feature-skills/旧i18n-清理自定义的i18n函数/SKILL.md` | 功能入口 | 1358 / 30 | 1 | 清理组件自定义 wrapper、本地 translations 和旧 key 组织。 |
| `nebula-skills/i18n-server/feature-skills/旧i18n-硬切静态化/SKILL.md` | 功能入口 | 1324 / 30 | 1 | 旧 runtime 硬切为可运行的静态中文中间态。 |
| `nebula-skills/i18n-server/feature-skills/迁移i18n-变量改写为中文再包t/SKILL.md` | 功能入口 | 1365 / 30 | 1 | 已使用 `t()` 的旧变量/key 转为中文文案。 |
| `nebula-skills/i18n-server/feature-skills/迁移i18n-壳层接缝保留/SKILL.md` | 功能入口 | 1351 / 30 | 1 | 结构迁移中暂留旧方案壳层接缝。 |
| `nebula-skills/i18n-server/feature-skills/迁移i18n-微服务-qiankun/SKILL.md` | 功能入口 | 1272 / 30 | 1 | 处理 qiankun 主子应用语言状态桥接。 |
| `nebula-skills/i18n-server/feature-skills/新增-i18nInput-表单字段/SKILL.md` | 功能入口 | 4316 / 99 | 2 | 首次接入 JSON wire、提交与编辑回填。 |
| `nebula-skills/i18n-server/feature-skills/更新-i18nInput-localeKey归一/SKILL.md` | 功能入口 | 4930 / 101 | 1 | 已接 wire 的 locale key 归一；评测证据目前主要为 dry-run。 |
| `nebula-skills/i18n-server/feature-skills/新增-i18nInput-读侧展示/SKILL.md` | 功能入口 | 4037 / 92 | 2 | wire 读侧解析并展示；排除表单接线和缓存投影。 |
| `nebula-skills/i18n-server/feature-skills/更新-i18nInput-缓存投影/SKILL.md` | 功能入口 | 4435 / 92 | 2 | 写缓存时投影显示字段，并在语言切换时刷新。 |
| `nebula-skills/i18n-server/assets/few-shot-example/SKILL.md` | few-shot资产 | 778 / 18 | 1 | 根层路由样例，不独立触发。 |
| `nebula-skills/i18n-server/intention-skills/分析-i18n链路/assets/few-shot-example/SKILL.md` | few-shot资产 | 837 / 27 | 1 | 链路分析样例，不独立触发。 |
| `nebula-skills/i18n-server/intention-skills/策略-新增新i18n/assets/few-shot-example/SKILL.md` | few-shot资产 | 520 / 17 | 1 | 新增策略样例，不独立触发。 |
| `nebula-skills/i18n-server/intention-skills/编排-i18n迁移/assets/few-shot-example/SKILL.md` | few-shot资产 | 848 / 28 | 1 | 总方案编排样例，不独立触发。 |
| `nebula-skills/i18n-server/intention-skills/路由-选择功能子skill/assets/few-shot-example/SKILL.md` | few-shot资产 | 848 / 23 | 1 | 单步功能路由样例，不独立触发。 |
| `nebula-skills/i18n-server/intention-skills/迁移-收敛旧到新-有中间态/assets/few-shot-example/SKILL.md` | few-shot资产 | 717 / 22 | 1 | 有中间态策略样例，不独立触发。 |
| `nebula-skills/i18n-server/intention-skills/迁移-退化到新增-无中间态/assets/few-shot-example/SKILL.md` | few-shot资产 | 798 / 23 | 1 | 无中间态策略样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-安装插件/assets/few-shot-example/SKILL.md` | few-shot资产 | 811 / 18 | 1 | 依赖安装样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-样板代码/assets/few-shot-example/SKILL.md` | few-shot资产 | 811 / 18 | 1 | 新方案骨架样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-基座-语言选择器/assets/few-shot-example/SKILL.md` | few-shot资产 | 841 / 18 | 1 | 基座语言入口样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-微服务-语言选择器/assets/few-shot-example/SKILL.md` | few-shot资产 | 850 / 18 | 1 | 微服务语言入口样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-Vue模板中使用$t()/assets/few-shot-example/SKILL.md` | few-shot资产 | 841 / 18 | 1 | Vue template 消费样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-ts或script setup中使用t(),可以包变量/assets/few-shot-example/SKILL.md` | few-shot资产 | 910 / 18 | 1 | 组件脚本消费样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-纯ts中用i18n.global.t/assets/few-shot-example/SKILL.md` | few-shot资产 | 1037 / 19 | 2 | 纯 TS 全局实例样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-动态拼接：业务层回调t到函数定义/assets/few-shot-example/SKILL.md` | few-shot资产 | 913 / 18 | 1 | 动态回调样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-编译宏外的定义点包trans+消费点包t/assets/few-shot-example/SKILL.md` | few-shot资产 | 1048 / 19 | 2 | `trans` 定义与消费样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/新i18n-补充翻译json/assets/few-shot-example/SKILL.md` | few-shot资产 | 823 / 18 | 1 | locale JSON 补词样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/旧i18n-清理自定义的i18n函数/assets/few-shot-example/SKILL.md` | few-shot资产 | 859 / 18 | 1 | wrapper 清理样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/旧i18n-硬切静态化/assets/few-shot-example/SKILL.md` | few-shot资产 | 820 / 18 | 1 | 静态化迁移样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/迁移i18n-变量改写为中文再包t/assets/few-shot-example/SKILL.md` | few-shot资产 | 868 / 18 | 1 | 旧变量重写样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/迁移i18n-壳层接缝保留/assets/few-shot-example/SKILL.md` | few-shot资产 | 838 / 18 | 1 | 过渡壳层样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/迁移i18n-微服务-qiankun/assets/few-shot-example/SKILL.md` | few-shot资产 | 835 / 18 | 1 | qiankun 桥接样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/新增-i18nInput-表单字段/assets/few-shot-example/SKILL.md` | few-shot资产 | 1132 / 21 | 2 | 表单 wire 样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/新增-i18nInput-读侧展示/assets/few-shot-example/SKILL.md` | few-shot资产 | 453 / 11 | 1 | 读侧展示样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/更新-i18nInput-localeKey归一/assets/few-shot-example/SKILL.md` | few-shot资产 | 794 / 18 | 1 | locale key 归一样例，不独立触发。 |
| `nebula-skills/i18n-server/feature-skills/更新-i18nInput-缓存投影/assets/few-shot-example/SKILL.md` | few-shot资产 | 416 / 11 | 1 | 缓存投影样例，不独立触发。 |

## 分片结论

- 52 个路径全部有 frontmatter，但其中 26 个只是 few-shot 样例资产；应以总入口和父子路由识别可触发功能数，不以 `SKILL.md` 文件数代替入口数。
- 当前可确认的是边界密集、功能相邻；没有本分片证据支持直接删除某个功能入口。建议将上列候选组交由全库 FR/DP 矩阵和代表任务评测比较。
- 用户保留选择前不对候选作删除承诺。年龄、体量、Git 触及次数、评测结构分和缺少调用遥测均不是单独删除依据。
- 本分片只新增本报告；源码未修改、未删除、未运行测试。
