# PR 文件脱敏与去冗余提示

## 目的

检查 PR 改动中可能需要脱敏或去冗余的内容，并保护本机协作缓存不进入版本库。文本扫描以提示模式运行，不会因扫描提示本身阻止 PR；缓存路径检查是阻断项。

## 触发与检查

- Workflow：`PR 文件脱敏与去冗余提示`（`.github/workflows/pr-hygiene-check.yml`）
- 触发：PR 新建、更新提交或重新打开。
- 测试命令：`node --test scripts/pr-hygiene-check.test.mjs`
- PR 扫描：`node scripts/pr-hygiene-check.mjs --base "origin/<目标分支>" --mode=warn`
- 缓存保护：阻止 `agent-skills/muti-agents/assets/schemes-registry.json` 在 PR 中新增或修改。

本地可先运行测试，再以目标分支名替换 `<目标分支>` 执行扫描：

```bash
node --test scripts/pr-hygiene-check.test.mjs
node scripts/pr-hygiene-check.mjs --base origin/main --mode=warn
```

扫描提示用于人工复核，不是自动证明没有敏感信息或冗余内容；缓存保护仅覆盖所列路径，不等于通用秘密扫描。该 workflow 不替代安全审查。

## 查看失败或提示

在 PR **Checks** 或 GitHub **Actions** 打开 **PR 文件脱敏与去冗余提示**。测试或缓存保护失败会使 job 失败，日志会给出断言或路径信息；扫描命中以 warning 形式显示，需检查对应文件并按实际情况处理。可通过本地命令复现测试和扫描。
