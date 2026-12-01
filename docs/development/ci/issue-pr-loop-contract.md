# Issue PR Loop 合约检查

## 目的

在 PR 合入 `main` 前验证 Spec Kit 集成元数据、Git 忽略规则和 Issue PR Loop 评测资产的基本约束。它是轻量配置回归检查，不验证功能行为，也不代替完整仓库测试或发布验收。

## 触发与检查

- Workflow：`Issue PR Loop 合约检查`（`.github/workflows/issue-pr-loop-contract.yml`）
- 触发：目标分支为 `main` 的 PR。
- 测试命令：

```bash
node --test git-skills/issue-pr-loop/tests/specify-integration.test.mjs git-skills/issue-pr-loop/tests/ci-workflow-contract.test.mjs git-skills/issue-pr-loop/tests/ci-workflow-names.test.mjs
```

覆盖集成默认配置、未安装集成状态、本地运行状态与缓存的忽略规则、评测 JSON 文件可解析性。不启动 Spec Kit CLI，不运行 Darwin 评测，也不评价评测样例质量。

## 查看失败

在 GitHub **Actions** 打开 **Issue PR Loop 合约检查**，查看 `Issue PR Loop 合约测试` job 的失败 step；PR 的 **Checks** 中也显示同名状态。失败时根据断言消息修复配置或资产，并在本地运行上面的命令复现。

该状态名是 `main` 分支 ruleset 的必需检查；缺失或失败会阻止合并。它不代表多 Agent 路由边界检查或完整仓库质量门禁通过。既有门禁细节见[验收 SOP](../../../git-skills/issue-pr-loop/CI验收SOP.md)。
