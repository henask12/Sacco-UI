"use client";

import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { primaryActionClass, StatusScreen } from "./status-screen";

/**
 * Shown when a page fails to load. Never shows the error text itself (it can hold internal detail);
 * gives the digest as a reference the administrator can find in the server logs.
 */
export function ErrorScreen({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("errors");
  return (
    <StatusScreen
      icon={<TriangleAlert className="size-6" />}
      title={t("title")}
      action={
        <button type="button" onClick={reset} className={primaryActionClass}>
          {t("retry")}
        </button>
      }
    >
      <p>{t("description")}</p>
      {error.digest ? <p className="font-mono text-xs">{t("reference", { digest: error.digest })}</p> : null}
    </StatusScreen>
  );
}
