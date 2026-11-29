# A-08：translateTool-skills 与 md-skills 盘点

## 盘点范围与口径

- 基线：main 快照 22cce36cf3a799becc76de0d4d90257d3831b75f；盘点分支 codex/skill-library-reduction。
- 范围：translateTool-skills/ 与 md-skills/ 下 basename 精确为 SKILL.md 的文件。
- 结果：104 条路径，unique 104、重复 0；合计 7,380 行、274,645 字节。
- 分类：入口 14、意图/子流程 35、功能子技能 41、样例/模板 14。分类按路径层级识别，不代表运行时可触发数。
- Git 触及数按每个文件的 git log --follow 提交数求和，共 155。一次提交可能修改多个文件而被重复计数；它不是唯一提交数，更不是调用量。
- 真实触发次数和加载器对嵌套 SKILL.md 的处理方式没有本地遥测证据。文件体量、版本字段、命名及 Git 记录仅用于筛查，不单独作为删除理由。
- 本报告只盘点技能文档。翻译样例、术语、输入输出资料及其他辅助数据不列为删除候选，也未修改。

## 套件指标

| 套件 | SKILL.md 数 | 行数 | 字节 | Git 触及数 | 入口/子流程/功能/样例 |
|---|---:|---:|---:|---:|---|
| 昂惠的工作周报 | 6 | 824 | 34,698 | 16 | 1 / 1 / 3 / 1 |
| 多模型并发调度 | 6 | 452 | 17,111 | 6 | 1 / 3 / 2 / 0 |
| 更新技能源 | 2 | 110 | 3,104 | 2 | 1 / 0 / 0 / 1 |
| 工作台验数播种 | 8 | 732 | 27,387 | 16 | 1 / 2 / 5 / 0 |
| 通用-Mermaid绘图 | 1 | 67 | 2,123 | 1 | 1 / 0 / 0 / 0 |
| 文档转播客 | 2 | 216 | 9,938 | 9 | 1 / 0 / 0 / 1 |
| 学习助手 | 13 | 1,260 | 44,616 | 17 | 1 / 4 / 8 / 0 |
| common-skills | 1 | 71 | 1,946 | 1 | 0 / 0 / 1 / 0 |
| db-回滚数据库 | 19 | 1,258 | 43,145 | 28 | 1 / 8 / 10 / 0 |
| excel-精简超长翻译 | 6 | 126 | 4,213 | 6 | 1 / 2 / 3 / 0 |
| gen-README | 22 | 748 | 22,850 | 24 | 1 / 10 / 0 / 11 |
| json-精简超长翻译 | 8 | 674 | 25,791 | 14 | 1 / 3 / 4 / 0 |
| norm-obsidian-copilot | 1 | 98 | 3,508 | 1 | 1 / 0 / 0 / 0 |
| trans-doc | 1 | 29 | 1,306 | 2 | 1 / 0 / 0 / 0 |
| translate | 8 | 715 | 32,909 | 12 | 1 / 2 / 5 / 0 |
| **合计** | **104** | **7,380** | **274,645** | **155** | **14 / 35 / 41 / 14** |

## 候选与相似簇

### C1：优先交由 HITL 决定的重复探测入口

| 项 | 旧入口 | 新入口 |
|---|---|---|
| 路径 | translateTool-skills/translate/feature-skills/探测-模型可用性/SKILL.md | translateTool-skills/多模型并发调度/feature-skills/探测-模型可用性/SKILL.md |
| 体量 | 51 行、1,797 字节、Git 触及 1 次 | 63 行、2,117 字节、Git 触及 1 次 |
| 共同点 | 同名；触发词均含“测一下模型”“probe models”“API 探测”；都只做模型 ping、不执行翻译 | 同左 |
| 差异证据 | 文档明确写已迁移至多模型并发调度；命令示例仍指向 agent-skills 旧目录，只报告 provider/model 可用性 | 覆盖 models.config.json、模型路权和定价过期状态，数据范围更完整 |

初步建议：保留新入口；若 HITL 选择退役旧入口，需同时把 translate 主入口的 probe_models 路由及 references/providers-siliconflow.md 中的旧子技能链接改指新入口，再复核剩余路径。translate/SKILL.md 当前仍写“探测-模型可用性 / 或多模型并发调度 probe”，因此不能仅删除旧文件而不更新调用说明。该项是本分片最强的精简候选，但仍需确认是否有运行时依赖旧路径。

HITL：

- [ ] 保留两个入口，并说明仍需独立存在的调用场景
- [ ] 退役旧入口、统一路由和文档链接到多模型并发调度的新入口（建议）

### C2：Excel 与 JSON 长文本翻译压缩

两者名称和目标相近，但输入结构与验收边界不同。excel-精简超长翻译针对 Excel 的“俄文翻译”列，将内容控制在 UTF-8 63 字节以内；json-精简超长翻译处理 JSON 元数据及 Report 对象格式。两个父入口分别给出输入识别、扫描、缩短和回验流程。体量分别为 4,213 字节/6 次文件触及与 25,791 字节/14 次文件触及；后者的版本字段为 2.1.0，前者为 1.0.0。触及次数和版本号不构成功能质量或使用频率证据。

建议：本轮列为相似簇供 HITL 比较，不建议仅按命名合并或删去其一。是否抽取共享规则要先验证输出契约和测试夹具；翻译样例、术语和输入输出资料全部保留。

### C3：Markdown 文档翻译与词条翻译

md-skills/trans-doc 面向 Markdown 文档或目录并要求保持结构；translateTool-skills/translate 面向 CSV/XLSX 词条，包含 zh2en、en2ru、pipeline、防错位和占位符校验。二者都涉及翻译，但输入、输出和验收方式不同，不作为重复删除候选。

### C4：工作台验数播种与数据库回滚

工作台验数播种负责建立验数任务、设计词条、产品挂载和下发至翻译阶段；db-回滚数据库负责测试前备份、整库恢复、审计回滚及 ADM 数据清理。它们共享 TranslationTool 验数背景，但处理不同操作阶段，且工作台套件存在对 DB 备份/清理能力的委托关系。保留二者，不把相互委托误判成重复。

### C5：gen-README 嵌套样例

gen-README 的 22 个 SKILL.md 中，只有 1 个入口，另有 10 个子流程和 11 个位于 assets/few-shot-example 下的样例。部分样例也有 frontmatter，不能据此认定它们是独立入口；需结合运行时加载规则决定可触发数。本次没有将样例文件列为删除候选。

## 质量与运行证据

- translate：仓库记录的最终分 86.8 使用 full_test_inferred 口径；不能等同于完整实测。另有翻译批次和防错位回归记录。
- 工作台验数播种：记录最终分 88.1，注明 full_test。
- json-精简超长翻译：记录分 88.5，证据说明是结构评估与干跑推演，full_test 仍待验证。
- db-回滚数据库：Darwin frontmatter 标为 evaluate-only。
- 文档转播客：历史 full_test 峰值 92.9 仅对测试 #2/#4 实测；后续 88.4 是 dry_run 复评。

证据路径包括 translateTool-skills/translate/results.tsv、translateTool-skills/translate/darwin-baseline-report.md、translateTool-skills/工作台验数播种/DARWIN_BASELINE.md、translateTool-skills/json-精简超长翻译/darwin-output-db-shorten.md、translateTool-skills/db-回滚数据库/darwin-output-baseline.md 和 md-skills/文档转播客/test-run/full_test-report.md。不同套件的评分阶段、日期和执行口径不一致，不能用分数直接做横向排名。

## Frontmatter 与覆盖边界

- 104 个文件中，唯一缺 YAML frontmatter 的是 md-skills/文档转播客/assets/few-shot-example/SKILL.md。它位于样例路径，应先核实加载方式，不作为残缺技能或删除理由。
- 入口、子流程、功能技能和样例的数量只描述文件结构。当前没有调用遥测，不能由 Git 触及次数推断实际使用情况。
- 本报告不判定 translateTool-skills 或 md-skills 下所有非 SKILL.md 资料的用途；特别是翻译样例、术语、输入输出资料默认保留。

## 完整路径清单

### md-skills

#### 昂惠的工作周报（6）

- md-skills/昂惠的工作周报/SKILL.md
- md-skills/昂惠的工作周报/assets/few-shot-example/SKILL.md
- md-skills/昂惠的工作周报/intention-skills/编排-生成工作周报/SKILL.md
- md-skills/昂惠的工作周报/feature-skills/聚合-本周工作内容/SKILL.md
- md-skills/昂惠的工作周报/feature-skills/生成-周报文档/SKILL.md
- md-skills/昂惠的工作周报/feature-skills/提取-本周飞书内容/SKILL.md

#### 更新技能源（2）

- md-skills/更新技能源/SKILL.md
- md-skills/更新技能源/assets/few-shot-example/SKILL.md

#### 通用-Mermaid绘图（1）

- md-skills/通用-Mermaid绘图/SKILL.md

#### 文档转播客（2）

- md-skills/文档转播客/SKILL.md
- md-skills/文档转播客/assets/few-shot-example/SKILL.md

#### 学习助手（13）

- md-skills/学习助手/SKILL.md
- md-skills/学习助手/intention-skills/编排-读文档加项目沉淀/SKILL.md
- md-skills/学习助手/intention-skills/编排-读文档解答/SKILL.md
- md-skills/学习助手/intention-skills/编排-渐进式教学/SKILL.md
- md-skills/学习助手/intention-skills/判定-掌握度评估/SKILL.md
- md-skills/学习助手/feature-skills/沉淀-项目笔记落盘/SKILL.md
- md-skills/学习助手/feature-skills/分析-文档章节结构/SKILL.md
- md-skills/学习助手/feature-skills/回写-双链注入主文档/SKILL.md
- md-skills/学习助手/feature-skills/讲解-概念教学/SKILL.md
- md-skills/学习助手/feature-skills/交互-苏格拉底追问/SKILL.md
- md-skills/学习助手/feature-skills/评估-出题引擎/SKILL.md
- md-skills/学习助手/feature-skills/评估-分析掌握画像/SKILL.md
- md-skills/学习助手/feature-skills/评估-判分/SKILL.md

#### common-skills（1）

- md-skills/common-skills/探索skills/feature-skills/OpenCLI-下载飞书文档/SKILL.md

#### gen-README（22）

- md-skills/gen-README/SKILL.md
- md-skills/gen-README/assets/few-shot-example/SKILL.md
- md-skills/gen-README/subskills/架构拓扑映射/SKILL.md
- md-skills/gen-README/subskills/架构拓扑映射/assets/few-shot-example/SKILL.md
- md-skills/gen-README/subskills/图类型判定/SKILL.md
- md-skills/gen-README/subskills/图类型判定/assets/few-shot-example/SKILL.md
- md-skills/gen-README/subskills/文档结构规划/SKILL.md
- md-skills/gen-README/subskills/文档结构规划/assets/few-shot-example/SKILL.md
- md-skills/gen-README/subskills/文档内容生成/SKILL.md
- md-skills/gen-README/subskills/文档内容生成/assets/few-shot-example/SKILL.md
- md-skills/gen-README/subskills/源码符号定位/SKILL.md
- md-skills/gen-README/subskills/源码符号定位/assets/few-shot-example/SKILL.md
- md-skills/gen-README/subskills/源码证据抽取/SKILL.md
- md-skills/gen-README/subskills/源码证据抽取/assets/few-shot-example/SKILL.md
- md-skills/gen-README/subskills/子技能路由决策/SKILL.md
- md-skills/gen-README/subskills/子技能路由决策/assets/few-shot-example/SKILL.md
- md-skills/gen-README/subskills/最佳实践同步/SKILL.md
- md-skills/gen-README/subskills/最佳实践同步/assets/few-shot-example/SKILL.md
- md-skills/gen-README/subskills/Mermaid图语法修复/SKILL.md
- md-skills/gen-README/subskills/Mermaid图语法修复/assets/few-shot-example/SKILL.md
- md-skills/gen-README/subskills/README索引维护/SKILL.md
- md-skills/gen-README/subskills/README索引维护/assets/few-shot-example/SKILL.md

#### norm-obsidian-copilot（1）

- md-skills/norm-obsidian-copilot/SKILL.md

#### trans-doc（1）

- md-skills/trans-doc/SKILL.md

### translateTool-skills

#### 多模型并发调度（6）

- translateTool-skills/多模型并发调度/SKILL.md
- translateTool-skills/多模型并发调度/intention-skills/编排-加权调度/SKILL.md
- translateTool-skills/多模型并发调度/intention-skills/分析-路权判定/SKILL.md
- translateTool-skills/多模型并发调度/intention-skills/分析-任务分类与模型提案/SKILL.md
- translateTool-skills/多模型并发调度/feature-skills/探测-模型可用性/SKILL.md
- translateTool-skills/多模型并发调度/feature-skills/执行-车道限流调度/SKILL.md

#### 工作台验数播种（8）

- translateTool-skills/工作台验数播种/SKILL.md
- translateTool-skills/工作台验数播种/intention-skills/编排-工作台验数就绪/SKILL.md
- translateTool-skills/工作台验数播种/intention-skills/分析-验数目标确认/SKILL.md
- translateTool-skills/工作台验数播种/feature-skills/设计-验数词条矩阵/SKILL.md
- translateTool-skills/工作台验数播种/feature-skills/验证-翻译阶段就绪/SKILL.md
- translateTool-skills/工作台验数播种/feature-skills/执行-产品挂载词条/SKILL.md
- translateTool-skills/工作台验数播种/feature-skills/执行-创建验数任务/SKILL.md
- translateTool-skills/工作台验数播种/feature-skills/执行-任务下发到翻译阶段/SKILL.md

#### db-回滚数据库（19）

- translateTool-skills/db-回滚数据库/SKILL.md
- translateTool-skills/db-回滚数据库/intention-skills/编排-备份数据库/SKILL.md
- translateTool-skills/db-回滚数据库/intention-skills/编排-审核副作用回滚/SKILL.md
- translateTool-skills/db-回滚数据库/intention-skills/编排-术语学习时间窗清理/SKILL.md
- translateTool-skills/db-回滚数据库/intention-skills/编排-整库恢复/SKILL.md
- translateTool-skills/db-回滚数据库/intention-skills/编排-指定分类保留还原/SKILL.md
- translateTool-skills/db-回滚数据库/intention-skills/编排-ADM验收数据还原/SKILL.md
- translateTool-skills/db-回滚数据库/intention-skills/分析-回滚范围确认/SKILL.md
- translateTool-skills/db-回滚数据库/intention-skills/分析-回滚模式判定/SKILL.md
- translateTool-skills/db-回滚数据库/feature-skills/查询-备份清单/SKILL.md
- translateTool-skills/db-回滚数据库/feature-skills/查询-审核副作用/SKILL.md
- translateTool-skills/db-回滚数据库/feature-skills/验证-回滚结果/SKILL.md
- translateTool-skills/db-回滚数据库/feature-skills/验证-整库恢复/SKILL.md
- translateTool-skills/db-回滚数据库/feature-skills/验证-ADM矩阵验收/SKILL.md
- translateTool-skills/db-回滚数据库/feature-skills/执行-软删除与解绑/SKILL.md
- translateTool-skills/db-回滚数据库/feature-skills/执行-整库恢复/SKILL.md
- translateTool-skills/db-回滚数据库/feature-skills/执行-ADM污染清理/SKILL.md
- translateTool-skills/db-回滚数据库/feature-skills/执行-ADM种子重建/SKILL.md
- translateTool-skills/db-回滚数据库/feature-skills/执行-mysqldump备份/SKILL.md

#### excel-精简超长翻译（6）

- translateTool-skills/excel-精简超长翻译/SKILL.md
- translateTool-skills/excel-精简超长翻译/intention-skills/编排-精简工作流/SKILL.md
- translateTool-skills/excel-精简超长翻译/intention-skills/分析-输入确认/SKILL.md
- translateTool-skills/excel-精简超长翻译/feature-skills/扫描-Excel超长行/SKILL.md
- translateTool-skills/excel-精简超长翻译/feature-skills/执行-多模型缩短/SKILL.md
- translateTool-skills/excel-精简超长翻译/feature-skills/执行-回验写出/SKILL.md

#### json-精简超长翻译（8）

- translateTool-skills/json-精简超长翻译/SKILL.md
- translateTool-skills/json-精简超长翻译/intention-skills/编排-精简工作流/SKILL.md
- translateTool-skills/json-精简超长翻译/intention-skills/分析-识别数据类型/SKILL.md
- translateTool-skills/json-精简超长翻译/intention-skills/分析-输入确认/SKILL.md
- translateTool-skills/json-精简超长翻译/feature-skills/解析-Report文件/SKILL.md
- translateTool-skills/json-精简超长翻译/feature-skills/扫描-JSON词条检测/SKILL.md
- translateTool-skills/json-精简超长翻译/feature-skills/执行-俄语LLM缩短/SKILL.md
- translateTool-skills/json-精简超长翻译/feature-skills/执行-回验输出/SKILL.md

#### translate（8）

- translateTool-skills/translate/SKILL.md
- translateTool-skills/translate/intention-skills/编排-翻译工作流/SKILL.md
- translateTool-skills/translate/intention-skills/分析-模式判定/SKILL.md
- translateTool-skills/translate/feature-skills/探测-模型可用性/SKILL.md
- translateTool-skills/translate/feature-skills/校验-占位符与写出/SKILL.md
- translateTool-skills/translate/feature-skills/验证-译后防错位/SKILL.md
- translateTool-skills/translate/feature-skills/执行-英译俄/SKILL.md
- translateTool-skills/translate/feature-skills/执行-中译英/SKILL.md

## 结论

本分片唯一有直接迁移声明且职责高度重叠的候选是旧的模型可用性探测入口。其余相似技能在输入格式、操作阶段或验收契约上有明确分工；当前证据不足以建议删除。HITL 选择完成前不执行删除或合并。
