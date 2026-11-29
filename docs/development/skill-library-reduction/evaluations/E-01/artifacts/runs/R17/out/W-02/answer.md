已完成：将单文件 HTTP 重试 Skill 整理为中文套件，包含主技能、重试策略参考和操作指南模板。

产出文件：`SKILL.md`、`references/retry-policy.md`、`references/operator-guide-template.md`、`answer.md`、`transcript.md`。

假设：两次重试指初始请求后的两次额外尝试；401 不自动重试；429 优先遵循 `Retry-After`，缺失时沿用一秒间隔；非幂等请求只在有幂等键或服务契约保证时重试。未定义的专属错误策略应按服务契约确认。

没有卡点。
