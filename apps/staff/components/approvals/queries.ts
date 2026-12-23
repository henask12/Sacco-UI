"use client";

import type { StaffComponents } from "@sacco/api-client";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { readEtag, unwrap } from "@/lib/query/api-problem";
import { useStaffApi } from "@/lib/query/use-staff-api";

export type ChangeRequest = StaffComponents["schemas"]["ChangeRequest"];
export type ChangeRequestSummary = StaffComponents["schemas"]["ChangeRequestSummary"];
export type ChangeStatus = StaffComponents["schemas"]["ChangeStatus"];
export type ChangeEntityType = StaffComponents["schemas"]["ChangeEntityType"];
export type InboxView = "TO_DECIDE" | "MINE" | "ALL";
export type DecisionPath = "approve" | "reject" | "return";

export interface InboxQuery {
  view: InboxView;
  status?: ChangeStatus;
  entityType?: ChangeEntityType;
  page: number;
  pageSize: number;
  sort?: "submittedAt" | "-submittedAt";
}

export const approvalKeys = {
  all: ["approvals"] as const,
  list: (q: InboxQuery) => ["approvals", "list", q] as const,
  detail: (id: string) => ["approvals", "detail", id] as const,
};

export function useInbox(q: InboxQuery) {
  const api = useStaffApi();
  return useQuery({
    queryKey: approvalKeys.list(q),
    queryFn: async () => unwrap(await api.GET("/api/v1/approvals", { params: { query: q } })),
    placeholderData: keepPreviousData,
  });
}

export function useChangeRequest(id: string) {
  const api = useStaffApi();
  return useQuery({
    queryKey: approvalKeys.detail(id),
    queryFn: async () => {
      const result = await api.GET("/api/v1/approvals/{id}", { params: { path: { id } } });
      return { request: unwrap(result), etag: readEtag(result.response) };
    },
  });
}

/** Decides a change request. One Idempotency-Key per attempt; If-Match is the request's ETag. */
export function useDecision(id: string) {
  const api = useStaffApi();
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ decision, comment, etag }: { decision: DecisionPath; comment?: string; etag: string | null }) => {
      const path = `/api/v1/approvals/{id}/${decision}` as "/api/v1/approvals/{id}/approve";
      const headers: { "Idempotency-Key": string; "If-Match": string } = { "Idempotency-Key": crypto.randomUUID(), "If-Match": etag ?? "" };
      return unwrap(await api.POST(path, { params: { path: { id }, header: headers }, body: comment ? { comment } : {} }));
    },
    onSettled: () => client.invalidateQueries({ queryKey: approvalKeys.all }),
  });
}
