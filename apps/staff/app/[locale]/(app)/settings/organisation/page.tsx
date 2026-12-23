import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { OrganisationSettings } from "@/components/settings/organisation-form";
import { routing } from "@/i18n/routing";
import { RequirePermission } from "@/lib/require-permission";

export default async function OrganisationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <RequirePermission permission="settings.view" title={t("settings.organisation")}>
      <OrganisationSettings />
    </RequirePermission>
  );
}
