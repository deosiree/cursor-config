# Python 自动化测试 Skill 套件

本套件用于规划、编写和诊断 Python 自动化测试。总入口负责识别任务并选择一个最匹配的子 Skill；子 Skill 分别覆盖 Python 测试实现、浏览器 UI、HTTP API 和失败诊断。

## 文件

- `python-automation-testing/SKILL.md`：总入口与路由规则。
- `python-automation-testing/feature-skills/pytest-implementation/SKILL.md`：pytest 与 Python 测试实现。
- `python-automation-testing/feature-skills/browser-ui-testing/SKILL.md`：浏览器端到端测试。
- `python-automation-testing/feature-skills/api-testing/SKILL.md`：HTTP API 与契约测试。
- `python-automation-testing/feature-skills/failure-diagnosis/SKILL.md`：测试失败与不稳定测试诊断。

## 使用边界

先检查目标项目的说明、依赖和既有测试写法，再按任务选择子 Skill。默认在隔离的本地或测试环境运行，不访问真实账号、生产服务或外部 API，不擅自引入测试框架或依赖。
