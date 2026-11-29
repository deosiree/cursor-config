# Darwin 最终报告 · 推送草稿+revert…（HL-4）

> `mode`: optimize（逐轮单维）  
> `evalMode`: `dry_run`  
> `darwinIntegrationMode`: `huiyanSkills/darwin-skill`  
> 记录：[[git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/evals/results.tsv]] · [[git-skills/推送草稿+revert草稿，待审核结束再推送最终版本/evals/test-prompts.json]] · [[darwin-dry-run.md]]

## 轮次轨迹

| 轮次 | 维度 | 旧总分 | 新总分 | Δ | 判定 |
| --- | --- | ---: | ---: | ---: | --- |
| R0 baseline | — | — | 80.5 | — | baseline |
| R1 | 检查点设计 | 80.5 | 81.9 | +1.4 | keep |
| R2 | 实测表现 | 81.9 | 86.4 | +4.5 | keep |
| R3 | 指令具体性 | 86.4 | 88.2 | +1.8 | keep |
| R4 | 边界条件覆盖 | 88.2 | 88.7 | +0.5 | keep |

## 最终 8 维（R4 后）

总分 = Σ(维度分 × 权重) / 10。

| 维度 | 权重 | 分 | 加权 | 备注 |
| --- | ---: | ---: | ---: | --- |
| Frontmatter 质量 | 8 | 8.5 | 6.8 | 触发/反触发较全 |
| 工作流清晰度 | 15 | 8.5 | 12.8 | 三 phase 线性 |
| 边界条件覆盖 | 10 | 9.0 | 9.0 | R4 补联调/SHA 失联 |
| 检查点设计 | 7 | 9.0 | 6.3 | R1 父级总目录 |
| 指令具体性 | 15 | 9.2 | 13.8 | R3 输出样例 |
| 资源整合度 | 5 | 9.0 | 4.5 | 六件套 + Darwin 轨迹 |
| 整体架构 | 15 | 9.0 | 13.5 | intention/feature |
| 实测表现 | 25 | 8.8 | 22.0 | dry_run 6/6；无 full_test |
| **总分** | | | **88.7** | |

## dry_run 终态

| id | 结论 |
| --- | --- |
| P1-happy-full | pass |
| P2-publish-final | pass |
| P3-mis-force-push | pass |
| P4-boundary-multi-draft | pass |
| P5-missing-draft-sha | pass |
| P6-misroute-merge | pass |

## HL-4 拐点判定

| 信号 | 结果 |
| --- | :---: |
| 总分 ≥ 85/100 | ✅ 88.7 |
| 连续 2 轮提升 ≤ 3 分 | ✅ R3 +1.8、R4 +0.5 |
| 最低维度已追平次低维度 | ✅ 最低 Frontmatter/工作流 8.5；与次低实测 8.8 接近，无显著塌陷维 |
| 剩余优化涉及重构或高成本实测 | ✅ 下一跳主要是 **full_test** 或全面抬升 frontmatter/工作流文案（收益/成本比差） |

**结论：已达到 HL-4 拐点。**

## 最值得优化的剩余点（若仍要做）

| 排名 | 方向 | 预期收益 | 成本 | 是否建议现在做 |
| :---: | --- | :---: | :---: | --- |
| 1 | **full_test**：独立子 agent 对 6 条提示词做带/不带 skill A/B（真实 git 沙盒） | 实测维 +0.5~1.2（上限受权重影响约 +1~3 总分） | 高 | 否（环境成本主导） |
| 2 | 抬升 Frontmatter/工作流 8.5→9.x（子节点 description 再收紧） | +0.5~1.0 | 中（改多文件） | 否（锦上添花） |
| 3 | 新增「仅 push 草稿、审查交给人类、稍后召回」半自动旁路 | +0.3~0.8 | 中（新编排） | 否（扩大范围） |

## 建议

**建议收手。** 黄金路径（推草稿 / 临时分支审查 / revert+最终 / 缺 SHA / 误路由强推与 merge）已可投产；R3/R4 边际已降至 +1.8 / +0.5，继续改 SKILL.md 的收益低于引入 full_test 的成本，且最大缺口在实测环境而非流程文案。
