import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { EvolutionPage } from "@/components/prosthetics/evolution/EvolutionPage";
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
    pathname: "/museum-education/prosthetics/evolution",
    title:
      locale === "ar"
        ? "رحلة التحول — رحلة الأطراف الصناعية"
        : "Journey of Transformation — Prosthetics Evolution",
    description:
      locale === "ar"
        ? "الفصل الأول: ما الطرف الصناعي، ولماذا نحتاجه، وسبع محطات تحوّل من إصبع القاهرة إلى الطرف الذكي."
        : "Chapter 1: What a prosthetic is, why we need it, and seven transformative milestones from the 3,000-year-old Cairo Toe to modern bionic limbs.",
    keywords:
      locale === "ar"
        ? ["الأطراف الصناعية", "إصبع القاهرة", "تاريخ الطب المصري", "التربية المتحفية"]
        : ["Cairo Toe", "History of Prosthetics", "Ancient Egyptian Medicine", "Museum Education"],
  });
}

export default async function Page({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  setRequestLocale(locale);

  const schemas = [
    buildLearningResourceSchema({
      locale,
      pathname: "/museum-education/prosthetics/evolution",
      name:
        locale === "ar"
          ? "رحلة التحول — الأطراف الصناعية"
          : "Journey of Transformation — Prosthetics Evolution",
      description:
        locale === "ar"
          ? "سبع محطات تاريخية ثلاثية الأبعاد لتطور الأطراف الصناعية بدءًا من إصبع القاهرة المصري القديم."
          : "Seven 3D historical milestones tracing prosthetics from the ancient Egyptian Cairo Toe to neural bionics.",
      image: "/musemap/education.png",
      learningResourceType:
        locale === "ar" ? "رحلة تعليمية تفاعلية" : "Interactive Educational Journey",
      teaches:
        locale === "ar"
          ? ["إصبع القاهرة الأثري", "تطور الأطراف الصناعية", "التصنيف التاريخي للمواد"]
          : ["The Cairo Toe", "Evolution of Prosthetics", "Historical Materials Classification"],
    }),
    buildBreadcrumbSchema(locale, [
      { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
      { name: locale === "ar" ? "التربية المتحفية" : "Museum Education", pathname: "/museum-education" },
      {
        name: locale === "ar" ? "رحلة الأطراف الصناعية" : "Prosthetics Evolution",
        pathname: "/museum-education/prosthetics/evolution",
      },
    ]),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <EvolutionPage />
    </>
  );
}
