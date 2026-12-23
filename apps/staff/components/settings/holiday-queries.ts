"use client";

import type { StaffComponents } from "@sacco/api-client";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { readEtag, unwrap } from "@/lib/query/api-problem";
import { useStaffApi } from "@/lib/query/use-staff-api";

export type Holiday = StaffComponents["schemas"]["Holiday"];
export type HolidayInput = StaffComponents["schemas"]["HolidayInput"];
export type HolidayRecurrence = StaffComponents["schemas"]["HolidayRecurrence"];

export const holidayKeys = {
  all: ["holidays"] as const,
  range: (from: string, to: string) => ["holidays", from, to] as const,
  one: (id: string) => ["holidays", "one", id] as const,
};

/** Holidays between two dates; a recurring holiday comes once per occurrence in the range (the API works them out). */
export function useHolidays(from: string, to: string) {
  const api = useStaffApi();
  return useQuery({
    queryKey: holidayKeys.range(from, to),
    queryFn: async () => unwrap(await api.GET("/api/v1/holidays", { params: { query: { from, to } } })),
    placeholderData: keepPreviousData,
  });
}

/** One holiday as stored, with its ETag for If-Match. */
export function useHoliday(id: string | null) {
  const api = useStaffApi();
  return useQuery({
    queryKey: holidayKeys.one(id ?? ""),
    enabled: id !== null,
    queryFn: async () => {
      const result = await api.GET("/api/v1/holidays/{id}", { params: { path: { id: id! } } });
      return { holiday: unwrap(result), etag: readEtag(result.response) };
    },
  });
}
