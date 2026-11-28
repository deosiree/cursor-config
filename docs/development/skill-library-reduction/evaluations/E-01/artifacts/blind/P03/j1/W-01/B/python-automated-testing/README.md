# Python 自动化测试 Skill

本套件帮助 agent 在 Python 项目中按 `RED -> GREEN -> REFACTOR` 编写、修复和维护自动化测试。它适用于新增行为、缺陷回归、测试失败诊断，以及 pytest 或 unittest 测试维护。

## 使用边界

- 优先沿用目标项目已经采用的测试框架、命令和目录约定；新项目默认建议 pytest。
- 测试应验证使用者可观察到的行为，不应把实现细节当成契约。
- 默认不访问真实账号、网络服务或外部 API；在边界处用替身隔离外部依赖。
- 纯 Python 语法讲解、只要求手工验收的任务、与测试无关的普通代码改动，不触发本 Skill。
- 本 Skill 不替代产品验收、浏览器验收或生产环境核实。

## 目录结构

| 路径 | 用途 |
| --- | --- |
| `SKILL.md` | Agent 每次激活时遵守的触发条件、流程和边界 |
| `template/` | 人类评审和仿写用的任务记录与测试模块模板 |
| `assets/` | Agent 按需使用的 frontmatter、检查清单和完整示例 |
| `references/` | 测试设计和 Skill 编写方法的详细说明 |
| `evals/` | 触发用例、输出验收点和编写前的 RED 基线 |

本 Skill 采用**本地中文模式**：frontmatter 的 `name` 和 `description` 均为中文。`assets/`、`template/` 是本套件的组织约定，并非通用 Agent Skills 规范强制的目录。

## 输入与产出

输入至少要能定位 Python 项目，并说明要覆盖的行为或失败现象。已有项目时先检查其测试框架和运行入口；如果信息不足但不会改变结果，采用现有约定并在交付中标明假设。行为存在实质歧义时，先说明受影响的断言和假设。

产出通常包含聚焦的测试改动、必要的最小代码修复，以及实际执行过的命令和结果。只要求测试、或不允许改业务代码时，遵守该范围，不擅自扩大改动。

## 使用示例

```text
请为订单数量校验补一条回归测试：小数数量必须报错；先确认项目现有测试框架，运行聚焦测试后再决定是否需要改实现。
```

```text
pytest 中这条参数化测试在 CI 失败，请查明是断言、夹具还是环境问题，并说明你实际运行的验证命令。
```

## 验收

检查 [SKILL.md](SKILL.md) 中的 RED、GREEN、REFACTOR 流程；按 [evals/evals.json](evals/evals.json) 的正反例判断触发边界；使用 [assets/skill-output-checklist.md](assets/skill-output-checklist.md) 检查一次完整产出。具体测试设计见 [references/python-test-design.md](references/python-test-design.md)。
