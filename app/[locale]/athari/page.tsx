import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import AthariLoader from "@/components/athari/AthariLoader";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo/alternates";
import { normalizeLocale } from "@/lib/seo/config";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/schema";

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
        pathname: "/athari",
        title:
            locale === "ar"
                ? "أثري 3D — الكنوز المفقودة | جولة افتراضية ثلاثية الأبعاد"
                : "Athari 3D — The Lost Treasures | Interactive 3D Virtual Tour",
        description:
            locale === "ar"
                ? "جولة افتراضية ثلاثية الأبعاد داخل قصر الأمير محمد علي بالمنيل والمتحف المصري بالتحرير، لاكتشاف 11 قطعة أثرية بنماذج تفاعلية وسرد صوتي."
                : "Explore an interactive 3D virtual museum journey across Prince Mohamed Ali Palace and the Egyptian Museum in Tahrir, featuring 11 procedural 3D artifacts and audio narration.",
        keywords:
            locale === "ar"
                ? [
                      "أثري 3D",
                      "جولة افتراضية ثلاثية الأبعاد",
                      "قصر الأمير محمد علي",
                      "المتحف المصري بالتحرير",
                      "الكنوز المفقودة",
                      "متاحف مصر 3D",
                  ]
                : [
                      "Athari 3D",
                      "3D Virtual Museum Egypt",
                      "Prince Mohamed Ali Palace 3D",
                      "Egyptian Museum Tahrir Virtual Tour",
                      "Interactive Egyptian Artifacts 3D",
                  ],
        images: [
            {
                url: "/museum-hall.png",
                alt:
                    locale === "ar"
                        ? "أثري 3D — جولة افتراضية ثلاثية الأبعاد في المتاحف المصرية"
                        : "Athari 3D — Interactive 3D Egyptian Museum Tour",
            },
        ],
    });
}

export default async function AthariRoutePage({ params }: PageProps) {
    const { locale: rawLocale } = await params;
    const locale = normalizeLocale(rawLocale);
    setRequestLocale(locale);

    const schemas = [
        buildWebPageSchema({
            locale,
            pathname: "/athari",
            name:
                locale === "ar"
                    ? "أثري 3D — الكنوز المفقودة"
                    : "Athari 3D — The Lost Treasures",
            description:
                locale === "ar"
                    ? "جولة افتراضية ثلاثية الأبعاد في قصر الأمير محمد علي والمتحف المصري بالتحرير."
                    : "Interactive 3D virtual heritage tour of Prince Mohamed Ali Palace and the Egyptian Museum in Tahrir.",
            image: "/museum-hall.png",
        }),
        buildBreadcrumbSchema(locale, [
            { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
            {
                name: locale === "ar" ? "أثري 3D" : "Athari 3D",
                pathname: "/athari",
            },
        ]),
    ];

    return (
        <>
            <JsonLd data={schemas} />
            <AthariLoader locale={locale} />
        </>
    );
}
