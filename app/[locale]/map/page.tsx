import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import MuseumMapClient from "@/components/museum-map/museum-map-client";
import "@/components/museum-map/museum-map.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { Link } from "@/i18n/routing";
import { toMuseumMapSummary } from "@/lib/museum-map/data";
import type {
    MapLocale,
    MuseumMapSummary,
    RawApiMuseum,
} from "@/lib/museum-map/types";
import { buildPageMetadata } from "@/lib/seo/alternates";
import { getApiBaseUrl, normalizeLocale } from "@/lib/seo/config";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/schema";

export const revalidate = 3600;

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
        pathname: "/map",
        title:
            locale === "ar"
                ? "خريطة متاحف مصر التفاعلية — أطلس التراث المصري"
                : "Interactive Map of Egyptian Museums — Heritage Atlas",
        description:
            locale === "ar"
                ? "استكشف متاحف مصر على خريطة تفاعلية عبر ٢٦ محافظة، ابحث وصفِّ حسب التصنيف والمحافظة والأسعار، واضغط على أي متحف لعرض تفاصيله الكاملة."
                : "Explore Egypt’s museums on an interactive map across 26 governorates. Filter by category, governorate, authority, and ticket options, then click any museum for full details.",
        keywords:
            locale === "ar"
                ? [
                      "خريطة متاحف مصر",
                      "أطلس التراث المصري",
                      "متاحف مصر على الخريطة",
                      "أقرب متحف",
                      "عين كيمت",
                      "متاحف المحافظات المصرية",
                  ]
                : [
                      "Egyptian Museums Map",
                      "Egypt Heritage Atlas",
                      "Interactive Museum Map Egypt",
                      "Nearest Museum Egypt",
                      "Kemet Eye Map",
                  ],
        images: [
            {
                url: "/musemap-hero.png",
                alt:
                    locale === "ar"
                        ? "خريطة متاحف مصر التفاعلية — عين كيمت"
                        : "Interactive Map of Egyptian Museums — Kemet Eye",
            },
        ],
    });
}

async function getLightweightMuseums(
    locale: MapLocale,
    apiUrl: string,
): Promise<MuseumMapSummary[]> {
    const response = await fetch(
        `${apiUrl}/all-museums?lang=${encodeURIComponent(locale)}`,
        {
            next: { revalidate: 3600 },
            headers: { Accept: "application/json" },
        },
    );

    if (!response.ok) {
        throw new Error(`Museum service returned ${response.status}`);
    }

    const result = await response.json();
    if (!result?.success || !Array.isArray(result.data)) {
        throw new Error("Invalid museum response");
    }

    // Strip any extra fields on the server so only lightweight coordinates &
    // filter metadata are serialized to the browser.
    return (result.data as RawApiMuseum[])
        .map((item) => toMuseumMapSummary(item, locale))
        .filter((item): item is MuseumMapSummary => item !== null);
}

export default async function MapPage({ params }: PageProps) {
    const { locale: rawLocale } = await params;
    const locale = normalizeLocale(rawLocale);
    setRequestLocale(locale);

    const t = await getTranslations({ locale, namespace: "Map" });
    const apiUrl = getApiBaseUrl();

    const schemas = [
        buildWebPageSchema({
            locale,
            pathname: "/map",
            name:
                locale === "ar"
                    ? "خريطة متاحف مصر التفاعلية — أطلس التراث المصري"
                    : "Interactive Map of Egyptian Museums — Heritage Atlas",
            description:
                locale === "ar"
                    ? "خريطة تفاعلية لمتاحف مصر موزعة على ٢٦ محافظة مع بحث وفلاتر وتفاصيل فورية لكل متحف."
                    : "Interactive map of museums across 26 Egyptian governorates with filters and on-demand museum details.",
            image: "/musemap-hero.png",
        }),
        buildBreadcrumbSchema(locale, [
            { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
            {
                name: locale === "ar" ? "الخريطة" : "Map",
                pathname: "/map",
            },
        ]),
    ];

    try {
        const museums = await getLightweightMuseums(locale, apiUrl);
        return (
            <>
                <JsonLd data={schemas} />
                <MuseumMapClient museums={museums} apiUrl={apiUrl} />
            </>
        );
    } catch {
        return (
            <div className="atlas-page">
                <main className="map-error" role="alert">
                    <span className="map-error-mark">K</span>
                    <p>{t("loadError")}</p>
                    <Link className="hud-button" href="/map">
                        {t("retry")}
                    </Link>
                </main>
            </div>
        );
    }
}
