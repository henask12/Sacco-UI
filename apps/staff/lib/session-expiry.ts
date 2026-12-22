import type { Middleware } from "@sacco/api-client";

/** Calls onExpired when any API answer is 401, so every page and every call handles an expired session. */
export function sessionExpiryMiddleware(onExpired: () => void | Promise<void>): Middleware {
  return {
    async onResponse({ response }) {
      if (response.status === 401) await onExpired();
      return undefined;
    },
  };
}
