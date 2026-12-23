import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { EditBranchForm } from "@/components/settings/branch-form";
import { routing } from "@/i18n/routing";
import { RequirePermission } from "@/lib/require-permission";

export default async function Page({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <RequirePermission permission="settings.edit" title={t("branches.editTitle")}>
      <EditBranchForm id={id} />
    </RequirePermission>
  );
}
