# API 检查 Skill 套件

本套件把三项 API 检查能力组织为“父级路由 → 阶段判断 → 单项执行”。采用本地中文 frontmatter 模式。

## 路由结构

| 层级 | Skill | 职责 |
|---|---|---|
| 父级 | `SKILL.md` | 识别 API 检查请求，并交给阶段判断层 |
| 判断层 | `intention-skills/判断检查阶段/SKILL.md` | 根据用户意图和已有材料选择最少必要的执行步骤 |
| 执行层 | `feature-skills/解析OpenAPI/SKILL.md` | 从 OpenAPI 文件盘点端点、方法、参数和响应 schema |
| 执行层 | `feature-skills/生成API测试用例/SKILL.md` | 仅根据已批准的端点清单设计测试用例 |
| 执行层 | `feature-skills/汇总API测试结果/SKILL.md` | 汇总已保存的测试输出并区分已证实缺陷与未知原因 |

## 使用方式

```text
使用 API 检查套件检查给定的 OpenAPI 文件；先列出端点和未解析引用，暂不生成测试。
```

当用户提供已批准端点清单时，可继续生成用例；当用户提供保存的测试输出时，汇总结果。没有明确批准的端点清单时，不生成测试。任何步骤都不得向真实服务发送请求。

## 交付结构

- `SKILL.md`：父级路由入口。
- `intention-skills/`：阶段判断。
- `feature-skills/`：三项具体执行能力。
- `template/before/` 与 `template/after/`：原平铺形态及拆分后的示例。
- `assets/`：Agent 可按需读取的 frontmatter、few-shot 和验收清单。
- `references/`：RED / GREEN / REFACTOR 的设计依据。
- `evals/evals.json`：应触发、边界触发及不应触发用例。

