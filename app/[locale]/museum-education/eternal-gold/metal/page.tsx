import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { MetalPage } from "@/components/gold/metal/MetalPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo/alternates";
import { normalizeLocale } from "@/lib/seo/config";
import {
  buildBreadcrumbSchema,
  buildLearningResourceSchema,
} from "@/lib/seo/schema";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);

  return buildPageMetadata({
    locale,
    pathname: "/museum-education/eternal-gold/metal",
    title:
      locale === "ar"
        ? "ذهب الآلهة — معدن الخلود والأبدية"
        : "Gold of the Gods — Eternal Gold",
    description:
      locale === "ar"
        ? "الفصل الأول: لماذا قدّس المصري القديم الذهب، واستخداماته، ومناجمه، وخواصه العلمية، وألوان الفن المصري."
        : "Chapter 1: Why ancient Egyptians revered gold, its royal and funerary uses, Eastern Desert and Nubian mines, scientific properties, and sacred pigments.",
    keywords:
      locale === "ar"
        ? ["معدن الخلود", "ذهب الفراعنة", "مناجم الذهب المصرية", "التربية المتحفية"]
        : ["Ancient Egyptian Gold", "Eternal Gold", "Egyptian Gold Mines", "Museum Education"],
  });
}

export default async function Page({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  setRequestLocale(locale);

  const schemas = [
    buildLearningResourceSchema({
      locale,
      pathname: "/museum-education/eternal-gold/metal",
      name:
        locale === "ar"
          ? "ذهب الآلهة — معدن الخلود والأبدية"
          : "Gold of the Gods — Eternal Gold",
      description:
        locale === "ar"
          ? "رحلة تفاعلية تستكشف قدسية الذهب في مصر القديمة ومناجمه وخواصه الكيميائية والفيزيائية."
          : "An interactive journey exploring the sacred symbolism, mines, and scientific properties of gold in Ancient Egypt.",
      image: "/musemap/mask.png",
      learningResourceType:
        locale === "ar" ? "رحلة تعليمية تفاعلية" : "Interactive Educational Journey",
      teaches:
        locale === "ar"
          ? ["رمزية الذهب في مصر القديمة", "مناجم الصحراء الشرقية والنوبة", "الخواص العلمية للذهب"]
          : ["Symbolism of Gold in Ancient Egypt", "Gold Mines of Egypt & Nubia", "Scientific Properties of Gold"],
    }),
    buildBreadcrumbSchema(locale, [
      { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
      { name: locale === "ar" ? "التربية المتحفية" : "Museum Education", pathname: "/museum-education" },
      {
        name: locale === "ar" ? "ذهب الآلهة" : "Gold of the Gods",
        pathname: "/museum-education/eternal-gold/metal",
      },
    ]),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <MetalPage />
    </>
  );
}
