# 接口检查套件交付清单

- [ ] 根 SKILL.md 只做父级路由，判断层再选一个执行叶子。
- [ ] 三个执行叶子分别对应 OpenAPI 清点、用例设计、结果汇总。
- [ ] 用例设计要求明确批准的 endpoint 清单。
- [ ] 结果汇总只使用已保存输出，未知原因与已确认行为偏差分开。
- [ ] 全套 Skill 都禁止在线请求和真实服务验证。
- [ ] 未解析引用、未提供字段和不完整日志不会被补造。
- [ ] README.md 和根 SKILL.md 均包含使用示例。
- [ ] 更新型任务含有有内容的 template/before/ 与 template/after/。
- [ ] 合成示例明确标记为合成数据，不冒充真实接口或实测结果。
- [ ] evals/evals.json 覆盖应触发与不应触发场景。
- [ ] frontmatter 为本地中文模式，Markdown 标题层级和空行符合规范。

详细格式约束见 [[../references/markdown-format-rules.md]]。
