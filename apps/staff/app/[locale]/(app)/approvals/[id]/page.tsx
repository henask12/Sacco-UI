import { NoPermission } from "@sacco/ui/sacco/empty-state";
import { PageHeader } from "@sacco/ui/sacco/page-header";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ChangeRequestView } from "@/components/approvals/change-request-view";
import { routing } from "@/i18n/routing";
import { getSession } from "@/lib/session";

export default async function ChangeRequestPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();
  const session = await getSession();
  if (!session.permissions.includes("approvals.view"))
    return (
      <>
        <PageHeader title={t("approvals.changeRequest")} />
        <NoPermission title={t("common.noPermissionTitle")} description={t("common.noPermission")} />
      </>
    );
  return <ChangeRequestView id={id} />;
}
