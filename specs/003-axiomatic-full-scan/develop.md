# #49 公理设计候选矩阵与差异报告

- [GitHub Issue #49](https://github.com/deosiree/cursor-config/issues/49) · [规格与验收](spec.md) · [PR #50](https://github.com/deosiree/cursor-config/pull/50)
- 已授权实现、验证、推送现有分支及更新 PR；交付至 HITL-2，待明确放行后再处理合并。
- 旧方案的报告以手写矩阵为输入，不能发现实现漂移；新版以 `写skill` 实际路由检验 FR5/DP5 的局部验收点。

## 实施工序

1. 从 Git 版本读取活动路由定义，提取调用边、文件行号和证据不足的位置。候选评估识别的路由形式与旧守卫不同，因此独立提取，旧守卫保持原样。
2. 把可定位的证据映射到路由验收点，比较矩阵与调用路径；逐项列出未评估的改动。
3. 在独立 PR workflow 读取合并前后的版本，生成摘要并归档完整报告；保留原静态检查。

路由证据提取和 CI 归档分别由 Codex `gpt-6-luna / max` 在隔离工作区实施；计划、集成与审查由 OpenCode `gpt-6.2-sol / high` 完成。

## 本地验收

- 基线 `a50703770a30c71c911344f8919ea375e3d6748c` 与隔离快照 `1be64c16d73b1daafb1481199389e81f48829e66` 之间仅变更 feature `主SKILL瘦身与下沉`。报告确认 `DP-I / FR-F` 从 `0` 到 `X`，列出双向依赖及 feature 第 35 行、intention `迁移-主skill改造为agent` 第 27 行的调用环。
- 恢复快照 `bd204f30480555ee9f0ffd1af444d7b91287493a` 与原基线比对无关系变化；与引入回派的版本比对显示 `X → 0`，无新增环。
- Node.js 22：`npm run test:axiomatic:report` 13 项通过，`npm run test:axiomatic` 23 项通过。静态门禁报告 12 条既有发现、0 条新增阻断；旧路由守卫报告 17 条边，结果通过。Issue PR Loop、多 Agent 和 PR Hygiene 的 16 项契约测试及 `npm run hygiene:check` 通过。
