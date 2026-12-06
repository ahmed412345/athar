import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/seo/JsonLd";
import TripSearch from "@/components/trip-search";
import { buildPageMetadata } from "@/lib/seo/alternates";
import { cleanText, getApiBaseUrl, normalizeLocale } from "@/lib/seo/config";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/schema";
import type {
    PaginationMeta,
    TripFilterOptions,
    TripListItem,
} from "@/types/search";

interface TripSearchParams {
    text?: string;
    governorate?: string;
    category?: string;
    stops?: string;
    minStops?: string;
    maxStops?: string;
    sort?: string;
    page?: string;
    limit?: string;
}

interface PageProps {
    params: Promise<{ locale: string }>;
    searchParams: Promise<TripSearchParams>;
}

const DEFAULT_LIMIT = 9;

function hasActiveTripFilters(sp?: TripSearchParams): boolean {
    if (!sp) return false;
    const filterKeys: Array<keyof TripSearchParams> = [
        "text",
        "governorate",
        "category",
        "stops",
        "minStops",
        "maxStops",
        "sort",
        "limit",
    ];
    for (const key of filterKeys) {
        const val = sp[key];
        if (typeof val === "string" && val.trim().length > 0) {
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
    const filtered = hasActiveTripFilters(resolved);
    const queryText = cleanText(resolved?.text);
    const governorate = cleanText(resolved?.governorate);

    const baseTitle =
        locale === "ar"
            ? "استكشاف والبحث عن الرحلات الثقافية في مصر"
            : "Explore & Search Cultural Trips in Egypt";

    const title = queryText
        ? locale === "ar"
            ? `نتائج البحث عن "${queryText}" — الرحلات الثقافية`
            : `Search results for "${queryText}" — Cultural Trips`
        : governorate
          ? locale === "ar"
              ? `رحلات ${governorate} — الرحلات الثقافية`
              : `${governorate} Trips — Cultural Journeys`
          : baseTitle;

    const description =
        locale === "ar"
            ? "ابحث وصفّي الرحلات الثقافية والسياحية في مصر حسب المحافظة وعدد المحطات والأنشطة المتنوعة بين المتاحف والمعالم الأثرية."
            : "Search and filter curated cultural trips across Egypt by governorate, stop count, museums, and archaeological landmarks.";

    return buildPageMetadata({
        locale,
        pathname: "/trips/search",
        title,
        description,
        noIndex: filtered,
        keywords:
            locale === "ar"
                ? [
                      "بحث الرحلات في مصر",
                      "رحلات المحافظات المصرية",
                      "مسارات المتاحف والمعالم",
                  ]
                : [
                      "Search Egypt Trips",
                      "Egypt Governorate Itineraries",
                      "Museum and Landmark Routes",
                  ],
        images: [
            {
                url: "/images/trips/hero-luxor.png",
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
    const filtered = hasActiveTripFilters(resolved);

    const apiParams = new URLSearchParams();
    const forwardKeys = [
        "text",
        "governorate",
        "category",
        "stops",
        "minStops",
        "maxStops",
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

    let trips: TripListItem[] = [];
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
    let filterOptions: TripFilterOptions | null = null;
    let hasError = false;

    try {
        const [tripsRes, filtersRes] = await Promise.all([
            fetch(`${apiBase}/trip?${apiParams.toString()}`, {
                cache: "no-store",
            }),
            fetch(`${apiBase}/trip/filters`, {
                next: { revalidate: 300 },
            }).catch(() => null),
        ]);

        if (tripsRes.ok) {
            const result = await tripsRes.json();
            if (result?.success && Array.isArray(result.data)) {
                trips = result.data;
                if (result.pagination) {
                    pagination = result.pagination;
                } else {
                    const total = Number(
                        result.total ?? result.count ?? trips.length,
                    );
                    const pagesCount =
                        Number(result.pagesCount) ||
                        (total > 0 ? Math.ceil(total / pagination.limit) : 0);
                    pagination = {
                        ...pagination,
                        total,
                        pagesCount,
                        hasNextPage: pagination.page < pagesCount,
                        hasPrevPage: pagination.page > 1 && pagesCount > 0,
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
        console.error("Error fetching trips:", e);
        hasError = true;
    }

    const schemas = [
        buildWebPageSchema({
            locale,
            pathname: "/trips/search",
            type: filtered ? "SearchResultsPage" : "CollectionPage",
            name:
                locale === "ar"
                    ? "استكشاف الرحلات الثقافية في مصر"
                    : "Explore Cultural Trips in Egypt",
            description:
                locale === "ar"
                    ? "دليل البحث وتصفية الرحلات الثقافية عبر محافظات مصر."
                    : "Search and filter curated cultural journeys across Egypt.",
            image: "/images/trips/hero-luxor.png",
        }),
        buildBreadcrumbSchema(locale, [
            { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
            { name: locale === "ar" ? "الرحلات" : "Trips", pathname: "/trips" },
            {
                name: locale === "ar" ? "استكشاف الرحلات" : "Explore Trips",
                pathname: "/trips/search",
            },
        ]),
    ];

    return (
        <>
            <JsonLd data={schemas} />
            <TripSearch
                initialTrips={trips}
                pagination={pagination}
                filterOptions={filterOptions}
                hasError={hasError}
            />
        </>
    );
}
