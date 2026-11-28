---
name: 重试状态码用例设计样例
description: 当需要为 Python 重试状态码行为设计边界测试时参考此样例。
---

# 示例输出：重试状态码测试

## 假设

目标函数接受整数状态码并返回布尔值；项目已使用 pytest。若真实接口不同，先按代码调整导入和输入，不改变规则预期。

## 覆盖

- 408、429、500、502、503、504 应返回 True。
- 200、400、401、404 应返回 False。

## 测试片段

~~~python
import pytest

from src.retry_policy import should_retry


@pytest.mark.parametrize("code", [408, 429, 500, 502, 503, 504])
def test_retryable_statuses(code):
    assert should_retry(code) is True


@pytest.mark.parametrize("code", [200, 400, 401, 404])
def test_non_retryable_statuses(code):
    assert should_retry(code) is False
~~~

## 结果说明

按输入只设计测试，未执行；不能报告为通过。

