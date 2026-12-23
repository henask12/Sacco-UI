"use client";

import type { StaffComponents } from "@sacco/api-client";
import { useCallback, useRef, useState } from "react";
import { ApiProblem } from "./api-problem";

export type ChangeRequestRef = StaffComponents["schemas"]["ChangeRequestRef"];
export type ChangeHeaders = { "Idempotency-Key": string; "If-Match"?: string };
export type SubmissionState = "idle" | "submitting" | "sent" | "stale" | "error";

/**
 * Sends a settings change for approval. One Idempotency-Key per submission, kept across retries
 * after no answer or a 5xx, so a retry never makes two change requests; a new key after any answer.
 * A 412 means someone else changed the record: the state becomes "stale" and the form keeps its values.
 */
export function useChangeSubmission<TBody>(
  send: (body: TBody, headers: ChangeHeaders) => Promise<ChangeRequestRef>,
  options: { etag?: string | null } = {},
) {
  const key = useRef<string | null>(null);
  const [state, setState] = useState<SubmissionState>("idle");
  const [problem, setProblem] = useState<ApiProblem | null>(null);

  const submit = useCallback(
    async (body: TBody) => {
      key.current ??= crypto.randomUUID();
      setState("submitting");
      setProblem(null);
      try {
        const headers: ChangeHeaders = { "Idempotency-Key": key.current };
        if (options.etag) headers["If-Match"] = options.etag;
        const ref = await send(body, headers);
        key.current = null;
        setState("sent");
        return ref;
      } catch (error) {
        // No answer (offline, connection dropped) becomes a problem the screen can show; the key stays,
        // because the request may or may not have arrived and a retry must not create a second change.
        const p = error instanceof ApiProblem ? error : new ApiProblem({ status: 0, code: "NETWORK_ERROR", title: error instanceof Error ? error.message : "Network error" });
        // The API answered (4xx): it stores that answer under the key (docs/13 §8), so the next,
        // corrected submission needs a new key. 5xx and no answer keep it for a safe retry.
        if (p.status >= 400 && p.status < 500) key.current = null;
        setProblem(p);
        setState(p.status === 412 ? "stale" : "error");
        throw p;
      }
    },
    [send, options.etag],
  );

  return { submit, state, problem, reset: () => setState("idle") };
}

/** Puts API field errors on the form's fields; anything else goes on the form itself (root.server). */
export function applyProblemToForm(
  problem: ApiProblem,
  setError: (name: string, error: { type: string; message: string }) => void,
  knownFields: readonly string[],
) {
  const entries = Object.entries(problem.fieldErrors);
  if (entries.length === 0) return setError("root.server", { type: "server", message: problem.title });
  for (const [field, messages] of entries) {
    const message = messages.join(" ");
    setError(knownFields.includes(field) ? field : "root.server", { type: "server", message });
  }
}
