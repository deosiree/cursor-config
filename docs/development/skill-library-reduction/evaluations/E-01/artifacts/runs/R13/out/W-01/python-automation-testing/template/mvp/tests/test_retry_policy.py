import unittest

from src.retry_policy import should_retry


class RetryPolicyTests(unittest.TestCase):
    def test_retries_service_unavailable(self):
        self.assertTrue(should_retry(503))

    def test_does_not_retry_bad_request(self):
        self.assertFalse(should_retry(400))


if __name__ == "__main__":
    unittest.main()

