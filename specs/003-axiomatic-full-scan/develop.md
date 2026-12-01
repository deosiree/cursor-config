# #49 公理设计全库扫描与修复报告

- [GitHub Issue #49](https://github.com/deosiree/cursor-config/issues/49) · [规格与验收标准](spec.md)
- 诊断基线：`feat/axiomatic-full-scan-report` 的 `31efbcc`；PR 目标：`main`。
- 用户确认的范围：报告全库矩阵问题，发现不阻塞；执行异常明确失败；保留新增问题门禁。目标分支规则与 baseline 不属于本 Issue 的修改范围。

## 工序与验收

1. **矩阵解析**：在隔离工作区修改 `scripts/axiomatic-design-matrix*.mjs`。保留旧门禁的格式诊断，验证详细扫描能识别损坏表体、分类并保留证据。
2. **报告入口**：并行在另一隔离工作区修改 `.github/workflows/axiomatic-design-full-scan.yml` 和 `scripts/axiomatic-design-ci.test.mjs`。验证报告可下载、摘要入口可见，准备或扫描失败可辨认。以既有 CLI 报告文件接口为依赖边界。
3. **集成验证**：主工作区负责 CLI 报告、使用说明和集成验证。合入两项增量后，用多文件样例核对报告完整性与三种结果，回归 baseline 门禁；再从关联 PR 读回 GitHub 检查状态。

实施委派使用 Codex `gpt-6-luna / max`，计划、集成审查使用 OpenCode `gpt-6.2-sol / high`。GitHub 写入由主会话执行，PR 创建后交回 HITL-2 人工审查。
