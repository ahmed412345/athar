import type { MetadataRoute } from "next";
import {
    buildHreflangLanguages,
    buildLocalizedUrl,
} from "@/lib/seo/alternates";
import { SEO_LOCALES } from "@/lib/seo/config";
import { getSitemapInventory } from "@/lib/seo/fetchers";

export const revalidate = 3600;

const MAX_SITEMAP_URLS = 50_000;

/**
 * Canonical indexable static routes (locale-agnostic).
 * Bare "/" is intentionally omitted because next-intl middleware redirects "/"
 * to a locale-prefixed canonical route (/ar or /en).
 */
const STATIC_ROUTES: readonly string[] = [
    "",
    "/map",
    "/museums-artifacts",
    "/trips",
    "/trips/search",
    "/museum-education",
    "/museum-education/one-coin-seven-worlds",
    "/museum-education/mummification",
    "/museum-education/canopic-jars",
    "/museum-education/prosthetics/evolution",
    "/museum-education/prosthetics/lab",
    "/museum-education/eternal-gold/metal",
    "/museum-education/eternal-gold/mask",
    "/museum-education/ancient-animals/work",
    "/museum-education/ancient-animals/caravan",
    "/kemet-game",
    "/athari",
    "/about",
] as const;

function parseValidDate(raw?: string | null): Date | undefined {
    if (!raw) return undefined;
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? undefined : d;
}

function buildBilingualEntries(
    pathname: string,
    lastModified?: Date,
): MetadataRoute.Sitemap {
    const languages = buildHreflangLanguages(pathname);

    return SEO_LOCALES.map((locale) => ({
        url: buildLocalizedUrl(locale, pathname),
        ...(lastModified ? { lastModified } : {}),
        alternates: {
            languages,
        },
    }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const entries: MetadataRoute.Sitemap = [];

    for (const pathname of STATIC_ROUTES) {
        entries.push(...buildBilingualEntries(pathname));
    }

    try {
        const inventory = await getSitemapInventory();

        for (const museum of inventory.museums) {
            entries.push(
                ...buildBilingualEntries(
                    `/museums-artifacts/museums/${encodeURIComponent(museum.id)}`,
                    parseValidDate(museum.updatedAt),
                ),
            );
        }

        for (const artifact of inventory.artifacts) {
            entries.push(
                ...buildBilingualEntries(
                    `/museums-artifacts/artifacts/${encodeURIComponent(artifact.id)}`,
                    parseValidDate(artifact.updatedAt),
                ),
            );
        }

        for (const trip of inventory.trips) {
            entries.push(
                ...buildBilingualEntries(
                    `/trips/${encodeURIComponent(trip.id)}`,
                    parseValidDate(trip.updatedAt),
                ),
            );
        }
    } catch (error) {
        console.error("Failed to populate dynamic sitemap entries:", error);
    }

    return entries.slice(0, MAX_SITEMAP_URLS);
}
