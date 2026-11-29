import pytest

from src.retry_policy import should_retry


@pytest.mark.parametrize("status_code", [408, 429, 500, 502, 503, 504])
def test_retries_transient_statuses(status_code):
    assert should_retry(status_code) is True


@pytest.mark.parametrize("status_code", [200, 400, 401, 404])
def test_does_not_retry_success_or_client_errors(status_code):
    assert should_retry(status_code) is False


def test_status_not_in_retry_set_is_not_retried():
    assert should_retry(599) is False

