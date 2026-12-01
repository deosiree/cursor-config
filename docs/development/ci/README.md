# CI 检查

本目录说明仓库 GitHub Actions 中各项检查的职责、触发范围、本地复现方式及其边界。CI 通过只说明对应检查通过，不替代具体改动所需的完整测试、构建、安全或发布验收。

| 检查 | 用途 | 触发范围 | 说明 |
| --- | --- | --- | --- |
| Issue PR Loop 合约检查 | 验证 Spec Kit 集成元数据、忽略规则及评测资产格式 | 目标分支为 `main` 的 PR | [检查说明](issue-pr-loop-contract.md)；合并门禁详见 [Issue PR Loop 验收 SOP](../../../git-skills/issue-pr-loop/CI验收SOP.md) |
| 多 Agent 路由边界检查 | 验证通用路由边界规则 | 目标分支为 `main` 的 PR | [检查说明](multi-agent-routing-boundary.md) |
| 公理设计静态检查 | 测试并扫描 L1 公理设计规则 | 目标分支为 `main` 的 PR，以及推送到 `main` | [检查说明](axiomatic-design-static-check.md) |
| 公理设计：本次合并请求差异评估 | 比较 PR 基线与候选版本中的 FR/DP 关系并归档 Markdown 报告 | 目标分支为 `main` 的 PR | [检查说明](axiomatic-design-candidate-report.md) |
| PR 文件脱敏与去冗余提示 | 测试并扫描 PR 改动的文件卫生问题；扫描提示模式运行，并额外阻止协作缓存文件进入仓库 | PR 新建、更新提交或重新打开 | [检查说明](pr-hygiene.md) |

## 查看失败

在 GitHub 仓库的 **Actions** 中打开对应 workflow 和失败的 job/step；PR 页面也可从 **Checks** 查看状态及日志。先根据报错定位断言或扫描到的文件，再在本地运行该项的复现命令。各项说明列出了命令、日志入口及不覆盖的内容。
