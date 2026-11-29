# 贯通示例：内部资产盘点工具

本示例只演示材料如何互相引用，不代表真实项目已经验证。性能数字和安全授权在真实项目中必须由用户确认；不得复制示例数字当作默认阈值。

## 文件

- [[git-skills/issue-pr-loop/template/snapshot/request-inbox.md]]：独立的旧项目通知反馈 intake 案例，不属于下方资产盘点 Goal。
- [[git-skills/issue-pr-loop/template/snapshot/goal.md]]：初始目标和 `G-*` 验收条件。
- [[git-skills/issue-pr-loop/template/snapshot/issue-graph.md]]：`I-01 → I-02 → I-03` 的依赖关系。
- [[git-skills/issue-pr-loop/template/snapshot/issues/I-01/develop.md]]：单 Issue 开发计划与证据记录。
- [[git-skills/issue-pr-loop/template/snapshot/issues/I-02/develop.md]]：受前置依赖阻塞的消费端 Issue。
- [[git-skills/issue-pr-loop/template/snapshot/issues/I-03/develop.md]]：所有功能合并后执行的终验与文档工作。

## 贯通关系

```mermaid
flowchart LR
  Goal["goal.md: G-01..G-04"] --> Graph["issue-graph.md"]
  Graph --> I1["I-01 资产目录"] --> I2["I-02 盘点流程"] --> I3["I-03 集成终验"]
  I1 -. "develop.md + PR + 证据" .-> I2
  I2 -. "端到端、性能、安全、文档" .-> I3
```

通知反馈示例从 `request-inbox.md` 开始，待维护者确认后再映射到 Issue。它演示维护项目候选受理，不与资产盘点示例共享 Goal 或验收 ID。

## 示例状态

所有 issue 编号、URL、命令、提交 SHA 和测试结果都是格式演示值。新项目使用前必须按真实仓库和 GitHub 状态替换，并读回远端校验。
