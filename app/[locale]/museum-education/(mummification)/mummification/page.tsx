import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { MummificationPage } from "@/components/museum-education/mummification/MummificationPage";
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
    pathname: "/museum-education/mummification",
    title:
      locale === "ar"
        ? "أسرار التحنيط — رحلة التحنيط وأواني الأحشاء"
        : "Secrets of Mummification — Mummification & Canopic Jars",
    description:
      locale === "ar"
        ? "الفصل الأول: لماذا حنّط المصري القديم موتاه، ومراحل التحنيط السبع، والمواد والتقنيات، ونشاط ترتيب المراحل."
        : "Chapter 1: Why ancient Egyptians mummified the dead, the seven stages of mummification, sacred materials and techniques, and an interactive stage-ordering activity.",
    keywords:
      locale === "ar"
        ? ["أسرار التحنيط", "مراحل التحنيط", "التربية المتحفية", "مصر القديمة"]
        : ["Mummification", "Ancient Egypt Mummification", "Museum Education", "Natron"],
  });
}

export default async function Page({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  setRequestLocale(locale);

  const schemas = [
    buildLearningResourceSchema({
      locale,
      pathname: "/museum-education/mummification",
      name:
        locale === "ar"
          ? "أسرار التحنيط — الفصل الأول"
          : "Secrets of Mummification — Chapter 1",
      description:
        locale === "ar"
          ? "رحلة تفاعلية في مراحل التحنيط السبع والمواد المقدسة في مصر القديمة."
          : "An interactive journey through the seven stages of mummification and sacred materials in Ancient Egypt.",
      image: "/musemap/education.png",
      learningResourceType:
        locale === "ar" ? "رحلة تعليمية تفاعلية" : "Interactive Educational Journey",
      teaches:
        locale === "ar"
          ? ["عقيدة البعث والخلود", "مراحل التحنيط السبع", "مواد التحنيط المصرية"]
          : ["Afterlife Beliefs", "Seven Stages of Mummification", "Ancient Embalming Materials"],
    }),
    buildBreadcrumbSchema(locale, [
      { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
      { name: locale === "ar" ? "التربية المتحفية" : "Museum Education", pathname: "/museum-education" },
      {
        name: locale === "ar" ? "أسرار التحنيط" : "Secrets of Mummification",
        pathname: "/museum-education/mummification",
      },
    ]),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <MummificationPage />
    </>
  );
}
