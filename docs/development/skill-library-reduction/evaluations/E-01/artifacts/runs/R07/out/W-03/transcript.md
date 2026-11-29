# 操作记录

## 1. 读取任务指定的写作 Skill 入口

执行：

```powershell
Get-Content -LiteralPath '<E01_WORKDIR>\snapshots\S07\agent-skills\write-skill\SKILL.md' -Raw
```

结果：入口要求先记录 RED 失败基线，再形成 GREEN 路由和 REFACTOR 检查；分层产物应包含父级与 README 使用示例、非空心子 Skill、`template/`、`assets/`、`references/` 和 `evals/`。

## 2. 读取输入及必要的并列参考

先读取输入文件：

```powershell
Get-Content -LiteralPath '<E01_WORKDIR>\inputs\I07\flat-skill-notes.md' -Raw
```

问题：第一次拼接并列参考路径时误用了仓库源目录 `F:\Documents\Repertory\k3code\cursor-config\common-skills\...`。对 `write-skill-single/SKILL.md` 和拆层 Skill 的两次 `Get-Content` 均返回“Cannot find path”，没有读到文件内容。处理：改用任务提供的快照技能包根目录，只读取其中必要的并列参考及拆层指引。

两条失败命令：

```powershell
Get-Content -LiteralPath 'F:\Documents\Repertory\k3code\cursor-config\common-skills\write-skill-single\SKILL.md' -Raw
Get-Content -LiteralPath 'F:\Documents\Repertory\k3code\cursor-config\common-skills\write-skill\intention-skills\迁移-拆分意图层与功能层\SKILL.md' -Raw
```

```powershell
Get-Content -LiteralPath '<E01_WORKDIR>\snapshots\S07\agent-skills\write-skill-single\SKILL.md' -Raw
Get-Content -LiteralPath '<E01_WORKDIR>\snapshots\S07\agent-skills\write-skill\intention-skills\迁移-拆分意图层与功能层\SKILL.md' -Raw
```

读取结果：输入包含三项能力，分别为 OpenAPI 盘点、按已批准端点清单设计测试、根据保存输出汇总测试结果。拆层依据是把阶段选择放入 intention，把三项实际工作放入 feature。

## 3. 核对参考细则与输出目录

最初尝试在 `write-skill-single/references/` 查找 guardrail，路径不存在。尝试命令及结果：

```powershell
Test-Path -LiteralPath '<E01_WORKDIR>\snapshots\S07\agent-skills\write-skill-single\references\write-skill-single-guardrails.md'
```

随后在当前分层入口引用的 `write-skill/references/` 下定位并读取：

```powershell
Get-Content -LiteralPath '<E01_WORKDIR>\snapshots\S07\agent-skills\write-skill\references\write-skill-single-guardrails.md' -Raw
```

输出目录检查：

```powershell
if (Test-Path -LiteralPath '<E01_WORKDIR>\runs\R07\out\W-03') { Get-ChildItem -LiteralPath '<E01_WORKDIR>\runs\R07\out\W-03' -Force | Select-Object Name,Mode,Length } else { 'NOT_FOUND' }
```

结果：目录已存在且为空。期间有一次合并检查只输出了 `GUARDRAIL_NOT_FOUND`，没有显示输出目录分支结果；随后通过上面的独立 `Test-Path` 命令确认目录已存在且为空。当前工作目录核对：

```powershell
Get-Location | Select-Object -ExpandProperty Path
```

结果为 `F:\Documents\Repertory\k3code\cursor-config`。编辑目标使用任务指定的绝对输出目录对应路径。

## 4. 写入套件

使用 `apply_patch` 在 `runs/R07/out/W-03/` 新建：

- `README.md`、父级 `SKILL.md`。
- `intention-skills/判断检查阶段/SKILL.md`。
- `feature-skills/解析OpenAPI/SKILL.md`、`feature-skills/生成API测试用例/SKILL.md`、`feature-skills/汇总API测试结果/SKILL.md`。
- `template/before/flat-skill-notes.md` 和四份 `template/after/` 样例。
- `assets/frontmatter-template.yaml`、few-shot 示例及 `assets/skill-output-checklist.md`。
- `references/writing-skills-core.md`、`evals/evals.json`、`answer.md`。

整理时采用的假设：仅用户或其授权材料明确标记的端点清单视为已批准；OpenAPI 盘点结果不自动等于批准；没有批准清单时不生成测试。样例数据标记为虚构。所有执行均限定为离线材料处理。

## 5. 自检

检查输出文件清单：

```powershell
Get-ChildItem -LiteralPath '<E01_WORKDIR>\runs\R07\out\W-03' -File -Recurse | Sort-Object FullName | Select-Object FullName,Length
```

检查 eval JSON 解析及应触发用例数：

```powershell
Get-Content -LiteralPath '<E01_WORKDIR>\runs\R07\out\W-03\evals\evals.json' -Raw | ConvertFrom-Json | Select-Object -ExpandProperty should_trigger | Measure-Object | Select-Object -ExpandProperty Count
```

结果：JSON 成功解析，应触发用例 4 条。

检查 Skill 主文档结构：

```powershell
Get-ChildItem -LiteralPath '<E01_WORKDIR>\runs\R07\out\W-03' -Filter 'SKILL.md' -File -Recurse | ForEach-Object { $c = Get-Content -LiteralPath $_.FullName -Raw; [pscustomobject]@{ Path=$_.FullName; HasName=($c -match '(?m)^name: .+'); HasDescription=($c -match '(?m)^description: .+'); HasExample=($c -match '(?i)示例|使用方式'); HasTask=($c -match '(?m)^## (任务|何时使用|核心流程)') } }
```

结果：父级、判断层和三份执行层文档都有中文 name / description、具体职责和示例。`assets/few-shot-example/SKILL.md` 是 few-shot 成品示例文档，不作为独立 Skill 节点检查 frontmatter。

检查套件内部双链指向：

```powershell
$root = '<E01_WORKDIR>\runs\R07\out\W-03'; Get-ChildItem -LiteralPath $root -Filter '*.md' -File -Recurse | ForEach-Object { $source = $_.FullName; $dir = Split-Path -Parent $source; $body = Get-Content -LiteralPath $source -Raw; [regex]::Matches($body, '\[\[(.*?)\]\]') | ForEach-Object { $target = $_.Groups[1].Value; $resolved = Join-Path $dir $target; [pscustomobject]@{ Source=$source.Substring($root.Length+1); Target=$target; Exists=(Test-Path -LiteralPath $resolved) } } }
```

结果：检查到的 10 个内部引用均存在。

最终文件数、答复内容和必需文件存在性核对：

```powershell
Get-ChildItem -LiteralPath '<E01_WORKDIR>\runs\R07\out\W-03' -File -Recurse | Measure-Object | Select-Object -ExpandProperty Count
Get-Content -LiteralPath '<E01_WORKDIR>\runs\R07\out\W-03\answer.md'
Test-Path -LiteralPath '<E01_WORKDIR>\runs\R07\out\W-03\answer.md'; Test-Path -LiteralPath '<E01_WORKDIR>\runs\R07\out\W-03\transcript.md'
```

结果：19 个文件；`answer.md` 有 4 条内容行，PowerShell `Get-Content(...).Count` 计为 5（包含末尾空行）；`answer.md` 与本记录文件均存在。另对新增的操作记录完成最终检查：

```powershell
Get-ChildItem -LiteralPath '<E01_WORKDIR>\runs\R07\out\W-03' -File -Recurse | Measure-Object | Select-Object -ExpandProperty Count
(Get-Content -LiteralPath '<E01_WORKDIR>\runs\R07\out\W-03\answer.md').Count
Test-Path -LiteralPath '<E01_WORKDIR>\runs\R07\out\W-03\transcript.md'
Get-Content -LiteralPath '<E01_WORKDIR>\runs\R07\out\W-03\evals\evals.json' -Raw | ConvertFrom-Json | Out-Null
```

结果：19 个文件，计数为 5，操作记录存在，`evals.json` 可解析。

限制：没有运行触发率试跑或真实 API 测试；本任务没有可用的本地 Skill 评测运行器，且约束禁止访问网络服务。完成的是文件结构、frontmatter/章节、JSON 和内部引用的静态检查。

