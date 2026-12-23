"use client";

import type { StaffComponents } from "@sacco/api-client";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { readEtag, unwrap } from "@/lib/query/api-problem";
import { useStaffApi } from "@/lib/query/use-staff-api";

import type { ReferenceListCode } from "./reference-list-codes";

export { listFromSlug, listSlug, REFERENCE_LISTS, type ReferenceListCode } from "./reference-list-codes";
export type ReferenceItem = StaffComponents["schemas"]["ReferenceItem"];
export type ReferenceItemInput = StaffComponents["schemas"]["ReferenceItemInput"];

export const referenceKeys = {
  all: ["reference-items"] as const,
  list: (list: ReferenceListCode, page: number, pageSize: number) => ["reference-items", list, page, pageSize] as const,
  item: (list: ReferenceListCode, id: string) => ["reference-items", list, "item", id] as const,
};

export function useReferenceItems(list: ReferenceListCode, page: number, pageSize: number) {
  const api = useStaffApi();
  return useQuery({
    queryKey: referenceKeys.list(list, page, pageSize),
    queryFn: async () => unwrap(await api.GET("/api/v1/reference-lists/{list}/items", { params: { path: { list }, query: { page, pageSize } } })),
    placeholderData: keepPreviousData,
  });
}

/** One item with its ETag, read when an edit opens (the list does not carry ETags). */
export function useReferenceItem(list: ReferenceListCode, id: string | null) {
  const api = useStaffApi();
  return useQuery({
    queryKey: referenceKeys.item(list, id ?? ""),
    enabled: id !== null,
    queryFn: async () => {
      const result = await api.GET("/api/v1/reference-lists/{list}/items/{id}", { params: { path: { list, id: id! } } });
      return { item: unwrap(result), etag: readEtag(result.response) };
    },
  });
}
