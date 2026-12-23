import type { ProblemDetails } from "@sacco/api-client";

/** An API error as ProblemDetails (docs/13 §7). Screens branch on `code`, never on text. */
export class ApiProblem extends Error {
  readonly status: number;
  readonly code: string;
  readonly title: string;
  readonly detail?: string;
  readonly traceId?: string;
  readonly fieldErrors: Record<string, string[]>;

  constructor(problem: Partial<ProblemDetails> & { status: number; code: string; title: string }) {
    super(problem.title);
    this.status = problem.status;
    this.code = problem.code;
    this.title = problem.title;
    this.detail = problem.detail;
    this.traceId = problem.traceId;
    this.fieldErrors = problem.errors ?? {};
  }
}

/** Returns the data of an openapi-fetch result, or throws its error as ApiProblem. */
export function unwrap<T>(result: { data?: T; error?: unknown; response: Response }): T {
  if (result.error !== undefined || !result.response.ok) {
    const e = (result.error ?? {}) as Partial<ProblemDetails>;
    throw new ApiProblem({
      ...e,
      status: e.status ?? result.response.status,
      code: e.code ?? `HTTP_${result.response.status}`,
      title: e.title ?? result.response.statusText ?? "Request failed",
    });
  }
  return result.data as T;
}

/** The ETag of a read, sent back as If-Match on the next write (docs/13 §8). */
export function readEtag(response: Response): string | null {
  return response.headers.get("etag");
}
