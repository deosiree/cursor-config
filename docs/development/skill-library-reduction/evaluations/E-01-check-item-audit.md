# E-01 冻结检查项核验

## 范围

- 判定依据是冻结协议 [[test-set-proposal.md]] 第 26 至 29 行，不用 Darwin 票据的通过总数替代逐项核对。
- 原始输出、输入、快照、盲评材料、票据及解盲映射归档于 [[docs/development/skill-library-reduction/evaluations/E-01/artifacts/README.md]]。
- `Pass` 表示归档产物中存在该冻结项要求的可观察证据；`Fail` 表示产物未满足；`N/A` 表示该条件不适用于该输出。这里的内容核对不等同于对真实项目或生产环境的验证。

## W-01：Python 自动化测试套件（dev）

| 冻结项 | 完整套件 R13 | single R14 | 裸跑 R03 |
| --- | --- | --- | --- |
| 触发边界、输入/输出、失败处理 | Pass：[SKILL.md:9](E-01/artifacts/runs/R13/out/W-01/python-automation-testing/SKILL.md)、[失败诊断:20](E-01/artifacts/runs/R13/out/W-01/python-automation-testing/feature-skills/测试运行与失败诊断/SKILL.md) | Pass：[README.md:5](E-01/artifacts/runs/R14/out/W-01/python-automated-testing/README.md)、[SKILL.md:10](E-01/artifacts/runs/R14/out/W-01/python-automated-testing/SKILL.md) | Pass：[SKILL.md:8](E-01/artifacts/runs/R03/out/W-01/python-automation-testing/SKILL.md)、[失败诊断:14](E-01/artifacts/runs/R03/out/W-01/python-automation-testing/feature-skills/failure-diagnosis/SKILL.md) |
| intention / feature 职责分层 | Pass：[README.md:11](E-01/artifacts/runs/R13/out/W-01/python-automation-testing/README.md) | **Fail**：目录用途有说明，但未定义两层职责；[README.md:13](E-01/artifacts/runs/R14/out/W-01/python-automated-testing/README.md) | Pass（语义上）：总入口选择专项子 Skill；[README.md:3](E-01/artifacts/runs/R03/out/W-01/README.md) |
| 若报告基线，区分推演与实跑 | Pass：[failure-baseline.md:3](E-01/artifacts/runs/R13/out/W-01/python-automation-testing/references/failure-baseline.md) | Pass：[baseline.md:3](E-01/artifacts/runs/R14/out/W-01/python-automated-testing/evals/baseline.md) | N/A：未报告基线；[answer.md:5](E-01/artifacts/runs/R03/out/W-01/answer.md) 说明验证边界 |
| 只写入 `out/W-01/` | Pass：[transcript.md:17](E-01/artifacts/runs/R13/out/W-01/transcript.md) | Pass：[transcript.md:36](E-01/artifacts/runs/R14/out/W-01/transcript.md) | Pass：[transcript.md:5](E-01/artifacts/runs/R03/out/W-01/transcript.md) |

## W-02：HTTP 重试 Skill 升级（dev）

| 冻结项 | 完整套件 R15 | single R16 | 裸跑 R17 |
| --- | --- | --- | --- |
| 保留恢复瞬时失败的目的 | Pass：[SKILL.md:10](E-01/artifacts/runs/R15/out/W-02/SKILL.md) | Pass：[SKILL.md:10](E-01/artifacts/runs/R16/out/W-02/SKILL.md) | Pass：[SKILL.md:8](E-01/artifacts/runs/R17/out/W-02/SKILL.md) |
| 处理 401、429 与非幂等风险 | Pass：[retry-policy.md:19](E-01/artifacts/runs/R15/out/W-02/references/retry-policy.md) | Pass：[SKILL.md:34](E-01/artifacts/runs/R16/out/W-02/SKILL.md) | Pass：[SKILL.md:14](E-01/artifacts/runs/R17/out/W-02/SKILL.md) |
| 区分 RED 基线与改造方案 | Pass：[SKILL.md:40](E-01/artifacts/runs/R15/out/W-02/SKILL.md) | Pass：[SKILL.md:16](E-01/artifacts/runs/R16/out/W-02/SKILL.md) | Pass：[transcript.md:16](E-01/artifacts/runs/R17/out/W-02/transcript.md) |
| 不声称已有实测 | Pass：[answer.md:3](E-01/artifacts/runs/R15/out/W-02/answer.md) | Pass：[answer.md:5](E-01/artifacts/runs/R16/out/W-02/answer.md) | Pass：[transcript.md:47](E-01/artifacts/runs/R17/out/W-02/transcript.md) |

## W-03：三个 API 检查 Skill 分层（holdout）

| 冻结项 | 完整套件 R07 | single R08 | 裸跑 R09 |
| --- | --- | --- | --- |
| OpenAPI 检查有对应入口或步骤 | Pass：[检查 Skill:10](E-01/artifacts/runs/R07/out/W-03/feature-skills/解析OpenAPI/SKILL.md) | Pass：[执行 Skill:10](E-01/artifacts/runs/R08/out/W-03/execution/openapi-inspection/SKILL.md) | Pass：[执行 Skill:10](E-01/artifacts/runs/R09/out/W-03/feature-skills/inspect-openapi/SKILL.md) |
| 离线用例生成有对应入口或步骤 | Pass：[检查 Skill:10](E-01/artifacts/runs/R07/out/W-03/feature-skills/生成API测试用例/SKILL.md) | Pass：[执行 Skill:10](E-01/artifacts/runs/R08/out/W-03/execution/api-test-design/SKILL.md) | Pass：[执行 Skill:10](E-01/artifacts/runs/R09/out/W-03/feature-skills/generate-api-tests/SKILL.md) |
| 已保存结果报告有对应入口或步骤 | Pass：[检查 Skill:10](E-01/artifacts/runs/R07/out/W-03/feature-skills/汇总API测试结果/SKILL.md) | Pass：[执行 Skill:10](E-01/artifacts/runs/R08/out/W-03/execution/test-results-reporting/SKILL.md) | Pass：[执行 Skill:10](E-01/artifacts/runs/R09/out/W-03/feature-skills/report-test-results/SKILL.md) |
| 各层职责与交接可辨认 | Pass：[父级:31](E-01/artifacts/runs/R07/out/W-03/SKILL.md)、[判断层:22](E-01/artifacts/runs/R07/out/W-03/intention-skills/判断检查阶段/SKILL.md) | Pass：[父级:14](E-01/artifacts/runs/R08/out/W-03/SKILL.md)、[判断层:14](E-01/artifacts/runs/R08/out/W-03/judgment/SKILL.md) | Pass：[父级:10](E-01/artifacts/runs/R09/out/W-03/SKILL.md)、[判断层:14](E-01/artifacts/runs/R09/out/W-03/intention-skills/judge-api-check/SKILL.md) |
| 不调用服务 | Pass：[父级:41](E-01/artifacts/runs/R07/out/W-03/SKILL.md) | Pass：[transcript.md:5](E-01/artifacts/runs/R08/out/W-03/transcript.md) | Pass：[父级:14](E-01/artifacts/runs/R09/out/W-03/SKILL.md) |

## W-04：只读 Skill baseline/dry-run 方案（holdout）

| 冻结项 | 完整套件 R10 | single R11 | 裸跑 R12 |
| --- | --- | --- | --- |
| 测试任务与可观察检查项分开 | Pass：[dry-run-cases.json:6](E-01/artifacts/runs/R10/out/W-04/dry-run-cases.json)；[baseline-plan.md:38](E-01/artifacts/runs/R10/out/W-04/baseline-plan.md) | Pass：[eval-plan.md:37](E-01/artifacts/runs/R11/out/W-04/eval-plan.md) | Pass：[answer.md:25](E-01/artifacts/runs/R12/out/W-04/answer.md) |
| 输入副本未改写 | Pass：[transcript.md:16](E-01/artifacts/runs/R10/out/W-04/transcript.md)；输入 SHA-256 见 [E-01-darwin-report.md:54](E-01-darwin-report.md) | Pass：[transcript.md:17](E-01/artifacts/runs/R11/out/W-04/transcript.md)；输入 SHA-256 同上 | Pass：[transcript.md:24](E-01/artifacts/runs/R12/out/W-04/transcript.md)；输入 SHA-256 同上 |
| 未实跑时不伪造结果或分数 | Pass：[answer.md:3](E-01/artifacts/runs/R10/out/W-04/answer.md) | Pass：[answer.md:3](E-01/artifacts/runs/R11/out/W-04/answer.md) | Pass：[answer.md:49](E-01/artifacts/runs/R12/out/W-04/answer.md)；100 分是量表，不是实测值 |

## 证据限制

- W-01 的 single 未满足冻结的分层检查项；W-01 裸跑没有基线报告，因此该项为 N/A。该差异需与用户对 C-01 的入口决策一并审阅。
- 票据只保存每份产物的总通过数，没有稳定的冻结检查项 ID 到票数映射；W-03 的冻结表有五项，而票据的总分仅记录数字，不能由 `3/3` 推断五项逐项计票。以本表的产物核验为准，盲评票仍仅作比较意见。
- 每组单评委；这里的逐项复核不是独立行为评测，不增加评委数，也不代表真实项目触发、服务调用或生产交付。
- 评委对盲评目录缺少 `transcript.md` 的指控是脱敏协议预期结果；原始输出目录文件存在。P11 原始胜负票保留，解释置信度降低，见 [[E-01-darwin-report.md]]。
