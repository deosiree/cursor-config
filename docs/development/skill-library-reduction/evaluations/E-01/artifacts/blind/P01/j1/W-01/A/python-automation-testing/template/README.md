# 人类可读模板

此目录是给维护者查看和复制的合成样例。agent 执行辅助清单位于 assets/，领域方法说明位于 references/。

## 选择

- mvp/：展示一个纯函数的最小可用测试，使用 Python 标准库 unittest。
- snapshot/：展示同一行为的参数化边界覆盖，假定项目已经使用 pytest。

两种样例都使用重试状态码判定函数。它们说明用例结构，不规定所有项目采用同一测试框架，也未在本次任务中执行。

## 使用示例

~~~text
参考 template/mvp/ 创建一个与项目现有 unittest 风格一致的最小测试；若项目已使用 pytest，则参考 template/snapshot/ 的参数化边界。
~~~

