import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { QueryBoundary } from "@/components/query-boundary";
import en from "@/messages/en.json";
import { ApiProblem, unwrap } from "./api-problem";
import { applyProblemToForm, useChangeSubmission } from "./mutations";
import { paramsFromTableState, tableStateFromParams } from "./table-url-state";

// The pure URL helpers are tested; the router wrapper is exercised by the e2e tests.
vi.mock("@/i18n/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ replace: vi.fn() }) }));

const REF = { changeRequestId: "11111111-1111-4111-a111-111111111111", status: "PENDING" as const };

describe("useChangeSubmission", () => {
  it("keeps the same Idempotency-Key when a submission is retried, and a new one after success", async () => {
    const keys: string[] = [];
    let calls = 0;
    const send = vi.fn(async (_body: { name: string }, headers: { "Idempotency-Key": string }) => {
      keys.push(headers["Idempotency-Key"]);
      calls += 1;
      if (calls === 1) throw new TypeError("network down");
      return REF;
    });
    const { result } = renderHook(() => useChangeSubmission(send, { etag: 'W/"3"' }));
    await act(async () => {
      await result.current.submit({ name: "a" }).catch(() => undefined);
    });
    expect(result.current.state).toBe("error");
    await act(async () => {
      await result.current.submit({ name: "a" });
    });
    expect(result.current.state).toBe("sent");
    await act(async () => {
      await result.current.submit({ name: "b" });
    });
    expect(keys[0]).toBe(keys[1]);
    expect(keys[2]).not.toBe(keys[1]);
    expect(send.mock.calls[0]![1]["If-Match" as never]).toBe('W/"3"');
  });

  it("a 412 answer puts the form in the stale state and keeps the typed values", async () => {
    const typed = { name: "Gerji branch" };
    const send = vi.fn(async () => {
      throw new ApiProblem({ status: 412, code: "PRECONDITION_FAILED", title: "Changed" });
    });
    const { result } = renderHook(() => useChangeSubmission(send, { etag: 'W/"1"' }));
    await act(async () => {
      await result.current.submit(typed).catch(() => undefined);
    });
    expect(result.current.state).toBe("stale");
    expect(result.current.problem?.code).toBe("PRECONDITION_FAILED");
    expect(typed).toEqual({ name: "Gerji branch" });
  });

  it("uses a new Idempotency-Key after the API answered with an error, and keeps it after a network failure", async () => {
    const keys: string[] = [];
    const answers: unknown[] = [new TypeError("network down"), new ApiProblem({ status: 409, code: "BR_CODE_TAKEN", title: "Taken" }), REF];
    const send = vi.fn(async (_body: { code: string }, headers: { "Idempotency-Key": string }) => {
      keys.push(headers["Idempotency-Key"]);
      const next = answers.shift();
      if (next instanceof Error) throw next;
      return next as typeof REF;
    });
    const { result } = renderHook(() => useChangeSubmission(send));
    await act(async () => void (await result.current.submit({ code: "BOLE" }).catch(() => undefined)));
    await act(async () => void (await result.current.submit({ code: "BOLE" }).catch(() => undefined)));
    await act(async () => void (await result.current.submit({ code: "BOLE-2" })));
    // Network failure: nothing is known to have arrived, so the retry reuses the key.
    expect(keys[1]).toBe(keys[0]);
    // The API answered 409 and stores that answer under the key; the corrected body needs a new key.
    expect(keys[2]).not.toBe(keys[1]);
  });

  it("a network failure becomes a NETWORK_ERROR problem the screen can show", async () => {
    const send = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    });
    const { result } = renderHook(() => useChangeSubmission(send));
    await act(async () => void (await result.current.submit({}).catch(() => undefined)));
    expect(result.current.state).toBe("error");
    expect(result.current.problem).toMatchObject({ status: 0, code: "NETWORK_ERROR" });
  });
});

describe("ApiProblem", () => {
  it("unwrap returns data or throws the problem with its code and field errors", () => {
    expect(unwrap({ data: 5, response: new Response(null, { status: 200 }) })).toBe(5);
    try {
      unwrap({ error: { status: 409, code: "BR_CODE_TAKEN", title: "Taken", errors: { code: ["Taken"] } }, response: new Response(null, { status: 409 }) });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(ApiProblem);
      expect((error as ApiProblem).code).toBe("BR_CODE_TAKEN");
      expect((error as ApiProblem).fieldErrors).toEqual({ code: ["Taken"] });
    }
  });

  it("field errors from the API land on their fields; unknown ones on the form", () => {
    const setError = vi.fn();
    applyProblemToForm(new ApiProblem({ status: 400, code: "VALIDATION_FAILED", title: "Check", errors: { phone: ["Invalid format"], other: ["Nope"] } }), setError, ["phone", "code"]);
    expect(setError).toHaveBeenCalledWith("phone", { type: "server", message: "Invalid format" });
    expect(setError).toHaveBeenCalledWith("root.server", { type: "server", message: "Nope" });
  });
});

describe("table state in the URL", () => {
  it("table state round-trips through the URL", () => {
    const defaults = { pageSize: 25, page: 1, sort: "code", filters: {} };
    const state = { pageSize: 50, page: 3, sort: "-nameEn", filters: { status: "ACTIVE", search: "bole" } };
    const params = paramsFromTableState(state, defaults);
    expect(params.toString()).toBe("page=3&pageSize=50&sort=-nameEn&status=ACTIVE&search=bole");
    expect(tableStateFromParams(params, defaults, ["status", "search"])).toEqual(state);
    expect(paramsFromTableState(defaults, defaults).toString()).toBe("");
  });
});

describe("QueryBoundary", () => {
  it("QueryBoundary keeps the data on screen when a later refetch fails", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    let fail = false;
    let refetch: () => void = () => undefined;
    function Screen() {
      const query = useQuery({
        queryKey: ["kept"],
        queryFn: async () => {
          if (fail) throw new ApiProblem({ status: 0, code: "NETWORK_ERROR", title: "Offline" });
          return ["Bole"];
        },
      });
      refetch = () => void query.refetch();
      return <QueryBoundary query={query}>{(d) => <input aria-label="Name" defaultValue={d[0]} />}</QueryBoundary>;
    }
    render(
      <QueryClientProvider client={client}>
        <NextIntlClientProvider locale="en" messages={en}>
          <Screen />
        </NextIntlClientProvider>
      </QueryClientProvider>,
    );
    const input = await screen.findByRole("textbox", { name: "Name" });
    fireEvent.change(input, { target: { value: "Bole Main" } });
    fail = true;
    await act(async () => refetch());
    await waitFor(() => expect(screen.getByText("This could not be loaded.")).toBeInTheDocument());
    // The form and what the user typed are still there.
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Bole Main");
  });

  it("QueryBoundary shows a skeleton, then the problem with Retry, then the empty state", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    let fail = true;
    function Screen() {
      const query = useQuery({
        queryKey: ["x"],
        queryFn: async () => {
          if (fail) throw new ApiProblem({ status: 500, code: "SERVER_ERROR", title: "Boom" });
          return [] as string[];
        },
      });
      return (
        <QueryBoundary query={query} isEmpty={(d) => d.length === 0} empty={<p>Nothing here</p>}>
          {(d) => <p>{d.length} rows</p>}
        </QueryBoundary>
      );
    }
    const wrap = (ui: ReactNode) => (
      <QueryClientProvider client={client}>
        <NextIntlClientProvider locale="en" messages={en}>
          {ui}
        </NextIntlClientProvider>
      </QueryClientProvider>
    );
    render(wrap(<Screen />));
    expect(screen.getByTestId("query-skeleton")).toBeInTheDocument();
    expect(await screen.findByText("This could not be loaded.")).toBeInTheDocument();
    expect(screen.getByText(/SERVER_ERROR/)).toBeInTheDocument();
    fail = false;
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(screen.getByText("Nothing here")).toBeInTheDocument());
  });
});
