import TripSearch from "@/components/trip-search";
import type {
    PaginationMeta,
    TripFilterOptions,
    TripListItem,
} from "@/types/search";

interface PageProps {
    params: Promise<{ locale: string }>;
    searchParams: Promise<{
        text?: string;
        governorate?: string;
        category?: string;
        stops?: string;
        minStops?: string;
        maxStops?: string;
        sort?: string;
        page?: string;
        limit?: string;
    }>;
}

const DEFAULT_LIMIT = 9;

export default async function Page({ params, searchParams }: PageProps) {
    const [{ locale }, resolved] = await Promise.all([params, searchParams]);
    const lang = locale === "en" ? "en" : "ar";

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

    const apiBase = process.env.NEXT_PUBLIC_API_URL;

    let trips: TripListItem[] = [];
    let pagination: PaginationMeta = {
        page: Math.max(1, parseInt(resolved?.page || "1", 10) || 1),
        limit: Math.max(
            1,
            parseInt(resolved?.limit || String(DEFAULT_LIMIT), 10) || DEFAULT_LIMIT,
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
                    const total = Number(result.total ?? result.count ?? trips.length);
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

    return (
        <TripSearch
            initialTrips={trips}
            pagination={pagination}
            filterOptions={filterOptions}
            hasError={hasError}
        />
    );
}
