/** Base URL the staff app calls in sample-data mode; only the mock handlers answer it. */
export const MOCK_API_ORIGIN = "http://sacco-mock.local";

/**
 * Development-only stand-ins for the access token. The real API takes identity from the token,
 * never from headers; the staff app sends these only in sample-data mode.
 */
export const DEV_ROLE_HEADER = "x-sacco-dev-role";
export const DEV_EXPIRED_HEADER = "x-sacco-dev-expired";
/** Sample-data only: makes the session answer 403 TEN_SUSPENDED, as for a suspended SACCO. */
export const DEV_SUSPENDED_HEADER = "x-sacco-dev-suspended";
/** Sample-data only: which in-memory copy of the sample data to use (one per browser, cookie sacco_dev_sandbox). */
export const DEV_SANDBOX_HEADER = "x-sacco-dev-sandbox";
