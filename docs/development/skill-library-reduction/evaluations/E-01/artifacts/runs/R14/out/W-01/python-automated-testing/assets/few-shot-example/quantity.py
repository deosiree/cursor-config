from decimal import Decimal, InvalidOperation


def parse_quantity(raw: str) -> int:
    try:
        value = Decimal(raw)
    except (InvalidOperation, TypeError, ValueError) as exc:
        raise ValueError("quantity must be a non-negative integer") from exc

    if not value.is_finite() or value < 0 or value != value.to_integral_value():
        raise ValueError("quantity must be a non-negative integer")

    return int(value)
