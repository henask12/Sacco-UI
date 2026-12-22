import { SearchX } from "lucide-react";
import { useTranslations } from "next-intl";
import { primaryActionClass, StatusScreen } from "@/components/errors/status-screen";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("errors");
  return (
    <main className="flex min-h-dvh flex-col">
      <StatusScreen
        icon={<SearchX className="size-6" />}
        title={t("notFoundTitle")}
        action={
          <Link href="/" className={primaryActionClass}>
            {t("goHome")}
          </Link>
        }
      >
        <p>{t("notFound")}</p>
      </StatusScreen>
    </main>
  );
}
