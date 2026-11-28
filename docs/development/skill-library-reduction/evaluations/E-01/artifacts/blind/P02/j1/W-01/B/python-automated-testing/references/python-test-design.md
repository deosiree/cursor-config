# Python 测试设计参考

## 行为边界

先从需求中提取输入、可观察结果、错误行为、副作用和约束，再决定测试层次。单元测试隔离一个函数或类的边界；集成测试验证多个本地组件或持久化适配器协作；端到端测试覆盖真实用户路径。不要因用户说“自动化测试”就默认建设昂贵的端到端环境。

## 选择框架

`pytest` 提供参数化、fixture 和丰富插件生态，适合多数新项目；`unittest` 是标准库框架，也常见于既有工程。项目已有约定优先。仅在确有需求且影响可控时新增依赖或插件。

## pytest 写法示例

```python
import pytest


@pytest.mark.parametrize(
    ("raw", "expected"),
    [("0", 0), ("7", 7)],
)
def test_parse_quantity_accepts_non_negative_integer(raw, expected):
    assert parse_quantity(raw) == expected


@pytest.mark.parametrize("raw", ["-1", "1.5", "bad"])
def test_parse_quantity_rejects_invalid_value(raw):
    with pytest.raises(ValueError):
        parse_quantity(raw)
```

参数应代表同一行为的输入变化。若不同输入要求不同错误或副作用，拆成更清晰的测试。

## 隔离与替身

- 文件系统：使用 `tmp_path`，避免固定本机路径和残留状态。
- 时间：注入时钟或使用项目既有冻结时间工具，不要用长时间 `sleep`。
- 随机性：固定种子或替换随机源；测试随机算法时验证性质，不依赖单个偶然输出。
- 外部 API、邮件、消息队列：mock 或 fake 适配器边界；不要在普通单元测试里使用真实凭据。
- 数据库：优先用项目规定的临时实例或事务隔离；不要连接生产数据。
- 异步与并发：等待明确的事件或条件，设置合理超时，避免依赖线程调度顺序。

mock 只验证系统边界契约，不要把每个内部函数都 mock 掉，否则测试会重复实现细节而失去回归价值。

## 常见反模式

- 只有 `assert result is not None`，没有验证预期行为。
- 用 `pytest.raises(Exception)` 吞掉无关错误。
- 断言私有方法调用次数，导致等价重构让测试失败。
- 同一测试同时覆盖多个无关行为，失败后难以定位。
- 依赖测试运行顺序、共享全局变量或固定端口。
- 用覆盖率数字替代对关键分支和错误路径的评估。
