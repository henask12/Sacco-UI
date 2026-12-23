"use client";

import type { TableState } from "@sacco/ui/sacco/data-table";
import { useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";

/** Reads list state (page, page size, sort and the named filters) from the URL. */
export function tableStateFromParams(params: URLSearchParams, defaults: TableState, filterKeys: readonly string[]): TableState {
  const number = (name: string, fallback: number | undefined) => {
    const n = Number(params.get(name));
    return Number.isInteger(n) && n > 0 ? n : fallback;
  };
  const filters: Record<string, string> = { ...defaults.filters };
  for (const key of filterKeys) {
    const value = params.get(key);
    if (value) filters[key] = value;
  }
  return {
    pageSize: Math.min(200, number("pageSize", defaults.pageSize) ?? defaults.pageSize),
    page: number("page", defaults.page),
    sort: params.get("sort") ?? defaults.sort,
    filters,
  };
}

/** Writes list state to URL parameters, leaving out values equal to the defaults. */
export function paramsFromTableState(state: TableState, defaults: TableState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.page && state.page !== (defaults.page ?? 1)) params.set("page", String(state.page));
  if (state.pageSize !== defaults.pageSize) params.set("pageSize", String(state.pageSize));
  if (state.sort && state.sort !== defaults.sort) params.set("sort", state.sort);
  for (const [key, value] of Object.entries(state.filters)) if (value && value !== defaults.filters[key]) params.set(key, value);
  return params;
}

/** List state kept in the URL, so links, reloads and the language switch keep the same view. */
export function useTableUrlState(defaults: TableState, filterKeys: readonly string[]): [TableState, (next: TableState) => void] {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const state = useMemo(() => tableStateFromParams(new URLSearchParams(params.toString()), defaults, filterKeys), [params, defaults, filterKeys]);
  const setState = useCallback(
    (next: TableState) => {
      const query = paramsFromTableState(next, defaults).toString();
      router.replace(query ? `${pathname}?${query}` : pathname);
    },
    [router, pathname, defaults],
  );
  return [state, setState];
}
