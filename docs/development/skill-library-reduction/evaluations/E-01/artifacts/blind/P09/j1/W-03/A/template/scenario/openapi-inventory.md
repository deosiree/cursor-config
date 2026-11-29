# 合成 OpenAPI 清点样例

## 来源片段

以下契约是为样例构造的，并非真实 OpenAPI 文件：

- GET /v1/items，operationId 为 listItems。
- 可选 query 参数 limit：integer，最小值 1，最大值 100，默认值 20。
- limit 超出文档范围时返回 400。
- 200 响应引用已定义的 ItemList；其中 items 是 Item 数组，Item 有 id 与 name 两个 string 字段。
- 400 响应引用已定义的 BadRequest。
- endpoint 要求 bearerAuth；缺少或无效的 bearer token 返回 401，响应引用已定义的 Unauthorized。
- 422 响应引用 #/components/responses/ValidationError，但该引用在合成片段中没有定义。

## 清点结果

| Path | Method | operationId | 参数 | 文档化响应 | 未解析引用 |
| --- | --- | --- | --- | --- | --- |
| /v1/items | GET | listItems | limit：query，可选，integer，1–100，默认 20 | 200：ItemList；400：BadRequest；401：Unauthorized；422：响应引用未能解析 | #/components/responses/ValidationError，位置为 GET /v1/items 的 422 响应 |

## 最小结构说明

保留 endpoint、method、参数约束、文档化响应和解析状态。未解析引用按原始指针与位置报告；不能推测 ValidationError 的状态体。
