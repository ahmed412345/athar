import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import KemetGameContainer from "@/components/kemet-game/KemetGameContainer";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo/alternates";
import { normalizeLocale } from "@/lib/seo/config";
import { buildBreadcrumbSchema, buildVideoGameSchema } from "@/lib/seo/schema";

interface PageProps {
    params: Promise<{ locale: string }>;
}

export async function generateMetadata({
    params,
}: PageProps): Promise<Metadata> {
    const { locale: rawLocale } = await params;
    const locale = normalizeLocale(rawLocale);
    const t = await getTranslations({ locale, namespace: "KemetGame" });

    return buildPageMetadata({
        locale,
        pathname: "/kemet-game",
        title: t("fullTitle"),
        description: t("titleDesc"),
        keywords:
            locale === "ar"
                ? [
                      "لعبة أسرار كيمت",
                      "سر بوابة الزمن",
                      "ألعاب تعليمية عن مصر القديمة",
                      "لعبة آثار مصرية",
                      "Secrets of Kemet",
                  ]
                : [
                      "Secrets of Kemet",
                      "The Gate of Time",
                      "Ancient Egypt Educational Game",
                      "Egyptian Artifacts Browser Game",
                      "Kemet Eye Game",
                  ],
        images: [
            {
                url: "/kemet/bg-far.png",
                alt: t("fullTitle"),
            },
        ],
    });
}

export default async function KemetGamePage({ params }: PageProps) {
    const { locale: rawLocale } = await params;
    const locale = normalizeLocale(rawLocale);
    setRequestLocale(locale);

    const t = await getTranslations({ locale, namespace: "KemetGame" });

    const schemas = [
        buildVideoGameSchema({
            locale,
            pathname: "/kemet-game",
            name: t("fullTitle"),
            alternateName:
                locale === "ar"
                    ? "Secrets of Kemet — The Gate of Time"
                    : "أسرار كيمت — سر بوابة الزمن",
            description: t("titleDesc"),
            image: "/kemet/bg-far.png",
        }),
        buildBreadcrumbSchema(locale, [
            { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
            { name: t("name"), pathname: "/kemet-game" },
        ]),
    ];

    return (
        <>
            <JsonLd data={schemas} />
            <KemetGameContainer />
        </>
    );
}
