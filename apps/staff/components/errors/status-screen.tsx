import type { ReactNode } from "react";

/** Full-page message for errors, missing pages and refused access: icon, heading, explanation, one action. */
export function StatusScreen({ icon, title, children, action }: { icon: ReactNode; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex w-full flex-1 items-center justify-center px-4 py-12">
      <div className="flex w-full max-w-md flex-col items-center gap-3 rounded-lg border border-border bg-card px-6 py-10 text-center">
        <span aria-hidden className="text-muted-foreground">
          {icon}
        </span>
        <h1 className="text-lg font-semibold">{title}</h1>
        <div className="flex flex-col gap-1 text-sm text-muted-foreground">{children}</div>
        {action ? <div className="mt-2">{action}</div> : null}
      </div>
    </div>
  );
}

export const primaryActionClass =
  "inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
