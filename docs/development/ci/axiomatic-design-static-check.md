# 公理设计静态检查

## 目的

对仓库执行 L1 公理设计静态检查，并先运行检查器测试。此检查验证静态规则实现及其仓库扫描结果，不运行应用，也不证明设计在运行时满足所有公理。

## 触发与检查

- Workflow：`公理设计静态检查`（`.github/workflows/axiomatic-design-check.yml`）
- 触发：目标分支为 `main` 的 PR，以及推送到 `main`。
- 检查器测试：`npm run test:axiomatic`
- 静态扫描：`npm run axiomatic:check`

本地执行与 CI 相同的两条命令：

```bash
npm run test:axiomatic
npm run axiomatic:check
```

静态扫描范围和规则以仓库检查器实现为准；它不替代功能测试、类型检查、构建、Lint 或人工设计评审。

## 查看失败

在 GitHub **Actions** 打开 **公理设计静态检查**，查看失败 job 的具体 step：测试失败先看 Node 测试断言；扫描失败查看检查器输出的文件与规则提示。修正后本地复跑对应命令。PR 的 **Checks** 页面可查看该次运行状态。
