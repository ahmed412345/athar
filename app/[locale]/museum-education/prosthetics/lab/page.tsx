import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { LabPage } from "@/components/prosthetics/lab/LabPage";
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
    pathname: "/museum-education/prosthetics/lab",
    title:
      locale === "ar"
        ? "مختبر الحركة — رحلة الأطراف الصناعية"
        : "Motion Lab — Prosthetics Evolution",
    description:
      locale === "ar"
        ? "الفصل الثاني: كيف تعمل الأطراف الصناعية، وتجارب تفاعلية في العلوم والرياضيات والجغرافيا، وتصميم طرفك الخاص."
        : "Chapter 2: How prosthetics work, interactive STEM labs in myoelectric science, biomechanics math, and terrain geography, plus a 3D custom limb designer.",
    keywords:
      locale === "ar"
        ? ["مختبر الحركة", "الأطراف الذكية", "إشارات العضلات", "التربية المتحفية"]
        : ["Prosthetics Motion Lab", "Myoelectric Signals", "Biomechanics STEM", "Museum Education"],
  });
}

export default async function Page({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  setRequestLocale(locale);

  const schemas = [
    buildLearningResourceSchema({
      locale,
      pathname: "/museum-education/prosthetics/lab",
      name:
        locale === "ar"
          ? "مختبر الحركة — الأطراف الصناعية"
          : "Motion Lab — Prosthetics Evolution",
      description:
        locale === "ar"
          ? "مختبر تفاعلي يشرح آليات عمل الأطراف الصناعية الحديثة ويسمح بتصميم طرف ثلاثي الأبعاد."
          : "An interactive STEM lab exploring modern prosthetic mechanisms and 3D custom limb design.",
      image: "/musemap/education.png",
      learningResourceType:
        locale === "ar" ? "مختبر تعليمي تفاعلي" : "Interactive Educational Lab",
      teaches:
        locale === "ar"
          ? ["الآليات الحيوية", "إشارات العضلات EMG", "تصميم الأطراف الصناعية"]
          : ["Prosthetic Mechanisms", "Myoelectric EMG Signals", "Custom Limb Design"],
    }),
    buildBreadcrumbSchema(locale, [
      { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
      { name: locale === "ar" ? "التربية المتحفية" : "Museum Education", pathname: "/museum-education" },
      {
        name: locale === "ar" ? "مختبر الحركة" : "Motion Lab",
        pathname: "/museum-education/prosthetics/lab",
      },
    ]),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <LabPage />
    </>
  );
}
