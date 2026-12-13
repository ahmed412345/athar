import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { MaskPage } from "@/components/gold/mask/MaskPage";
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
    pathname: "/museum-education/eternal-gold/mask",
    title:
      locale === "ar"
        ? "القناع الذهبي — معدن الخلود والأبدية"
        : "The Golden Mask — Eternal Gold",
    description:
      locale === "ar"
        ? "الفصل الثاني: قناع توت عنخ آمون ثلاثي الأبعاد، وأسراره ومقاييسه، واكتب اسمك بالهيروغليفية، ولوّن القناع."
        : "Chapter 2: Explore Tutankhamun's 3D golden mask, decode its royal symbols and measurements, write your name in hieroglyphs inside a royal cartouche, and color the mask.",
    keywords:
      locale === "ar"
        ? ["قناع توت عنخ آمون", "الخرطوش الملكي", "الهيروغليفية", "التربية المتحفية"]
        : ["Tutankhamun Golden Mask", "Hieroglyphic Cartouche", "Ancient Egypt Mask", "Museum Education"],
  });
}

export default async function Page({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  setRequestLocale(locale);

  const schemas = [
    buildLearningResourceSchema({
      locale,
      pathname: "/museum-education/eternal-gold/mask",
      name:
        locale === "ar"
          ? "القناع الذهبي — معدن الخلود والأبدية"
          : "The Golden Mask — Eternal Gold",
      description:
        locale === "ar"
          ? "استكشاف ثلاثي الأبعاد لقناع توت عنخ آمون مع ورشة كتابة الخرطوش بالهيروغليفية وتلوين القناع."
          : "3D exploration of Tutankhamun's mask with a hieroglyphic cartouche workshop and mask coloring activity.",
      image: "/musemap/mask.png",
      learningResourceType:
        locale === "ar" ? "رحلة تعليمية تفاعلية" : "Interactive Educational Journey",
      teaches:
        locale === "ar"
          ? ["قناع توت عنخ آمون", "الكتابة الهيروغليفية والخرطوش", "رموز الفن الملكي المصري"]
          : ["Mask of Tutankhamun", "Egyptian Hieroglyphs & Cartouche", "Royal Egyptian Iconography"],
    }),
    buildBreadcrumbSchema(locale, [
      { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
      { name: locale === "ar" ? "التربية المتحفية" : "Museum Education", pathname: "/museum-education" },
      {
        name: locale === "ar" ? "القناع الذهبي" : "The Golden Mask",
        pathname: "/museum-education/eternal-gold/mask",
      },
    ]),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <MaskPage />
    </>
  );
}
