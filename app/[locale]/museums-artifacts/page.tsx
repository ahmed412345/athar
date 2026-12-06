import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import SearchPage from "@/components/museums-artifacts/search-page";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo/alternates";
import { cleanText, getApiBaseUrl, normalizeLocale } from "@/lib/seo/config";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/schema";
import type {
    MixedArchiveItem,
    MuseumArtifactCounts,
    MuseumArtifactFilterOptions,
    PaginationMeta,
} from "@/types/search";

interface ArchiveSearchParams {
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
}

interface PageProps {
    params: Promise<{ locale: string }>;
    searchParams: Promise<ArchiveSearchParams>;
}

const DEFAULT_LIMIT = 12;

function hasActiveArchiveFilters(sp?: ArchiveSearchParams): boolean {
    if (!sp) return false;
    const filterKeys: Array<keyof ArchiveSearchParams> = [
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
        "limit",
    ];
    for (const key of filterKeys) {
        const val = sp[key];
        if (typeof val === "string" && val.trim().length > 0) {
            if (key === "category" && val.trim().toLowerCase() === "all") continue;
            if (key === "sort" && val.trim().toLowerCase() === "relevant") continue;
            return true;
        }
    }
    const pageNum = parseInt(sp.page || "1", 10);
    return Number.isFinite(pageNum) && pageNum > 1;
}

export async function generateMetadata({
    params,
    searchParams,
}: PageProps): Promise<Metadata> {
    const [{ locale: rawLocale }, resolved] = await Promise.all([
        params,
        searchParams,
    ]);
    const locale = normalizeLocale(rawLocale);
    const filtered = hasActiveArchiveFilters(resolved);
    const queryText = cleanText(resolved?.text);

    const baseTitle =
        locale === "ar"
            ? "أرشيف المتاحف والقطع الأثرية المصرية"
            : "Egyptian Museums & Artifacts Archive";

    const title = queryText
        ? locale === "ar"
            ? `نتائج البحث عن "${queryText}" — المتاحف والآثار`
            : `Search results for "${queryText}" — Museums & Artifacts`
        : baseTitle;

    const description =
        locale === "ar"
            ? "تصفح وابحث في دليل المتاحف المصرية والقطع الأثرية والنماذج ثلاثية الأبعاد مع فلاتر للعصور التاريخية ونوع القطع وأسعار التذاكر."
            : "Browse and search Egypt’s museums, ancient artifacts, and 3D models by historical era, object type, museum category, and ticket pricing.";

    return buildPageMetadata({
        locale,
        pathname: "/museums-artifacts",
        title,
        description,
        noIndex: filtered,
        keywords:
            locale === "ar"
                ? [
                      "متاحف مصر",
                      "قطع أثرية مصرية",
                      "أرشيف الآثار المصرية",
                      "نماذج ثلاثية الأبعاد للآثار",
                      "أسعار تذاكر المتاحف المصرية",
                  ]
                : [
                      "Egyptian Museums Directory",
                      "Ancient Egyptian Artifacts Archive",
                      "3D Egyptian Artifacts",
                      "Egypt Museum Tickets",
                      "Kemet Eye Archive",
                  ],
        images: [
            {
                url: "/museum-hall.png",
                alt: baseTitle,
            },
        ],
    });
}

export default async function Page({ params, searchParams }: PageProps) {
    const [{ locale: rawLocale }, resolved] = await Promise.all([
        params,
        searchParams,
    ]);
    const locale = normalizeLocale(rawLocale);
    setRequestLocale(locale);
    const lang = locale;
    const filtered = hasActiveArchiveFilters(resolved);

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

    const apiBase = getApiBaseUrl();

    let items: MixedArchiveItem[] = [];
    let pagination: PaginationMeta = {
        page: Math.max(1, parseInt(resolved?.page || "1", 10) || 1),
        limit: Math.max(
            1,
            parseInt(resolved?.limit || String(DEFAULT_LIMIT), 10) ||
                DEFAULT_LIMIT,
        ),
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
                    const pagesCount =
                        Number(result.pagesCount) || (items.length > 0 ? 1 : 0);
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
                    const aCount = items.filter(
                        (i) => i.kind === "artifact",
                    ).length;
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

    const schemas = [
        buildWebPageSchema({
            locale,
            pathname: "/museums-artifacts",
            type: filtered ? "SearchResultsPage" : "CollectionPage",
            name:
                locale === "ar"
                    ? "أرشيف المتاحف والقطع الأثرية المصرية"
                    : "Egyptian Museums & Artifacts Archive",
            description:
                locale === "ar"
                    ? "دليل رقمي شامل للمتاحف والقطع الأثرية في مصر."
                    : "Comprehensive digital archive of Egypt’s museums and ancient artifacts.",
            image: "/museum-hall.png",
        }),
        buildBreadcrumbSchema(locale, [
            { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
            {
                name:
                    locale === "ar"
                        ? "المتاحف والآثار"
                        : "Museums & Artifacts",
                pathname: "/museums-artifacts",
            },
        ]),
    ];

    return (
        <>
            <JsonLd data={schemas} />
            <SearchPage
                items={items}
                pagination={pagination}
                counts={counts}
                filterOptions={filterOptions}
                hasError={hasError}
            />
        </>
    );
}
