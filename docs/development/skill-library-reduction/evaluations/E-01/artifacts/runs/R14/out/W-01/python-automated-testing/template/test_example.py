"""按项目现有测试框架和命名约定调整此模板。"""

import pytest


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        ("valid input", "expected result"),
    ],
)
def test_public_behavior_for_valid_input(value, expected):
    # Import and call the public interface under test.
    result = public_function(value)

    assert result == expected


def test_public_behavior_for_invalid_input():
    with pytest.raises(ValueError):
        public_function("invalid input")
