"use client";

import type { StaffComponents } from "@sacco/api-client";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { readEtag, unwrap } from "@/lib/query/api-problem";
import { useStaffApi } from "@/lib/query/use-staff-api";

export type TenantSettings = StaffComponents["schemas"]["TenantSettings"];
export type TenantSettingsInput = StaffComponents["schemas"]["TenantSettingsInput"];
export type PendingChange = StaffComponents["schemas"]["PendingChange"];
export type ChangeEntityType = StaffComponents["schemas"]["ChangeEntityType"];
export type AuditEntry = StaffComponents["schemas"]["AuditEntry"];

export const settingsKeys = {
  tenant: ["settings", "tenant"] as const,
  audit: (entityType: ChangeEntityType, entityId: string) => ["audit", entityType, entityId] as const,
};

export function useTenantSettings() {
  const api = useStaffApi();
  return useQuery({
    queryKey: settingsKeys.tenant,
    queryFn: async () => {
      const result = await api.GET("/api/v1/tenant-settings");
      return { settings: unwrap(result), etag: readEtag(result.response) };
    },
  });
}

/** The change history of one record, newest first, 20 at a time (cursor paging, docs/13 §5). */
export function useAuditFeed(entityType: ChangeEntityType, entityId: string, enabled: boolean) {
  const api = useStaffApi();
  return useInfiniteQuery({
    queryKey: settingsKeys.audit(entityType, entityId),
    enabled,
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(await api.GET("/api/v1/audit", { params: { query: { entityType, entityId, limit: 20, ...(pageParam ? { cursor: pageParam } : {}) } } })),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}
