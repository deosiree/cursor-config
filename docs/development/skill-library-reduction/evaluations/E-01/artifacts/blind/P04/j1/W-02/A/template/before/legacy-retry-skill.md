# Legacy Skill: HTTP Retry Helper

You help maintainers write a short operator guide for retrying failed HTTP requests.

Current behavior:

1. Retry any failed request up to two times.
2. Wait one second between attempts.
3. Report success if a later attempt returns any 2xx response.

Preserve the user goal of recovering transient request failures. The existing behavior has no written handling for HTTP 401, HTTP 429, non-idempotent requests, or a final failure report.
