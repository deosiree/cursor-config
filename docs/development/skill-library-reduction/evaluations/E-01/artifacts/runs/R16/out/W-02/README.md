# HTTP 重试操作指南 Skill

## 作用

本套件把旧的单文件 Skill 升级为可复用的中文 Skill，帮助维护者为 HTTP 请求失败场景编写简明、安全的操作指南。指南保留“恢复暂时性故障”的目标，并明确处理认证失败、限流、请求重复风险和最终失败报告。

## 使用方式

当用户要求编写、更新或审查 HTTP 请求重试操作指南时，读取 `SKILL.md` 并按其中流程产出。示例请求：

> 请为订单查询 API 写一份 HTTP 失败重试操作指南，说明 401、429、超时和最终失败时的处理方法。

如果用户只要求实现 HTTP 客户端重试代码、讨论通用网络重试理论，或处理与 HTTP 请求无关的任务，不触发本 Skill。

## 输入与输出

优先收集接口、请求类型、重试次数和间隔、可重试错误、认证处理、幂等保障、限流响应及最终上报渠道。缺少信息时按 `[[references/retry-boundaries.md]]` 中的保守假设写明待确认项，不得把假设伪装成已知系统事实。

输出一份供操作人员执行的短指南，至少包含适用范围、重试决策表、逐步操作、停止条件和最终失败报告字段。输出示例见 `[[template/after/retry-operation-guide.md]]`。

## 本次迁移

输入文件只有三条旧行为：失败请求最多重试两次、间隔一秒、后续任一 2xx 即报告成功；它没有定义 401、429、非幂等请求和最终失败报告。失败基线与修正点见 `[[evals/evals.json]]`，原貌和升级后样例见 `[[template/]]`。

本套件采用“本地中文模式”：frontmatter 的 `name` 与 `description` 均为中文。

## 目录

- `[[template/README.md]]`：迁移前后示例与空白指南模板。
- `[[assets/frontmatter-template.yaml]]`：新 Skill 的元数据模板。
- `[[assets/few-shot-example/README.md]]`、`[[assets/few-shot-example/SKILL.md]]`：可仿写成品。
- `[[assets/skill-output-checklist.md]]`：产出自检项。
- `[[references/writing-skills-core.md]]`、`[[references/retry-boundaries.md]]`：方法和重试语义边界。
- `[[evals/evals.json]]`：触发用例、反例和输出验收标准。
