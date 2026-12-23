"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Menu as MenuIcon, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { SidebarNav } from "./sidebar-nav";

/** Phone and tablet menu: the navigation and the language/calendar switches in a side sheet. */
export function MobileNav({
  permissions,
  header,
  switches,
  approvalsCount,
}: {
  permissions: readonly string[];
  header: ReactNode;
  switches: ReactNode;
  /** Requests waiting for this user; the top-bar link is hidden on phones, so the menu carries it. Null without approvals.view. */
  approvalsCount: number | null;
}) {
  const t = useTranslations("shell");
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger aria-label={t("menu")} className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border xl:hidden">
        <MenuIcon aria-hidden className="size-4" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-foreground/30" />
        <Dialog.Popup className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-sidebar-border bg-sidebar outline-none">
          <div className="flex h-14 items-center justify-between gap-2 border-b border-sidebar-border px-4">
            <Dialog.Title className="min-w-0">{header}</Dialog.Title>
            <Dialog.Close aria-label={t("closeMenu")} className="flex size-8 items-center justify-center rounded-md hover:bg-sidebar-accent">
              <X aria-hidden className="size-4" />
            </Dialog.Close>
          </div>
          {approvalsCount !== null ? (
            <Link
              href="/approvals"
              onClick={() => setOpen(false)}
              className="mx-2 mt-2 flex h-10 items-center justify-between gap-2 rounded-md px-3 text-sm font-semibold hover:bg-sidebar-accent"
            >
              <span>{t("approvals")}</span>{" "}
              <span aria-hidden className="flex h-5 min-w-5 items-center justify-center rounded-sm bg-primary px-1.5 text-xs font-semibold text-primary-foreground">
                {approvalsCount}
              </span>
              <span className="sr-only">{t("approvalsWaiting", { count: approvalsCount })}</span>
            </Link>
          ) : null}
          <SidebarNav permissions={permissions} onNavigate={() => setOpen(false)} />
          <div className="mt-auto flex flex-col gap-2 border-t border-sidebar-border px-4 py-4">{switches}</div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
