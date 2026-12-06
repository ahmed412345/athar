import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import KnowledgeWorldsPage from "@/components/knowledge-worlds-page";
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
        pathname: "/museum-education/one-coin-seven-worlds",
        title:
            locale === "ar"
                ? "عملة واحدة وسبعة عوالم معرفية — التعلم البيني بالمتاحف"
                : "One Coin, Seven Worlds of Knowledge — Interdisciplinary Learning",
        description:
            locale === "ar"
                ? "اكتشف كيف تفتح قطعة أثرية واحدة أبواب التاريخ والجغرافيا والاقتصاد والفنون والعلوم والرياضيات والجيولوجيا عبر أنشطة وورش عمل تفاعلية."
                : "Discover how a single ancient coin connects History, Geography, Economics, Arts, Science, Mathematics, and Geology through hands-on interactive workshops.",
        keywords:
            locale === "ar"
                ? [
                      "عملة واحدة وسبعة عوالم",
                      "التعلم البيني",
                      "التربية المتحفية التفاعلية",
                      "العملات الأثرية",
                      "أنشطة تعليمية تاريخية",
                  ]
                : [
                      "One Coin Seven Worlds",
                      "Interdisciplinary Museum Education",
                      "Numismatics Education",
                      "Ancient Coins Learning Activity",
                      "Kemet Eye Learning Hub",
                  ],
        images: [
            {
                url: "/musemap-coin.png",
                alt:
                    locale === "ar"
                        ? "عملة أثرية مضيئة في مركز عوالم المعرفة"
                        : "Archaeological coin at the center of the Seven Worlds of Knowledge",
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
            pathname: "/museum-education/one-coin-seven-worlds",
            name:
                locale === "ar"
                    ? "عملة واحدة... وسبعة عوالم من المعرفة"
                    : "One Coin, Seven Worlds of Knowledge",
            description:
                locale === "ar"
                    ? "وحدة تعلم بيني تربط قطعة أثرية واحدة بسبعة مجالات معرفية: التاريخ، الجغرافيا، الاقتصاد، الفنون، العلوم، الرياضيات، والجيولوجيا."
                    : "An interdisciplinary learning module connecting a single artifact to History, Geography, Economics, Arts, Science, Mathematics, and Geology.",
            image: "/musemap-coin.png",
            learningResourceType:
                locale === "ar"
                    ? "وحدة تعلم بيني تفاعلية"
                    : "Interdisciplinary Interactive Module",
            teaches:
                locale === "ar"
                    ? [
                          "التاريخ",
                          "الجغرافيا",
                          "الاقتصاد",
                          "الفنون",
                          "العلوم",
                          "الرياضيات",
                          "الجيولوجيا",
                      ]
                    : [
                          "History",
                          "Geography",
                          "Economics",
                          "Arts",
                          "Science",
                          "Mathematics",
                          "Geology",
                      ],
        }),
        buildBreadcrumbSchema(locale, [
            { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
            {
                name: locale === "ar" ? "التربية المتحفية" : "Museum Education",
                pathname: "/museum-education",
            },
            {
                name:
                    locale === "ar"
                        ? "عملة واحدة وسبعة عوالم"
                        : "One Coin, Seven Worlds",
                pathname: "/museum-education/one-coin-seven-worlds",
            },
        ]),
    ];

    return (
        <>
            <JsonLd data={schemas} />
            <KnowledgeWorldsPage />
        </>
    );
}
