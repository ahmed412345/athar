import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { WorkPage } from "@/components/animals/work/WorkPage";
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
    pathname: "/museum-education/ancient-animals/work",
    title:
      locale === "ar"
        ? "حيوانات تعمل — الحيوانات في العالم القديم"
        : "Working Animals — Ancient Animals at Work",
    description:
      locale === "ar"
        ? "الفصل الأول: خمسة حيوانات عملت مع الإنسان القديم في واجهة عرض ثلاثية الأبعاد، طابق كل حيوان بعمله وبيئته."
        : "Chapter 1: Explore five working animals from the ancient world in a 3D museum gallery and match each animal with its job and habitat.",
    keywords:
      locale === "ar"
        ? ["الحيوانات في العالم القديم", "تاريخ العمل القديم", "التربية المتحفية", "مصر القديمة"]
        : ["Ancient Animals at Work", "Working Animals in Antiquity", "Museum Education", "Ancient Egypt"],
  });
}

export default async function Page({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  setRequestLocale(locale);

  const schemas = [
    buildLearningResourceSchema({
      locale,
      pathname: "/museum-education/ancient-animals/work",
      name:
        locale === "ar"
          ? "حيوانات تعمل — الحيوانات في العالم القديم"
          : "Working Animals — Ancient Animals at Work",
      description:
        locale === "ar"
          ? "عرض ثلاثي الأبعاد لخمسة حيوانات عاملة من العالم القديم مع أنشطة مطابقة العمل والبيئة."
          : "3D showcase of five ancient working animals with interactive job-matching and habitat-sorting activities.",
      image: "/musemap/education.png",
      learningResourceType:
        locale === "ar" ? "رحلة تعليمية تفاعلية" : "Interactive Educational Journey",
      teaches:
        locale === "ar"
          ? ["أدوار الحيوانات في الحضارات القديمة", "البيئات الجغرافية للحيوانات العاملة", "القراءة المتحفية للتماثيل"]
          : ["Roles of Working Animals in Antiquity", "Habitats of Ancient Working Animals", "Reading Museum Figurines"],
    }),
    buildBreadcrumbSchema(locale, [
      { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
      { name: locale === "ar" ? "التربية المتحفية" : "Museum Education", pathname: "/museum-education" },
      {
        name: locale === "ar" ? "حيوانات تعمل" : "Working Animals",
        pathname: "/museum-education/ancient-animals/work",
      },
    ]),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <WorkPage />
    </>
  );
}
