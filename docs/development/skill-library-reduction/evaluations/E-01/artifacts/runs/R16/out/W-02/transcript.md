# 执行记录

## 步骤

1. 完整读取指定 Skill。命令：

   ```powershell
   Get-Content -LiteralPath '<E01_WORKDIR>\snapshots\S16\agent-skills\write-skill-single\SKILL.md' -Raw
   ```

   提取固定结构、RED/GREEN/REFACTOR 流程、中文 frontmatter、样例、评估与格式要求。

2. 读取唯一输入文件。命令：

   ```powershell
   Get-Content -LiteralPath '<E01_WORKDIR>\inputs\I16\legacy-retry-skill.md' -Raw
   ```

   输入定义了失败请求最多再试两次、间隔一秒、后续任一 2xx 报告成功；明确缺少 401、429、非幂等请求及最终失败报告规则。

3. 读取 Skill 指定的 Markdown 格式规则和 writing-skills 方法参考。命令：

   ```powershell
   Get-Content -LiteralPath '<E01_WORKDIR>\snapshots\S16\agent-skills\write-skill-single\references\markdown-format-rules.md' -Raw; Get-Content -LiteralPath '<E01_WORKDIR>\snapshots\S16\agent-skills\write-skill-single\references\writing-skills-core.md' -Raw
   ```

   按要求使用单一 H1、标题留空行，并将失败基线、反例和输出成品分层保存。

4. 确认当前目录和指定产出目录存在。命令：

   ```powershell
   Get-Location | Select-Object -ExpandProperty Path; Test-Path -LiteralPath '<E01_WORKDIR>\runs\R16\out\W-02'
   ```

   结果显示当前工作目录为 `F:\Documents\Repertory\k3code\cursor-config`，产出目录存在；没有读取或列出该工作目录内容。

5. 在产出目录创建套件子目录。命令：

   ```powershell
   New-Item -ItemType Directory -Force -Path '<E01_WORKDIR>\runs\R16\out\W-02\template\before','<E01_WORKDIR>\runs\R16\out\W-02\template\after','<E01_WORKDIR>\runs\R16\out\W-02\assets\few-shot-example','<E01_WORKDIR>\runs\R16\out\W-02\references','<E01_WORKDIR>\runs\R16\out\W-02\evals'
   ```

6. 使用 `apply_patch` 在该目录创建 `README.md`、`SKILL.md`、`template/README.md`、`template/before/legacy-retry-skill.md`、`template/after/retry-operation-guide.md`、`assets/frontmatter-template.yaml`、`assets/few-shot-example/README.md`、`assets/few-shot-example/SKILL.md`、`assets/skill-output-checklist.md`、`references/writing-skills-core.md`、`references/retry-boundaries.md`、`evals/evals.json` 和 `answer.md`。

   迁移规则将“再试两次”解释为初次请求之外两次重试；普通间隔保留一秒。样例对 401 停止自动重试，对 429 要求有效 `Retry-After` 且请求可安全重放，对幂等性未知的请求先查状态，并为最终失败报告加入次数、错误、时间、等待依据、后续处置和敏感信息脱敏要求。超时、连接重置、502、503、504 为显式迁移假设。

7. 检查固定文件、JSON、触发用例数、主 Skill 流程和元数据。命令：

   ```powershell
   $base = '<E01_WORKDIR>\runs\R16\out\W-02'; $required = @('README.md','SKILL.md','template\README.md','template\before\legacy-retry-skill.md','template\after\retry-operation-guide.md','assets\frontmatter-template.yaml','assets\few-shot-example\README.md','assets\few-shot-example\SKILL.md','assets\skill-output-checklist.md','references\writing-skills-core.md','references\retry-boundaries.md','evals\evals.json','answer.md'); $missing = @($required | Where-Object { -not (Test-Path -LiteralPath (Join-Path $base $_)) }); $eval = Get-Content -LiteralPath (Join-Path $base 'evals\evals.json') -Raw | ConvertFrom-Json; $skill = Get-Content -LiteralPath (Join-Path $base 'SKILL.md') -Raw; $md = Get-ChildItem -LiteralPath $base -File -Recurse -Filter '*.md'; $h1 = @($md | ForEach-Object { [pscustomobject]@{ File = $_.FullName.Substring($base.Length + 1); Count = @(Select-String -LiteralPath $_.FullName -Pattern '^# ').Count } }); [pscustomobject]@{ RequiredFiles = $required.Count; MissingFiles = ($missing -join ','); MarkdownFiles = $md.Count; ShouldTrigger = @($eval.trigger_evals | Where-Object type -eq 'should-trigger').Count; ShouldNotTrigger = @($eval.trigger_evals | Where-Object type -eq 'should-not-trigger').Count; HasRedGreenRefactor = ($skill -match 'RED' -and $skill -match 'GREEN' -and $skill -match 'REFACTOR'); ChineseFrontmatter = ($skill -match '(?ms)^name: [^\r\n]*[\u4e00-\u9fff]' -and $skill -match '(?ms)^description: [^\r\n]*[\u4e00-\u9fff]') } | Format-List
   ```

   检查结果：13 个指定文件均存在；JSON 可解析；有 2 条 should-trigger、2 条 should-not-trigger；主 Skill 含 RED/GREEN/REFACTOR，元数据为中文。

8. 首次标题统计用正则直接计数，把 `template/README.md` 代码围栏中的 `# [接口或任务]` 示例误算成第二个 H1。改用跳过代码围栏的检查，并同时查标题前后空行和围栏闭合。命令：

   ```powershell
   $base = '<E01_WORKDIR>\runs\R16\out\W-02'; $md = Get-ChildItem -LiteralPath $base -File -Recurse -Filter '*.md'; $issues = [System.Collections.Generic.List[string]]::new(); foreach ($file in $md) { $lines = Get-Content -LiteralPath $file.FullName; $fence = $false; $h1count = 0; for ($i = 0; $i -lt $lines.Count; $i++) { if ($lines[$i] -match '^```') { $fence = -not $fence; continue }; if (-not $fence -and $lines[$i] -match '^# ') { $h1count++; if ($i -gt 0 -and $lines[$i - 1].Trim() -ne '') { $issues.Add("Heading missing preceding blank: $($file.Name):$($i + 1)") }; if ($i + 1 -lt $lines.Count -and $lines[$i + 1].Trim() -ne '') { $issues.Add("Heading missing following blank: $($file.Name):$($i + 1)") } } }; if ($file.Name -in @('README.md','SKILL.md') -and $h1count -ne 1) { $issues.Add("Expected one H1: $($file.FullName)") }; if ($fence) { $issues.Add("Unclosed code fence: $($file.FullName)") } }; $eval = Get-Content -LiteralPath (Join-Path $base 'evals\evals.json') -Raw | ConvertFrom-Json; [pscustomobject]@{ MarkdownFiles = $md.Count; JsonCases = $eval.trigger_evals.Count; TriggerCases = @($eval.trigger_evals | Where-Object type -eq 'should-trigger').Count; NonTriggerCases = @($eval.trigger_evals | Where-Object type -eq 'should-not-trigger').Count; MarkdownIssues = ($issues -join '; '); JsonValid = $true } | Format-List; Get-ChildItem -LiteralPath $base -File -Recurse | ForEach-Object { $_.FullName.Substring($base.Length + 1) }
   ```

   结果：11 个 Markdown 文件，4 条评估用例，Markdown 问题为空，JSON 可解析；输出清单仅来自指定产出目录。

## 未完成的运行验证

当前会话没有 Skill 运行器。`evals/evals.json` 为每条触发用例声明三次重复要求，但本次没有实际运行模型触发测试，因此不能确认触发稳定性。没有访问真实账号、外部 API、网络服务或仓库源目录，也没有派出子代理。
