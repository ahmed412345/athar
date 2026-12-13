import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { CaravanPage } from "@/components/animals/caravan/CaravanPage";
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
    pathname: "/museum-education/ancient-animals/caravan",
    title:
      locale === "ar"
        ? "جمل القافلة — الحيوانات في العالم القديم"
        : "The Caravan Camel — Ancient Animals at Work",
    description:
      locale === "ar"
        ? "الفصل الثاني: تأمل تمثال الجمل الفخاري ثلاثي الأبعاد، حمّله بالبضائع، وقُد القافلة من برنيكي إلى الإسكندرية."
        : "Chapter 2: Inspect the 3D terracotta caravan camel figurine, load it with ancient trade amphorae, explore desert adaptations, and lead a caravan from Berenike to Alexandria.",
    keywords:
      locale === "ar"
        ? ["جمل القافلة", "طريق برنيكي الإسكندرية", "القوافل القديمة", "التربية المتحفية"]
        : ["Caravan Camel", "Berenike to Alexandria Trade Route", "Terracotta Figurine", "Museum Education"],
  });
}

export default async function Page({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  setRequestLocale(locale);

  const schemas = [
    buildLearningResourceSchema({
      locale,
      pathname: "/museum-education/ancient-animals/caravan",
      name:
        locale === "ar"
          ? "جمل القافلة — الحيوانات في العالم القديم"
          : "The Caravan Camel — Ancient Animals at Work",
      description:
        locale === "ar"
          ? "استكشاف تمثال الجمل المحمّل بالأمفورات مع أنشطة علمية وتاريخية وفنية تفاعلية."
          : "Explore the terracotta camel figurine loaded with amphorae through interactive science, trade, and clay-art workshops.",
      image: "/musemap/education.png",
      learningResourceType:
        locale === "ar" ? "رحلة تعليمية تفاعلية" : "Interactive Educational Journey",
      teaches:
        locale === "ar"
          ? ["تكيّف الجمل مع الصحراء", "طرق التجارة القديمة في مصر", "صناعة التماثيل الفخارية"]
          : ["Desert Adaptations of Camels", "Ancient Egyptian Trade Routes", "Ancient Terracotta Craft"],
    }),
    buildBreadcrumbSchema(locale, [
      { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
      { name: locale === "ar" ? "التربية المتحفية" : "Museum Education", pathname: "/museum-education" },
      {
        name: locale === "ar" ? "جمل القافلة" : "The Caravan Camel",
        pathname: "/museum-education/ancient-animals/caravan",
      },
    ]),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <CaravanPage />
    </>
  );
}
