"use client";

import Image from "next/image";
import Link from "next/link";
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    useTransition,
} from "react";
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    ChevronDown,
    Compass,
    Layers,
    MapPin,
    RotateCcw,
    Search,
    SlidersHorizontal,
    X,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { C } from "@/lib/colors";
import PaginationControls from "@/components/ui/pagination-controls";
import type {
    FilterOption,
    PaginationMeta,
    TripFilterOptions,
    TripListItem,
} from "@/types/search";

interface TripSearchProps {
    initialTrips: TripListItem[];
    pagination: PaginationMeta;
    filterOptions: TripFilterOptions | null;
    hasError?: boolean;
}

type TripSort = "relevant" | "az" | "za" | "stops_desc" | "stops_asc";
type StopsRange = "" | "short" | "medium" | "long";

const DEBOUNCE_MS = 450;
const FALLBACK_TRIP_IMAGE = "/images/ancient-hero.png";

const FALLBACK_CATEGORIES: FilterOption[] = [
    { value: "museum", ar: "متاحف", en: "Museums" },
    { value: "landmark", ar: "معالم أثرية", en: "Landmarks" },
    { value: "beach", ar: "شاطئ وكورنيش", en: "Beach & Corniche" },
    { value: "park", ar: "حدائق وطبيعة", en: "Parks & Nature" },
    { value: "restaurant", ar: "مطاعم", en: "Restaurants" },
    { value: "cafe", ar: "مقاهي", en: "Cafés" },
    { value: "hotel", ar: "فنادق", en: "Hotels" },
    { value: "mall", ar: "تسوق", en: "Shopping" },
];

const FALLBACK_GOVERNORATES: FilterOption[] = [
    { value: "cairo", ar: "القاهرة", en: "Cairo" },
    { value: "giza", ar: "الجيزة", en: "Giza" },
    { value: "alexandria", ar: "الإسكندرية", en: "Alexandria" },
    { value: "luxor", ar: "الأقصر", en: "Luxor" },
    { value: "aswan", ar: "أسوان", en: "Aswan" },
    { value: "matrouh", ar: "مطروح", en: "Matrouh" },
    { value: "qalyubia", ar: "القليوبية", en: "Qalyubia" },
    { value: "fayoum", ar: "الفيوم", en: "Fayoum" },
    { value: "beni_suef", ar: "بني سويف", en: "Beni Suef" },
    { value: "minya", ar: "المنيا", en: "Minya" },
    { value: "assiut", ar: "أسيوط", en: "Assiut" },
    { value: "sohag", ar: "سوهاج", en: "Sohag" },
    { value: "qena", ar: "قنا", en: "Qena" },
    { value: "suez", ar: "السويس", en: "Suez" },
    { value: "south_sinai", ar: "جنوب سيناء", en: "South Sinai" },
];

const a = (hex: string, alpha: number) =>
    hex +
    Math.round(alpha * 255)
        .toString(16)
        .padStart(2, "0");

export default function TripSearch({
    initialTrips,
    pagination,
    filterOptions,
    hasError = false,
}: TripSearchProps) {
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();
    const [isPending, startTransition] = useTransition();

    const locale = useLocale();
    const lang = locale === "ar" ? "ar" : "en";
    const isRtl = lang === "ar";
    const tr = useTranslations("Trips");
    const ExploreArrow = isRtl ? ArrowLeft : ArrowRight;

    // URL-driven filter state
    const urlText = searchParams.get("text") || "";
    const governorate = searchParams.get("governorate") || "";
    const selectedCategories = useMemo(() => {
        const raw = searchParams.get("category") || "";
        return raw
            .split(",")
            .map((c) => c.trim().toLowerCase())
            .filter(Boolean);
    }, [searchParams]);
    const rawStops = searchParams.get("stops") || "";
    const stopsRange: StopsRange =
        rawStops === "short" || rawStops === "medium" || rawStops === "long"
            ? rawStops
            : "";
    const rawSort = searchParams.get("sort") || "relevant";
    const sort: TripSort =
        rawSort === "az" ||
        rawSort === "za" ||
        rawSort === "stops_desc" ||
        rawSort === "stops_asc"
            ? rawSort
            : "relevant";

    const activeFilterCount =
        (governorate ? 1 : 0) +
        selectedCategories.length +
        (stopsRange ? 1 : 0);

    const [query, setQuery] = useState(urlText);
    const [filtersOpen, setFiltersOpen] = useState(true);
    const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

    const lastPushedText = useRef(urlText);
    const resultsRef = useRef<HTMLElement>(null);

    const governoratesList = filterOptions?.governorates ?? FALLBACK_GOVERNORATES;
    const categoriesList = filterOptions?.categories ?? FALLBACK_CATEGORIES;

    const updateUrl = useCallback(
        (
            updates: Record<string, string | null | undefined>,
            opts: {
                resetPage?: boolean;
                mode?: "push" | "replace";
                scrollToResults?: boolean;
            } = {},
        ) => {
            const {
                resetPage = true,
                mode = "push",
                scrollToResults = false,
            } = opts;

            const params = new URLSearchParams(searchParams.toString());

            for (const [key, value] of Object.entries(updates)) {
                if (
                    value === null ||
                    value === undefined ||
                    value === "" ||
                    (key === "sort" && value === "relevant") ||
                    (key === "page" && value === "1")
                ) {
                    params.delete(key);
                } else {
                    params.set(key, value);
                }
            }

            if (resetPage && !("page" in updates)) {
                params.delete("page");
            }

            const qs = params.toString();
            const target = qs ? `${pathname}?${qs}` : pathname;

            startTransition(() => {
                if (mode === "replace") {
                    router.replace(target, { scroll: false });
                } else {
                    router.push(target, { scroll: false });
                }
            });

            if (scrollToResults && resultsRef.current) {
                resultsRef.current.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
            }
        },
        [pathname, router, searchParams],
    );

    // Sync input field on browser back/forward
    useEffect(() => {
        if (urlText !== lastPushedText.current) {
            lastPushedText.current = urlText;
            setQuery(urlText);
        }
    }, [urlText]);

    // Debounced text search synced to URL
    useEffect(() => {
        const trimmed = query.trim();
        if (trimmed === lastPushedText.current) return;
        const timer = setTimeout(() => {
            lastPushedText.current = trimmed;
            updateUrl(
                { text: trimmed || null },
                { resetPage: true, mode: "replace" },
            );
        }, DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [query, updateUrl]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = query.trim();
        lastPushedText.current = trimmed;
        updateUrl({ text: trimmed || null }, { resetPage: true, mode: "push" });
    };

    const handleClearSearch = () => {
        setQuery("");
        lastPushedText.current = "";
        updateUrl({ text: null }, { resetPage: true, mode: "push" });
    };

    const handleToggleCategory = (catValue: string) => {
        const exists = selectedCategories.includes(catValue);
        const next = exists
            ? selectedCategories.filter((c) => c !== catValue)
            : [...selectedCategories, catValue];
        updateUrl({ category: next.length > 0 ? next.join(",") : null });
    };

    const handleResetAll = () => {
        setQuery("");
        lastPushedText.current = "";
        updateUrl(
            {
                text: null,
                governorate: null,
                category: null,
                stops: null,
                minStops: null,
                maxStops: null,
                sort: null,
                page: null,
            },
            { resetPage: true, mode: "push" },
        );
    };

    const handlePageChange = (nextPage: number) => {
        updateUrl(
            { page: String(nextPage) },
            { resetPage: false, mode: "push", scrollToResults: true },
        );
    };

    const getCategoryLabel = useCallback(
        (catKey: string) => {
            const opt = categoriesList.find((c) => c.value === catKey);
            if (opt) return opt[lang];
            try {
                return tr(`stopCategories.${catKey}` as any);
            } catch {
                return catKey;
            }
        },
        [categoriesList, lang, tr],
    );

    const getGovernorateLabel = useCallback(
        (govVal: string) => {
            const opt = governoratesList.find(
                (g) =>
                    g.value.toLowerCase() === govVal.toLowerCase() ||
                    g.ar === govVal ||
                    g.en.toLowerCase() === govVal.toLowerCase(),
            );
            return opt ? opt[lang] : govVal;
        },
        [governoratesList, lang],
    );

    const trips = useMemo(
        () =>
            initialTrips.map((trip) => {
                const content = trip[lang] || trip.ar || trip.en || { title: "" };
                const firstStop = trip.stops?.[0];
                const stopContent =
                    firstStop?.[lang] || firstStop?.ar || firstStop?.en || {};

                const normalizedGov = trip.governorates?.[0]?.[lang];
                const fallbackGov = (stopContent.governorate || "").trim();

                return {
                    id: trip._id,
                    title: (content.title || "").trim(),
                    eyebrow: (content.eyebrow || "").trim(),
                    subtitle: (content.subtitle || "").trim(),
                    governorate: normalizedGov || fallbackGov,
                    stopsCount: trip.stopsCount ?? trip.stops?.length ?? 0,
                    categories: (trip.categories || [])
                        .filter((c) => c && c !== "other")
                        .slice(0, 3),
                    image:
                        (typeof trip.coverImage === "string" &&
                            trip.coverImage.trim()) ||
                        trip.stops
                            ?.flatMap((s) =>
                                Array.isArray(s?.images) ? s.images : [],
                            )
                            .find(
                                (img) =>
                                    typeof img?.src === "string" &&
                                    img.src.trim(),
                            )
                            ?.src?.trim() ||
                        FALLBACK_TRIP_IMAGE,
                };
            }),
        [initialTrips, lang],
    );

    const activeChips = useMemo(() => {
        const chips: Array<{ key: string; label: string; onRemove: () => void }> = [];

        if (governorate) {
            chips.push({
                key: "governorate",
                label: `${tr("governorateLabel")}: ${getGovernorateLabel(governorate)}`,
                onRemove: () => updateUrl({ governorate: null }),
            });
        }

        for (const cat of selectedCategories) {
            chips.push({
                key: `cat-${cat}`,
                label: getCategoryLabel(cat),
                onRemove: () => handleToggleCategory(cat),
            });
        }

        if (stopsRange) {
            const labelMap: Record<Exclude<StopsRange, "">, string> = {
                short: tr("stopsShort"),
                medium: tr("stopsMedium"),
                long: tr("stopsLong"),
            };
            chips.push({
                key: "stops",
                label: labelMap[stopsRange],
                onRemove: () => updateUrl({ stops: null }),
            });
        }

        return chips;
    }, [
        governorate,
        selectedCategories,
        stopsRange,
        tr,
        getGovernorateLabel,
        getCategoryLabel,
        updateUrl,
    ]);

    const rangeFrom =
        pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
    const rangeTo = Math.min(pagination.page * pagination.limit, pagination.total);

    return (
        <main
            dir={isRtl ? "rtl" : "ltr"}
            style={
                {
                    "--gold": C.gold,
                    "--champagne": C.champagne,
                    "--ivory": C.ivory,
                    "--gray": C.gray,
                    "--turquoise": C.turquoise,
                } as React.CSSProperties
            }
            className="min-h-screen bg-[#080A09] text-[#EAE4DA]"
        >
            <div className="mx-auto w-full max-w-500 px-5 pb-20 sm:px-8 lg:px-12">
                {/* Hero */}
                <section className="relative isolate flex min-h-120 items-end overflow-hidden rounded-2xl border border-[#EAE4DA]/[0.09] bg-[#111412] px-6 pb-8 pt-24 sm:min-h-107.5 sm:px-12 sm:pb-12">
                    <Image
                        src="/images/ancient-hero.png"
                        alt={tr("heroImageAlt")}
                        fill
                        priority
                        unoptimized
                        className="-z-20 object-cover"
                    />
                    <div
                        className={`absolute inset-0 -z-10 from-[#080A09]/95 via-[#080A09]/60 to-[#080A09]/15 ${
                            isRtl ? "bg-linear-to-l" : "bg-linear-to-r"
                        }`}
                    />
                    <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#080A09]/80 via-transparent to-transparent" />
                    <div className="max-w-xl">
                        <p
                            className={`mb-4 text-[11px] font-medium text-[#2D8F8A] ${
                                isRtl ? "tracking-normal" : "tracking-[0.12em]"
                            }`}
                        >
                            {tr("heroEyebrow")}
                        </p>
                        <h1 className="font-serif text-4xl font-medium leading-[1.2] text-[#EAE4DA] sm:text-6xl">
                            {tr("heroTitleLine1")}
                            <br />
                            <span className="text-[#D9BC8E]">
                                {tr("heroTitleHighlight")}
                            </span>
                        </h1>
                        <p className="mt-5 max-w-md text-sm leading-7 text-[#EAE4DA]/75">
                            {tr("heroSubtitle")}
                        </p>
                    </div>
                </section>

                {/* Search Input */}
                <section className="relative z-10 mx-auto -mt-7 max-w-3xl">
                    <form
                        onSubmit={handleSearchSubmit}
                        className="flex items-center gap-3 rounded-2xl border bg-[#111412]/95 px-4 py-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors duration-200 focus-within:border-[#C29E68]/60"
                        style={{
                            borderColor: isPending
                                ? C.turquoise
                                : C.hairline,
                        }}
                    >
                        <Search
                            className={`h-5 w-5 shrink-0 ${isPending ? "animate-pulse" : ""}`}
                            strokeWidth={1.5}
                            style={{ color: isPending ? C.turquoise : C.gold }}
                        />
                        <input
                            aria-label={tr("searchPlaceholder")}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={tr("searchPlaceholder")}
                            autoComplete="off"
                            className="w-full bg-transparent text-sm text-[#EAE4DA] outline-none placeholder:text-[#9E9B94]/70"
                        />
                        {query && (
                            <button
                                type="button"
                                onClick={handleClearSearch}
                                aria-label={tr("clearSearch")}
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#9E9B94] transition-colors duration-200 hover:bg-[#181C1A] hover:text-[#EAE4DA] cursor-pointer"
                            >
                                <X className="h-4 w-4" strokeWidth={1.5} />
                            </button>
                        )}
                    </form>
                </section>

                {/* Toolbar & Filters */}
                <section
                    ref={resultsRef}
                    className="mt-8 scroll-mt-24 space-y-5"
                >
                    <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                        <p className="text-sm font-medium text-[#EAE4DA] tabular-nums">
                            {tr("resultsCount", { count: pagination.total })}
                        </p>

                        <button
                            type="button"
                            onClick={() => setFiltersOpen((v) => !v)}
                            aria-expanded={filtersOpen}
                            className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors duration-200 cursor-pointer"
                            style={{
                                borderColor:
                                    filtersOpen || activeFilterCount > 0
                                        ? a(C.gold, 0.55)
                                        : C.hairline,
                                backgroundColor:
                                    filtersOpen || activeFilterCount > 0
                                        ? C.raised
                                        : C.charcoal,
                                color: C.ivory,
                            }}
                        >
                            <SlidersHorizontal
                                className="h-3.5 w-3.5"
                                strokeWidth={1.5}
                                style={{ color: C.gold }}
                            />
                            <span>{tr("filters")}</span>
                            {activeFilterCount > 0 && (
                                <span
                                    className="flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-semibold tabular-nums"
                                    style={{
                                        backgroundColor: C.turquoise,
                                        color: C.black,
                                    }}
                                >
                                    {activeFilterCount}
                                </span>
                            )}
                        </button>

                        <span
                            className="hidden h-px flex-1 md:block"
                            style={{ backgroundColor: C.hairline }}
                        />

                        <div className="relative ms-auto flex items-center md:ms-0">
                            <select
                                aria-label={tr("sortBy")}
                                value={sort}
                                disabled={isPending}
                                onChange={(e) =>
                                    updateUrl({ sort: e.target.value as TripSort })
                                }
                                className="appearance-none rounded-full border py-2.5 pe-10 ps-5 text-xs outline-none transition-colors duration-200 hover:border-[#C29E68]/45 focus:border-[#C29E68]/60 cursor-pointer"
                                style={{
                                    borderColor: C.hairline,
                                    backgroundColor: C.charcoal,
                                    color: C.ivory,
                                }}
                            >
                                <option value="relevant">
                                    {tr("sortBy")}: {tr("sortRelevant")}
                                </option>
                                <option value="az">
                                    {tr("sortBy")}: {tr("sortAZ")}
                                </option>
                                <option value="za">
                                    {tr("sortBy")}: {tr("sortZA")}
                                </option>
                                <option value="stops_desc">
                                    {tr("sortBy")}: {tr("sortStopsDesc")}
                                </option>
                                <option value="stops_asc">
                                    {tr("sortBy")}: {tr("sortStopsAsc")}
                                </option>
                            </select>
                            <ChevronDown
                                className="pointer-events-none absolute end-4 h-4 w-4"
                                strokeWidth={1.5}
                                style={{ color: C.gray }}
                            />
                        </div>
                    </div>

                    {/* Filter Panel */}
                    {filtersOpen && (
                        <div
                            className="rounded-2xl border p-5 sm:p-6"
                            style={{
                                borderColor: C.hairline,
                                backgroundColor: C.charcoal,
                            }}
                        >
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                                {/* Governorate Select */}
                                <div className="lg:col-span-4">
                                    <label
                                        htmlFor="trip-governorate-filter"
                                        className="mb-2 flex items-center gap-2 text-xs font-medium"
                                        style={{ color: C.ivory }}
                                    >
                                        <MapPin
                                            className="h-3.5 w-3.5"
                                            strokeWidth={1.5}
                                            style={{ color: C.gold }}
                                        />
                                        {tr("governorateLabel")}
                                    </label>
                                    <div className="relative">
                                        <select
                                            id="trip-governorate-filter"
                                            value={governorate}
                                            disabled={isPending}
                                            onChange={(e) =>
                                                updateUrl({
                                                    governorate:
                                                        e.target.value || null,
                                                })
                                            }
                                            className="w-full appearance-none rounded-xl border py-2.5 pe-9 ps-4 text-xs outline-none transition-colors duration-200 focus:border-[#C29E68]/60 cursor-pointer"
                                            style={{
                                                borderColor: governorate
                                                    ? a(C.gold, 0.55)
                                                    : C.hairline,
                                                backgroundColor: C.black,
                                                color: C.ivory,
                                            }}
                                        >
                                            <option value="">
                                                {tr("allGovernorates")}
                                            </option>
                                            {governorate &&
                                                !governoratesList.some(
                                                    (g) => g.value === governorate,
                                                ) && (
                                                    <option value={governorate}>
                                                        {getGovernorateLabel(governorate)}
                                                    </option>
                                                )}
                                            {governoratesList.map((gov) => (
                                                <option
                                                    key={gov.value}
                                                    value={gov.value}
                                                >
                                                    {gov[lang]}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown
                                            className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2"
                                            strokeWidth={1.5}
                                            style={{ color: C.gray }}
                                        />
                                    </div>
                                </div>

                                {/* Stops Length Segmented Control */}
                                <div className="lg:col-span-8">
                                    <span
                                        className="mb-2 flex items-center gap-2 text-xs font-medium"
                                        style={{ color: C.ivory }}
                                    >
                                        <Layers
                                            className="h-3.5 w-3.5"
                                            strokeWidth={1.5}
                                            style={{ color: C.gold }}
                                        />
                                        {tr("stopsLengthLabel")}
                                    </span>
                                    <div
                                        className="grid grid-cols-2 gap-1.5 rounded-xl border p-1 sm:grid-cols-4"
                                        style={{
                                            borderColor: C.hairline,
                                            backgroundColor: C.black,
                                        }}
                                    >
                                        {(
                                            [
                                                { val: "", label: tr("allStops") },
                                                {
                                                    val: "short",
                                                    label: tr("stopsShort"),
                                                },
                                                {
                                                    val: "medium",
                                                    label: tr("stopsMedium"),
                                                },
                                                {
                                                    val: "long",
                                                    label: tr("stopsLong"),
                                                },
                                            ] as const
                                        ).map((opt) => {
                                            const active = stopsRange === opt.val;
                                            return (
                                                <button
                                                    key={opt.val || "all"}
                                                    type="button"
                                                    disabled={isPending}
                                                    onClick={() =>
                                                        updateUrl({
                                                            stops: opt.val || null,
                                                        })
                                                    }
                                                    className="rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-200 cursor-pointer"
                                                    style={
                                                        active
                                                            ? {
                                                                  backgroundColor:
                                                                      C.raised,
                                                                  color: C.champagne,
                                                                  border: `1px solid ${a(C.gold, 0.45)}`,
                                                              }
                                                            : {
                                                                  color: C.gray,
                                                                  border: "1px solid transparent",
                                                              }
                                                    }
                                                >
                                                    {opt.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Stop Categories Multi-select Chips */}
                                <div className="lg:col-span-12">
                                    <span
                                        className="mb-2.5 flex items-center gap-2 text-xs font-medium"
                                        style={{ color: C.ivory }}
                                    >
                                        <Compass
                                            className="h-3.5 w-3.5"
                                            strokeWidth={1.5}
                                            style={{ color: C.turquoise }}
                                        />
                                        {tr("stopCategoryLabel")}
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                        {categoriesList.map((cat) => {
                                            const active =
                                                selectedCategories.includes(
                                                    cat.value,
                                                );
                                            return (
                                                <button
                                                    key={cat.value}
                                                    type="button"
                                                    disabled={isPending}
                                                    onClick={() =>
                                                        handleToggleCategory(
                                                            cat.value,
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 cursor-pointer"
                                                    style={
                                                        active
                                                            ? {
                                                                  borderColor: a(
                                                                      C.turquoise,
                                                                      0.65,
                                                                  ),
                                                                  backgroundColor: a(
                                                                      C.turquoise,
                                                                      0.15,
                                                                  ),
                                                                  color: C.ivory,
                                                              }
                                                            : {
                                                                  borderColor:
                                                                      C.hairline,
                                                                  backgroundColor:
                                                                      C.black,
                                                                  color: C.gray,
                                                              }
                                                    }
                                                >
                                                    <span>{cat[lang]}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Active Filter Chips */}
                    {(activeChips.length > 0 || urlText) && (
                        <div className="flex flex-wrap items-center gap-2">
                            {urlText && (
                                <span
                                    className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs"
                                    style={{
                                        borderColor: a(C.gold, 0.45),
                                        backgroundColor: C.raised,
                                        color: C.champagne,
                                    }}
                                >
                                    <span>
                                        {tr("resultsFor")}: &ldquo;{urlText}&rdquo;
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleClearSearch}
                                        aria-label={tr("clearSearch")}
                                        className="rounded-full p-0.5 transition-colors duration-200 hover:bg-[#EAE4DA]/10 cursor-pointer"
                                    >
                                        <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                                    </button>
                                </span>
                            )}

                            {activeChips.map((chip) => (
                                <span
                                    key={chip.key}
                                    className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs"
                                    style={{
                                        borderColor: a(C.turquoise, 0.45),
                                        backgroundColor: a(C.turquoise, 0.12),
                                        color: C.ivory,
                                    }}
                                >
                                    <span>{chip.label}</span>
                                    <button
                                        type="button"
                                        onClick={chip.onRemove}
                                        aria-label={chip.label}
                                        className="rounded-full p-0.5 transition-colors duration-200 hover:bg-[#EAE4DA]/10 cursor-pointer"
                                    >
                                        <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                                    </button>
                                </span>
                            ))}

                            <button
                                type="button"
                                onClick={handleResetAll}
                                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-[#9E9B94] transition-colors duration-200 hover:bg-[#181C1A] hover:text-[#EAE4DA] cursor-pointer"
                            >
                                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                                {tr("clearFilters")}
                            </button>
                        </div>
                    )}
                </section>

                {/* Results / States */}
                {hasError ? (
                    <div
                        className="my-12 flex min-h-[280px] flex-col items-center justify-center rounded-2xl border p-8 text-center"
                        style={{
                            borderColor: C.hairline,
                            backgroundColor: C.charcoal,
                        }}
                    >
                        <AlertCircle
                            className="mb-4 h-10 w-10"
                            strokeWidth={1.5}
                            style={{ color: C.gold }}
                        />
                        <h2
                            className="text-xl font-medium"
                            style={{ color: C.ivory }}
                        >
                            {tr("errorTitle")}
                        </h2>
                        <p className="mt-2 max-w-md text-sm text-[#9E9B94]">
                            {tr("errorHint")}
                        </p>
                        <button
                            type="button"
                            onClick={() => router.refresh()}
                            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#EAE4DA]/15 bg-[#181C1A] px-6 py-2.5 text-xs font-medium text-[#D9BC8E] transition-colors duration-200 hover:border-[#C29E68]/55 cursor-pointer"
                        >
                            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                            {tr("retry")}
                        </button>
                    </div>
                ) : isPending && trips.length === 0 ? (
                    <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {Array.from({ length: 6 }).map((_, idx) => (
                            <div
                                key={idx}
                                className="animate-pulse overflow-hidden rounded-2xl border border-[#EAE4DA]/[0.09] bg-[#111412]"
                            >
                                <div className="aspect-[1.35] w-full bg-[#181C1A]" />
                                <div className="space-y-3 p-5">
                                    <div className="h-4 w-1/3 rounded bg-[#181C1A]" />
                                    <div className="h-5 w-3/4 rounded bg-[#181C1A]" />
                                    <div className="h-10 w-full rounded bg-[#181C1A]" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : trips.length === 0 ? (
                    <div
                        className="my-12 flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center"
                        style={{
                            borderColor: C.hairline,
                            backgroundColor: C.charcoal,
                        }}
                    >
                        <Compass
                            className="mb-4 h-10 w-10"
                            strokeWidth={1.5}
                            style={{ color: C.gold }}
                        />
                        <h2 className="text-xl font-medium text-[#EAE4DA]">
                            {tr("noResults")}
                        </h2>
                        <p className="mt-2 max-w-md text-sm text-[#9E9B94]">
                            {tr("noResultsHint")}
                        </p>
                        {(urlText || activeFilterCount > 0) && (
                            <button
                                type="button"
                                onClick={handleResetAll}
                                className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#EAE4DA]/15 bg-[#181C1A] px-6 py-2.5 text-xs font-medium text-[#D9BC8E] transition-colors duration-200 hover:border-[#C29E68]/55 cursor-pointer"
                            >
                                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                                {tr("clearFilters")}
                            </button>
                        )}
                    </div>
                ) : (
                    <div
                        className={`transition-opacity duration-200 ${
                            isPending ? "opacity-55 pointer-events-none" : "opacity-100"
                        }`}
                    >
                        <section
                            aria-label={tr("listLabel")}
                            className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                        >
                            {trips.map((trip) => {
                                const imgSrc = failedImages[trip.id]
                                    ? FALLBACK_TRIP_IMAGE
                                    : trip.image;

                                return (
                                    <Link
                                        href={`/${locale}/trips/${trip.id}`}
                                        key={trip.id}
                                        className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#EAE4DA]/[0.09] bg-[#111412] transition-colors duration-200 hover:border-[#C29E68]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9BC8E]"
                                    >
                                        <div className="relative aspect-[1.35] w-full overflow-hidden bg-[#080A09]">
                                            <Image
                                                src={imgSrc}
                                                alt={trip.title}
                                                fill
                                                unoptimized
                                                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                                className="object-cover"
                                                onError={() =>
                                                    setFailedImages((prev) => ({
                                                        ...prev,
                                                        [trip.id]: true,
                                                    }))
                                                }
                                            />
                                            <div className="absolute inset-0 bg-linear-to-t from-[#080A09]/85 via-transparent to-transparent" />

                                            <div className="absolute inset-s-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-[#EAE4DA]/15 bg-[#080A09]/80 px-3 py-1.5 text-[11px] text-[#EAE4DA] tabular-nums backdrop-blur-md">
                                                <MapPin
                                                    className="h-3.5 w-3.5 text-[#2D8F8A]"
                                                    strokeWidth={1.5}
                                                />
                                                {tr("stopsBadge", {
                                                    count: trip.stopsCount,
                                                })}
                                            </div>

                                            <div className="absolute inset-e-4 top-4 rounded-full border border-[#EAE4DA]/15 bg-[#080A09]/80 px-3 py-1.5 text-[10px] text-[#D9BC8E] backdrop-blur-md">
                                                {tr("featuredBadge")}
                                            </div>
                                        </div>

                                        <div className="relative flex flex-1 flex-col p-5">
                                            <div className="mb-3 flex items-center justify-between gap-3">
                                                <p
                                                    className={`line-clamp-1 text-[11px] text-[#2D8F8A] ${
                                                        isRtl
                                                            ? "tracking-normal"
                                                            : "tracking-[0.1em]"
                                                    }`}
                                                >
                                                    {trip.eyebrow}
                                                </p>
                                                {trip.governorate && (
                                                    <span className="shrink-0 rounded-md border border-[#EAE4DA]/[0.12] bg-[#181C1A] px-2.5 py-1 text-[10px] text-[#D9BC8E]">
                                                        {trip.governorate}
                                                    </span>
                                                )}
                                            </div>

                                            <h2 className="text-lg font-medium leading-7 text-[#EAE4DA] transition-colors duration-200 group-hover:text-[#D9BC8E]">
                                                {trip.title}
                                            </h2>

                                            <div className="mt-3 h-px w-10 bg-[#EAE4DA]/[0.12]" />

                                            {trip.subtitle && (
                                                <p className="mt-3 line-clamp-2 text-[13px] leading-[22px] text-[#9E9B94]">
                                                    {trip.subtitle}
                                                </p>
                                            )}

                                            {trip.categories.length > 0 && (
                                                <div className="mt-4 flex flex-wrap gap-1.5">
                                                    {trip.categories.map((cat) => (
                                                        <span
                                                            key={cat}
                                                            className="rounded-md border border-[#EAE4DA]/[0.09] bg-[#181C1A] px-2.5 py-0.5 text-[10px] text-[#9E9B94]"
                                                        >
                                                            {getCategoryLabel(cat)}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}

                                            <div className="mt-auto pt-5">
                                                <div className="flex justify-end border-t border-[#EAE4DA]/[0.09] pt-4">
                                                    <span className="flex items-center gap-2 rounded-lg bg-[#D9BC8E] px-4 py-2 text-xs font-medium text-[#080A09] transition-colors duration-200 group-hover:bg-[#C29E68]">
                                                        {tr("explore")}
                                                        <ExploreArrow
                                                            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                                                            strokeWidth={1.5}
                                                        />
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </section>

                        <PaginationControls
                            pagination={pagination}
                            onPageChange={handlePageChange}
                            rtl={isRtl}
                            isPending={isPending}
                            labels={{
                                previous: tr("previousPage"),
                                next: tr("nextPage"),
                                pageOf: tr("pageOf", {
                                    page: pagination.page,
                                    pages: pagination.pagesCount,
                                }),
                                showingRange: tr("showingRange", {
                                    from: rangeFrom,
                                    to: rangeTo,
                                    total: pagination.total,
                                }),
                                navAria: tr("paginationAria"),
                            }}
                        />
                    </div>
                )}
            </div>
        </main>
    );
}
