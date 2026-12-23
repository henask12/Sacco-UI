import { NoPermission } from "@sacco/ui/sacco/empty-state";
import { PageHeader } from "@sacco/ui/sacco/page-header";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ApprovalsInbox } from "@/components/approvals/approvals-inbox";
import { routing } from "@/i18n/routing";
import { getSession } from "@/lib/session";

export default async function ApprovalsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();
  const session = await getSession();
  return (
    <>
      <PageHeader title={t("approvals.title")} description={t("approvals.description")} />
      {session.permissions.includes("approvals.view") ? <ApprovalsInbox /> : <NoPermission title={t("common.noPermissionTitle")} description={t("common.noPermission")} />}
    </>
  );
}
