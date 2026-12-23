/**
 * Stands in for @sacco/mocks and @sacco/mocks/node in builds without sample-data mode
 * (see next.config.ts), so the sample data can never be bundled into a production build.
 * Exports the same names; none of them works.
 */
export const MOCK_API_ORIGIN = "";
export const DEV_ROLE_HEADER = "x-sacco-dev-role";
export const DEV_EXPIRED_HEADER = "x-sacco-dev-expired";
export const DEV_SUSPENDED_HEADER = "x-sacco-dev-suspended";
export const DEV_SANDBOX_HEADER = "x-sacco-dev-sandbox";
export const DEV_ROLES: readonly string[] = [];

export function isDevRole(): boolean {
  return false;
}

export const mockServer = {
  listen(): never {
    throw new Error("Sample data is not part of this build. Build with NEXT_PUBLIC_API_MODE=mock to use it.");
  },
};
