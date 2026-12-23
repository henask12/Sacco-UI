import { redirect } from "@/i18n/navigation";

/** The reference lists open on the first list. */
export default async function ReferenceListsIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/settings/reference-lists/member-category", locale });
}
