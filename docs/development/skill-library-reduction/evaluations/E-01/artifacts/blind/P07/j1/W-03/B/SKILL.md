---
name: api-check
description: 路由 OpenAPI 检查、API 测试用例生成和测试结果汇总请求。
---

# API 检查路由

## 用途

作为 API 检查能力的唯一入口，先把请求交给意图判断层，再由判断层选择一个执行能力。

## 路由规则

1. 读取用户请求及其明确提供的材料，不访问真实账号、在线服务或外部 API。
2. 将请求交给 `intention-skills/judge-api-check/SKILL.md` 判断。
3. 本层不自行分析 OpenAPI、编写测试用例或解释测试结果；不绕过判断层直接调用执行能力。
4. 每次只处理一个目标。判断层选定一个执行能力后即结束本轮路由，不自动串联其他能力。
5. 用户同时提出多个独立目标时，先按判断层规则选定当前最主要、输入条件齐备的一个目标；其余目标只列为未处理项，不在本轮自动执行。

## 能力索引

- 判断：`intention-skills/judge-api-check/SKILL.md`
- 执行：`feature-skills/inspect-openapi/SKILL.md`
- 执行：`feature-skills/generate-api-tests/SKILL.md`
- 执行：`feature-skills/report-test-results/SKILL.md`
