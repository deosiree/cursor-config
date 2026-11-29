RETRYABLE_STATUS_CODES = {408, 429, 500, 502, 503, 504}


def should_retry(status_code: int) -> bool:
    return status_code in RETRYABLE_STATUS_CODES

