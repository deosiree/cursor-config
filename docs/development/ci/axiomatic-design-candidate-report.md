# 公理设计：本次合并请求差异评估

## 目的

比较目标分支基线与 PR 候选版本中的显式 FR/DP 关系，生成本次改动的公理设计评估摘要和完整 Markdown 报告。该报告用于辅助审查，不作为必需合并状态。

## 触发与检查

- Workflow：`公理设计：本次合并请求差异评估`（`.github/workflows/axiomatic-design-candidate.yml`）
- 任务状态：`合并请求差异评估（仅报告）`
- 触发：目标分支为 `main` 的 PR。
- 执行命令：

```bash
npm run axiomatic:report -- --base "$BASE_SHA" --head "$CANDIDATE_SHA" --summary-file "$REPORT_PATH"
```

工作流使用 PR 基线提交和候选合入提交作为输入，在任务摘要中写出评估结论，并将完整 Markdown 报告归档为 Actions artifact。评估未发现关系变化时仍会生成报告；报告生成或归档失败会使该任务失败，但不改变 ruleset 的必需状态。

## 查看结果

在 PR **Checks** 中打开 **合并请求差异评估（仅报告）** 查看运行摘要；需要完整证据时，在对应 Actions 运行记录下载 `axiomatic-design-candidate` 开头的 artifact。失败时先查看生成报告或归档步骤的日志。
