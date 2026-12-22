import { Lock, Search } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({ title, description, action, icon }: { title: string; description?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div data-slot="empty-state" className="flex w-full flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      <span aria-hidden className="text-muted-foreground">
        {icon ?? <Search className="size-6" />}
      </span>
      <p className="text-base font-semibold">{title}</p>
      {description ? <p className="max-w-md text-sm text-muted-foreground">{description}</p> : null}
      {action}
    </div>
  );
}

/** Shown instead of a page the user's role does not allow. */
export function NoPermission({ title, description }: { title: string; description?: ReactNode }) {
  return (
    <div className="w-full rounded-lg border border-border bg-card">
      <EmptyState title={title} description={description} icon={<Lock className="size-6" />} />
    </div>
  );
}
