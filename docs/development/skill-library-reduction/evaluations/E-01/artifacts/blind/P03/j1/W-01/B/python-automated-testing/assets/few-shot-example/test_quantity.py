import pytest

from quantity import parse_quantity


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("0", 0),
        ("12", 12),
    ],
)
def test_accepts_non_negative_integer(raw, expected):
    assert parse_quantity(raw) == expected


@pytest.mark.parametrize("raw", ["1.5", "-1", "", "many", "NaN", "Infinity"])
def test_rejects_non_integer_or_negative_value(raw):
    with pytest.raises(ValueError):
        parse_quantity(raw)
