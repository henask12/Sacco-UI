import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ReferenceLists } from "@/components/settings/reference-lists";
import { listFromSlug } from "@/components/settings/reference-list-codes";
import { routing } from "@/i18n/routing";
import { RequirePermission } from "@/lib/require-permission";

export default async function ReferenceListPage({ params }: { params: Promise<{ locale: string; list: string }> }) {
  const { locale, list: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const list = listFromSlug(slug);
  if (!list) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <RequirePermission permission="settings.view" title={t("settings.referenceLists")}>
      <ReferenceLists list={list} />
    </RequirePermission>
  );
}
