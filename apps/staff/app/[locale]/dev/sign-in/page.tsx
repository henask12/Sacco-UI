import { DEV_ROLES } from "@sacco/mocks";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { resolveApiMode } from "@/lib/api-mode";
import { signInAs } from "./actions";

/** Development-only page: pick a sample role. Does not exist outside sample-data mode. */
export default async function DevSignInPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const mode = resolveApiMode({ NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE, NODE_ENV: process.env.NODE_ENV });
  if (mode !== "mock") notFound();
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-xl font-semibold">{t("devSignIn.title")}</h1>
        <p className="text-sm text-muted-foreground">{t("devSignIn.description")}</p>
      </div>
      <form action={signInAs} className="flex flex-col gap-2">
        <input type="hidden" name="locale" value={locale} />
        {DEV_ROLES.map((role) => (
          <button
            key={role}
            type="submit"
            name="role"
            value={role}
            className="flex h-10 items-center rounded-lg border border-input bg-card px-4 text-left text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            {t(`role.${role}`)}
          </button>
        ))}
      </form>
    </main>
  );
}
