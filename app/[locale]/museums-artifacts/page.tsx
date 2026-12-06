import SearchPage from "@/components/museums-artifacts/search-page";
import type {
    MixedArchiveItem,
    MuseumArtifactCounts,
    MuseumArtifactFilterOptions,
    PaginationMeta,
} from "@/types/search";

interface PageProps {
    params: Promise<{ locale: string }>;
    searchParams: Promise<{
        text?: string;
        category?: string;
        museumType?: string;
        price?: string;
        maxPrice?: string;
        period?: string;
        objectType?: string;
        has3D?: string;
        museumId?: string;
        sort?: string;
        page?: string;
        limit?: string;
    }>;
}

const DEFAULT_LIMIT = 12;

export default async function Page({ params, searchParams }: PageProps) {
    const [{ locale }, resolved] = await Promise.all([params, searchParams]);
    const lang = locale === "en" ? "en" : "ar";

    const apiParams = new URLSearchParams();
    const forwardKeys = [
        "text",
        "category",
        "museumType",
        "price",
        "maxPrice",
        "period",
        "objectType",
        "has3D",
        "museumId",
        "sort",
        "page",
        "limit",
    ] as const;

    for (const key of forwardKeys) {
        const val = resolved?.[key];
        if (typeof val === "string" && val.trim()) {
            apiParams.set(key, val.trim());
        }
    }
    apiParams.set("lang", lang);

    const apiBase = process.env.NEXT_PUBLIC_API_URL;

    let items: MixedArchiveItem[] = [];
    let pagination: PaginationMeta = {
        page: Math.max(1, parseInt(resolved?.page || "1", 10) || 1),
        limit: Math.max(1, parseInt(resolved?.limit || String(DEFAULT_LIMIT), 10) || DEFAULT_LIMIT),
        total: 0,
        pagesCount: 0,
        hasNextPage: false,
        hasPrevPage: false,
    };
    let counts: MuseumArtifactCounts = { all: 0, museums: 0, artifacts: 0 };
    let filterOptions: MuseumArtifactFilterOptions | null = null;
    let hasError = false;

    try {
        const [searchRes, filtersRes] = await Promise.all([
            fetch(`${apiBase}/museum-artifact?${apiParams.toString()}`, {
                cache: "no-store",
            }),
            fetch(`${apiBase}/museum-artifact/filters`, {
                next: { revalidate: 300 },
            }).catch(() => null),
        ]);

        if (searchRes.ok) {
            const result = await searchRes.json();
            if (result?.success && result?.data) {
                if (Array.isArray(result.data.items)) {
                    items = result.data.items;
                } else {
                    const museums = Array.isArray(result.data.museums)
                        ? result.data.museums.map((m: any) => ({
                              ...m,
                              kind: "museum" as const,
                          }))
                        : [];
                    const artifacts = Array.isArray(result.data.artifacts)
                        ? result.data.artifacts.map((a: any) => ({
                              ...a,
                              kind: "artifact" as const,
                          }))
                        : [];
                    items = [...museums, ...artifacts];
                }

                if (result.pagination) {
                    pagination = result.pagination;
                } else {
                    const pagesCount = Number(result.pagesCount) || (items.length > 0 ? 1 : 0);
                    pagination = {
                        ...pagination,
                        total: items.length,
                        pagesCount,
                        hasNextPage: pagination.page < pagesCount,
                        hasPrevPage: pagination.page > 1 && pagesCount > 0,
                    };
                }

                if (result.counts) {
                    counts = result.counts;
                } else {
                    const mCount = items.filter((i) => i.kind === "museum").length;
                    const aCount = items.filter((i) => i.kind === "artifact").length;
                    counts = {
                        all: mCount + aCount,
                        museums: mCount,
                        artifacts: aCount,
                    };
                }
            } else {
                hasError = true;
            }
        } else {
            hasError = true;
        }

        if (filtersRes && filtersRes.ok) {
            const filtersJson = await filtersRes.json();
            if (filtersJson?.success && filtersJson?.data) {
                filterOptions = filtersJson.data;
            }
        }
    } catch (e) {
        console.error("Error fetching museums & artifacts:", e);
        hasError = true;
    }

    return (
        <SearchPage
            items={items}
            pagination={pagination}
            counts={counts}
            filterOptions={filterOptions}
            hasError={hasError}
        />
    );
}
