import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { CanopicJarsPage } from "@/components/museum-education/canopic/CanopicJarsPage";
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
    pathname: "/museum-education/canopic-jars",
    title:
      locale === "ar"
        ? "أسرار أواني الأحشاء — رحلة التحنيط وأواني الأحشاء"
        : "Secrets of Canopic Jars — Mummification & Canopic Jars",
    description:
      locale === "ar"
        ? "الفصل الثاني: أواني الأحشاء الأربعة ثلاثية الأبعاد، وأبناء حورس، ومواد الصناعة والزخارف، وأنشطة المطابقة والتصميم والاختبار."
        : "Chapter 2: Explore the four 3D Canopic Jars, the Four Sons of Horus, craft materials and inscriptions, plus matching, jar design, and knowledge quiz activities.",
    keywords:
      locale === "ar"
        ? ["الأواني الكانوبية", "أواني الأحشاء", "أبناء حورس الأربعة", "التربية المتحفية"]
        : ["Canopic Jars", "Four Sons of Horus", "Ancient Egypt Funerary", "Museum Education"],
  });
}

export default async function Page({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  setRequestLocale(locale);

  const schemas = [
    buildLearningResourceSchema({
      locale,
      pathname: "/museum-education/canopic-jars",
      name:
        locale === "ar"
          ? "أسرار أواني الأحشاء — الفصل الثاني"
          : "Secrets of Canopic Jars — Chapter 2",
      description:
        locale === "ar"
          ? "استكشاف ثلاثي الأبعاد للأواني الكانوبية الأربعة وأبناء حورس مع أنشطة تفاعلية."
          : "3D exploration of the four Canopic Jars and the Sons of Horus with interactive activities.",
      image: "/musemap/canopic.png",
      learningResourceType:
        locale === "ar" ? "رحلة تعليمية تفاعلية" : "Interactive Educational Journey",
      teaches:
        locale === "ar"
          ? ["الأواني الكانوبية", "أبناء حورس الأربعة", "الزخارف والنقوش الجنائزية"]
          : ["Canopic Jars", "Four Sons of Horus", "Funerary Inscriptions & Craft"],
    }),
    buildBreadcrumbSchema(locale, [
      { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
      { name: locale === "ar" ? "التربية المتحفية" : "Museum Education", pathname: "/museum-education" },
      {
        name: locale === "ar" ? "أسرار أواني الأحشاء" : "Secrets of Canopic Jars",
        pathname: "/museum-education/canopic-jars",
      },
    ]),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <CanopicJarsPage />
    </>
  );
}
