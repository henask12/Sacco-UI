import type { PermissionCode } from "@sacco/lib/permissions";
import { NoPermission } from "@sacco/ui/sacco/empty-state";
import { PageHeader } from "@sacco/ui/sacco/page-header";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { getSession } from "./session";

/**
 * Renders the page only when the session holds the permission; otherwise the no-permission state
 * under the page's title. The API still decides every call (FR-SEC-002); this only avoids a dead page.
 */
export async function RequirePermission({ permission, title, children }: { permission: PermissionCode; title: string; children: ReactNode }) {
  const session = await getSession();
  if (session.permissions.includes(permission)) return <>{children}</>;
  const t = await getTranslations("common");
  return (
    <>
      <PageHeader title={title} />
      <NoPermission title={t("noPermissionTitle")} description={t("noPermission")} />
    </>
  );
}
