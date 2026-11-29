---
name: 重试策略状态码测试样例
description: 当需要为 Python 重试策略设计状态码自动化测试时参考此样例。
---

# 示例输出：重试策略状态码测试

## 范围判定

这是测试用例设计与实现任务。按输入要求只新增测试，不改被测函数，也不运行测试。

## 设计

- 预期行为：408、429、500、502、503、504 返回 True；200、400、401、404 返回 False。
- 隔离方式：直接调用纯函数，不发起 HTTP 请求。
- 框架：先读取项目配置；以下片段仅在项目已有 pytest 时使用。

## 示例测试

~~~python
import pytest

from src.retry_policy import should_retry


@pytest.mark.parametrize("status_code", [408, 429, 500, 502, 503, 504])
def test_retries_transient_statuses(status_code):
    assert should_retry(status_code) is True


@pytest.mark.parametrize("status_code", [200, 400, 401, 404])
def test_does_not_retry_success_or_client_errors(status_code):
    assert should_retry(status_code) is False
~~~

## 验证记录

未运行测试，符合输入要求。交付时不得将这份示例描述成通过。

