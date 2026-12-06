import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import MuseumDetails from "@/components/museum-details";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo/alternates";
import {
    cleanText,
    getAlternateLocale,
    normalizeLocale,
} from "@/lib/seo/config";
import { getMuseumById } from "@/lib/seo/fetchers";
import { buildBreadcrumbSchema, buildMuseumSchema } from "@/lib/seo/schema";

interface PageProps {
    params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({
    params,
}: PageProps): Promise<Metadata> {
    const { locale: rawLocale, id } = await params;
    const locale = normalizeLocale(rawLocale);
    const altLocale = getAlternateLocale(locale);
    const museum = await getMuseumById(id);

    if (!museum) {
        return {
            title: locale === "ar" ? "المتحف غير موجود" : "Museum Not Found",
            robots: { index: false, follow: true },
        };
    }

    const content = museum[locale] || museum[altLocale] || {};
    const altContent = museum[altLocale];
    const name = cleanText(content.name) || (locale === "ar" ? "متحف مصري" : "Egyptian Museum");
    const type = cleanText(content.type);
    const description =
        cleanText(content.about) ||
        (locale === "ar"
            ? `استكشف ${name}: مواعيد العمل، أسعار التذاكر، المجموعات المتحفية، والقطع الأثرية المعروضة.`
            : `Explore ${name}: opening hours, ticket prices, museum collections, and featured artifacts.`);

    const keywords = [
        name,
        cleanText(altContent?.name),
        type,
        cleanText(content.owner),
        locale === "ar" ? "متاحف مصر" : "Egyptian Museums",
        locale === "ar" ? "أسعار تذاكر المتاحف" : "Egypt Museum Tickets",
    ].filter(Boolean);

    const images = (museum.pics || [])
        .filter((pic) => typeof pic === "string" && pic.trim().length > 0)
        .slice(0, 2)
        .map((url) => ({ url, alt: name }));

    return buildPageMetadata({
        locale,
        pathname: `/museums-artifacts/museums/${id}`,
        title: type ? `${name} — ${type}` : name,
        description,
        keywords,
        images,
    });
}

export default async function MuseumDetail({ params }: PageProps) {
    const { locale: rawLocale, id } = await params;
    const locale = normalizeLocale(rawLocale);
    setRequestLocale(locale);

    const museum = await getMuseumById(id);

    if (!museum) {
        notFound();
    }

    const altLocale = getAlternateLocale(locale);
    const content = museum[locale] || museum[altLocale] || {};
    const museumName =
        cleanText(content.name) || (locale === "ar" ? "متحف" : "Museum");

    const schemas = [
        buildMuseumSchema(museum, locale),
        buildBreadcrumbSchema(locale, [
            { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
            {
                name:
                    locale === "ar"
                        ? "المتاحف والآثار"
                        : "Museums & Artifacts",
                pathname: "/museums-artifacts",
            },
            {
                name: museumName,
                pathname: `/museums-artifacts/museums/${id}`,
            },
        ]),
    ];

    return (
        <>
            <JsonLd data={schemas} />
            <MuseumDetails museum={museum} />
        </>
    );
}
