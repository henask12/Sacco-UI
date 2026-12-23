"use client";

import { cn } from "@sacco/ui/lib/utils";
import { Banknote, BookOpen, Briefcase, FileText, House, Landmark, ShieldCheck, SlidersHorizontal, Users, Wallet, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { NAV_GROUPS, visibleNav, type NavGroup, type NavGroupId } from "@/lib/nav";

const ICONS: Record<NavGroupId, LucideIcon> = {
  members: Users,
  savings: Wallet,
  loans: Landmark,
  guarantees: ShieldCheck,
  teller: Banknote,
  payroll: Briefcase,
  accounting: BookOpen,
  reports: FileText,
  settings: SlidersHorizontal,
};

export interface SidebarNavProps {
  permissions: readonly string[];
  groups?: readonly NavGroup[];
  /** Called after a link is chosen (closes the phone menu). */
  onNavigate?(): void;
  /** Icon-only on tablets (the full sidebar returns at desktop width). */
  collapsible?: boolean;
}

/** Module navigation: only built modules the user's roles allow (spec §7.3a). */
export function SidebarNav({ permissions, groups = NAV_GROUPS, onNavigate, collapsible = false }: SidebarNavProps) {
  const t = useTranslations();
  const pathname = usePathname();
  const items = [{ id: "home", label: t("nav.home"), href: "/", Icon: House }, ...visibleNav(permissions, groups).map((g) => ({ id: g.id, label: t(g.labelKey), href: g.href, Icon: ICONS[g.id] }))];

  return (
    <nav aria-label={t("nav.label")} className="flex w-full flex-col gap-0.5 px-2 py-3">
      {items.map(({ id, label, href, Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={id}
            href={href}
            title={label}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={cn(
              "group relative flex h-10 w-full min-w-0 items-center gap-3 rounded-md px-3 text-sm text-sidebar-foreground hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-ring",
              active && "bg-sidebar-accent font-semibold text-primary",
              collapsible && "md:max-lg:justify-center md:max-lg:px-0",
            )}
          >
            <Icon aria-hidden className={cn("size-4 shrink-0", active ? "text-primary" : "text-muted-foreground")} />
            <span className={cn("truncate", collapsible && "md:max-lg:sr-only")}>{label}</span>
            {collapsible ? (
              // Icon rail (tablet): the name appears beside the icon on hover and on keyboard focus.
              // aria-hidden because the link already has this name; title only shows on mouse hover.
              <span
                aria-hidden
                data-testid="rail-tooltip"
                className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 hidden -translate-y-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs font-semibold text-background shadow-md md:max-lg:group-hover:block md:max-lg:group-focus-visible:block"
              >
                {label}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
