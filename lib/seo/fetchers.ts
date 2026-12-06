import { cache } from "react";
import type { MuseumData } from "@/components/museum-details";
import { getApiBaseUrl } from "./config";

export interface ArtifactLocalizedContent {
    name?: string;
    about?: string;
    objectType?: string;
    period?: string;
    artist?: string;
    excavationPlace?: string;
    excavator?: string;
    story?: string;
    materials?: string[];
}

export interface ArtifactLocationRef {
    _id: string;
    ar?: { name?: string };
    en?: { name?: string };
}

export interface ArtifactModel3DCredit {
    license?: string;
    author?: string;
    source?: string;
    commercial?: boolean;
}

export interface ArtifactDetailRecord {
    _id: string;
    ar?: ArtifactLocalizedContent;
    en?: ArtifactLocalizedContent;
    model3D?: string;
    model3DCredit?: ArtifactModel3DCredit;
    model3DNote?: string;
    model3DQuality?: string;
    dimensions?: {
        length?: number;
        width?: number;
        height?: number;
        unit?: string;
    };
    currentLocation?: ArtifactLocationRef | string;
    pics?: string[];
    relatedArtifacts?: Array<{
        _id: string;
        ar?: { name?: string; about?: string };
        en?: { name?: string; about?: string };
        pics?: string[];
    }>;
    keywords?: string[];
    createdAt?: string;
    updatedAt?: string;
}

export interface TripStopLocalized {
    name?: string;
    governorate?: string;
    category?: string;
    period?: string;
    short?: string;
    description?: string;
    tip?: string;
}

export interface TripStopRecord {
    _id?: string;
    id: string;
    coords?: [number, number] | number[];
    mapURL?: string;
    ar?: TripStopLocalized;
    en?: TripStopLocalized;
    images?: Array<{
        _id?: string;
        src: string;
        alt?: { ar?: string; en?: string } | string;
    }>;
}

export interface TripDetailRecord {
    _id: string;
    keywords?: string[];
    ar?: {
        eyebrow?: string;
        title?: string;
        subtitle?: string;
        description?: string;
    };
    en?: {
        eyebrow?: string;
        title?: string;
        subtitle?: string;
        description?: string;
    };
    stops: TripStopRecord[];
    createdAt?: string;
    updatedAt?: string;
}

export interface SitemapEntityRecord {
    id: string;
    updatedAt?: string | null;
}

export interface SitemapInventory {
    museums: SitemapEntityRecord[];
    artifacts: SitemapEntityRecord[];
    trips: SitemapEntityRecord[];
}

async function fetchJsonWithTimeout<T>(
    url: string,
    init: RequestInit & { next?: { revalidate?: number } },
    timeoutMs = 10000,
): Promise<T | null> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
        const res = await fetch(url, {
            ...init,
            signal: controller.signal,
        });
        if (!res.ok) return null;
        return (await res.json()) as T;
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

export const getMuseumById = cache(
    async (id: string): Promise<MuseumData | null> => {
        if (!id) return null;
        const apiBase = getApiBaseUrl();
        const json = await fetchJsonWithTimeout<{
            success?: boolean;
            data?: MuseumData;
        }>(`${apiBase}/museum/${encodeURIComponent(id)}`, {
            next: { revalidate: 300 },
        });

        if (json?.success && json.data) {
            return json.data;
        }
        return null;
    },
);

export const getArtifactById = cache(
    async (id: string): Promise<ArtifactDetailRecord | null> => {
        if (!id) return null;
        const apiBase = getApiBaseUrl();
        const json = await fetchJsonWithTimeout<{
            success?: boolean;
            data?: ArtifactDetailRecord;
        }>(`${apiBase}/artifact/${encodeURIComponent(id)}`, {
            next: { revalidate: 300 },
        });

        if (json?.success && json.data) {
            return json.data;
        }
        return null;
    },
);

export const getTripById = cache(
    async (id: string): Promise<TripDetailRecord | null> => {
        if (!id) return null;
        const apiBase = getApiBaseUrl();
        const json = await fetchJsonWithTimeout<{
            success?: boolean;
            data?: TripDetailRecord;
        }>(`${apiBase}/trip/${encodeURIComponent(id)}`, {
            next: { revalidate: 300 },
        });

        if (json?.success && json.data) {
            return json.data;
        }
        return null;
    },
);

async function fetchPaginatedFallbackIds(
    endpointPath: string,
    extractItems: (payload: any) => Array<{ _id?: string; updatedAt?: string; createdAt?: string }>,
    maxPages = 20,
): Promise<SitemapEntityRecord[]> {
    const apiBase = getApiBaseUrl();
    const seen = new Map<string, SitemapEntityRecord>();

    for (let page = 1; page <= maxPages; page++) {
        const separator = endpointPath.includes("?") ? "&" : "?";
        const payload = await fetchJsonWithTimeout<any>(
            `${apiBase}${endpointPath}${separator}limit=50&page=${page}`,
            { next: { revalidate: 3600 } },
            8000,
        );

        if (!payload?.success) break;

        const batch = extractItems(payload);
        if (!Array.isArray(batch) || batch.length === 0) break;

        for (const item of batch) {
            if (!item?._id) continue;
            const id = String(item._id);
            if (!seen.has(id)) {
                seen.set(id, {
                    id,
                    updatedAt: item.updatedAt || item.createdAt || null,
                });
            }
        }

        const hasNext =
            Boolean(payload?.pagination?.hasNextPage) ||
            (typeof payload?.pagesCount === "number" && page < payload.pagesCount);

        if (!hasNext) break;
    }

    return Array.from(seen.values());
}

/**
 * Fetches all indexable museum, artifact, and trip IDs with real lastmod timestamps.
 * Uses the dedicated lightweight Express endpoint (/api/seo/sitemap) first, and falls
 * back gracefully to paginated search endpoints if the backend deployment has not yet
 * rolled out /api/seo/sitemap.
 */
export async function getSitemapInventory(): Promise<SitemapInventory> {
    const apiBase = getApiBaseUrl();

    const dedicated = await fetchJsonWithTimeout<{
        success?: boolean;
        data?: {
            museums?: SitemapEntityRecord[];
            artifacts?: SitemapEntityRecord[];
            trips?: SitemapEntityRecord[];
        };
    }>(`${apiBase}/seo/sitemap`, { next: { revalidate: 3600 } }, 10000);

    if (dedicated?.success && dedicated.data) {
        return {
            museums: Array.isArray(dedicated.data.museums)
                ? dedicated.data.museums.filter((m) => Boolean(m?.id))
                : [],
            artifacts: Array.isArray(dedicated.data.artifacts)
                ? dedicated.data.artifacts.filter((a) => Boolean(a?.id))
                : [],
            trips: Array.isArray(dedicated.data.trips)
                ? dedicated.data.trips.filter((t) => Boolean(t?.id))
                : [],
        };
    }

    const [museums, artifacts, trips] = await Promise.all([
        fetchPaginatedFallbackIds(
            "/museum-artifact?category=museum",
            (p) => p?.data?.museums || p?.data?.items || [],
        ),
        fetchPaginatedFallbackIds(
            "/museum-artifact?category=artifact",
            (p) => p?.data?.artifacts || p?.data?.items || [],
        ),
        fetchPaginatedFallbackIds("/trip", (p) => p?.data || []),
    ]);

    return { museums, artifacts, trips };
}
