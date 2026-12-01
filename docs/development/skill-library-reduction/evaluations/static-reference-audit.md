# I-03 候选静态引用与路径核对

## 状态和范围

- 日期：2026-11-28
- 范围：决策前的 C-06 至 C-12 仓库内文本引用、候选路径存在性、Git 索引/子模块状态；I-06 补充 C-01、C-07、C-13 和 C-17 终态复核。不检查个人运行时配置或仓库外调用。
- 方法：只读 `rg` 全仓检索（排除 `node_modules`）、`git ls-files -s`、`git submodule status`、文件清单/哈希比对。
- 结果：下列路径和引用用于判断候选边界，不构成删除授权。Git 中的历史 eval、测试样例和输出记录不是活动路由证据。

## C-06：翻译主入口迁移

- 两个候选目录都存在；排除 `node_modules` 后，旧目录有 24 个文件，新目录有 106 个文件。
- 旧目录的相对路径在新目录全部存在；没有旧目录独有的相对路径。新目录另有 82 个文件；12 个共同相对路径内容不同，包含 `SKILL.md`、`README.md`、`translateCsv.js`、`prompts/prompt-batch.md`，以及两份 glossary、输入和输出样本。不得用“新目录文件多”代替能力验证。
- 旧 `SKILL.md` 还要求每次做外部最佳实践 Web 检索并在输出中引用至少两个来源；新 Skill 定义 CSV/XLSX、zh2en/en2ru/pipeline、占位符/防错位和模型分摊契约。需要用户选择前，旧入口这项要求仍是待处理的能力差异。
- `agents.md` 声称旧路径已迁移；`translateTool-skills/translate/scripts/_legacy-from-agent-skills/README.md` 记录旧实现来源。多模型调度有指向旧 translate 相对目录的遗留路径，需结合其实际解析上下文核查，不能只按字符串相似度批量改写。
- 选择范围限制为哪个 `SKILL.md` 继续作为可触发主入口、以及相应路由说明。所有非 `SKILL.md` 脚本、样例、术语、输入和输出文件在本阶段保持原路径原样；此项决定不授权移除旧目录。

## C-07：模型探测

- 旧 translate 子入口的正文将用户导向多模型并发调度中的新探测；translate 根 Skill 和 `references/providers-siliconflow.md` 仍有旧相对引用。
- 新探测入口被多模型调度根 Skill、任务分类意图和 README 路由引用；它比旧入口多报告 lane 与定价过期状态。
- 这些文本说明迁移方向，但不能证明任何运行时扫描/加载器实际采用哪一份文件。本轮只核对仓库内文本引用与路径，不运行 E2、不调用外部 API；真实运行时可达状态未知。

## C-08：已废弃鉴权入口

- 旧入口正文和 `nebula-skills/gen-perms-apis/README.md` 都标注废弃并指向迭代剥离实现。
- 仓库仍保存生成的 CSV 测例，把旧算法名当作历史测试对象；这是测试数据引用，不应被误作活动路由，也不应在删除 Skill 时顺手改写历史结果。
- 新入口有独立 `test-prompts.json`、套件级 eval 与实现契约。静态材料支持“旧入口不是当前算法入口”，但外部运行时是否直接引用旧路径仍未知。

## C-09：VSCode 未完成场景

- 父 `SKILL.md`、套件 README、intention README、test prompts、eval cases 和 Darwin baseline 都列出持续同步/批量部署。
- 两个子入口和 intention README 标为待实现；父级同时将其作为任务分类/路由并在“当前一次性迁移/待完善”章节承认未完成。
- 如果用户选择从可触发路径移除它们，实施范围至少包括父级路由和能力声明；README、eval、test prompts、历史结果需分别判定是否为活动说明或应保留的测试资产，不能简单全仓字符串删除。

## C-10：UI v1 退役路由

- v1 文件明确要求使用 `基于源码+口述生成`；套件 README、eval 和报告仍保留 v1 名称作为测试/历史证据。
- 当前扫描未发现仓库其他目录对 v1 文件路径的直接调用；但扫描不能覆盖个人安装或外部项目引用。
- 若移除可触发 v1 文件，保留历史 eval/报告；若用户选择保留迁移说明，则应将其改为不可触发说明并确认为新增写入范围。

## C-11：wiki-skills 残留

- Git index 只跟踪 `common-skills/wiki-skills/README.md`，没有 `wikify` 或 `claude-wiki-verbs` 子模块 gitlink；`git submodule status` 没有输出该目录的初始化子模块。
- `.gitmodules` 仍登记两个旧路径，`agents.md` 仍写有目录已由 `obsidian-skills` 取代，README 仍含旧目录操作说明。
- 这是文档与子模块登记不一致的静态证据；若用户批准清理，仍要同步根入口并检查 README 是否承担迁移说明价值。

## C-12：五组字节级相同角色内容

- inventory 已对五组独立角色文件与 Nuwa example 记录 SHA-256 一致。
- 本轮确认全部候选路径存在。全仓精确路径检索发现 C-12b 独立入口被 QA 方法论索引及通用方法路由文档引用：`agent-skills/QA转面经/references/方法论库/SKILL.md:35`、`agent-skills/QA转面经/references/方法论库/references/费曼-理解校验.md:3,34`、`common-skills/README.md:58`、`common-skills/方法论skills/SKILL.md:141`、`common-skills/方法论skills/README.md:39` 和 `common-skills/方法论skills/references/source-map.md:14`。QA 两项是来源说明/延伸阅读；common-skills 项是索引或导航；均非 Nuwa 示例的执行路由。删除独立入口时须同步这些位置；保留时应修复“空目录/待填充”的过期说明。
- `common-skills/方法论skills/references/source-map.md:14` 的代码路径没有声明解析基准；同表的 `../../agent-skills/...` 也采用相同写法。若保留索引，应明确这些仓库路径以 `common-skills/方法论skills/` 套件根为基准，避免被误当作相对 `references/` 文档目录的链接。
- 全仓没有发现 C-12a、C-12c、C-12d、C-12e 或五个 Nuwa example 的直接路径引用。Obsidian LLM Wiki 中的 `/feynman eli5 <URL>` 是未绑定本地 `feynman-perspective` 路径的外部命令，不能据名称相同归为 C-12b 调用。
- Nuwa example 的运行时加载和角色技能的直接调用频率仍未知；相同字节只能证明内容重复，不能决定哪个路径对用户更有价值。

## C-13：历史凭据与路由处置

- 静态检查原始已跟踪下载入口时发现硬编码飞书应用凭据；凭据值未写入本报告，也未读取配置、环境变量或二进制文件。
- `gh repo view` 确认仓库为 `PUBLIC`；公开 Git 历史包含该硬编码凭据，后台吊销/轮换状态未核实。用户确认该账号未加入真实企业并要求忽略；此项不阻塞 PR，不再核验外部状态。
- 原周报提取入口直接依赖旧下载方式，父 Skill 同时已有通用浏览器下载路线。现已按用户指示改为优先使用当前可用的官方 Skill/MVP，并回退到 OpenCLI 或内置浏览器。现有下载器只抽取文本；提取脚本过滤图片行，只消费文本与 checkbox。
- 当前工作树按 `feishu2md` 标识复查，唯一命中为 `inventory/part-09.md` 中的冻结盘点证据；周报运行入口不再引用该候选。通用 `OpenCLI-下载飞书文档` 与内置浏览器仍是官方 Skill/MVP 不可用时的回退，符合用户确认的处置边界。
- 未登录飞书、未读取浏览器状态、未调用 API，也未运行真实下载。用户已明确选择移除旧入口，并要求将后台凭据状态作为非阻塞项处理；未读取或输出凭据值。

## 未执行项

- 未运行候选 Skill、测试、Darwin E2 或真实系统操作。
- 未检查仓库外的软链接、已安装副本、个人触发器或外部项目引用。
- C-01/C-13 的复核只涉及仓库内路径与文档；没有读取真实凭据、访问账号或运行生产会话。

## I-06 终验补充：C-01、C-07 与 C-17 路由

- C-01 的 `agent-skills/write-skill-single/assets/skill-output-checklist.md` 原本指向已移除的独立 `write-skill-single` 反空心化入口，现已改指向保留的 `agent-skills/write-skill/intention-skills/主文档反空心化验收/SKILL.md`；主 Skill 中的 guardrails 引用仍有效。
- C-07 保留的 `translateTool-skills/多模型并发调度` 相对路径均以该套件的目录层级解析，指向 `translateTool-skills/translate/lib/modelCatalog.js`。旧 `agent-skills/多模型并发调度` 套件仍保留调度能力，但其 metadata、脚本、README 与 intention/feature 引用曾指向不存在的 `agent-skills/translate/lib/modelCatalog.js`，现已统一改指向保留的 `translateTool-skills/translate/lib/modelCatalog.js`。
- C-17 的四个失效子技能名（系统代理、重启服务、路由表查询、连通性测试）已在当前 VPN/TUN 文档中复核：代理命令和进程重启确认门由父级配置计划直接负责；路由表由分析技能直接读取；访问测试调用现存的 `验证-访问测试`。三网卡模板的网络状态引用已修正为解析到现存 `执行-查询网络状态`。周报规则中的读取方式说明已同步官方 Skill/MVP、OpenCLI、内置浏览器优先级。当前活动入口及 README 不再引用这些不存在的子技能；此处按已执行的父流程与现存技能检查，不以名称相似推断替代。
- 上述修正通过仓库文本引用检索和路径解析复核。未执行 VPN 配置命令、模型探测脚本或外部 API 请求。

## G-05：全库 Markdown 引用扫描

- 日期：2026-11-29。
- 命令：`python scripts/check-markdown-references.py`；解析依赖为 `markdown-it-py 2.2.0`。
- 范围：枚举 Git 索引路径和未忽略的未跟踪路径，共 9,635 条；解析其中 2,901 份 `.md`、`.markdown` 和 `.mdx`。识别 CommonMark 链接/图片、Markdown 中 HTML 的 `href`/`src`/`poster`、Obsidian wikilink、可解析标题锚点、HTML `id/name` 和 frontmatter aliases。
- 结果：失效本地目标、歧义 wikilink、大小写不匹配、缺失锚点、未解析片段及解析错误均为 `0`。另运行 `node scripts/check-skill-inventory-coverage.mjs`，冻结的 733 条路径在十个分片各覆盖一次；`node scripts/check-write-skill-routing-direction.mjs` 检出 17 条 write-skill 路由边且无环。
- 未验证范围：5 个示例占位 wikilink被跳过；HTTP/HTTPS 和盘符绝对路径目标不作存在性检查；独立 HTML、非 Markdown 文件中的路径字符串、所有 MDX/JSX 形式、普通文字路由、个人运行时配置和仓库外调用不在此证明范围。`c:`/`f:` 形式被解析为 scheme 并跳过；扫描器不据此断言目标在仓库外。
- 判定：`G-05 = partial`。本次证明限于扫描器识别的 Markdown 本地引用、write-skill 可识别路由和冻结分片路径覆盖；不外推为全库所有形式的有效路由均无断链。

## 后续变更与复验

本报告记录的是 2026-11-29 的扫描快照；报告中“资料保持原路径原样”的范围判断发生在 C-06 最终选择之前。PR #37 后按用户对 C-06 的明确选择删除了旧 `agent-skills/translate/` 全目录，5 个 Excel 样本未保留；57 个其他资料有路径和 Git blob 保留记录。该旧记录不得解释为 G-06 已通过。

2026-12-01 在后续 `origin/main` 快照复跑 Markdown 扫描，枚举 6,287 条仓库路径并扫描 2,883 份 Markdown，发现 203 个企业版说明书副本中的缺失图片目标。该 Skill 的 README 明确图片不随副本打包，故将这项结果记入终验 G-05，不改写只读手册或打包图片。
