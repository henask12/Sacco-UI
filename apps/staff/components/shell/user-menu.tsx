"use client";

import { Menu } from "@base-ui/react/menu";
import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { signOut } from "@/lib/session-actions";

function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

export function UserMenu({ name, roleLabel, locale }: { name: string; roleLabel?: string; locale: string }) {
  const t = useTranslations("shell");
  return (
    <Menu.Root>
      <Menu.Trigger className="flex items-center gap-2 rounded-md p-0.5 focus-visible:outline-2 focus-visible:outline-ring">
        <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
          {initials(name)}
        </span>
        <span className="sr-only flex-col items-start text-left 2xl:not-sr-only 2xl:flex">
          <span title={name} className="max-w-40 truncate text-xs font-semibold">{name}</span>
          {roleLabel ? <span title={roleLabel} className="max-w-40 truncate text-xs text-muted-foreground">{roleLabel}</span> : null}
        </span>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={6} align="end">
          <Menu.Popup aria-label={t("userMenu")} className="min-w-44 rounded-lg border border-border bg-popover p-1 text-sm text-popover-foreground shadow-md outline-none">
            <Menu.Item onClick={() => signOut(locale)} className="flex h-8 cursor-pointer items-center gap-2 rounded-md px-2 outline-none data-[highlighted]:bg-muted">
              <LogOut aria-hidden className="size-4 text-muted-foreground" />
              {t("signOut")}
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
