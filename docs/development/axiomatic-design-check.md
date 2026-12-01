# 公理设计静态检查说明（Axiomatic Design Check）

本文档说明仓库中公理设计静态检查（Issue #38）的检查范围、规则定义、精确欠账 baseline 机制、本地执行方式与 CI 集成边界。

## 定位与校验边界（L1 静态校验）

本工具属于 **L1 静态结构与格式校验**，用于在提交和合并前自动拦截可机械判定的文本残留、目录空壳与设计矩阵格式问题。

> **重要边界声明**：通过本检查 **不证明** 目标方案在语义上满足 MIT 公理设计（独立性公理或信息公理）。
>
> 具体而言，本工具**不会**验证：
> - 功能需求（FR）与设计参数（DP）是否处于同一抽象层级，或 FR 是否真实对应用户目标；
> - 矩阵单元格中的 `X`、`0`、`?` 是否符合真实代码行为或设计依赖事实；
> - 矩阵是否为方阵、是否无耦合/可解耦、三角阵是否存在真实可执行的 DP 调整顺序；
> - 信息公理中的成功概率、设计范围或信息量计算是否成立。
>
> 上述公理语义与工程合理性仍需依赖公理设计分析流程与人工评审把关。

---

## 活跃 Skill 扫描范围

扫描范围以仓库根目录 [`README.md`](../../README.md) 中声明的 Skill 分类目录清单为权威来源。当前包含以下 18 个顶级 Skill 分类目录：

- 通用协作与复用：`agent-skills/`、`common-skills/`
- 开发与交付：`debug-or-review-skills/`、`dev-skills/`、`git-skills/`、`test-skills/`、`harness-skills/`、`IDE-skill/`
- 技术栈与项目领域：`go-skills/`、`vue-skills/`、`nebula-skills/`、`proj-skills/`、`translateTool-skills/`
- 文档、格式与内容：`html-skills/`、`md-skills/`、`role-skills/`、`system-skills/`
- 技能质量评估：`darwin-skill/`

### 扫描方式与排除范围

- **活跃 `SKILL.md` 全文扫描（退役短语规则）**：位于上述活跃 Skill 分类目录内的 `SKILL.md` 文件执行 6 个退役/迁移短语全文扫描；目录内 `assets/`、`template/`、`templates/`、`examples/`、`evals/`、`references/`、`node_modules/` 等非活跃样例或资料目录不计入活跃 Skill。
- **非活跃 Skill 排除（退役短语与 orphan shell 规则）**：仓库资料、工具配置与检查器自身目录不纳入活跃 Skill 与 orphan shell 扫描范围，包括但不限于：
  - `docs/`、`specs/`、`reports/`（历史审计、评估夹具、规格与说明文档）
  - `scripts/`（含检查器脚本与单元测试自身，防止检测规则字面量误报）
  - `.github/`、`.cursor/`、`.agents/`、`node_modules/`
- **`DP \ FR` 矩阵扫描范围**：覆盖活跃 `SKILL.md` 以及仓库内受 Git 追踪的非排除 Markdown 文档（如 `docs/`、`specs/`、`references/` 等），自动排除 `assets/`、`template/`、`examples/`、`evals/`、`fixtures/`、`__tests__/`、`artifacts/blind/`、`artifacts/snapshots/` 与围栏代码块内的示例表格。

---

## 检查规则

### 1. 退役与迁移残留短语清单

在活跃 `SKILL.md` 全文中扫描以下 **6 个**短语，用于拦截已退役、已迁移或已内化却仍以活跃入口形式残留的占位壳文档：

1. `已退役`
2. `已迁移`
3. `原套件定位`
4. `不再定义`
5. `承接原`
6. `已内化`

**处理建议**：
- 若该 Skill 已经下线或完全并入其他 Skill，请彻底删除该 Skill 目录及其所有 Git 追踪文件，不要保留过渡占位 `SKILL.md`。
- 若该 Skill 仍继续维护，请将其正文收敛为当前有效的独立职责描述，避免在活跃入口中保留混淆边界的旧迁移说明。

### 2. Orphan Shell（孤儿空壳目录）定义

**定义**：在活跃 Skill 扫描范围内，当某个 Skill 目录的入口文件 `SKILL.md` 已被删除（或不存在），但该目录或其子目录（例如 `assets/`、`references/`、`evals/`、`agents/`、`template/` 等）下仍然保留着被 Git 追踪（tracked）的文件时，该目录判定为 **orphan shell**。

- **判定依据**：检查器使用 `git ls-files` 获取当前仓库的 tracked file 清单。仅被 Git 追踪的残留文件会计入 orphan shell，本地未追踪的临时文件不会触发。
- **处理建议**：
  - 确认已移除的 Skill：一并清理该目录下所有残留的 tracked 文件，避免仓库中堆积无入口资产。
  - 仍需保留的 Skill：补回规范的 `SKILL.md` 入口文件。

### 3. `DP \ FR` Markdown 设计矩阵格式校验

仅当 Markdown 表格的表头首格在规范化（去除首尾空白及转义反斜杠规整）后等于 `DP \ FR`（源码中常写作 `DP \\ FR` 或 `DP \ FR`）时，才会触发矩阵格式校验；**普通 Markdown 表格不会触发本规则**。

**结构要求**：
- 支持标准 pipe 表格、可选首尾 pipe，以及单元格内的转义竖线（`\|`）。
- 表格必须包含：表头行（header）、分隔行（separator），以及 **至少 1 行 DP 数据行**（`>= 1` DP data row）。
- 表头行、分隔行与每一行 DP 数据行的**列数必须完全一致**。

**单元格取值要求**：
- 每个 DP 行对应的 FR 交叉单元格在 `trim` 去除首尾空白后，**仅允许以下三个符号之一**：
  - `X`：调整该 DP 会影响该 FR
  - `0`：已确认调整该 DP 对该 FR 无影响
  - `?`：关系未知或证据不足（禁止留空，也不得用 `0` 掩盖未知）
- 出现空白格、非 `X`/`0`/`?` 字符、列数不齐或缺少 DP 数据行时，检查器会定位到具体的结构行或单元格并给出修复建议。
- 本规则仅校验表格结构与单元格符号格式，**不评价**矩阵是否耦合或是否符合公理语义。

**合法示例**：

```markdown
| DP \\ FR | FR-01 | FR-02 |
| --- | --- | --- |
| DP-01 | X | 0 |
| DP-02 | ? | X |
```

**常见非法示例**：
- 交叉单元格留空（例如 `| DP-01 | X |  |`）或写入 `是`、`否`、`N/A`、`-` 等非 `X`/`0`/`?` 标记；
- 只有表头和分隔行，缺少 DP 数据行；
- 某一行多出或缺少列，导致与表头列数不一致。

---

## 精确欠账 Baseline 机制（只减不增）

为了在不阻塞既有历史存量治理的前提下杜绝新增违规，检查器引入精确欠账 baseline 文件：

- **Baseline 文件路径**：`.github/axiomatic-design-baseline.json`
- **稳定 Finding ID**：每条 finding 的唯一标识**不依赖行号**，因此同一文件其他位置的增删行不会导致既有欠账发生漂移或误报。
- **精确子集语义（只减不增）**：
  - baseline 记录的是**允许存在的既有欠账集合（上限）**，而不是简单的数量阈值。
  - 校验通过的充分必要条件是：**当前扫描出的全部 findings 必须是 baseline 集合的子集**。
  - **新增任意一条不在 baseline 中的 finding 即判定失败**——即使你在同一 PR 中顺手修复了另一条旧欠账、使总违规数不变或下降，新增违规仍会导致失败（防止“拆东墙补西墙”）。
  - **既有欠账被修复后自动收敛**：当 baseline 中的某条问题被解决后，当前扫描不再出现该 finding，检查直接通过（不要求为通过而同步改 baseline）；维护者可按需运行 `node scripts/axiomatic-design-check.mjs --update-baseline` 收紧 baseline，保证历史欠账单调递减。
  - 禁止通过向 baseline 追加新违规来绕过检查门禁。

---

## 本地运行命令

本检查基于 Node.js 内置能力与 `node:test` 运行，不依赖额外第三方运行时包（推荐 Node.js 22）。

```bash
# 1. 运行检查器与矩阵解析器单元测试
npm run test:axiomatic

# 2. 运行公理设计静态检查（按精确 baseline 校验）
npm run axiomatic:check
```

等价的底层命令如下：

```bash
node --test scripts/axiomatic-design-check.test.mjs scripts/axiomatic-design-matrix.test.mjs
node scripts/axiomatic-design-check.mjs
```

---

## CI 集成

仓库通过 [`.github/workflows/axiomatic-design-check.yml`](../../.github/workflows/axiomatic-design-check.yml) 在 GitHub Actions 中自动执行本检查：

- **触发条件**：
  - `pull_request`（目标分支：`main`）
  - `push`（分支：`main`）
- **权限**：最小权限 `permissions: contents: read`
- **运行环境**：`ubuntu-latest` + Node.js 22（`actions/checkout@v7`、`actions/setup-node@v7`）
- **执行步骤**：
  1. `npm run test:axiomatic`
  2. `npm run axiomatic:check`
- **诊断输出**：失败时在终端与 GitHub Actions 中输出可定位的修复建议、Annotation 与 Job Summary，并控制摘录长度，避免泄露超长原文。

## PR 候选矩阵与差异报告（#49）

从 PR 的 **Checks → Axiomatic Design Candidate Report (informational) → Details** 进入本次 Actions，点击 **Summary** 里的「下载完整 Markdown 报告」，或从 **Artifacts** 下载。报告基线是 PR 事件记录的目标分支 SHA，候选是 GitHub 为本次 PR 生成的合并提交；两版 SHA 均写入报告。

```bash
# 在仓库根目录比较两个已存在的 Git 版本（需包含目标提交）
npm run axiomatic:report -- --base origin/main --head HEAD --summary-file axiomatic-candidate.md
npm run test:axiomatic:report
```

不传 `--summary-file` 时输出到终端。命令读取 Git 提交内容，不使用工作区里未提交的文件。若本地也要复现合入效果，将 `--head` 指向与该基线合并后的提交。

首版覆盖 `写skill` 的根入口、意图层和功能层派发，是[已确认 FR5/DP5](skill-library-reduction/design-matrix.md) 的局部评估。报告用两版职责和路由定义生成矩阵，给出变化单元格、调用文件及行号、回派环和修复建议。`X` 有影响证据，`0` 表示在已覆盖的派发中核对未发现该依赖，`?` 表示证据不足；未建模或不能映射的改动单列为「未评估」。

矩阵按 DP 行、FR 列排列。已知下三角从最下方 DP 向上调整，上三角从最上方开始；有 `?` 时不判定确定性解耦。分层关系和具体调用环分别显示，报告不代表实际执行过 Skill。

首版按行识别派发；将指令与目标拆在不同行时，无法合并为一条调用证据。发生这类未能映射的改动时，查看「证据不足与未评估」。

关系变化与新增耦合只记入候选报告。生成或归档失败会让该检查失败，摘要标记「评估未完成」。既有静态检查仍独立按精确 baseline 判定新增问题。
