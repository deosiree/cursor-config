# A-04：nebula-skills 分片盘点

## 范围与口径

- 范围：仓库内 nebula-skills/** 下受跟踪的 SKILL.md；排除 nebula-skills/i18n-server/**。本分片共 70 份。
- 基线：独立克隆分支 codex/skill-library-reduction，HEAD 22cce36。
- 字节数取工作树文件长度；行数按文本行统计；“触及次数”是本地可见 refs 中 git log --all 对该路径的提交数，只是版本迭代的代理指标。一个提交可触及多个文件，因此不可跨文件求和当成独立版本数。
- 能力摘要依据各文件 frontmatter description 或一级标题；父子关系依据 nebula-skills 内的 README、路由/编排描述和相互引用。此范围未验证运行时加载器、仓库外引用、真实调用频率、使用者偏好或技能质量。
- 分类标识：入口 = 顶层 SKILL.md；意图 = intention-skills；功能 = feature-skills；样例 = assets；模板 = template。样例/模板路径下虽也叫 SKILL.md，不能据文件名断定它们是可触发入口。

## 结论摘要

1. 70 份共 269,108 字节、4,687 行；各路径触及次数合计 122。按目录分层为 16 个入口、12 个意图技能、28 个功能技能、6 个样例、8 个模板。尺寸和触及次数只能描述维护投入，不证明使用价值。
2. 明确废弃候选：gen-perms-apis/feature-skills/路由鉴权前缀模糊匹配/SKILL.md 自述已废弃，README 也标注由“路由鉴权迭代剥离匹配”取代；在本分片内仅 README 仍列旧项，没有其他有效路由引用。建议总审查完成后列入待 HITL 勾选的删除候选；仓库外调用和运行时加载规则仍未知，不能在本分片独立批准删除。证据：gen-perms-apis/README.md:74-75；旧技能 SKILL.md:2-15；替代技能 SKILL.md:10-17。
3. 权限 E2E 命名相近，但职责层次有区别：通用运行时检查、admin/test 单轮双会话、按权限点循环并落 CSV、菜单管理 8 场景脚本分别有单独说明和路由。存在合并或减少入口的 HITL 讨论价值，当前证据不支持把它们视为等价重复。证据：编排-权限E2E测试/SKILL.md:8-15；OpenCLI双会话权限验证/SKILL.md:8-14；OpenCLI端到端验证/SKILL.md:8-21。
4. 以下相似名称代表不同阶段或边界，暂不列为删除候选：API 新增/旧兼容退化由 route-api-gateway 分流；Vite preview/build 与 dev-server/v2 代理故障不同；shownotification 父技能含并发错误通知子技能；npm 组件封装父级按边界分析、库内实现、发布、消费者替换分工。证据：route-api-gateway/SKILL.md:8-15；api-gateway-add/SKILL.md:17-25；vite-preview-proxy-debug/SKILL.md:7-15；vite-proxy-v2-debug/SKILL.md:10-29；相应目录内父子 frontmatter。
5. 低体量或薄包装项可进入 HITL 比较表，但不能仅以字节少或提交少判断为弱技能。例如“权限测试结果落盘CSV”标明委托外部 CSV 技能；它是否应保留为独立入口，取决于是否需要本套件内的直接触发路径和外部依赖实际可用性。

## HITL 比较组

| 对比组 | 体量 / 触及次数 | 差异证据 | 建议状态 |
|---|---|---|---|
| 路由鉴权前缀模糊匹配 vs 路由鉴权迭代剥离匹配 | 716 B / 12 行 / 2 次；对比 8,595 B / 133 行 / 1 次 | 前者明确声明旧算法被后者取代；后者增加迭代剥离、directory 拒绝、fuzzyRejected 和基座/子应用边界 | 高置信废弃候选；全库引用核对后交 HITL 勾选删除 |
| OpenCLI端到端验证 vs OpenCLI双会话权限验证 | 3,090 B / 62 行 / 1 次；对比 10,936 B / 177 行 / 2 次 | 前者覆盖通用浏览器运行时检查（bypass、Header、页面守卫、sessionStorage、登录时序）；后者是 admin 配置、test 重登验证的单轮流程，并将首次环境初始化和菜单矩阵路由给专用技能 | 中等重叠；保留、合并或收窄入口由 HITL 决定，需结合真实调用记录 |
| 权限测试结果落盘CSV vs 编排-权限E2E测试 | 3,520 B / 68 行 / 1 次；对比 4,893 B / 91 行 / 1 次 | 前者是调用外部技能的 CSV 薄包装；后者负责重复权限点 E2E 和 CSV 工作流编排，并把菜单 8 场景交给 node 脚本 | 低体量候选；先核对外部技能依赖和是否存在直接触发需求 |
| vite-preview-proxy-debug vs vite-proxy-v2-debug | 2,190 B / 40 行 / 1 次；对比 3,259 B / 53 行 / 1 次 | 前者针对 build/preview 产物、base 和 preview.proxy；后者针对 dev 的 /dev-api、v2、双 Vite 配置及模块解析 | 不建议按名称合并；场景证据明确不同 |
| api-gateway-add / api-gateway-deprecate / route-api-gateway | 入口分别 4,606 B / 62 行 / 4 次；6,204 B / 119 行 / 2 次；3,150 B / 76 行 / 2 次 | route 只判定并分流新增或退化；前两者分别执行新增契约接入与已下线兼容层清理 | 父级路由与两个执行入口职责不同，暂不判重复 |

## 全量路径清单

每行的体量按“字节 / 行 / 路径触及提交数”记录。能力摘要用于 HITL 比较，不代表运行时调用事实。

### API Gateway 新增套件（8）

| 路径 | 层级 | 能力 / 内容 | B / 行 / 次 |
|---|---|---|---|
| nebula-skills/api-gateway-add/SKILL.md | 入口 | 四层 API 接入；原子/集成 gateway 错误边界及动态 import 通则 | 4,606 / 62 / 4 |
| nebula-skills/api-gateway-add/assets/few-shot-example/SKILL.md | 样例 | 纯新增接口骨架及真实网关编排样本索引 | 2,449 / 49 / 2 |
| nebula-skills/api-gateway-add/feature-skills/网关原子与集成错误分层/SKILL.md | 功能 | handleGatewayError 仅用于原子 gateway；集成链路错误分层 | 1,685 / 27 / 1 |
| nebula-skills/api-gateway-add/feature-skills/跨Gateway动态引用/SKILL.md | 功能 | 跨模块 gateway 改为方法内动态 import，规避加载期环依赖 | 1,069 / 20 / 1 |
| nebula-skills/api-gateway-add/template/menu-function-api-add/after/SKILL.md | 模板 | 新增菜单功能接口接入后的目标设计示意 | 482 / 16 / 1 |
| nebula-skills/api-gateway-add/template/menu-function-api-add/before/SKILL.md | 模板 | 新增菜单功能接口接入前的现状链路示意 | 299 / 9 / 1 |
| nebula-skills/api-gateway-add/template/tenant-delete-orchestration/after/SKILL.md | 模板 | 租户删除前解绑设备的完成态样本 | 2,292 / 35 / 1 |
| nebula-skills/api-gateway-add/template/tenant-delete-orchestration/before/SKILL.md | 模板 | 租户删除未解绑设备的基线样本 | 1,395 / 23 / 1 |

### API Gateway 退化套件（4）

| 路径 | 层级 | 能力 / 内容 | B / 行 / 次 |
|---|---|---|---|
| nebula-skills/api-gateway-deprecate/SKILL.md | 入口 | 依据契约清理已下线接口的旧兼容层、API、测试及 mock | 6,204 / 119 / 2 |
| nebula-skills/api-gateway-deprecate/assets/few-shot-example/SKILL.md | 样例 | 退化旧 gateway 兼容层的最小成品示例 | 1,458 / 31 / 2 |
| nebula-skills/api-gateway-deprecate/template/after/SKILL.md | 模板 | 退化后仅保留现行入口的目标形态 | 1,021 / 25 / 1 |
| nebula-skills/api-gateway-deprecate/template/before/SKILL.md | 模板 | 退化前存在版本策略层、兼容壳、旧 API 的形态 | 1,522 / 36 / 2 |

### 单项入口（11）

| 路径 | 层级 | 能力 / 内容 | B / 行 / 次 |
|---|---|---|---|
| nebula-skills/cookie-session-tenant-isolation/SKILL.md | 入口 | Cookie/Session 租户隔离链路审计：登录、凭据、路由守卫及后端会话边界 | 2,253 / 48 / 2 |
| nebula-skills/create-mock-module/SKILL.md | 入口 | nebula 按模块接入 vite-plugin-mock-dev-server，隔离 host 与子应用端口 | 3,858 / 48 / 1 |
| nebula-skills/mf-route-home-alignment/SKILL.md | 入口 | 微前端登录后默认首页与子应用路由不一致导致 404/刷新异常 | 2,003 / 29 / 1 |
| nebula-skills/route-scatter-check/SKILL.md | 入口 | 路由改动前扫描硬编码路径分散 | 1,950 / 27 / 2 |
| nebula-skills/seccenter-api-contract/SKILL.md | 入口 | 以 SecCenter Swagger/OpenAPI 契约为接口设计与对齐事实源 | 2,235 / 48 / 2 |
| nebula-skills/use-PageTabShell/SKILL.md | 入口 | 将内联 Tab 布局迁移为 PageTabShell 壳组件 | 1,819 / 32 / 1 |
| nebula-skills/vite-preview-proxy-debug/SKILL.md | 入口 | build/preview 产物、base、preview.proxy 与本机网络接管排查 | 2,190 / 40 / 1 |
| nebula-skills/vite-proxy-v2-debug/SKILL.md | 入口 | dev-server /dev-api、v2 代理、Vite 配置重复及模块解析故障 | 3,259 / 53 / 1 |
| nebula-skills/写说明书/SKILL.md | 入口 | 编写云平台云边版用户说明书，区分改版/新建并依据源码核对 | 8,877 / 131 / 1 |
| nebula-skills/菜单节点的唯一性和有效性校验/SKILL.md | 入口 | 菜单 YAML 节点唯一性/有效性规则扫描与表单校验对齐 | 4,790 / 63 / 3 |
| nebula-skills/shownotification/SKILL.md | 入口 | nebula 通知链路、错误分层、重复弹窗和并发请求错误治理 | 15,859 / 321 / 7 |

### gen-perms-apis 套件（31）

| 路径 | 层级 | 能力 / 内容 | B / 行 / 次 |
|---|---|---|---|
| nebula-skills/gen-perms-apis/SKILL.md | 入口 | 权限/API 套件路由与人工门禁，覆盖设计、源码、空态和 E2E | 14,589 / 194 / 10 |
| nebula-skills/gen-perms-apis/assets/few-shot-example/SKILL.md | 样例 | 最终结构、多轮补全、API 反查样例 | 2,407 / 31 / 3 |
| nebula-skills/gen-perms-apis/feature-skills/OpenCLI双会话权限验证/SKILL.md | 功能 | admin 配权、test 清理会话并单轮验证 | 10,936 / 177 / 2 |
| nebula-skills/gen-perms-apis/feature-skills/OpenCLI端到端验证/SKILL.md | 功能 | 通过 OpenCLI 验证 bypass、Header、页面守卫、sessionStorage 和登录时序 | 3,090 / 62 / 1 |
| nebula-skills/gen-perms-apis/feature-skills/判定-页面门控权限点/SKILL.md | 功能 | 判定 pageGatePerm、computed 命名和数据加载守卫点 | 2,233 / 47 / 1 |
| nebula-skills/gen-perms-apis/feature-skills/双会话OpenCLI环境初始化/SKILL.md | 功能 | 首次建立 OpenCLI 双 profile 环境、双登录和 sessionStorage 清理 | 4,324 / 72 / 2 |
| nebula-skills/gen-perms-apis/feature-skills/合并权限点到菜单树/SKILL.md | 功能 | 将增量权限补丁并入完整菜单树并保留现有结构 | 2,388 / 46 / 1 |
| nebula-skills/gen-perms-apis/feature-skills/扫描源码权限点与API/SKILL.md | 功能 | 扫描静态路由、组件、权限点及真实 API 调用并产出盘点文档 | 8,033 / 97 / 1 |
| nebula-skills/gen-perms-apis/feature-skills/接入-PageNoPermission空态/SKILL.md | 功能 | 新建 PageNoPermission 并改业务页为空态兄弟分支 | 4,816 / 89 / 1 |
| nebula-skills/gen-perms-apis/feature-skills/权限测试结果落盘CSV/SKILL.md | 功能 | 将 E2E 结果映射为 CSV 字段并委托外部技能生成 CSV | 3,520 / 68 / 1 |
| nebula-skills/gen-perms-apis/feature-skills/权限运行时排障/SKILL.md | 功能 | 排查 isOwner、computed 缓存、登录时序及 sessionStorage 权限异常 | 5,938 / 93 / 3 |
| nebula-skills/gen-perms-apis/feature-skills/检查-菜单树API缺口/SKILL.md | 功能 | 比较源码真实 API 与菜单 YAML，输出模块缺口报告 | 5,388 / 89 / 1 |
| nebula-skills/gen-perms-apis/feature-skills/检查-菜单树API缺口/assets/few-shot-example/SKILL.md | 样例 | role/create 漏配问题样例 | 824 / 20 / 1 |
| nebula-skills/gen-perms-apis/feature-skills/源码集中式权限改动/SKILL.md | 功能 | 按 pagePerms 静态预算、boolean props 等约束集中改权限源码 | 4,511 / 97 / 3 |
| nebula-skills/gen-perms-apis/feature-skills/生成菜单树权限补丁/SKILL.md | 功能 | 从权限设计生成增量菜单树 YAML，含 function ID 回填 | 4,062 / 81 / 2 |
| nebula-skills/gen-perms-apis/feature-skills/盘点-页面权限空态反模式/SKILL.md | 功能 | 只读扫描以“暂无数据”冒充“无权限”等页面反模式 | 2,576 / 58 / 1 |
| nebula-skills/gen-perms-apis/feature-skills/菜单树导入验证/SKILL.md | 功能 | dry_run 后正式导入菜单树并配置角色模板权限 | 3,356 / 70 / 1 |
| nebula-skills/gen-perms-apis/feature-skills/菜单管理功能项依赖链验证/SKILL.md | 功能 | 菜单管理 8 场景 E2E，验证查询/编辑/权限/API 依赖链 | 13,036 / 197 / 3 |
| nebula-skills/gen-perms-apis/feature-skills/角色菜单权限树快速配置/SKILL.md | 功能 | 在角色编辑弹窗中通过菜单树精准配置页面功能项权限 | 9,515 / 140 / 2 |
| nebula-skills/gen-perms-apis/feature-skills/设计权限点与API映射/SKILL.md | 功能 | 基于盘点设计权限粒度、命名、豁免及 perm→API 映射 | 2,914 / 51 / 1 |
| nebula-skills/gen-perms-apis/feature-skills/路由鉴权前缀模糊匹配/SKILL.md | 功能/废弃 | 旧 fuzzyMatchByPrefix 单次回退；文件明确要求使用迭代剥离匹配 | 716 / 12 / 2 |
| nebula-skills/gen-perms-apis/feature-skills/路由鉴权迭代剥离匹配/SKILL.md | 功能 | RoutePermDict 迭代剥离、directory 拒绝、子路由继承及基座 404 边界 | 8,595 / 133 / 1 |
| nebula-skills/gen-perms-apis/intention-skills/分析-perms-apis现状/SKILL.md | 意图 | 先还原路由、组件、权限点和真实 API 事实 | 3,354 / 75 / 1 |
| nebula-skills/gen-perms-apis/intention-skills/策略-设计权限点/SKILL.md | 意图 | 设计权限粒度、命名、豁免策略和跨模块 API 归属 | 7,175 / 122 / 4 |
| nebula-skills/gen-perms-apis/intention-skills/策略-页面权限空态/SKILL.md | 意图 | 裁决页面门控、整页无权限态和表格空数据的区别 | 3,288 / 63 / 1 |
| nebula-skills/gen-perms-apis/intention-skills/编排-新模块权限配置/SKILL.md | 意图 | 按路由作用域方案配置新模块权限点、菜单补丁和源码 | 7,266 / 109 / 2 |
| nebula-skills/gen-perms-apis/intention-skills/编排-权限E2E测试/SKILL.md | 意图 | 编排通用 perm 循环与 CSV；菜单 8 场景、环境初始化及单轮流程分别路由 | 4,893 / 91 / 1 |
| nebula-skills/gen-perms-apis/intention-skills/编排-权限点配置全流程/SKILL.md | 意图 | 比较分析→设计→补丁→改码→验证的阶段路径及改动面 | 3,854 / 88 / 2 |
| nebula-skills/gen-perms-apis/intention-skills/编排-页面无权限空态落地/SKILL.md | 意图 | 从反模式盘点到 PageNoPermission 接入的专题流程 | 3,959 / 73 / 1 |
| nebula-skills/gen-perms-apis/intention-skills/路由-选择功能子skill/SKILL.md | 意图 | 选择当前步骤所需的源码级权限功能技能 | 5,936 / 91 / 3 |
| nebula-skills/gen-perms-apis/intention-skills/迁移-源码改动落地/SKILL.md | 意图 | 权限设计确认后按集中式原则落实源码改动 | 4,751 / 87 / 3 |

### API Gateway 路由、通知及 npm 组件套件（16）

| 路径 | 层级 | 能力 / 内容 | B / 行 / 次 |
|---|---|---|---|
| nebula-skills/route-api-gateway/SKILL.md | 入口 | 只判定 API 诉求走新增接入还是旧兼容层退化 | 3,150 / 76 / 2 |
| nebula-skills/route-api-gateway/assets/few-shot-example/SKILL.md | 样例 | 新增/退化两种场景的路由判定样例 | 921 / 21 / 1 |
| nebula-skills/route-api-gateway/template/after/SKILL.md | 模板 | API 路由判定后的推荐输出 | 473 / 17 / 1 |
| nebula-skills/route-api-gateway/template/before/SKILL.md | 模板 | 混合新增与退化诉求的输入样例 | 262 / 6 / 1 |
| nebula-skills/shownotification/feature-skills/并发HTTP错误通知/SKILL.md | 功能 | 并发/分页 HTTP 错误聚合为一次 business toast | 3,784 / 68 / 1 |
| nebula-skills/封装npm依赖包/SKILL.md | 入口 | 跨仓将可复用 UI 抽入 @nebula/ui 并发布、升版及替换消费者 | 7,482 / 124 / 3 |
| nebula-skills/封装npm依赖包/assets/few-shot-example/NeSecretInput-入库/SKILL.md | 样例 | NeSecretInput 组件入库案例 | 1,369 / 26 / 1 |
| nebula-skills/封装npm依赖包/feature-skills/实现-薄壳双分支组件/SKILL.md | 功能 | 在组件库实现无业务依赖、支持双分支交互的薄壳组件 | 1,785 / 31 / 1 |
| nebula-skills/封装npm依赖包/feature-skills/对照-现有组件模式/SKILL.md | 功能 | 对照现有 Ne* 组件模式确定新增文件清单 | 1,584 / 37 / 1 |
| nebula-skills/封装npm依赖包/feature-skills/替换-消费者引用/SKILL.md | 功能 | 消费仓删除本地复用核、改用 @nebula/ui 并升级版本 | 1,382 / 30 / 1 |
| nebula-skills/封装npm依赖包/feature-skills/注册-导出与版本/SKILL.md | 功能 | 注册组件导出、升级版本并更新 CHANGELOG | 1,232 / 29 / 1 |
| nebula-skills/封装npm依赖包/feature-skills/联调-本地link与peer/SKILL.md | 功能 | 使用 pnpm link 等方式联调并核对 peer/external 配置 | 1,368 / 29 / 1 |
| nebula-skills/封装npm依赖包/feature-skills/补齐-examples文档站/SKILL.md | 功能 | 为组件补齐 examples 演示页和属性文档 | 1,347 / 26 / 1 |
| nebula-skills/封装npm依赖包/intention-skills/分析-可抽离边界/SKILL.md | 意图 | 判定业务组件哪些部分可进入 @nebula/ui | 2,455 / 54 / 1 |
| nebula-skills/封装npm依赖包/intention-skills/编排-组件入库发版/SKILL.md | 意图 | 编排库内实现、导出版本、examples、link/发版和消费者替换 | 2,376 / 49 / 1 |
| nebula-skills/封装npm依赖包/intention-skills/路由-封装任务/SKILL.md | 意图 | 单次路由到边界分析或组件入库发版 | 2,320 / 49 / 1 |

## 未解决的证据缺口

- 运行时如何发现顶层、嵌套 feature/intention、assets 和 template 下的 SKILL.md：未知。
- 实际调用量、最近使用时间、个人收藏/偏好、哪个版本技能效果更好：未知。
- 仓库范围之外是否调用已废弃旧路由文件：本分片未核验。
- git log 提交次数不等于用户调用或版本发布次数；文件体量也不等于质量。

因此本分片只提供可比较证据和删除候选，不替代主报告的跨分片矩阵或 HITL 留存决定。
