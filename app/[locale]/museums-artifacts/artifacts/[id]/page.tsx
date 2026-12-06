import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import ArtifactPage from "@/components/artifact-page";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo/alternates";
import {
    cleanText,
    getAlternateLocale,
    normalizeLocale,
} from "@/lib/seo/config";
import { getArtifactById } from "@/lib/seo/fetchers";
import {
    buildArtifactSchema,
    buildBreadcrumbSchema,
    type BreadcrumbItemInput,
} from "@/lib/seo/schema";

interface PageProps {
    params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({
    params,
}: PageProps): Promise<Metadata> {
    const { locale: rawLocale, id } = await params;
    const locale = normalizeLocale(rawLocale);
    const altLocale = getAlternateLocale(locale);
    const artifact = await getArtifactById(id);

    if (!artifact) {
        return {
            title:
                locale === "ar"
                    ? "القطعة الأثرية غير موجودة"
                    : "Artifact Not Found",
            robots: { index: false, follow: true },
        };
    }

    const content = artifact[locale] || artifact[altLocale] || {};
    const altContent = artifact[altLocale];
    const name =
        cleanText(content.name) ||
        (locale === "ar" ? "قطعة أثرية مصرية" : "Egyptian Artifact");
    const period = cleanText(content.period);
    const objectType = cleanText(content.objectType);

    const locationObj =
        artifact.currentLocation && typeof artifact.currentLocation === "object"
            ? artifact.currentLocation
            : null;
    const museumName = cleanText(
        locationObj?.[locale]?.name || locationObj?.[altLocale]?.name,
    );

    const description =
        cleanText(content.about || content.story) ||
        (locale === "ar"
            ? `تعرّف على ${name}${period ? ` من ${period}` : ""}${museumName ? ` في ${museumName}` : ""} ضمن أرشيف عين كيمت للآثار المصرية.`
            : `Discover ${name}${period ? ` (${period})` : ""}${museumName ? ` at ${museumName}` : ""} in the Kemet Eye Egyptian artifacts archive.`);

    const keywords = [
        name,
        cleanText(altContent?.name),
        objectType,
        period,
        museumName,
        cleanText(content.excavationPlace),
        ...(content.materials || []).map((m) => cleanText(m)),
        locale === "ar" ? "الآثار المصرية" : "Ancient Egyptian Artifacts",
    ].filter(Boolean);

    const images = (artifact.pics || [])
        .filter((pic) => typeof pic === "string" && pic.trim().length > 0)
        .slice(0, 2)
        .map((url) => ({ url, alt: name }));

    return buildPageMetadata({
        locale,
        pathname: `/museums-artifacts/artifacts/${id}`,
        title: period ? `${name} — ${period}` : name,
        description,
        keywords,
        images,
        ogType: "article",
        publishedTime: artifact.createdAt,
        modifiedTime: artifact.updatedAt,
    });
}

export default async function Page({ params }: PageProps) {
    const { locale: rawLocale, id } = await params;
    const locale = normalizeLocale(rawLocale);
    setRequestLocale(locale);

    const artifact = await getArtifactById(id);

    if (!artifact) {
        notFound();
    }

    const altLocale = getAlternateLocale(locale);
    const content = artifact[locale] || artifact[altLocale] || {};
    const artifactName =
        cleanText(content.name) ||
        (locale === "ar" ? "قطعة أثرية" : "Artifact");

    const locationObj =
        artifact.currentLocation && typeof artifact.currentLocation === "object"
            ? artifact.currentLocation
            : null;
    const museumName = cleanText(
        locationObj?.[locale]?.name || locationObj?.[altLocale]?.name,
    );

    const breadcrumbs: BreadcrumbItemInput[] = [
        { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
        {
            name:
                locale === "ar" ? "المتاحف والآثار" : "Museums & Artifacts",
            pathname: "/museums-artifacts",
        },
        ...(locationObj?._id && museumName
            ? [
                  {
                      name: museumName,
                      pathname: `/museums-artifacts/museums/${locationObj._id}`,
                  },
              ]
            : []),
        {
            name: artifactName,
            pathname: `/museums-artifacts/artifacts/${id}`,
        },
    ];

    const schemas = [
        buildArtifactSchema(artifact, locale),
        buildBreadcrumbSchema(locale, breadcrumbs),
    ];

    return (
        <>
            <JsonLd data={schemas} />
            <ArtifactPage artifact={artifact} />
        </>
    );
}
