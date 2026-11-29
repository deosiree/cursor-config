---
name: 测试任务路由样例
description: 当需要判断 Python 测试请求应进入哪个执行节点时参考此样例。
---

# 示例输出：测试任务路由

- taskClassification：mixed
- evidence：请求同时包含新增 429 重试行为、测试用例和运行验证。
- selectedSkills：Python测试用例设计与实现 → 测试运行与失败诊断。
- 运行边界：先检查项目测试配置；不得调用真实外部 API。
- 未执行事项：本分流节点只选择路由，不运行测试。

