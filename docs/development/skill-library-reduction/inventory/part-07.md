# A-07 只读盘点：测试与 Harness

## 范围与覆盖

- 基线：`main@22cce36`，来自 `git -c core.quotepath=false ls-files -- '*/SKILL.md' 'SKILL.md'`。
- 输入边界：`test-skills/**`、`harness-skills/**` 中 basename 恰为 `SKILL.md` 的受跟踪文件。
- 报告覆盖：74 条；唯一 74；遗漏 0；多余 0；重复 0。全集 733 条。
- 覆盖复核使用完整 Git 路径全集后按 `test-skills/`、`harness-skills/` 前缀筛选；没有使用会匹配 `gen-SKILL.md` 之类文件的宽泛 glob。
- 分类依据：目录层级、frontmatter、父级路由和正文用途。Frontmatter 缺失仅见于 few-shot/template 样本，不据此判定技能缺陷。

## 盘点摘要

| 套件 | 路径数 | 根入口 | intention | feature | 样例/模板 | 用户可观察能力 |
|---|---:|---:|---:|---:|---:|---|
| `harness-skills/创建harness工作流` | 14 | 1 | 5 | 7 | 1 | 了解目标仓现状后创建或升级 Harness、从源仓提炼可迁移范式，按需做 Darwin 评估；创建和升级分别路由。 |
| `test-skills/写pytest集成测试` | 14 | 1 | 3 | 6 | 4 | 为后端 API 撰写真实 Gateway HTTP 黑盒 pytest，包含文件骨架、fixtures、CRUD、权限、多步流程和质量自检。 |
| `test-skills/基于gitLog整理增量的改动` | 10 | 1 | 2 | 6 | 1 | 抽取四仓提交、标注域名、聚类问题、导出邻接表并验收增量变更；后端测试任务明确转交 pytest 套件。 |
| `test-skills/基于测试用例写后端的pytest自动化测试` | 15 | 1 | 4 | 6 | 4 | 把 CSV case ID 映射到 `hytests/`、registry、README 和 case report；与官方 `tests/` HTTP 集成测试明确分流。 |
| `test-skills/设计mock服务进行异常测试` | 10 | 1 | 2 | 6 | 1 | 根据 CSV 异常场景编排 mock 端点、用例文档、共享场景注册与手工验证门禁。 |
| `test-skills/输出csv的测试用例` | 11 | 1 | 5 | 5 | 0 | 将 test.ts、源码/口述或旧导出用例整理成 CSV；支持 UI 功能集合 v2、迁移、配置与质量自检。 |

### 路径清单

以下路径逐条来自冻结基线，并按可触发性分类。辅助材料保留在目录树中，不视为独立路由。

#### Harness：14

根入口：

- `harness-skills/创建harness工作流/SKILL.md`

Intention：

- `harness-skills/创建harness工作流/intention-skills/分析-harness现状/SKILL.md`
- `harness-skills/创建harness工作流/intention-skills/编排-skill质量迭代/SKILL.md`
- `harness-skills/创建harness工作流/intention-skills/编排-同步skill收益/SKILL.md`
- `harness-skills/创建harness工作流/intention-skills/编排-无harness创建/SKILL.md`
- `harness-skills/创建harness工作流/intention-skills/编排-旧harness升级/SKILL.md`

Feature：

- `harness-skills/创建harness工作流/feature-skills/Harness解耦与反漂移/SKILL.md`
- `harness-skills/创建harness工作流/feature-skills/反拷贝与泄漏扫描/SKILL.md`
- `harness-skills/创建harness工作流/feature-skills/合并升级缺口/SKILL.md`
- `harness-skills/创建harness工作流/feature-skills/对照可迁移能力/SKILL.md`
- `harness-skills/创建harness工作流/feature-skills/提炼可迁移能力条目/SKILL.md`
- `harness-skills/创建harness工作流/feature-skills/落地最小文件集/SKILL.md`
- `harness-skills/创建harness工作流/feature-skills/认识项目Discovery/SKILL.md`

Few-shot：

- `harness-skills/创建harness工作流/assets/few-shot-example/SKILL.md`

#### HTTP 黑盒 pytest：14

根入口：

- `test-skills/写pytest集成测试/SKILL.md`

Intention：

- `test-skills/写pytest集成测试/intention-skills/策略-新建模块测试文件/SKILL.md`
- `test-skills/写pytest集成测试/intention-skills/策略-补场景用例/SKILL.md`
- `test-skills/写pytest集成测试/intention-skills/策略-迁移存量接口/SKILL.md`

Feature：

- `test-skills/写pytest集成测试/feature-skills/撰写-CRUD类用例/SKILL.md`
- `test-skills/写pytest集成测试/feature-skills/撰写-conftest与fixtures/SKILL.md`
- `test-skills/写pytest集成测试/feature-skills/撰写-utils断言助手/SKILL.md`
- `test-skills/写pytest集成测试/feature-skills/撰写-多步E2E流程/SKILL.md`
- `test-skills/写pytest集成测试/feature-skills/撰写-权限隔离类用例/SKILL.md`
- `test-skills/写pytest集成测试/feature-skills/质量-集成测试自检/SKILL.md`

样例/模板：

- `test-skills/写pytest集成测试/assets/few-shot-example/API权限策略文档头/SKILL.md`
- `test-skills/写pytest集成测试/assets/few-shot-example/租户CRUD最小样本/SKILL.md`
- `test-skills/写pytest集成测试/template/新模块骨架/after/SKILL.md`
- `test-skills/写pytest集成测试/template/新模块骨架/before/SKILL.md`

#### Git 增量整理：10

根入口：

- `test-skills/基于gitLog整理增量的改动/SKILL.md`

Intention：

- `test-skills/基于gitLog整理增量的改动/intention-skills/分析-项目属性与harness/SKILL.md`
- `test-skills/基于gitLog整理增量的改动/intention-skills/策略-整理gitLog增量/SKILL.md`

Feature：

- `test-skills/基于gitLog整理增量的改动/feature-skills/darwin质量评估与迭代/SKILL.md`
- `test-skills/基于gitLog整理增量的改动/feature-skills/导出-Excel邻接表/SKILL.md`
- `test-skills/基于gitLog整理增量的改动/feature-skills/抽取-四仓提交/SKILL.md`
- `test-skills/基于gitLog整理增量的改动/feature-skills/标注-域名与主域/SKILL.md`
- `test-skills/基于gitLog整理增量的改动/feature-skills/聚类-主题问题树/SKILL.md`
- `test-skills/基于gitLog整理增量的改动/feature-skills/质量-输出验收/SKILL.md`

Few-shot：

- `test-skills/基于gitLog整理增量的改动/assets/few-shot-example/nebula-0707-0807/SKILL.md`

#### CSV 到 hytests：15

根入口：

- `test-skills/基于测试用例写后端的pytest自动化测试/SKILL.md`

Intention：

- `test-skills/基于测试用例写后端的pytest自动化测试/intention-skills/分析-CSV自动化现状/SKILL.md`
- `test-skills/基于测试用例写后端的pytest自动化测试/intention-skills/策略-仅生成README/SKILL.md`
- `test-skills/基于测试用例写后端的pytest自动化测试/intention-skills/策略-从CSV写MVP用例/SKILL.md`
- `test-skills/基于测试用例写后端的pytest自动化测试/intention-skills/策略-批量补自动化/SKILL.md`

Feature：

- `test-skills/基于测试用例写后端的pytest自动化测试/feature-skills/darwin质量评估与迭代/SKILL.md`
- `test-skills/基于测试用例写后端的pytest自动化测试/feature-skills/接入-用例验证摘要与中文终端/SKILL.md`
- `test-skills/基于测试用例写后端的pytest自动化测试/feature-skills/撰写-cases_registry条目/SKILL.md`
- `test-skills/基于测试用例写后端的pytest自动化测试/feature-skills/撰写-csv_case标记测试/SKILL.md`
- `test-skills/基于测试用例写后端的pytest自动化测试/feature-skills/生成-README手册/SKILL.md`
- `test-skills/基于测试用例写后端的pytest自动化测试/feature-skills/质量-覆盖率自检/SKILL.md`

样例/模板：

- `test-skills/基于测试用例写后端的pytest自动化测试/assets/few-shot-example/seccenter菜单9909-9913/SKILL.md`
- `test-skills/基于测试用例写后端的pytest自动化测试/template/case-report用例骨架/after/SKILL.md`
- `test-skills/基于测试用例写后端的pytest自动化测试/template/hytests-MVP骨架/after/SKILL.md`
- `test-skills/基于测试用例写后端的pytest自动化测试/template/hytests-MVP骨架/before/SKILL.md`

#### 异常 Mock 测试：10

根入口：

- `test-skills/设计mock服务进行异常测试/SKILL.md`

Intention：

- `test-skills/设计mock服务进行异常测试/intention-skills/分析-CSV异常用例/SKILL.md`
- `test-skills/设计mock服务进行异常测试/intention-skills/策略-新增异常Mock用例/SKILL.md`

Feature：

- `test-skills/设计mock服务进行异常测试/feature-skills/darwin质量评估与迭代/SKILL.md`
- `test-skills/设计mock服务进行异常测试/feature-skills/撰写-cases_registry条目/SKILL.md`
- `test-skills/设计mock服务进行异常测试/feature-skills/撰写-mock端点/SKILL.md`
- `test-skills/设计mock服务进行异常测试/feature-skills/撰写-用例README/SKILL.md`
- `test-skills/设计mock服务进行异常测试/feature-skills/维护-error-scenario/SKILL.md`
- `test-skills/设计mock服务进行异常测试/feature-skills/质量-手工自测门禁/SKILL.md`

Few-shot：

- `test-skills/设计mock服务进行异常测试/assets/few-shot-example/3545-3570-3571-mvp/SKILL.md`

#### 测试用例 CSV：11

根入口：

- `test-skills/输出csv的测试用例/SKILL.md`

Intention：

- `test-skills/输出csv的测试用例/intention-skills/legacy-export迁移重组/SKILL.md`
- `test-skills/输出csv的测试用例/intention-skills/基于test.ts生成/SKILL.md`
- `test-skills/输出csv的测试用例/intention-skills/基于源码+口述生成/SKILL.md`
- `test-skills/输出csv的测试用例/intention-skills/沉淀模块配置/SKILL.md`
- `test-skills/输出csv的测试用例/intention-skills/边开发边输出UI用例/SKILL.md`

Feature：

- `test-skills/输出csv的测试用例/feature-skills/api-基于test.ts生成/SKILL.md`
- `test-skills/输出csv的测试用例/feature-skills/darwin拓展发现/SKILL.md`
- `test-skills/输出csv的测试用例/feature-skills/gateway-基于test.ts生成/SKILL.md`
- `test-skills/输出csv的测试用例/feature-skills/撰写UI交互cases/SKILL.md`
- `test-skills/输出csv的测试用例/feature-skills/用例质量自检/SKILL.md`

## 候选对比与证据

| 候选组 | 候选 | 体量 | Git 触及次数 | 名称/功能比较 | 证据与结论 |
|---|---|---:|---:|---|---|
| T-01 已退役的 UI v1 路由 | `intention-skills/边开发边输出UI用例/SKILL.md` | 493 B / 10 行 | 3 | 与 `基于源码+口述生成` 名称不近，但功能说明明确是旧 v1 追加路径；新流程用 v2 cases 并整文件导出。 | **高置信比较/剪枝候选**：文件明示“已退役”“无人使用”，并指向替代流程。替代者体量 2,948 B / 70 行、Git 触及 5 次。仍需全仓引用核对和用户勾选；是否保留为迁移提示由用户决定。 |
| T-02 官方 pytest 与 CSV hytests | `写pytest集成测试/SKILL.md`；`基于测试用例写后端的pytest自动化测试/SKILL.md` | 8,148 B / 174 行；10,095 B / 202 行 | 2；1 | 名称接近、均用 pytest；前者写 `tests/` 的真实 Gateway HTTP 黑盒测试，后者写 `hytests/` 并对齐 CSV case ID、registry、README、case_report。两边根文档明确互相路由并列出“不适用”边界。 | **不建议按重名删除**：交付物、触发数据和验收不同。可在 I-02 建模为相邻但独立能力；要合并需真实任务评测和用户选择。 |
| T-03 重复命名的 `cases_registry` 子技能 | pytest-hytests 与 Mock 套件各一项 | 1,572 B / 63 行；857 B / 36 行 | 各 1 | 一项维护 pytest marker、node 与 refs；另一项为 mock 场景登记 case ID/schema。 | **当前证据显示不等价**：共同名称只反映登记动作，数据模型与调用流程不同。保留独立，若后续发现 schema 相同再比较。 |
| T-04 多套件 Darwin 评估子流程 | HTTP pytest、CSV-hytests、Mock、gitLog 各有同名或近名子流程；Harness 有独立评估编排 | 各套件约 1,527–1,710 B / 54–58 行；gitLog 1,710 B / 58 行 | 大多 1 | 都运行/桥接 Darwin，但提示集、对象和 rubric 依各套件不同；Harness 有独立 suite prompts、基线和结果表。 | **需在高层比较，不直接删除**：相同评估步骤可能存在共享协议机会，但各自验收维度并非已证明等价。使用情况未知。 |
| T-05 候选体量/维护信号 | 六个根入口 | 3,807–10,464 B / 99–218 行 | 1–11 | 输出 CSV 根入口最大历史触及次数为 11，且有 47 项 prompt/eval 相关资产；另外几套根入口触及 1–4 次，仍各自定义清楚的任务和路由边界。 | **仅比较信号**：当前 main 历史多数文件仅 1 次触及，分辨率偏低；不能据此认定低价值。调用遥测未知。输出 CSV 的高触及次数只能说明历史变更较多，不证明当前实际使用频率。 |

### 六个根入口的比较数值

Git 触及次数按当前仓库可见历史对每个精确路径执行 `git log --oneline --all --follow -- <path>` 得到；它不是调用次数，也不能完整反映 squash 前的迭代。体量是当前文件字节和行数。

| 根入口 | 字节 | 行数 | Git 触及 | 可见 eval/test-prompt 资产数 |
|---|---:|---:|---:|---:|
| `harness-skills/创建harness工作流/SKILL.md` | 6,892 | 153 | 4 | 8 |
| `test-skills/写pytest集成测试/SKILL.md` | 8,148 | 174 | 2 | 7 |
| `test-skills/基于gitLog整理增量的改动/SKILL.md` | 3,807 | 99 | 1 | 4 |
| `test-skills/基于测试用例写后端的pytest自动化测试/SKILL.md` | 10,095 | 202 | 1 | 6 |
| `test-skills/设计mock服务进行异常测试/SKILL.md` | 10,464 | 218 | 1 | 7 |
| `test-skills/输出csv的测试用例/SKILL.md` | 9,446 | 175 | 11 | 47 |

评测资产数为该套件下文件名/路径包含 `eval`、`test-prompts` 或 `results.tsv` 的当前文件数，包含历史结果与 prompt，不代表这些评测全部近期执行、质量相同或覆盖全场景。Harness 另有 baseline、优化轮次、sync 评测和 prompts；测试套件根下可见独立 baseline、test prompts 与 Darwin 结果。实际使用频率：**所有技能均无直接调用遥测**，除用户已提供的“写skill”常用证据外，本分片没有可证实频率数据；不得从本地 Git 触及数推导实际使用。

## 路由、引用与完整性

- 两个 pytest 根入口相互指路并强调不同产物，说明作者已用路由边界避免误 dispatch；删除任何一个都会留下真实的 pytest 测试类型缺口。
- CSV 用例根入口把 UI/手工测试 CSV、CSV 驱动后端自动化、HTTP 黑盒测试分别路由至不同套件，能力边界清晰。
- `边开发边输出UI用例` 在文件内直指新路径；全仓其它分片的入站引用未在 A-07 范围内扫描，须由 I-02/I-05 统一检查。
- `assets/few-shot-example/` 与 `template/` 内共 11 条路径（含 Harness 样例）是支持材料；其中缺 frontmatter 的文件都是示例/模板，不是独立入口缺陷。
- 各 suite 有真实脚本、fixture、CSV/config、references 和 eval 资产；本次只读检查没有执行这些评测，也没有验证当前外部业务环境能否运行。

## 建议与置信度

- **进入候选清单**：仅 T-01 具有明确退役声明和具体替代流程；删除仍须确认仓库外部/跨分片入站引用，并等用户为该组勾选保留项。
- **先保留**：T-02 的两套 pytest 自动化能力；现有输入类型、产物、运行环境和路由都不同。
- **先保留**：CSV、异常 Mock、Git 增量、Harness 四个任务套件；未发现证据证明功能可互相替代。
- **暂不合并**：相同名称的 `Darwin`、`cases_registry`、README 和质量自检子技能；名称相似度不足以证明能力等价，现有上下文显示多为不同契约。
- **使用价值未知**：除了用户直接说明的“写skill”常用信息（本分片不含该套件），其余技能没有调用频率遥测。历史触及次数、体量、年龄不单独决定去留。
- 整体置信度：能力分类高；T-01 已退役状态高、全仓无入站引用未知；其它跨套件冗余判断中等，仍需合并全部分片和代表任务证据。

## 验证记录

- 路径集合复核：基线过滤后 74；报告路径组计数和唯一性与计划一致。
- 源码状态：只读；未修改或删除 Skill、脚本、配置、样例或测试数据。
- 行为评测/测试：未运行（`not-run`）。
