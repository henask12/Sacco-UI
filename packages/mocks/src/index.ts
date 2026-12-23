import { approvalHandlers, auditHandler } from "./handlers/approvals";
import { expiredSessionGuard, notImplementedFallback } from "./handlers/guards";
import { sessionHandler } from "./handlers/session";
import { settingsAreaHandlers } from "./handlers/settings";
import { createSeed } from "./seed";

export { DEV_EXPIRED_HEADER, DEV_ROLE_HEADER, DEV_SANDBOX_HEADER, DEV_SUSPENDED_HEADER, MOCK_API_ORIGIN } from "./constants";
export { DEV_ROLES, DEV_ROLE_LIMITS, DEV_ROLE_PERMISSIONS, isDevRole, type DevRole } from "./dev-roles";
export { createSeed, type Seed } from "./seed";

/** All staff-surface handlers, in order: expiry guard, routes, then the not-implemented fallback. */
export function createStaffHandlers(options: { seed?: number; businessDate?: string } = {}) {
  const seed = createSeed(options.seed, options.businessDate);
  return [expiredSessionGuard, sessionHandler(seed), ...approvalHandlers(seed), auditHandler(seed), ...settingsAreaHandlers(seed), notImplementedFallback];
}
