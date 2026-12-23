import { ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

/** The settings built so far (spec §7.5 row 1). Later slices add their sections here. */
const SECTIONS = [
  { href: "/settings/organisation", title: "settings.organisation", description: "settings.organisationDesc" },
  { href: "/settings/branches", title: "settings.branches", description: "settings.branchesDesc" },
  { href: "/settings/reference-lists", title: "settings.referenceLists", description: "settings.referenceListsDesc" },
  { href: "/settings/holidays", title: "settings.holidays", description: "settings.holidaysDesc" },
] as const;

export async function SettingsIndex() {
  const t = await getTranslations();
  return (
    <ul className="flex max-w-2xl flex-col divide-y divide-border rounded-lg border border-border bg-card">
      {SECTIONS.map((s) => (
        <li key={s.href}>
          <Link href={s.href} className="flex items-center gap-4 px-4 py-3 hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-sm font-semibold">{t(s.title)}</span>
              <span className="text-sm text-muted-foreground">{t(s.description)}</span>
            </span>
            <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
