import { redirect } from "@/i18n/routing";
import { normalizeLocale } from "@/lib/seo/config";

export default async function GoldIndex({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  redirect({ href: "/museum-education/eternal-gold/metal", locale });
}
