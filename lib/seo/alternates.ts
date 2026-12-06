import type { Metadata } from "next";
import {
    DEFAULT_LOCALE,
    DEFAULT_OG_IMAGE_PATH,
    OG_LOCALES,
    SITE_BRAND,
    getAlternateLocale,
    getSiteUrl,
    toAbsoluteUrl,
    truncateDescription,
    type SeoLocale,
} from "./config";

export interface SeoImageInput {
    url: string;
    alt?: string;
    width?: number;
    height?: number;
}

export interface PageMetadataOptions {
    locale: SeoLocale;
    /** Locale-agnostic path, e.g. "" for home, "/trips", "/museums-artifacts/museums/123" */
    pathname: string;
    title: string;
    /** If true, uses title verbatim without applying the layout title template */
    absoluteTitle?: boolean;
    description: string;
    keywords?: string[];
    images?: SeoImageInput[];
    ogType?: "website" | "article";
    /**
     * Set to true for filtered/searched/parameterized pages that should not be indexed.
     * Per hreflang rules, non-canonical/noindexed pages omit hreflang alternates.
     */
    noIndex?: boolean;
    publishedTime?: string;
    modifiedTime?: string;
}

export function normalizePathname(pathname = ""): string {
    const trimmed = pathname.trim();
    if (!trimmed || trimmed === "/") return "";
    const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    return withLeadingSlash.replace(/\/+$/, "");
}

export function buildLocalizedUrl(locale: SeoLocale, pathname = ""): string {
    const siteUrl = getSiteUrl();
    const normalized = normalizePathname(pathname);
    return `${siteUrl}/${locale}${normalized}`;
}

/**
 * Generates a complete bidirectional hreflang map including self-referencing,
 * reciprocal return language, and x-default pointing to the default locale (ar).
 */
export function buildHreflangLanguages(
    pathname = "",
): Record<"ar" | "en" | "x-default", string> {
    const arUrl = buildLocalizedUrl("ar", pathname);
    const enUrl = buildLocalizedUrl("en", pathname);

    return {
        ar: arUrl,
        en: enUrl,
        "x-default": DEFAULT_LOCALE === "ar" ? arUrl : enUrl,
    };
}

export function buildPageMetadata({
    locale,
    pathname,
    title,
    absoluteTitle = false,
    description,
    keywords,
    images,
    ogType = "website",
    noIndex = false,
    publishedTime,
    modifiedTime,
}: PageMetadataOptions): Metadata {
    const brand = SITE_BRAND[locale];
    const altLocale = getAlternateLocale(locale);
    const canonicalUrl = buildLocalizedUrl(locale, pathname);
    const cleanDescription = truncateDescription(
        description || brand.description,
        160,
    );

    const resolvedImages =
        images && images.length > 0
            ? images
                  .filter((img) => Boolean(img?.url?.trim()))
                  .map((img) => ({
                      url: toAbsoluteUrl(img.url),
                      alt: img.alt || title,
                      ...(img.width ? { width: img.width } : {}),
                      ...(img.height ? { height: img.height } : {}),
                  }))
            : [
                  {
                      url: toAbsoluteUrl(DEFAULT_OG_IMAGE_PATH),
                      width: 1200,
                      height: 630,
                      alt: brand.name,
                  },
              ];

    const ogTitle = absoluteTitle ? title : `${title} | ${brand.shortName}`;

    const alternates: Metadata["alternates"] = noIndex
        ? {
              canonical: canonicalUrl,
          }
        : {
              canonical: canonicalUrl,
              languages: buildHreflangLanguages(pathname),
          };

    const robots: Metadata["robots"] = noIndex
        ? {
              index: false,
              follow: true,
              googleBot: {
                  index: false,
                  follow: true,
              },
          }
        : {
              index: true,
              follow: true,
              googleBot: {
                  index: true,
                  follow: true,
                  "max-image-preview": "large",
                  "max-snippet": -1,
                  "max-video-preview": -1,
              },
          };

    return {
        title: absoluteTitle ? { absolute: title } : title,
        description: cleanDescription,
        ...(keywords && keywords.length > 0 ? { keywords } : {}),
        alternates,
        robots,
        openGraph: {
            title: ogTitle,
            description: cleanDescription,
            url: canonicalUrl,
            siteName: brand.name,
            locale: OG_LOCALES[locale],
            alternateLocale: [OG_LOCALES[altLocale]],
            type: ogType,
            images: resolvedImages,
            ...(ogType === "article" && publishedTime ? { publishedTime } : {}),
            ...(ogType === "article" && modifiedTime ? { modifiedTime } : {}),
        },
        twitter: {
            card: "summary_large_image",
            title: ogTitle,
            description: cleanDescription,
            images: resolvedImages.map((img) => img.url),
        },
    };
}
