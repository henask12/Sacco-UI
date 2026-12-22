import { ChevronRight } from "lucide-react";
import type { ElementType, ReactNode } from "react";

export interface Crumb {
  label: string;
  href?: string;
}

export interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  /** Status badge shown next to the title on record pages. */
  status?: ReactNode;
  breadcrumbs?: Crumb[];
  breadcrumbLabel?: string;
  /** Link component for breadcrumbs (the app passes its locale-aware Link). */
  linkAs?: ElementType;
}

/** The one h1 of a page, with optional breadcrumbs, status and actions (Subframe "Patterns"). */
export function PageHeader({ title, description, actions, status, breadcrumbs, breadcrumbLabel = "Breadcrumb", linkAs: Link = "a" }: PageHeaderProps) {
  return (
    <div data-slot="page-header" className="flex w-full flex-col gap-3">
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <nav aria-label={breadcrumbLabel}>
          <ol className="flex flex-wrap items-center gap-2 text-sm">
            {breadcrumbs.map((crumb, i) => {
              const last = i === breadcrumbs.length - 1;
              return (
                <li key={`${crumb.label}-${i}`} className="flex items-center gap-2">
                  {crumb.href && !last ? (
                    <Link href={crumb.href} className="text-muted-foreground hover:text-foreground">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current={last ? "page" : undefined} className={last ? "text-foreground" : "text-muted-foreground"}>
                      {crumb.label}
                    </span>
                  )}
                  {!last ? <ChevronRight aria-hidden className="size-3.5 text-muted-foreground" /> : null}
                </li>
              );
            })}
          </ol>
        </nav>
      ) : null}
      <div className="flex w-full flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
            {status}
          </div>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">{actions}</div> : null}
      </div>
    </div>
  );
}
