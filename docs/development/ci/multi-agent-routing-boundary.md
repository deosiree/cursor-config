# 多 Agent 路由边界检查

## 目的

验证通用多 Agent 路由边界规则，防止 generic routing 约束发生回归。它与 Issue PR Loop 元数据合约检查是独立的 workflow 和状态，不承担 Issue PR Loop 合并门禁职责。

## 触发与检查

- Workflow：`多 Agent 路由边界检查`（`.github/workflows/multi-agent-routing-boundary.yml`）
- 触发：目标分支为 `main` 的 PR。
- 测试命令：

```bash
node --test agent-skills/muti-agents/scripts/generic-routing-boundary.test.mjs
```

该测试验证脚本定义的通用路由边界断言；不运行 Agent、评估路由质量或覆盖具体 Agent 的业务行为。

## 查看失败

在 PR **Checks** 或 GitHub **Actions** 中选择 **多 Agent 路由边界检查**，展开失败 step 查看 Node 测试输出。按失败断言定位规则/资产变更，并在本地运行上面的命令复现。检查通过只说明此测试集通过，不表示 Issue PR Loop 合约、其他静态检查或整个仓库测试通过。
