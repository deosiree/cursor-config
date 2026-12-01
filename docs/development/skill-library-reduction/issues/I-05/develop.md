# Develop Plan：I-05 / 共享入口 Fan-in

## 状态与锚点

- 状态：`completed`
- Goal：[[../../goal.md]]（baseline `1`）
- 图谱：[[../../issue-graph.md]]
- Goal 验收 ID：`G-05, G-06`
- 前置依赖：I-04 所有局部工作树已审核并合入

## 输入、输出与环境

- 输入：I-04 实际变更清单、保留技能映射、十份 inventory 和最终矩阵草案。
- 输出：更新后的共享发现入口、路由、登记和链接。
- 执行角色：主协调者单写者。

## 文件边界与接口

- 允许修改：`README.md`、`agents.md`、`.gitmodules`、共享路由/索引文件及 I-04 指定的父级入口。
- 禁止：并行 worker 写同一共享入口；清理翻译样例或数据；扩展到未在候选表中的技能正文。

## 实施步骤

| Node | 改动 | 验收条件 | 验证方法 | 状态 |
| --- | --- | --- | --- | --- |
| F-01 | 汇总并核对局部变更 | 输入变更均已归属且可用 | 对照 I-04 所有权清单；C-13 单独授权范围已补入 | `done` |
| F-02 | 单写者更新共享文档和登记 | 仅保留有效入口 | 根入口、周报路由、子模块登记及索引静态复核 | `done` |
| F-03 | 核对剩余翻译资料并披露 C-06 例外 | 57 个其他资料路径与 Git blob 保留情况可追溯；旧目录 5 个 Excel 样本的删除例外明确 | 相对 `main@4eae3db` 的资料路径与 Git blob 记录，并对照 PR #37 差异 | `done_with_G-06_exception` |

## 验收与交付物

- [x] 所有有效入口、父子关系和模块登记与当前文件系统一致。
- [x] 所有指向已删除路径的引用已移除或改为有效目标。
- [x] 翻译目录中抽样及候选资料的路径和内容没有删除或移动。
- [x] Fan-in 只由单一协调者执行。

## 验证记录

共享入口 Fan-in 已由协调者单写完成。目标克隆中的静态路由复核确认周报使用官方 Skill/MVP 优先、OpenCLI/内置浏览器回退；被 C-13 删除的是 `feishu2md` 专用入口包，通用 OpenCLI 下载 Skill 仍存在并由有效路径引用。详细终态证据见 [[../../evaluations/static-reference-audit.md]] 和 [[../../final-audit.md]]。

2026-11-29 历史运行 `python scripts/check-markdown-references.py`：当时枚举 9,635 条仓库路径并扫描 2,901 份 Markdown，报告错误计数为 0。该结果仅代表当时的扫描快照，不代表后续主线或当前附件引用状态。另运行 `node scripts/check-skill-inventory-coverage.mjs`，733 条冻结路径在十片中各出现一次。

2026-12-01 的 I-06 复验运行 `python -B scripts/check-markdown-references.py`：当前快照枚举 6,287 条仓库路径、扫描 2,883 份 Markdown；发现 203 个缺失本地图片目标，均来自企业版说明书副本的 `Attachments/*.png`，其他错误类别均为 0。该目录 README 明确说明图片不随 Skill 副本打包；因此此项列入 G-05 限制，不在 I-05 入口/路由写集内复制图片或改写手册。

F-03 的项目级 G-06 例外：PR #37 按用户对 C-06 的明确选择删除旧 `agent-skills/translate/` 全目录；5 个 Excel 样本未保留。核对记录中的 57 个其他翻译资料路径和 Git blob 仍保留。I-05 未改动这些资料，但原 Goal 的“全部保留”条件没有完全达到。
