import type { ReactNode } from "react";
import { Alert } from "./alert";

export interface Problem {
  title: string;
  status: number;
  code: string;
  detail?: string;
  traceId?: string;
}

export interface ProblemAlertProps {
  /** RFC 9457 ProblemDetails from the API; title and detail are already in the user's language. */
  problem: Problem;
  /** Label before the code, e.g. "Error code" / "የስህተት ኮድ". */
  codeLabel?: string;
  /** Optional action, such as a "Try again" button. */
  action?: ReactNode;
}

/** Shows an API error: server errors in red, business-rule errors (4xx) in amber. */
export function ProblemAlert({ problem, codeLabel = "Error code", action }: ProblemAlertProps) {
  return (
    <Alert tone={problem.status >= 500 ? "danger" : "warning"} title={problem.title} role="alert">
      {problem.detail ? <p>{problem.detail}</p> : null}
      <p className="text-xs text-muted-foreground">
        {codeLabel} {problem.code}
        {problem.traceId ? `, ${problem.traceId}` : ""}
      </p>
      {action ? <div className="pt-1">{action}</div> : null}
    </Alert>
  );
}
