# 完整成品示例

本例展示将“任意失败都重试”的简略规则改写为供操作人员执行的 Skill：它明确 401、429、可安全重放条件、次数口径、停止条件和脱敏后的最终报告。示例中的两次重试、一次等待和错误分类是输入未定义处的保守假设，实际使用时应按接口契约确认。

可从 `[[SKILL.md]]` 仿写结构；迁移对照见 `[[../../template/before/legacy-retry-skill.md]]` 与 `[[../../template/after/retry-operation-guide.md]]`。
