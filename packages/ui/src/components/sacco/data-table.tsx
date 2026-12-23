"use client";

import { createColumnHelper, tableFeatures, useTable, type RowData } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useMemo, type ReactNode } from "react";
import { cn } from "../../lib/utils";

/**
 * Server-driven table state (docs/13 §5): sorting, paging and filtering happen on the API.
 * sort is a field name, prefixed with "-" for descending ("-balance").
 * Admin tables use page (from 1) with totalCount; feeds use cursor (docs/13 §6).
 */
export interface TableState {
  sort?: string;
  pageSize: number;
  page?: number;
  cursor?: string;
  filters: Record<string, string>;
}

/** How the API pages this table: by page number with a total (admin tables), or by cursor (feeds). */
export type DataTablePaging =
  | { mode: "page"; totalCount: number }
  | { mode: "cursor"; nextCursor?: string; previousCursor?: string };

/** A column as screens describe it; DataTable maps it onto TanStack Table. */
export interface DataTableColumn<T extends RowData> {
  /** Also the API sort field when sortable. */
  id: string;
  header: string;
  cell(row: T): ReactNode;
  /** Money and counts are right-aligned. */
  align?: "left" | "right";
  sortable?: boolean;
}

export interface DataTableProps<T extends RowData> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowId(row: T): string;
  state: TableState;
  onStateChange(state: TableState): void;
  /** Defaults to cursor paging with no further pages. */
  paging?: DataTablePaging;
  /** Shown when there are no rows and nothing is loading. */
  empty: ReactNode;
  loading?: boolean;
  /** Left side of the paging bar, e.g. "Showing 1 to 25 of 1,284". */
  summary?: ReactNode;
  onRowClick?(row: T): void;
  labels?: { previous: string; next: string; pageOf?(page: number, pages: number): string };
  caption?: string;
}

const features = tableFeatures({});

function nextSort(current: string | undefined, id: string): string {
  if (current === id) return `-${id}`;
  return id;
}

export function DataTable<T extends RowData>({
  columns,
  rows,
  getRowId,
  state,
  onStateChange,
  paging = { mode: "cursor" },
  empty,
  loading = false,
  summary,
  onRowClick,
  labels = { previous: "Previous", next: "Next" },
  caption,
}: DataTableProps<T>) {
  const tanstackColumns = useMemo(() => {
    const helper = createColumnHelper<typeof features, T>();
    return columns.map((c) => helper.display({ id: c.id, header: c.header, cell: ({ row }) => c.cell(row.original) }));
  }, [columns]);
  const table = useTable({ features, columns: tanstackColumns, data: rows, getRowId: (row: T) => getRowId(row) });
  const byId = useMemo(() => new Map(columns.map((c) => [c.id, c])), [columns]);

  const page = state.page ?? 1;
  const pages = paging.mode === "page" ? Math.max(1, Math.ceil(paging.totalCount / state.pageSize)) : 0;
  const pager =
    paging.mode === "page"
      ? {
          previous: page > 1 ? () => onStateChange({ ...state, page: page - 1 }) : undefined,
          next: page < pages ? () => onStateChange({ ...state, page: page + 1 }) : undefined,
        }
      : {
          previous: paging.previousCursor ? () => onStateChange({ ...state, cursor: paging.previousCursor }) : undefined,
          next: paging.nextCursor ? () => onStateChange({ ...state, cursor: paging.nextCursor }) : undefined,
        };
  const pageOf = labels.pageOf ?? ((p: number, n: number) => `Page ${p} of ${n}`);

  return (
    <div data-slot="data-table" className="flex w-full min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card">
      {/* relative: screen-reader-only text in cells (position: absolute) stays inside the scroll box instead of widening the page. */}
      <div data-slot="data-table-scroll" className="relative w-full min-w-0 overflow-x-auto">
        <table aria-busy={loading} className="w-full border-collapse text-sm">
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const column = byId.get(header.column.id)!;
                  const direction = state.sort === column.id ? "ascending" : state.sort === `-${column.id}` ? "descending" : "none";
                  const Icon = direction === "ascending" ? ArrowUp : direction === "descending" ? ArrowDown : ArrowUpDown;
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={column.sortable ? direction : undefined}
                      className={cn("h-9 whitespace-nowrap bg-muted px-3 text-xs font-semibold text-muted-foreground", column.align === "right" ? "text-right" : "text-left")}
                    >
                      {column.sortable ? (
                        <button
                          type="button"
                          onClick={() =>
                            onStateChange({ ...state, cursor: undefined, ...(paging.mode === "page" ? { page: 1 } : {}), sort: nextSort(state.sort, column.id) })
                          }
                          className={cn("inline-flex items-center gap-1 hover:text-foreground", column.align === "right" && "flex-row-reverse")}
                        >
                          {column.header}
                          <Icon aria-hidden className="size-3" />
                        </button>
                      ) : (
                        column.header
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 5 }, (_, i) => (
                  <tr key={`skeleton-${i}`} className="border-t border-border">
                    {columns.map((c) => (
                      <td key={c.id} className="h-10 px-3">
                        <span className="block h-3 w-24 max-w-full animate-pulse rounded-sm bg-muted" />
                      </td>
                    ))}
                  </tr>
                ))
              : table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                    className={cn("border-t border-border", onRowClick && "cursor-pointer hover:bg-muted")}
                  >
                    {row.getAllCells().map((cell) => {
                      const column = byId.get(cell.column.id)!;
                      return (
                        <td key={cell.id} className={cn("h-10 whitespace-nowrap px-3", column.align === "right" ? "text-right tabular-nums" : "text-left")}>
                          {column.cell(row.original)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
          </tbody>
        </table>
        {!loading && rows.length === 0 ? <div className="flex w-full justify-center border-t border-border px-6 py-10 text-center">{empty}</div> : null}
      </div>
      <div className="flex w-full items-center justify-between gap-3 border-t border-border px-3 py-2">
        <span className="text-sm text-muted-foreground">{summary}</span>
        <div className="flex items-center gap-2">
          {paging.mode === "page" ? <span className="whitespace-nowrap text-sm text-muted-foreground">{pageOf(page, pages)}</span> : null}
          <button
            type="button"
            disabled={!pager.previous}
            onClick={pager.previous}
            className="h-8 rounded-lg border border-border bg-card px-3 text-sm font-semibold hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
          >
            {labels.previous}
          </button>
          <button
            type="button"
            disabled={!pager.next}
            onClick={pager.next}
            className="h-8 rounded-lg border border-border bg-card px-3 text-sm font-semibold hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
          >
            {labels.next}
          </button>
        </div>
      </div>
    </div>
  );
}
