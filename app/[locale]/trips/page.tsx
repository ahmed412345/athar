import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/seo/JsonLd";
import TripsPage from "@/components/trips-page";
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
        pathname: "/trips",
        title:
            locale === "ar"
                ? "الرحلات الثقافية ومسارات المتاحف في محافظات مصر"
                : "Cultural Trips & Museum Itineraries Across Egypt",
        description:
            locale === "ar"
                ? "اكتشف رحلات ثقافية وسياحية مختارة بعناية عبر محافظات مصر، تربط المتاحف والمعالم الأثرية والتاريخية بخرائط ومسارات تفاعلية."
                : "Discover curated cultural and heritage trips across Egypt’s governorates, connecting museums, archaeological landmarks, and interactive route maps.",
        keywords:
            locale === "ar"
                ? [
                      "رحلات سياحية في مصر",
                      "مسارات ثقافية",
                      "جولات متاحف مصر",
                      "رحلات القاهرة والأقصر وأسوان والإسكندرية",
                      "خريطة الرحلات الأثرية",
                  ]
                : [
                      "Egypt Cultural Trips",
                      "Egypt Museum Itineraries",
                      "Cairo Luxor Aswan Heritage Tours",
                      "Interactive Egypt Travel Routes",
                      "Kemet Eye Trips",
                  ],
        images: [
            {
                url: "/egypt-hero.png",
                alt:
                    locale === "ar"
                        ? "رحلات ثقافية عبر محافظات مصر"
                        : "Cultural journeys across Egypt",
            },
        ],
    });
}

export default async function Page({ params }: PageProps) {
    const { locale: rawLocale } = await params;
    const locale = normalizeLocale(rawLocale);
    setRequestLocale(locale);

    const schemas = [
        buildWebPageSchema({
            locale,
            pathname: "/trips",
            type: "CollectionPage",
            name:
                locale === "ar"
                    ? "الرحلات الثقافية ومسارات المتاحف في مصر"
                    : "Cultural Trips & Museum Itineraries Across Egypt",
            description:
                locale === "ar"
                    ? "استكشف الرحلات الثقافية حسب المحافظة والمعالم والمتاحف المصرية."
                    : "Explore curated cultural itineraries across Egypt’s governorates, museums, and landmarks.",
            image: "/egypt-hero.png",
        }),
        buildBreadcrumbSchema(locale, [
            { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
            { name: locale === "ar" ? "الرحلات" : "Trips", pathname: "/trips" },
        ]),
    ];

    return (
        <>
            <JsonLd data={schemas} />
            <TripsPage />
        </>
    );
}
