# A-09 盘点报告：`common-skills/**`

## 范围与校验

- 基线：`codex/skill-library-reduction@22cce36cf3a799becc76de0d4d90257d3831b75f`。
- 输入命令：`git -c core.quotepath=false ls-files -- '*/SKILL.md' 'SKILL.md'`，再筛选 `common-skills/` 前缀。
- 输入路径：79；报告登记路径：79；唯一输入：79；唯一登记：79；遗漏：0；额外：0；重复：0。
- 该分片只依据 `common-skills/**` 源码、该目录内的人类索引/评测资产及根入口对 `common-skills` 的引用；未读取其他分片报告。
- 使用频率：没有可核实的运行时调用遥测；各技能的实际调用量均为 `unknown`。Git 触及次数只表示仓库历史，不代表调用或质量。

## 分类口径

- `入口/独立`：目录根部或独立技能路径，具有面向用户任务的能力说明。
- `意图子流程`、`功能子流程`：由父级路由或工作流调用，不因文件数量、缺 frontmatter 或路径嵌套被自动视为独立触发技能。
- `模板/依赖`：技能模板或随第三方工具分发的嵌套文档，不作为独立能力入口。

## 路径清单

### 方法论技能（16）

| 路径 | 层级 | 能力摘要 |
|---|---|---|
| `common-skills/方法论skills/SKILL.md` | 入口/独立 | 按知识点特征路由到费曼、苏格拉底、金字塔或不嵌入。 |
| `common-skills/方法论skills/不嵌入/SKILL.md` | 功能子流程 | 对清晰知识点直接定义并举例，不附加方法论。 |
| `common-skills/方法论skills/费曼-skills/SKILL.md` | 功能子流程 | 费曼套件目录及路由说明。 |
| `common-skills/方法论skills/费曼-skills/feature-skills/执行-简化降维/SKILL.md` | 功能子流程 | 把复杂流程/层级关系简化为场景时序或结构图。 |
| `common-skills/方法论skills/费曼-skills/feature-skills/执行-类比生成/SKILL.md` | 功能子流程 | 面向指定读者生成类比及映射。 |
| `common-skills/方法论skills/费曼-skills/intention-skills/编排-概念解释/SKILL.md` | 意图子流程 | 解释单个术语并形成可写入正文的通俗说明。 |
| `common-skills/方法论skills/费曼-skills/intention-skills/编排-理解校验/SKILL.md` | 意图子流程 | 检查是否真正理解概念，识别空洞解释。 |
| `common-skills/方法论skills/费曼-skills/intention-skills/编排-统合叙事/SKILL.md` | 意图子流程 | 用单一场景串联多个术语及其关系。 |
| `common-skills/方法论skills/金字塔-skills/SKILL.md` | 功能子流程 | 金字塔套件目录及路由说明。 |
| `common-skills/方法论skills/金字塔-skills/feature-skills/执行-MECE分组/SKILL.md` | 功能子流程 | 将信息按相互独立、完全穷尽原则分组。 |
| `common-skills/方法论skills/金字塔-skills/feature-skills/执行-层级提炼/SKILL.md` | 功能子流程 | 将信息提炼为 2-3 层结构。 |
| `common-skills/方法论skills/金字塔-skills/intention-skills/编排-结论先行/SKILL.md` | 意图子流程 | 先给结论，再组织分层论据。 |
| `common-skills/方法论skills/苏格拉底-skills/SKILL.md` | 功能子流程 | 苏格拉底套件目录及路由说明。 |
| `common-skills/方法论skills/苏格拉底-skills/feature-skills/交互-生成追问/SKILL.md` | 功能子流程 | 根据上一轮回答生成递进问题。 |
| `common-skills/方法论skills/苏格拉底-skills/feature-skills/判定-追问深度/SKILL.md` | 功能子流程 | 判断追问是否达到可收束深度。 |
| `common-skills/方法论skills/苏格拉底-skills/intention-skills/编排-追问链/SKILL.md` | 意图子流程 | 生成 2-5 问的递进追问链。 |

### 浏览器自动化与 OpenCLI（27）

| 路径 | 层级 | 能力摘要 |
|---|---|---|
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/SKILL.md` | 入口/独立 | OpenCLI 底座路由及经验沉淀说明，分发到业务场景子套件。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-api-whitelist/SKILL.md` | 入口/独立 | API 白名单管理页的表格和真实数据 E2E 场景。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-api-whitelist/feature-skills/登录与预检/SKILL.md` | 功能子流程 | 白名单场景的登录、依赖及页面预检。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-api-whitelist/feature-skills/真实数据种子插入/SKILL.md` | 功能子流程 | 为白名单 E2E 准备真实数据。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-api-whitelist/feature-skills/表格滚动断言/SKILL.md` | 功能子流程 | 检查白名单表格滚动和行显示。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-api-whitelist/intention-skills/判断执行模式/SKILL.md` | 意图子流程 | 选择白名单场景的执行模式。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-menu-import/SKILL.md` | 入口/独立 | 菜单权限合并 YAML 的预览导入与失败诊断。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-menu/SKILL.md` | 入口/独立 | 菜单管理页项目维度判重、弹窗表单和断言。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-menu/feature-skills/登录与预检/SKILL.md` | 功能子流程 | 菜单场景的登录与运行预检。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-menu/feature-skills/诊断菜单弹窗/SKILL.md` | 功能子流程 | 诊断菜单管理弹窗行为。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-role-tab-validation/SKILL.md` | 入口/独立 | 角色管理弹窗的 Tab 切换校验 E2E。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-role-tab-validation/feature-skills/Tab校验执行/SKILL.md` | 功能子流程 | 执行角色弹窗 Tab 校验场景。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-role-tab-validation/intention-skills/判断是否Tab校验场景/SKILL.md` | 意图子流程 | 判定是否进入角色 Tab 校验流程。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-tenant/SKILL.md` | 入口/独立 | Nebula 租户 CRUD 自动化及失败恢复。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-tenant/feature-skills/诊断与清理/SKILL.md` | 功能子流程 | 诊断失败并清理遗留页面状态。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-tenant/feature-skills/执行全流程/SKILL.md` | 功能子流程 | 执行租户登录、创建、搜索和删除全流程。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-tenant/feature-skills/执行搜索删除/SKILL.md` | 功能子流程 | 只执行既有租户的搜索与删除片段。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-tenant/intention-skills/判断执行场景/SKILL.md` | 意图子流程 | 选择租户 profile、全流程或局部流程。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-tenant/intention-skills/诊断失败原因/SKILL.md` | 意图子流程 | 根据输出、截图和日志定位 E2E 失败原因。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-user-perm/SKILL.md` | 入口/独立 | 用户管理、种子用户及权限显示 E2E。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-user-perm/feature-skills/创建种子用户/SKILL.md` | 功能子流程 | 建立权限测试用种子用户。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-user-perm/feature-skills/批量清理用户/SKILL.md` | 功能子流程 | 批量清理 E2E 创建的用户。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-user-perm/feature-skills/操作列权限诊断/SKILL.md` | 功能子流程 | 诊断用户操作列权限呈现。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-user-perm/feature-skills/权限后门与Header诊断/SKILL.md` | 功能子流程 | 诊断权限 header/后门相关场景。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-user-perm/feature-skills/登录与预检/SKILL.md` | 功能子流程 | 用户权限场景的登录与环境预检。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-user-perm/intention-skills/判断执行场景/SKILL.md` | 意图子流程 | 判断用户管理 E2E 的执行场景。 |
| `common-skills/浏览器自动化-skills/自生长的OpenCLI自动化知识体系/opencli-ux-user-perm/intention-skills/诊断失败原因/SKILL.md` | 意图子流程 | 判定用户权限 E2E 失败原因。 |

### 图像、视频、网页与其它通用技能（15）

| 路径 | 层级 | 能力摘要 |
|---|---|---|
| `common-skills/生图skills/SKILL.md` | 入口/独立 | 按任务选择图像生成方式及输出路径。 |
| `common-skills/生图skills/gpt-image-2/SKILL.md` | 功能子流程 | GPT Image 2 提示词与宿主原生/本地生成模式。 |
| `common-skills/视频skills/SKILL.md` | 入口/独立 | 在 AI 视频、Remotion、播客与网页演示方案间路由。 |
| `common-skills/视频skills/subskills/生成有声字幕视频/SKILL.md` | 功能子流程 | 视频配音、字幕及合成子套件入口。 |
| `common-skills/视频skills/subskills/生成有声字幕视频/feature-skills/AI视频-生成无声画面/SKILL.md` | 功能子流程 | 生成有声流程需要的无声 AI 视频画面。 |
| `common-skills/视频skills/subskills/生成有声字幕视频/feature-skills/Remotion-渲染无声视频/SKILL.md` | 功能子流程 | 将 Remotion 项目渲染为无声视频。 |
| `common-skills/视频skills/subskills/生成有声字幕视频/intention-skills/编排-AI视频配音/SKILL.md` | 意图子流程 | 编排 AI 画面、旁白、TTS 和视频合成。 |
| `common-skills/视频skills/subskills/生成有声字幕视频/intention-skills/编排-为Remotion视频配音/SKILL.md` | 意图子流程 | 为已有 Remotion 项目生成旁白、字幕并合成。 |
| `common-skills/视频skills/subskills/生成有声字幕视频/intention-skills/编排-图文幻灯片配音/SKILL.md` | 意图子流程 | 将图片和文字编排为配音幻灯片视频。 |
| `common-skills/视频skills/web-video-presentation/SKILL.md` | 功能子流程 | 将文章转成可点击的网页演示式视频体验。 |
| `common-skills/网页设计-skills/SKILL.md` | 入口/独立 | 网页设计与企业级前端原型路由。 |
| `common-skills/网页设计-skills/web-design-engineer/SKILL.md` | 功能子流程 | 实际网页、仪表板、原型、演示文稿与可视化设计。 |
| `common-skills/渲染图skills/SKILL.md` | 入口/独立 | 按图形类型与复杂度选择 Mermaid 或 HTML 输出。 |
| `common-skills/语音tts-skills/SKILL.md` | 入口/独立 | 文本转语音及 MP3/SRT 生成路由。 |
| `common-skills/知识库检索-skills/SKILL.md` | 入口/独立 | 本地知识库检索路由，面向 RAG/PDF/Excel。 |

### 探索、检索、桥接、Obsidian 与 SSH（21）

| 路径 | 层级 | 能力摘要 |
|---|---|---|
| `common-skills/探索skills/SKILL.md` | 入口/独立 | 按本地仓库、GitHub 或网站选择探索策略。 |
| `common-skills/探索skills/feature-skills/Obsidian-剪藏网页/SKILL.md` | 功能子流程 | 抓取网页正文并保存为 Obsidian Clippings 笔记。 |
| `common-skills/探索skills/feature-skills/OpenCLI-下载飞书文档/SKILL.md` | 功能子流程 | 用 OpenCLI 浏览器逐页提取飞书文档到指定 Markdown 文件。 |
| `common-skills/探索skills/feature-skills/OpenCLI-下载飞书文档/node_modules/playwright-core/lib/tools/cli-client/skill/SKILL.md` | 模板/依赖 | 随 Playwright CLI 依赖分发的浏览器交互说明。 |
| `common-skills/探索skills/feature-skills/OpenCLI-下载飞书文档/node_modules/playwright-core/lib/tools/trace/SKILL.md` | 模板/依赖 | 随 Playwright CLI 依赖分发的 trace 阅读说明。 |
| `common-skills/探索skills/feature-skills/feishu2md-下载到本地/SKILL.md` | 功能子流程 | 用 feishu2md 下载飞书文档/知识库并保存本地 Markdown 和媒体。 |
| `common-skills/知识库检索-skills/kb-retriever/SKILL.md` | 功能子流程 | 按层级索引并对本地文本、PDF、Excel 做渐进式问答检索。 |
| `common-skills/cook-link-skills/SKILL.md` | 入口/独立 | 在技能目录间建立硬链接桥接并保持修改同步。 |
| `common-skills/obsidian-skills/intention-skills/route-obsidian/SKILL.md` | 意图子流程 | 将 Obsidian 请求单次派发到读写、检索、维护或摄入能力。 |
| `common-skills/obsidian-skills/feature-skills/llm-wiki/skills/wiki/SKILL.md` | 功能子流程 | Wiki 的 ingest/query/save/lint/manage/synthesize/critique/compare/eli5 能力。 |
| `common-skills/obsidian-skills/feature-skills/obsidian-vault-management/SKILL.md` | 功能子流程 | 管理 Obsidian 笔记、模板、日记和 Dataview 查询。 |
| `common-skills/obsidian-skills/feature-skills/qmd/SKILL.md` | 功能子流程 | 面向本地内容的 BM25、向量与重排搜索 CLI/MCP。 |
| `common-skills/obsidian-skills/feature-skills/ruralocity-vault-skills/.claude/skills/vault-consolidation-detection/SKILL.md` | 功能子流程 | 发现可合并的分散主题笔记。 |
| `common-skills/obsidian-skills/feature-skills/ruralocity-vault-skills/.claude/skills/vault-duplicate-detection/SKILL.md` | 功能子流程 | 识别重复或高度重叠的 Vault 笔记。 |
| `common-skills/obsidian-skills/feature-skills/ruralocity-vault-skills/.claude/skills/vault-weekly-review/SKILL.md` | 功能子流程 | 汇总 Vault 活跃度、Inbox 和维护建议。 |
| `common-skills/ssh-skills/SKILL.md` | 入口/独立 | SSH 远程诊断、端口转发、文件传输与 Kubernetes 辅助路由。 |
| `common-skills/ssh-skills/feature-skills/ssh-端口转发/SKILL.md` | 功能子流程 | 建立和检查 SSH 端口转发。 |
| `common-skills/ssh-skills/feature-skills/ssh-文件传输/SKILL.md` | 功能子流程 | 经 SSH/SCP/相关工具传输文件。 |
| `common-skills/ssh-skills/feature-skills/ssh-k8s-浏览后端日志/SKILL.md` | 功能子流程 | 经 SSH/Kubernetes 浏览后端日志。 |
| `common-skills/ssh-skills/feature-skills/ssh-k8s-pod-诊断/SKILL.md` | 功能子流程 | 经 SSH/Kubernetes 诊断 Pod。 |
| `common-skills/ssh-skills/template/new-feature-skill/SKILL.md` | 模板/样例 | 新建 SSH 功能子技能的模板占位文件。 |

## 重叠候选与证据

### C-01：飞书文档下载

| 能力项 | 文件体量 | 行数 | Git 触及提交 | 名称/任务相似度 | 证据与边界 |
|---|---:|---:|---:|---|---|
| `OpenCLI-下载飞书文档` | 1,769 B | 55 | 1 | 名称中等；用户任务高度相似 | 用浏览器滚动抓取通用 URL，需 OpenCLI 登录会话，输出指定 Markdown；本地 eval 定义为空数组。 |
| `feishu2md-下载到本地` | 10,446 B | 258 | 2 | 名称中等；用户任务高度相似 | CLI 下载 Markdown/媒体并覆盖 wiki；有 3 个 test prompts 和两轮评分记录（58→84，目标 85），但不等同于独立行为评测通过。正文还描述自动配置凭据；凭据风险见下文。 |

结论：这是高置信“值得比较”组，不是已证明可互换的组。两者任务相近，但实现依赖、图片/知识库能力、登录方式和输出工作流不同；需要同输入、同产出标准的隔离任务验证，并由用户勾选保留项后才能决定去留。

### C-02：网页摄入与 Obsidian 笔记剪藏

| 候选 | 文件体量 | 行数 | Git 触及提交 | 证据 |
|---|---:|---:|---:|---|
| `Obsidian-剪藏网页` | 6,341 B | 174 | 2 | 专门从网页抽正文并落到 Clippings；有独立 eval 资产。 |
| `llm-wiki/skills/wiki` | 12,774 B | 278 | 1 | 包含通用 ingest 与 9 个 wiki 动作；Obsidian 路由 eval 预期网页知识摄入 dispatch 到该入口。 |
| `route-obsidian` | 6,088 B | 132 | 2 | 路由明示区分剪藏/摄入，按 URL 与请求意图单 dispatch；包含 10 个评估用例和 8 个受控试跑 prompt。 |

结论：存在任务边界相邻，证据同时支持“专用网页剪藏”和“通用知识摄入”可以是不同 FR；当前只列中置信比较候选，不认为路由父子关系本身构成冗余。需核对输出元数据、来源记录、图片处理和实际触发行为。

### C-03：Obsidian 笔记读写与 Wiki save

`obsidian-vault-management`（8,092 B / 284 行 / 3 次触及）与 `llm-wiki` 的 `save` 动词存在局部能力相交；`route-obsidian` 已将前者设为读写首选、将 wiki save 设为可行性失败时的次选。路由 eval 覆盖新建笔记派发，vault 管理技能有 10 项 eval。现有材料指向互补/回退，不足以证明冗余；若进入候选短名单，比较应限定于相同保存任务并核对目录、frontmatter、追加/编辑等独有能力。

### C-04：知识库检索路由与 KB Retriever

`知识库检索-skills/SKILL.md` 主要描述并路由到 `kb-retriever`；两者构成父级路由与具体实现，不应计作两个独立 DP 后再判重复。更有价值的复核点是入口文案是否仍准确反映子技能的可用性、工具要求和检索边界。

### C-05：父级路由与子流程的计数

方法论、视频、OpenCLI、SSH、Obsidian 等目录含父级路由/编排与意图/功能子流程。已观察到 15 个内部 OpenCLI 流程文件没有 YAML frontmatter；另有 1 个 SSH 新子技能模板没有 YAML frontmatter。OpenCLI 文件均位于具体场景父级的 `intention-skills/` 或 `feature-skills/`，职责与父流程关联；加载方式待验证，不构成残缺或删除证据。SSH 文件属于模板。

## 路由、评测与外部引用

- 根 `agents.md` 将 `common-skills/obsidian-skills/intention-skills/` → `feature-skills/` 列为发现顺序，也将其余 `common-skills/` 子目录列为通用能力入口；`common-skills/README.md` 说明本目录原则上负责索引/路由，并列出多项指向仓库外技能的引用。
- 同一 README 仍列出已废弃 `common-skills/wiki-skills/` 为 Obsidian 替代关系的历史背景；该旧目录未出现在本分片的 79 个跟踪 `SKILL.md` 路径中，不能将 README 单独当作可触发能力。
- `common-skills/evals/evals.json` 有 24 个通用路由用例，覆盖方法论、视频、探索、渲染图与 TTS；其中 5 个标记为已测试、19 个未标记已测。它不覆盖本分片所有 79 项。
- 另有 Obsidian 路由及 vault eval、网页剪藏 eval、feishu2md 评分/提示资产、OpenCLI 业务套件的触发测试和脚本、SSH 子技能触发边界测试。OpenCLI 飞书下载的 eval 文件为空；资产存在不代表本轮执行通过。
- 以上测试/评测只记录仓库中的既有资产与其声明状态，本轮未运行任何测试或行为评测。

## 安全与未知项

- 风险项：`common-skills/探索skills/feature-skills/feishu2md-下载到本地/SKILL.md`。风险类别：技能文本包含预置凭据字面量，存在意外泄露或被执行的风险。证据级别：文件直接证据。建议由协调者隔离核实凭据有效性、暴露范围及撤销/轮换需求；本报告不记录凭据内容或任何可用于确认、定位和恢复凭据的特征，不修改源文件。
- 运行时自动发现、内部子流程的实际加载方式及大多数技能的真实使用频率均未知。
- 技能年龄、体量、frontmatter 形式与 Git 触及次数均为审查线索；不得单独据此判定质量或删除。
- 本分片没有足够依据自动删除任何一个技能。所有候选应进入单一协调者矩阵归并；最终保留选择由用户完成。
