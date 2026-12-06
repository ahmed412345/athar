import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import ArtifactDiscoveryJourney from "@/components/artifact-discovery-journey";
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
        pathname: "/museum-education",
        title:
            locale === "ar"
                ? "التربية المتحفية — رحلة اكتشاف القطعة الأثرية"
                : "Museum Education — Artifact Discovery Journey",
        description:
            locale === "ar"
                ? "تجربة تربية متحفية تفاعلية تعتمد على الملاحظة والتحليل والاستكشاف ثلاثي الأبعاد للقطع الأثرية المصرية وتنمية التفكير النقدي."
                : "An interactive museum education experience built on observation, analysis, and 3D artifact exploration to spark inquiry and critical thinking.",
        keywords:
            locale === "ar"
                ? [
                      "التربية المتحفية",
                      "التعليم المتحفي في مصر",
                      "اكتشاف القطع الأثرية",
                      "التعلم التفاعلي",
                      "متاحف مصر التعليمية",
                  ]
                : [
                      "Museum Education",
                      "Egyptian Museum Learning",
                      "Artifact Discovery Journey",
                      "Interactive Heritage Education",
                      "Object-Based Learning",
                  ],
        images: [
            {
                url: "/musemap/education.png",
                alt:
                    locale === "ar"
                        ? "التربية المتحفية في عين كيمت"
                        : "Kemet Eye Museum Education",
            },
        ],
    });
}

export default async function Page({ params }: PageProps) {
    const { locale: rawLocale } = await params;
    const locale = normalizeLocale(rawLocale);
    setRequestLocale(locale);

    const schemas = [
        buildLearningResourceSchema({
            locale,
            pathname: "/museum-education",
            name:
                locale === "ar"
                    ? "التربية المتحفية — رحلة اكتشاف القطعة الأثرية"
                    : "Museum Education — Artifact Discovery Journey",
            description:
                locale === "ar"
                    ? "رحلة تعليمية تفاعلية لاستكشاف وتحليل القطع الأثرية وفق مبادئ التربية المتحفية الحديثة."
                    : "An interactive object-based learning journey for observing, analyzing, and interpreting historical artifacts.",
            image: "/musemap/education.png",
            learningResourceType:
                locale === "ar" ? "درس تفاعلي متحفي" : "Interactive Museum Lesson",
            teaches:
                locale === "ar"
                    ? [
                          "الملاحظة الأثرية",
                          "تحليل الشواهد التاريخية",
                          "التفكير النقدي في المتاحف",
                      ]
                    : [
                          "Artifact Observation",
                          "Historical Evidence Analysis",
                          "Object-Based Museum Inquiry",
                      ],
        }),
        buildBreadcrumbSchema(locale, [
            { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
            {
                name: locale === "ar" ? "التربية المتحفية" : "Museum Education",
                pathname: "/museum-education",
            },
        ]),
    ];

    return (
        <>
            <JsonLd data={schemas} />
            <ArtifactDiscoveryJourney />
        </>
    );
}
