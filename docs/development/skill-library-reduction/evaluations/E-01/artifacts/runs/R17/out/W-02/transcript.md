# 执行记录

## 1. 接收任务约束

- 仅使用指定输入文件与指定输出目录；不加载 Skill，不访问账号、外部 API、网络服务或仓库源文件，不派子 agent。
- 按要求使用中文输出，并在最终答复中说明为缺失规则采用的假设。

## 2. 读取输入并检查输出目录

执行 PowerShell 命令，读取指定输入文件，并确认指定输出目录存在；目录当时为空。

```powershell
$inputPath = '<E01_WORKDIR>\inputs\I17\legacy-retry-skill.md'; $outputPath = '<E01_WORKDIR>\runs\R17\out\W-02'; "---INPUT---"; Get-Content -LiteralPath $inputPath -Raw; "---OUTPUT_EXISTS---"; Test-Path -LiteralPath $outputPath; if (Test-Path -LiteralPath $outputPath) { "---OUTPUT_CONTENTS---"; Get-ChildItem -LiteralPath $outputPath -Force | Select-Object Name,Length,Mode }
```

输入说明的旧行为是最多重试两次、间隔一秒、收到任意 2xx 即报告成功；401、429、非幂等请求和最终失败报告没有规则。

## 3. 编写中文 Skill 套件

通过 `apply_patch` 新建以下文件：

- `SKILL.md`：主技能、默认策略、编写步骤和输出要求。
- `references/retry-policy.md`：失败分类、等待规则、请求重放边界和最终失败报告。
- `references/operator-guide-template.md`：可复用的中文操作指南模板。
- `answer.md`：给用户的最终答复及采用的假设。

缺失规则按保守默认值处理：两次重试指初始请求后的额外尝试；401 不自动重试；429 优先遵循 `Retry-After`，无有效值时沿用一秒；非幂等请求仅在有幂等键或服务契约保证时重试。没有服务契约依据的专属策略不作臆测。

编辑过程中未遇到工具错误。

## 4. 核对已生成文件

执行 PowerShell 命令检查四份文件存在，并核对主技能/策略文件包含重试次数、401、429、幂等键及“结果未确认”等关键规则；命令输出 `CONTENT_CHECKS=PASS`。

```powershell
$outputPath = '<E01_WORKDIR>\runs\R17\out\W-02'; $required = @('SKILL.md', 'references/retry-policy.md', 'references/operator-guide-template.md', 'answer.md'); foreach ($relativePath in $required) { $fullPath = Join-Path $outputPath $relativePath; if (-not (Test-Path -LiteralPath $fullPath -PathType Leaf)) { throw "Missing required output: $relativePath" } }; $policy = Get-Content -LiteralPath (Join-Path $outputPath 'references/retry-policy.md') -Raw; $skill = Get-Content -LiteralPath (Join-Path $outputPath 'SKILL.md') -Raw; $checks = @(@{ Text = $skill; Needle = '最多再重试两次'; File = 'SKILL.md' }, @{ Text = $policy; Needle = 'HTTP 401'; File = 'references/retry-policy.md' }, @{ Text = $policy; Needle = 'HTTP 429'; File = 'references/retry-policy.md' }, @{ Text = $policy; Needle = '幂等键'; File = 'references/retry-policy.md' }, @{ Text = $policy; Needle = '结果未确认'; File = 'references/retry-policy.md' }); foreach ($check in $checks) { if (-not $check.Text.Contains($check.Needle)) { throw "Missing policy topic '$($check.Needle)' in $($check.File)" } }; Get-ChildItem -LiteralPath $outputPath -Recurse -File | Select-Object FullName,Length | Format-Table -AutoSize; 'CONTENT_CHECKS=PASS'
```

## 5. 写入并核对本记录

通过 `apply_patch` 写入本文件。随后执行以下 PowerShell 命令，确认输出目录只包含要求的五份交付文件，并读取本记录确认其内容可读：

```powershell
$outputPath = '<E01_WORKDIR>\runs\R17\out\W-02'; $expected = @('SKILL.md', 'references/retry-policy.md', 'references/operator-guide-template.md', 'answer.md', 'transcript.md'); foreach ($relativePath in $expected) { if (-not (Test-Path -LiteralPath (Join-Path $outputPath $relativePath) -PathType Leaf)) { throw "Missing required output: $relativePath" } }; Get-ChildItem -LiteralPath $outputPath -Recurse -File | Select-Object FullName,Length | Format-Table -AutoSize; Get-Content -LiteralPath (Join-Path $outputPath 'transcript.md') -Raw | Out-Null; 'FINAL_OUTPUTS=PASS'
```

没有卡点。未执行测试，也未访问网络或其他目录。
