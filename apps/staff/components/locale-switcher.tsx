"use client";

import { cn } from "@sacco/ui/lib/utils";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";

const LABELS: Record<AppLocale, string> = { en: "English", am: "አማርኛ" };

export function LocaleSwitcher() {
  const t = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  // Keep list filters and paging (?page=2&status=ACTIVE) when switching language.
  const query = useSearchParams()?.toString() ?? "";

  return (
    <div role="group" aria-label={t("language")} className="flex h-8 items-center rounded-md border border-border p-0.5">
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={l === locale}
          onClick={() => router.replace(query ? `${pathname}?${query}` : pathname, { locale: l })}
          className={cn("flex h-full items-center rounded-sm px-2.5 text-xs", l === locale ? "bg-muted font-semibold text-foreground" : "text-muted-foreground hover:text-foreground")}
        >
          {LABELS[l]}
        </button>
      ))}
    </div>
  );
}
