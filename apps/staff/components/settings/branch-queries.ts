"use client";

import type { StaffComponents } from "@sacco/api-client";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { readEtag, unwrap } from "@/lib/query/api-problem";
import { useStaffApi } from "@/lib/query/use-staff-api";

export type BranchRecord = StaffComponents["schemas"]["BranchRecord"];
export type BranchInput = StaffComponents["schemas"]["BranchInput"];
export type RecordStatus = StaffComponents["schemas"]["RecordStatus"];

export interface BranchQuery {
  search?: string;
  status?: RecordStatus;
  page: number;
  pageSize: number;
}

export const branchKeys = {
  all: ["branches"] as const,
  list: (q: BranchQuery) => ["branches", "list", q] as const,
  detail: (id: string) => ["branches", "detail", id] as const,
};

export function useBranches(q: BranchQuery) {
  const api = useStaffApi();
  return useQuery({
    queryKey: branchKeys.list(q),
    queryFn: async () => unwrap(await api.GET("/api/v1/branches", { params: { query: q } })),
    placeholderData: keepPreviousData,
  });
}

export function useBranch(id: string) {
  const api = useStaffApi();
  return useQuery({
    queryKey: branchKeys.detail(id),
    queryFn: async () => {
      const result = await api.GET("/api/v1/branches/{id}", { params: { path: { id } } });
      return { branch: unwrap(result), etag: readEtag(result.response) };
    },
  });
}

/** Places for the branch address; each level loads once its parent is chosen. Labels come in the page's language. */
export function usePlaces(level: "regions" | "zones" | "woredas", parentId?: string) {
  const api = useStaffApi();
  return useQuery({
    queryKey: ["lookups", level, parentId ?? null],
    enabled: level === "regions" || !!parentId,
    staleTime: 10 * 60_000,
    queryFn: async () => {
      if (level === "regions") return unwrap(await api.GET("/api/v1/lookups/regions"));
      if (level === "zones") return unwrap(await api.GET("/api/v1/lookups/zones", { params: { query: { regionId: parentId! } } }));
      return unwrap(await api.GET("/api/v1/lookups/woredas", { params: { query: { zoneId: parentId! } } }));
    },
  });
}

export function useStaffLookup() {
  const api = useStaffApi();
  return useQuery({ queryKey: ["lookups", "staff"], staleTime: 5 * 60_000, queryFn: async () => unwrap(await api.GET("/api/v1/lookups/staff")) });
}
