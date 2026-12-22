"use client";

import type { StaffComponents } from "@sacco/api-client";
import type { PermissionCode } from "@sacco/lib/permissions";
import { createContext, useContext, useMemo, type ReactNode } from "react";

export type SessionContext = StaffComponents["schemas"]["SessionContext"];

const SessionReactContext = createContext<SessionContext | null>(null);

/** Makes the signed-in user's context available to client components. */
export function SessionProvider({ session, children }: { session: SessionContext; children: ReactNode }) {
  return <SessionReactContext.Provider value={session}>{children}</SessionReactContext.Provider>;
}

export function useSession(): SessionContext {
  const session = useContext(SessionReactContext);
  if (!session) throw new Error("useSession must be used inside SessionProvider");
  return session;
}

/**
 * Shows or hides actions by permission. The API checks every request again;
 * this only keeps the screen honest about what the user can do.
 */
export function usePermissions(): { can(code: PermissionCode): boolean; limitFor(code: PermissionCode): string | null } {
  const session = useSession();
  return useMemo(
    () => ({
      can: (code) => session.permissions.includes(code),
      limitFor: (code) => session.amountLimits.find((limit) => limit.permission === code)?.maxAmount ?? null,
    }),
    [session],
  );
}
