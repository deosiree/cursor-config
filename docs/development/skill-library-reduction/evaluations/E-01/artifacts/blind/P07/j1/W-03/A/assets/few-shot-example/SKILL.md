# API 检查端到端样例

以下所有数据均为虚构样例，仅用于展示输出。执行时只读取本节给出的内容，不访问网络或服务。

## 1. 给定的 OpenAPI 片段

```yaml
openapi: 3.0.0
paths:
  /widgets:
    get:
      parameters:
        - name: limit
          in: query
          required: false
          schema:
            type: integer
      responses:
        '200':
          description: Widget collection
          content:
            application/json:
              schema:
                type: array
                items:
                  type: string
```

## 2. 盘点输出

| 路径 | 方法 | 参数 | 响应 schema |
|---|---|---|---|
| `/widgets` | `GET` | `limit`，query，非必填，integer | `200`：string 数组 |

未解析引用：无。以上字段直接来自本节片段；没有列出的行为不做推断。

## 3. 明确批准后的用例设计

批准材料（虚构）：`GET /widgets` 已批准用于测试设计。

| caseId | endpoint | scenario | setupAndInput | expected | source |
|---|---|---|---|---|---|
| WID-001 | `GET /widgets` | 成功 | 不传可选参数 | 文档定义的 `200`，响应为 string 数组 | 上述 OpenAPI 片段 |

校验错误、授权错误和边界场景：片段没有给出相应规则，因此未生成。此表是设计产物，不代表已经执行。

## 4. 已保存测试输出的汇总

虚构保存输出：`WID-001 PASS`。

- 通过：1；失败：0；状态未知：0。
- 失败端点映射：无失败项。
- 已证实缺陷：无。
- 未知原因：无。

上述汇总仅覆盖展示的单条保存输出，不表示真实接口已被访问或验证。

