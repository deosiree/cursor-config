# I-01 A-05 技能清单审查

## 范围与核对

- 仓库：`F:\Documents\Repertory\k3code\cursor-config-skill-reduction`
- 分支：`codex/skill-library-reduction`
- HEAD：`22cce36cf3a799becc76de0d4d90257d3831b75f`
- 唯一源码范围：`vue-skills/**`、`html-skills/**`、`IDE-skill/**`、`dev-skills/**` 中受跟踪且 basename 恰为 `SKILL.md` 的文件。
- 枚举方式：`git -c core.quotepath=false ls-files -- '*/SKILL.md' 'SKILL.md'` 后按上述目录前缀与 basename 过滤。该方式保留中文路径；普通 `git ls-files` 输出的 quoted Unicode 路径会使 PowerShell basename 筛选漏项。
- 对照结果：输入 64，报告路径 64，unique=64，missing=0，extra=0，duplicates=0。
- 元数据：字节数来自当前工作树文件长度；行数来自当前文件；“历史触及提交数”由 `git log --follow --format=%H -- <path>` 计数，不等同于独立设计迭代。名称相似度仅作定性比较，不独立决定去留。
- 证据标记：`R` = 文内存在路由、引用或调用契约；`S` = 文内给出具体样本路径、代码或历史锚点；`E` = 文内链接到评测/试跑材料，但本审查按边界未读取材料本身；`A` = 只有操作步骤、使用示例或验收条目。标记说明文内可观察证据，不代表评测已通过或当前仍可运行。
- 没有读取本次范围以外的源码和任何 `inventory/part-*` 报告。文中对评测只报告 `SKILL.md` 自身明确引用的材料；材料内容、运行状态、真实调用频率均未知。

## 逐路径分类

### 独立入口与前端通用流程（9）

| 路径 | 角色与可观察能力 | 路由、引用与证据 |
|---|---|---|
| `IDE-skill/清除worktree/SKILL.md` | 独立操作入口：扫描多根仓库内白名单 worktree，先 dry-run，再经确认删除并汇报结果。 | 明确触发词及不适用场景；引用安全条款、脚本、输出样例和对话流程。`R/S/A`；无文内评测声明。 |
| `dev-skills/prototype-driven-dev/SKILL.md` | 流程入口：从需求场景、原型、API 合同推进到任务计划和验证。 | 提到五份工作流参考，并要求联网校验最佳实践；当前没有可读评测或实际落地样本的路径声明。`R/A`。 |
| `html-skills/output-html/SKILL.md` | 可视化入口：生成自包含 HTML，覆盖架构、流程图、数据表、审查、方案、幻灯片、原型等类型，并规定方向确认、预写确认、渲染、交付和质量检查。 | 列出多个命令及模板/规则引用；生图分派到下方 `image-gen`。正文内未声明 test/eval 套件。`R/S/A`。 |
| `html-skills/output-html/subskills/image-gen/SKILL.md` | 辅助子流程：判断何时调用图像生成、如何嵌入 HTML、无障碍与降级检查。 | 父入口在复杂场景图需求时显式转入；引用一个 HTML few-shot 模板。与父入口是窄能力补充。`R/S/A`。 |
| `vue-skills/extract-shell/SKILL.md` | 独立实施流程：将重复的工具栏、Tabs 与内容滚动编排抽成 `PageTabShell`，约束 props、插槽和高度职责。 | 有明确适用条件及验收项；本文件没有专门子路由或评测引用。与列表三段式布局解决的问题不同。`A`。 |
| `vue-skills/hook-loading/SKILL.md` | 路由入口：区分新建全屏 loading 基础设施、现有页面接入领域 hook，以及组合任务；排除局部遮罩与提交防重。 | 显式路由到 `新建-hook` / `应用-hook`；引用 before/after、few-shot、API、数据流、`test-prompts.json` 与 dry-run 期望。评测材料只确认被引用。`R/S/E`。 |
| `vue-skills/hook-loading/feature-skills/应用-hook/SKILL.md` | 子流程：在已有 `useLoading` 时，把页面内联数据加载迁到领域 composable，处理加载门控、session seed、提交后静默刷新和页面形态分支。 | 明确由父技能分派；引用个人资料 before/after、骨架、few-shot 和验收清单。`R/S/A`。 |
| `vue-skills/hook-loading/feature-skills/新建-hook/SKILL.md` | 子流程：目标仓无 `useLoading.ts` 时，复制基础设施、选择 delay 并验证快请求/即时遮罩；不在本步改业务页。 | 明确由父技能分派，完成后接 `应用-hook`；引用 MVP、API 和页面形态材料。`R/S/A`。 |
| `vue-skills/hook-submit-guard/SKILL.md` | 独立流程：用内存锁保护弹窗/表单提交，统一将局部 loading 绑定到弹窗内容区并区分父子提交。 | 明确与 `hook-loading` 全屏遮罩的边界；引用 few-shot 和反模式材料，给出组件/API 契约。`R/S/A`。 |

### Vue 布局、模型与重构（8）

| 路径 | 角色与可观察能力 | 路由、引用与证据 |
|---|---|---|
| `vue-skills/i18n响应式布局SCSS/SKILL.md` | 路由入口：按现状选择已有 locale-layout 扩展、新建插件、侧栏 SCSS 修复或 PageTabShell Tab 宽度扩展。 | 明确路由到四个 feature；引用 before/after、MVP、三条路由试跑、Darwin 结果及一次实跑摘要。评测/运行材料只确认引用存在于正文。`R/S/E`。 |
| `vue-skills/i18n响应式布局SCSS/feature-skills/修复-侧栏菜单SCSS撑满/SKILL.md` | 专项修复：侧栏容器已变宽但 `el-menu` 仍锁 200px 时，移除锁宽并处理菜单、图标、长标题及折叠态。 | 父入口按“容器变宽、内部仍窄”分派；包含 microfb/apex 片段与具体验收。`R/S/A`。 |
| `vue-skills/i18n响应式布局SCSS/feature-skills/扩展-PageTabShell-tabLabelMaxWidth/SKILL.md` | 专项扩展：为 Tab 标签新增 locale 四档宽度，并按有无操作区联动 tab 项总宽。 | 父入口按英文 Tab 重叠或宽度不随语言分派；引用 before/after、PageTabShell 片段及会话摘要。`R/S/A`。 |
| `vue-skills/i18n响应式布局SCSS/feature-skills/扩展-已有locale-layout侧栏/SKILL.md` | 专项扩展：在现有 preset 中增加侧栏宽度四档、供展开态消费，并保留折叠态常量。 | 父入口按已存在插件分派；明示未绑 preset 时转新建、内部菜单仍锁宽时转 SCSS 修复。`R/S/A`。 |
| `vue-skills/i18n响应式布局SCSS/feature-skills/新建-locale-layout插件/SKILL.md` | 专项新建：按 microfb MVP 建 locale-layout 插件、类型、注册顺序和侧栏消费，再串接菜单撑满修复。 | 父入口按无插件场景分派；含 MVP/after 片段及 `vue-tsc` 验收要求。`R/S/A`。 |
| `vue-skills/layout-fixedHeadTail-adaptiveMiddle/SKILL.md` | 独立布局流程：修复列表页固定头尾、中间表格自适应；区分单组件三段式和父子组件分裂式。 | 对 `extract-shell` 有明确排除条件；引用真实 before/after、形态参考、few-shot 和 test prompt。评测文件仅确认链接。`R/S/E`。 |
| `vue-skills/map-wire-stable/SKILL.md` | 独立分层流程：建立 wire/API、稳定 types、双向 gateway 映射边界，清除业务层对原始码值的依赖。 | 包含双向映射模板、迁移/回归清单及测试要求；未声明路由子技能或专门评测。`A`。 |
| `vue-skills/vue3-component-slimming/SKILL.md` | 通用组件重构流程：分类状态、资源、纯函数、配置与模板后，抽 composable、子组件、helper 或常量并删除旧逻辑。 | 引用 Vue 官方指南和测试工具文档；强调单写点及测试，但没有仓库专属路由或评测材料。`R/A`。 |

### Vue 组件库工程（11）

| 路径 | 角色与可观察能力 | 路由、引用与证据 |
|---|---|---|
| `vue-skills/npm依赖包项目/SKILL.md` | 领域入口：约束 Vue 组件库目录、Vite/peer、examples、宿主消费和 Artifactory 发版；显式拦截未授权 publish。 | Single Dispatch 到三个 intention；引用 expected outputs、test prompts、拓扑、消费清单和两个真实消费/库内样例。评测材料只确认链接。`R/S/E`。 |
| `vue-skills/npm依赖包项目/assets/few-shot-example/NeSecretInput-库内结构/SKILL.md` | 辅助样例：展示一个库内组件的文件职责、导出方式和 examples 页面结构。 | 由父入口用于 newComponent；提供真实组件路径、导出及 demo 文件名。不是组件落地步骤的替代者。`R/S`。 |
| `vue-skills/npm依赖包项目/assets/few-shot-example/apex-NeI18nInput消费/SKILL.md` | 辅助样例：展示宿主全局注册、注入语言加载回调、导入样式及按需使用组件。 | 由父入口用于 consume；列宿主路径、版本示例与样式约束。`R/S`。 |
| `vue-skills/npm依赖包项目/feature-skills/发布-Artifactory升版/SKILL.md` | 原子操作：发布前核对版本、CHANGELOG、build、registry 与消费者范围，默认只给命令不执行发布。 | 父编排按 `taskKind=publish` 分派；提供失败分支和输出契约，无独立评测引用。`R/A`。 |
| `vue-skills/npm依赖包项目/feature-skills/接入-宿主应用消费/SKILL.md` | 原子操作：配置宿主 registry、安装 peer、全局注册、样式和按需导入，并做冒烟检查。 | 父编排按 consume 分派；包含 apex 真样本与失败分支。`R/S/A`。 |
| `vue-skills/npm依赖包项目/feature-skills/搭建-examples演示站/SKILL.md` | 原子操作：新增 demo、文档页、Attributes 和导航注册，规定文案以用户意图表达。 | 父编排按 examples 分派；用 `NeSecretInputDoc` 作失败时对照，未声明评测套件。`R/S/A`。 |
| `vue-skills/npm依赖包项目/feature-skills/约定-目录与命名导出/SKILL.md` | 原子约定：定义 `Ne` 前缀、组件目录/入口、注册名、exports 和 README。 | 父编排作为 newComponent 第一步；含命名冲突修复规则。`R/A`。 |
| `vue-skills/npm依赖包项目/feature-skills/配置-Vite库构建与peer/SKILL.md` | 原子操作：核对库模式入口、external、peer、exports、files 和构建产物。 | 父编排按 buildPeer 分派；输出 peer/external/build 状态，无评测链接。`R/A`。 |
| `vue-skills/npm依赖包项目/intention-skills/分析-库结构基线/SKILL.md` | 只读分析流程：输出 package、exports、组件目录、peers 和 examples 地图。 | 父入口在事实不足时分派；输出 `libBaseline`、risks 和 next intention。`R/A`。 |
| `vue-skills/npm依赖包项目/intention-skills/编排-新组件落地/SKILL.md` | 编排流程：依 taskKind 裁剪 build、examples、consume、publish feature。 | 父入口在任务类型明确后分派；明确跨仓抽取边界与 publish 门禁。`R/A`。 |
| `vue-skills/npm依赖包项目/intention-skills/路由-库仓任务/SKILL.md` | Single Dispatch 路由：在基线分析、库内编排和跨仓抽取之间选择唯一入口。 | 被领域父入口调用；决策树、缺失事实和 Human Loop 均写在本文件。`R/A`。 |

### qiankun 主子通信（16）

| 路径 | 角色与可观察能力 | 路由、引用与证据 |
|---|---|---|
| `vue-skills/微服务-qiankun-主子通信/SKILL.md` | 领域入口：说明同页 globalState 通知机制、子到主与主到子边界、检查点和 RED/GREEN/REFACTOR。 | 路由到三 intention、六 feature；给出 nebula 双端文件路径和消息示例；引用两套场景 few-shot。`R/S/A`。 |
| `vue-skills/微服务-qiankun-主子通信/assets/few-shot-example/子应用通知主应用-用户信息同步/SKILL.md` | few-shot：用户名更新后子应用 notify、主应用 lazy patch store，并提供 before/after 与不刷新验收步骤。 | 由父入口/编排引用；包含 apex/microfb 源路径 traceability。`R/S/A`。 |
| `vue-skills/微服务-qiankun-主子通信/assets/few-shot-example/子应用通知主应用-电站切换/SKILL.md` | few-shot：电站切换后通过 CustomEvent 更新主应用 tab，区分于 patchStore。 | 由父入口/编排引用；含 handler 样例、源文件位置与验收步骤。`R/S/A`。 |
| `vue-skills/微服务-qiankun-主子通信/feature-skills/判定-通信方向与消息类型/SKILL.md` | 判定子流程：选择子到主、主到子或双向拆分，确定 patchStore/customEvent/propsSync 与 message 名。 | 编排前置或直接子流程；只判定、不写代码，输出通信字段契约。`R/A`。 |
| `vue-skills/微服务-qiankun-主子通信/feature-skills/实现-主应用sideEffect/SKILL.md` | 实施子流程：新增并注册消费 notification 的主应用 handler，涵盖 patchStore 与 CustomEvent。 | notification 编排调用；包含两种代码模板、失败分支和注册检查。`R/S/A`。 |
| `vue-skills/微服务-qiankun-主子通信/feature-skills/实现-主应用下发子应用/SKILL.md` | 实施子流程：通过 `getAppProps` / `setMicroAppProps` 在 mount/update 时同步 userInfo/menu。 | 与运行时 notify 明确分流；含主应用、子应用消费样例和失败分支。`R/S/A`。 |
| `vue-skills/微服务-qiankun-主子通信/feature-skills/实现-子应用发通知/SKILL.md` | 实施子流程：在业务成功点调用 `notifyMainApp`，统一 timestamp 并守卫 qiankun 环境。 | notification 编排调用；定义输入、调用模板和本地运行行为。`R/S/A`。 |
| `vue-skills/微服务-qiankun-主子通信/feature-skills/映射-跨应用字段对齐/SKILL.md` | 排错子流程：核对主子稳定字段、payload、store/UI 绑定和持久化链路，解释为何同 tab Storage 不会更新 Pinia。 | sideEffect 已执行但 UI 旧值时调用；列出 `username` 样本字段和排查命令。`R/S/A`。 |
| `vue-skills/微服务-qiankun-主子通信/feature-skills/沉淀-历史样本为few-shot/SKILL.md` | 维护子流程：把已合入且联调通过的改动转为 before/after、few-shot 并更新消息注册表。 | 父级 REFACTOR 阶段调用；traceability 检查可观察，但没有自动评测链接。`R/S/A`。 |
| `vue-skills/微服务-qiankun-主子通信/intention-skills/分析-通信基线/SKILL.md` | RED 分析：搜索 notify、sideEffect、props 和已有 message，输出 gap、字段映射差异和下一 dispatch。 | 父入口在现状未知时调用；给出 rg 命令和 nebula 文件锚点。`R/S/A`。 |
| `vue-skills/微服务-qiankun-主子通信/intention-skills/编排-扩展notification/SKILL.md` | GREEN 编排：按顺序判定消息、接线子应用 notify、主应用 handler、字段映射并验收。 | 路由 intention 调用；有 Step 1 写码前确认点、同页无刷新验收及两个样本目录。`R/S/A`。 |
| `vue-skills/微服务-qiankun-主子通信/intention-skills/路由-主子通信任务/SKILL.md` | Single Dispatch 路由：按现状未知、运行时通知、mount props 或字段不同步选择唯一 intention。 | 领域入口调用；包含决策树、输入输出、Human Loop。`R/A`。 |
| `vue-skills/微服务-qiankun-主子通信/template/用户信息同步/after/SKILL.md` | 参考模板：用户信息同步的 GREEN 双端片段、timestamp 去重和验收步骤。 | 对应 before 模板及同名 few-shot；含 message 注册表提醒。`R/S/A`。 |
| `vue-skills/微服务-qiankun-主子通信/template/用户信息同步/before/SKILL.md` | 参考模板：用 UI、Storage、刷新后状态构成用户名同步失败信号与根因判别。 | 指向同场景 after 与 notification 编排；提供可辨识 RED 信号。`R/S/A`。 |
| `vue-skills/微服务-qiankun-主子通信/template/电站切换/after/SKILL.md` | 参考模板：电站切换的 GREEN notify、主应用 CustomEvent handler、注册与验收。 | 对应 before 模板及同名 few-shot；明确与 patchStore 的选择差异。`R/S/A`。 |
| `vue-skills/微服务-qiankun-主子通信/template/电站切换/before/SKILL.md` | 参考模板：描述切换后 tab 未高亮的 RED 信号、现有列表 message 不可复用的边界与根因。 | 指向同场景 after；限定场景为运行时 tab 联动。`R/S/A`。 |

### 表格复用组件（6）

| 路径 | 角色与可观察能力 | 路由、引用与证据 |
|---|---|---|
| `vue-skills/组件-列设置/SKILL.md` | 领域入口：为表格提供列显示/隐藏、权限显示、默认列和 localStorage 记忆，并区分组件新增与页面接入。 | 路由到两个 feature；引用页面形态、MVP/snapshot、few-shot 和 `test-prompts.json`。评测内容未读。`R/S/E`。 |
| `vue-skills/组件-列设置/feature-skills/应用-列设置/SKILL.md` | 页面接入子流程：维护列配置、ColumnFilter、动态列、权限和缓存，并适配四种页面结构。 | 父入口按组件已存在分派；列出租户/用户/角色 before/after 与 few-shot。`R/S/A`。 |
| `vue-skills/组件-列设置/feature-skills/新增-组件列设置/SKILL.md` | 套件新增子流程：添加 ColumnFilter、i18n 文案、组件注册并临时验证，不修改业务表格。 | 父入口按组件缺失分派；引用 MVP/snapshot/few-shot 和来源 commit `a5b3214`。`R/S/A`。 |
| `vue-skills/组件-操作列折叠/SKILL.md` | 领域入口：将操作列收敛到 OperationColumn/OpItem 和自适应溢出，按组件新增或页面更新分流。 | 路由到两个 feature；列出 tenant/user/menu/role 样本槽位、references 和 few-shot。`R/S/A`。 |
| `vue-skills/组件-操作列折叠/feature-skills/新增-OperationColumn溢出套件/SKILL.md` | 套件新增子流程：落地组件、探针与宽度算法、权限依赖和单测，不改业务表格。 | 父入口按组件缺失/旧版分派；含具体 test 命令和后续页面更新路由。`R/S/A`。 |
| `vue-skills/组件-操作列折叠/feature-skills/更新-页面接入OperationColumn/SKILL.md` | 页面更新子流程：以 OpItem 替换按钮列，保留权限/条件，按真实页面设溢出槽位。 | 父入口按套件已有分派；引用多种 before/after、few-shot、槽位语义和宽度探针参考。`R/S/A`。 |

### Transfer / 穿梭框（4）

| 路径 | 角色与可观察能力 | 路由、引用与证据 |
|---|---|---|
| `vue-skills/组件-穿梭框/SKILL.md` | 领域入口：覆盖 v1 customTransfer、v2 DeviceTransfer、虚拟滚动和全量分页 gateway，并默认 v2 页面接入。 | 路由到新增、默认 v2 更新或明确要求下的 v1 更新；引用真实 commit 样本、域外 few-shot 和 references。`R/S/A`。 |
| `vue-skills/组件-穿梭框/feature-skills/新增-Transfer穿梭框套件/SKILL.md` | 套件新增子流程：先落 v1 基础组件，再按需落 v2 多列 DeviceTransfer 壳；不改业务页/gateway。 | 父入口按组件或 v2 壳缺失分派；引用 v1/v2 MVP、布局规则及历史 commit。`R/S/A`。 |
| `vue-skills/组件-穿梭框/feature-skills/更新-页面接入Transfer/SKILL.md` | 非默认 v1 页面流程：在明确要求或 v2 不适配时接入 customTransfer、页内布局和 gateway。 | 与 v2 明确互斥；包含三类 before/after 样本、具体版本锚点及 DevTools 验收。`R/S/A`。 |
| `vue-skills/组件-穿梭框/feature-skills/更新-页面接入Transfer_v2/SKILL.md` | 默认 v2 页面流程：以 DeviceTransfer + columns 替换页内布局，保留业务 props、选择回显和分页契约。 | 与 v1 明确互斥；包含三类 v2 before/after 样本、历史 commit 和布局验收。`R/S/A`。 |

### 表单规则工厂（10）

| 路径 | 角色与可观察能力 | 路由、引用与证据 |
|---|---|---|
| `vue-skills/表单校验-规则工厂formRules/SKILL.md` | 领域入口：发现规则模块、解析字段、按 ruleStyle 编排工厂改动与页面接入；另含只读盘点、样本同步、规则文档同步等维护分支。 | 路由到九个 feature；引用可执行模板片段、单测片段、样本同步脚本、输出清单与 message 约束。多处评测/同步材料只确认文内引用。`R/S/E`。 |
| `vue-skills/表单校验-规则工厂formRules/feature-skills/接入-页面表单字段规则/SKILL.md` | 页面接入子流程：绑定已有规则工厂、blur trim、UI maxlength 和 submit 规范化，不新增校验语义。 | 父入口阶段 B 分派；引用页面片段和 few-shot，并要求交付映射表。`R/S/A`。 |
| `vue-skills/表单校验-规则工厂formRules/feature-skills/新增-规则工厂与通用校验/SKILL.md` | 规则实现子流程：新增参数化 required/pattern、邮箱、手机、验证码等通用工厂和单测。 | 父入口按 `factoryGeneric` 分派；与 name/path/password 语义明确排除；引用测试/模板片段。`R/S/A`。 |
| `vue-skills/表单校验-规则工厂formRules/feature-skills/盘点-推荐下一表单字段/SKILL.md` | 只读盘点子流程：扫描表单 prop、覆盖状态和弱内联规则，打分并推荐下一字段，输出可复用 fields。 | 父入口在仅需推荐时分派；引用扫描命令、评分模型、样本和 `test-prompts.json`。评测内容未读。`R/S/E`。 |
| `vue-skills/表单校验-规则工厂formRules/feature-skills/维护-从业务仓同步样本/SKILL.md` | 样本维护子流程：apex_dev 为唯一覆盖源，microfb 仅对比；支持 dry-run/apply 同步技能内样本。 | 父入口业务样本分支分派；引用同步脚本、配置和 `sync-samples` 验收；明确不改业务源码/locale。`R/S/A`。 |
| `vue-skills/表单校验-规则工厂formRules/feature-skills/维护-同步前后端交互规则文档/SKILL.md` | 文档维护子流程：查两仓工厂及生产消费端、后端契约，维护唯一产品规则目录并暂停规则冲突裁决。 | 父入口工厂变更分派；明确不能替代样本同步，并要求独立执行后者；文内定义章节与追溯检查。`R/A`。 |
| `vue-skills/表单校验-规则工厂formRules/feature-skills/编排-未知规则MVP与落地/SKILL.md` | 新语义流程：先调研与 Plan，再实现 MVP、单测并决定是否升级成可复用 ruleStyle。 | 父入口 `unknown` 或无规则模块时分派；链接外部规范和模板，但没有评测运行证据。`R/S/A`。 |
| `vue-skills/表单校验-规则工厂formRules/feature-skills/配置-多语言标识符命名规则/SKILL.md` | 专项规则：实现名称黑白名单、首字符、失焦 trim、提交规范化及 maxlength 边界。 | 父入口按 `nameIdentifier` 分派；引用规则模型、代码片段、few-shot 和测试矩阵。`R/S/A`。 |
| `vue-skills/表单校验-规则工厂formRules/feature-skills/配置-密码对规则/SKILL.md` | 专项规则：密码确认、动态租户策略、跨字段联动、策略 tips 与主子组件接线。 | 父入口按 `pwdPair` 分派；引用模型、代码/单测片段、多个 UI 样本及历史 commit。`R/S/A`。 |
| `vue-skills/表单校验-规则工厂formRules/feature-skills/配置-路径类规则/SKILL.md` | 专项规则：校验分段路由/API path、动态段和拼参后缀，并将业务唯一性留在页面组合。 | 父入口按 `pathLike` 分派；引用模块地图、代码片段、测试矩阵和 few-shot。`R/S/A`。 |

## 候选与近似项复核

候选只是后续治理复核对象，不代表删除或合并结论。名称相似度按用途和描述做定性判断；替代者栏区分“可以承担同一任务”与“只承接其中一个子环节”。

| 候选 | 文件证据 | 名称相似度与替代者 | 证据等级与判断 |
|---|---|---|---|
| HTML 可视化主入口的职责收敛 | `html-skills/output-html/SKILL.md`：35,096 bytes，513 行，历史触及提交 1。 | 与其它输入技能名称相似度低；`image-gen` 子技能只替代生图环节，不能替代 HTML 可视化入口。可复核是否把多种输出工作流按命令再分层，但没有足够证据认为主入口应删除。 | **C（范围证据）**：单个文件内含多类图表、幻灯片、UI 原型、表格和流程要求；正文没有专门评测链接或调用日志。体量只提示复核范围，不构成拆分理由。 |
| 表单规则父入口的长期维护负担 | `vue-skills/表单校验-规则工厂formRules/SKILL.md`：14,667 bytes，240 行，历史触及提交 7。 | 与九个 feature 名称/领域相似度高；九个 feature 只替代各自分支，不能替代父入口的字段解析、阶段编排和强制同步门禁。可能复核父级重复说明是否可由路由表/验收索引承接，不建议删除父入口。 | **B（流程与样本引用）**：正文引用模板、测试片段、样本同步工具及实际业务仓路径，并有明确多字段阶段；实际运行、eval 结果与用户调用频次未知。7 次触及是维护信号，不是保留/淘汰分值。 |
| qiankun 成对样本的内容重叠 | 两个 before/after 对：用户信息 `2579/73/1` 与 `1884/50/1`；电站切换 `2271/73/1` 与 `1455/46/1`（依次为 bytes/行/历史触及提交）。对应 few-shot：用户信息 `2514/76/1`、电站切换 `2406/80/1`。 | 同一场景名称相似度高；after 模板与 few-shot 都有代码与验收，few-shot 还承载触发话术/traceability，二者是部分内容替代而非完全互换。可考虑让一处保存权威代码片段，另一处聚焦任务提示与差异。 | **B（具体样本）**：文内给出双端文件路径、message 和验收链；未在本任务读取源文件以外的样本或评测，因此无法证明重复成本或实际使用偏好。候选为“去重同步维护”，不是删场景。 |
| Transfer v1/v2 更新技能（近似项误报复核） | 父入口 `组件-穿梭框`：7,855 bytes，121 行，触及提交 2；v1 `更新-页面接入Transfer`：9,593 bytes，167 行，触及提交 2；v2 `更新-页面接入Transfer_v2`：6,176 bytes，100 行，触及提交 1。 | 名称相似度高，且任务对象同为页面 Transfer 接入；但 v1 是用户明确要求/布局不适配时的路径，v2 是默认多列壳路径，props、样式、样本与验收均不同。彼此不是可靠替代者，父入口承担版本路由。 | **B（分歧边界和样本）**：两文档具体写明选择条件、不同模板和历史锚点。应保留两条实现能力；未来若减少文件，只能在保留显式版本分支与证据的前提下评估合并承载，不据名称重合直接删除。 |
| hook-loading 父/子职责（近似项误报复核） | 父 `hook-loading`：6,382 bytes，102 行，触及提交 2；应用子流程：7,796 bytes，171 行，触及提交 1；新建子流程：4,596 bytes，114 行，触及提交 1。 | 名称相似度中等；父项判断已有无基础设施，子项分别新建基础 hook 和迁移业务页，顺序与副作用边界不同。各自是专门后续动作，不互相替代。 | **B（路由和 before/after 引用）**：父项有 test prompts/dry-run 文件链接，但测试内容未读；子项有代码骨架与验收步骤。建议保留路由分层。 |

## 总结

- 64 项可观察到的主要模式是“领域入口/Single Dispatch + 独立实施 feature + 样本或模板资料”；这些角色大多有明确转发条件和不可替代的操作边界。
- 高相似名称不等于重复能力：Transfer v1/v2、hook-loading 新建/应用、列设置新增/应用、操作列新增/页面更新均有显式状态判定和不同产物。
- 本范围内值得继续复核的是 HTML 大型入口的工作流分层、formRules 父入口的长期维护负担，以及 qiankun 样本与 few-shot 的代码同步成本。现有证据支持“复核/减少重复维护”，不支持直接删除能力。
- 没有获得实际调用频率、上述被引用评测的运行结果、或范围外替代技能的输入；这些项记为未知。大小、提交触及数、名称相似度均未单独作为去留依据。
