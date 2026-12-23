import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DataTable, type DataTableColumn, type TableState } from "./data-table";

interface Member {
  id: string;
  name: string;
  balance: string;
}

const columns: DataTableColumn<Member>[] = [
  { id: "name", header: "Name", cell: (m) => m.name, sortable: true },
  { id: "balance", header: "Balance", cell: (m) => m.balance, align: "right" },
];
const rows: Member[] = [
  { id: "1", name: "Almaz Tesfaye Bekele", balance: "ETB 48,600.00" },
  { id: "2", name: "Dawit Alemu Gebre", balance: "ETB 31,200.00" },
];
const state: TableState = { pageSize: 25, cursor: "abc", filters: { status: "ACTIVE" } };

describe("DataTable", () => {
  it("renders the rows with right-aligned money columns", () => {
    render(<DataTable columns={columns} rows={rows} getRowId={(m) => m.id} state={state} onStateChange={() => {}} empty="Nothing" />);
    expect(screen.getAllByRole("row")).toHaveLength(3);
    expect(screen.getByRole("cell", { name: "ETB 48,600.00" })).toHaveClass("text-right");
  });

  it("keeps filters and resets the cursor when sorting changes", () => {
    const onStateChange = vi.fn();
    const { rerender } = render(
      <DataTable columns={columns} rows={rows} getRowId={(m) => m.id} state={state} onStateChange={onStateChange} empty="Nothing" />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(onStateChange).toHaveBeenLastCalledWith({ pageSize: 25, cursor: undefined, filters: { status: "ACTIVE" }, sort: "name" });

    rerender(
      <DataTable columns={columns} rows={rows} getRowId={(m) => m.id} state={{ ...state, sort: "name" }} onStateChange={onStateChange} empty="Nothing" />,
    );
    expect(screen.getByRole("columnheader", { name: /Name/ })).toHaveAttribute("aria-sort", "ascending");
    fireEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(onStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ sort: "-name", cursor: undefined }));
  });

  it("asks for the next page with the server's cursor", () => {
    const onStateChange = vi.fn();
    render(
      <DataTable columns={columns} rows={rows} getRowId={(m) => m.id} state={state} onStateChange={onStateChange} paging={{ mode: "cursor", nextCursor: "def" }} empty="Nothing" />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(onStateChange).toHaveBeenLastCalledWith({ ...state, cursor: "def" });
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  });

  it("shows the empty state when there are no rows", () => {
    render(<DataTable columns={columns} rows={[]} getRowId={(m) => m.id} state={state} onStateChange={() => {}} empty="No members match these filters" />);
    expect(screen.getByText("No members match these filters")).toBeInTheDocument();
  });

  it("marks itself busy and shows skeleton rows while loading", () => {
    render(<DataTable columns={columns} rows={[]} loading getRowId={(m) => m.id} state={state} onStateChange={() => {}} empty="Nothing" />);
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("Nothing")).toBeNull();
  });

  describe("admin tables page by number (docs/13: page/pageSize with totalCount)", () => {
    const paged: TableState = { pageSize: 25, page: 1, filters: { status: "ACTIVE" } };

    it("asks for page 2, cannot go before page 1 and says where the user is", () => {
      const onStateChange = vi.fn();
      render(
        <DataTable columns={columns} rows={rows} getRowId={(m) => m.id} state={paged} onStateChange={onStateChange} paging={{ mode: "page", totalCount: 60 }} empty="Nothing" />,
      );
      expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
      fireEvent.click(screen.getByRole("button", { name: "Next" }));
      expect(onStateChange).toHaveBeenLastCalledWith({ ...paged, page: 2 });
    });

    it("has no next page on the last page", () => {
      const onStateChange = vi.fn();
      render(
        <DataTable columns={columns} rows={rows} getRowId={(m) => m.id} state={{ ...paged, page: 3 }} onStateChange={onStateChange} paging={{ mode: "page", totalCount: 60 }} empty="Nothing" />,
      );
      expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
      fireEvent.click(screen.getByRole("button", { name: "Previous" }));
      expect(onStateChange).toHaveBeenLastCalledWith({ ...paged, page: 2 });
    });

    it("goes back to page 1 when the sort changes", () => {
      const onStateChange = vi.fn();
      render(
        <DataTable columns={columns} rows={rows} getRowId={(m) => m.id} state={{ ...paged, page: 3 }} onStateChange={onStateChange} paging={{ mode: "page", totalCount: 60 }} empty="Nothing" />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Name" }));
      expect(onStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ sort: "name", page: 1 }));
    });

    it("shows Page 1 of 1 for an empty result", () => {
      render(
        <DataTable columns={columns} rows={[]} getRowId={(m) => m.id} state={paged} onStateChange={() => {}} paging={{ mode: "page", totalCount: 0 }} empty="Nothing" />,
      );
      expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    });
  });
});

describe("DataTable scroll box", () => {
  it("is a positioning context, so absolutely positioned cell text (sr-only) cannot widen the page", () => {
    render(
      <DataTable
        columns={[{ id: "a", header: "A", cell: (r: { id: string }) => <span className="sr-only">{r.id}</span> }]}
        rows={[{ id: "1" }]}
        getRowId={(r) => r.id}
        state={{ pageSize: 25, filters: {} }}
        onStateChange={() => undefined}
        empty="Empty"
      />,
    );
    const box = document.querySelector('[data-slot="data-table-scroll"]');
    expect(box).not.toBeNull();
    expect(box!.className).toMatch(/\brelative\b/);
    expect(box!.className).toMatch(/\boverflow-x-auto\b/);
  });
});
