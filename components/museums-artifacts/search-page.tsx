"use client";

import { useLocale, useTranslations } from "next-intl";
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    useTransition,
} from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { C } from "@/lib/colors";
import PaginationControls from "@/components/ui/pagination-controls";
import type {
    FilterOption,
    MixedArchiveItem,
    MuseumArtifactCounts,
    MuseumArtifactFilterOptions,
    PaginationMeta,
} from "@/types/search";
import {
    AlertCircle,
    ArrowRight,
    Box,
    ChevronDown,
    Gem,
    Grid2X2,
    Heart,
    Landmark,
    RotateCcw,
    Search,
    SlidersHorizontal,
    Ticket,
    X,
} from "lucide-react";

import { arabic, sans, serif } from "@/lib/fonts";

type Category = "all" | "museum" | "artifact";
type Sort = "relevant" | "az" | "za" | "price_asc" | "price_desc";

interface SearchPageProps {
    items: MixedArchiveItem[];
    pagination: PaginationMeta;
    counts: MuseumArtifactCounts;
    filterOptions: MuseumArtifactFilterOptions | null;
    hasError?: boolean;
}

const HERO_IMAGE = "/m-a-h.png";
const DEBOUNCE_MS = 450;

const FALLBACK_MUSEUM_TYPES: FilterOption[] = [
    { value: "archaeological", ar: "أثري", en: "Archaeological" },
    { value: "historical", ar: "تاريخي", en: "Historical" },
    { value: "art", ar: "فني", en: "Art" },
    { value: "natural_history", ar: "تاريخ طبيعي", en: "Natural History" },
    { value: "science", ar: "علوم", en: "Science" },
    { value: "educational", ar: "تعليمي", en: "Educational" },
    { value: "national_regional", ar: "قومي وإقليمي", en: "National & Regional" },
];

const FALLBACK_PERIODS: FilterOption[] = [
    { value: "pharaonic", ar: "العصر الفرعوني", en: "Pharaonic Era" },
    { value: "greco_roman", ar: "العصر اليوناني والروماني", en: "Greco-Roman Period" },
    { value: "coptic", ar: "العصر القبطي", en: "Coptic Period" },
    { value: "islamic", ar: "العصر الإسلامي", en: "Islamic Period" },
    { value: "modern", ar: "العصر الحديث وأسرة محمد علي", en: "Modern Era & Muhammad Ali Dynasty" },
];

const FALLBACK_OBJECT_TYPES: FilterOption[] = [
    { value: "statue", ar: "تماثيل ومنحوتات", en: "Statues & Sculptures" },
    { value: "stela_relief", ar: "لوحات حجرية ونقوش بارزة", en: "Stelae & Reliefs" },
    { value: "painting_mosaic", ar: "لوحات فنية وفسيفساء", en: "Paintings & Mosaics" },
    { value: "manuscript", ar: "مخطوطات وبرديات", en: "Manuscripts & Papyri" },
    { value: "vessels_metal", ar: "أوانٍ وعملات وتحف معدنية وزجاجية", en: "Vessels, Coins & Metalwork" },
    { value: "textile", ar: "منسوجات وسجاد", en: "Textiles & Tapestries" },
    { value: "other_objects", ar: "أدوات ومقتنيات تراثية", en: "Instruments & Heritage Objects" },
];

const a = (hex: string, alpha: number) =>
    hex +
    Math.round(alpha * 255)
        .toString(16)
        .padStart(2, "0");

export default function SearchPage({
    items,
    pagination,
    counts,
    filterOptions,
    hasError = false,
}: SearchPageProps) {
    const locale = useLocale();
    const tr = useTranslations("Museum_Artifact");
    const lang = locale === "ar" ? "ar" : "en";
    const rtl = lang === "ar";

    const bodyFont = rtl ? arabic.className : sans.className;
    const headingFont = rtl ? arabic.className : serif.className;

    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();

    // URL-driven filter state (single source of truth)
    const urlText = searchParams.get("text") || "";
    const rawCat = searchParams.get("category") || "all";
    const category: Category =
        rawCat === "museum" || rawCat === "artifact" ? rawCat : "all";
    const museumType = searchParams.get("museumType") || "";
    const price = searchParams.get("price") || "";
    const period = searchParams.get("period") || "";
    const objectType = searchParams.get("objectType") || "";
    const museumId = searchParams.get("museumId") || "";
    const has3D = searchParams.get("has3D") === "true";
    const rawSort = searchParams.get("sort") || "relevant";
    const sort: Sort =
        rawSort === "az" ||
        rawSort === "za" ||
        rawSort === "price_asc" ||
        rawSort === "price_desc"
            ? rawSort
            : "relevant";

    const hasMuseumFilters = Boolean(museumType || price);
    const hasArtifactFilters = Boolean(period || objectType || museumId || has3D);
    const activeFilterCount =
        (museumType ? 1 : 0) +
        (price ? 1 : 0) +
        (period ? 1 : 0) +
        (objectType ? 1 : 0) +
        (museumId ? 1 : 0) +
        (has3D ? 1 : 0);

    const [query, setQuery] = useState(urlText);
    const [filtersOpen, setFiltersOpen] = useState(
        activeFilterCount > 0 || category !== "all",
    );
    const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
    const [liked, setLiked] = useState<Record<string, boolean>>({});

    const lastPushedText = useRef(urlText);
    const collectionRef = useRef<HTMLElement>(null);

    const museumTypesList = filterOptions?.museumTypes ?? FALLBACK_MUSEUM_TYPES;
    const periodsList = filterOptions?.periods ?? FALLBACK_PERIODS;
    const objectTypesList = filterOptions?.objectTypes ?? FALLBACK_OBJECT_TYPES;
    const museumsWithArtifacts = filterOptions?.museumsWithArtifacts ?? [];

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
                    (key === "category" && value === "all") ||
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

            if (scrollToResults && collectionRef.current) {
                collectionRef.current.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
            }
        },
        [pathname, router, searchParams],
    );

    // Sync input field when URL changes externally (back/forward navigation)
    useEffect(() => {
        if (urlText !== lastPushedText.current) {
            lastPushedText.current = urlText;
            setQuery(urlText);
        }
    }, [urlText]);

    // Auto-open filter panel if user navigates directly to a filtered URL
    useEffect(() => {
        if (activeFilterCount > 0) {
            setFiltersOpen(true);
        }
    }, [activeFilterCount]);

    // Debounced text search synced to URL
    useEffect(() => {
        const trimmed = query.trim();
        if (trimmed === lastPushedText.current) return;
        const id = setTimeout(() => {
            lastPushedText.current = trimmed;
            updateUrl({ text: trimmed || null }, { resetPage: true, mode: "replace" });
        }, DEBOUNCE_MS);
        return () => clearTimeout(id);
    }, [query, updateUrl]);

    const handleSubmit = (e: React.FormEvent) => {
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

    const handleResetAll = () => {
        setQuery("");
        lastPushedText.current = "";
        updateUrl(
            {
                text: null,
                category: null,
                museumType: null,
                price: null,
                maxPrice: null,
                period: null,
                objectType: null,
                museumId: null,
                has3D: null,
                sort: null,
                page: null,
            },
            { resetPage: true, mode: "push" },
        );
    };

    const handleCategoryChange = (next: Category) => {
        if (next === "museum") {
            setFiltersOpen(true);
            updateUrl({
                category: "museum",
                period: null,
                objectType: null,
                museumId: null,
                has3D: null,
            });
        } else if (next === "artifact") {
            setFiltersOpen(true);
            updateUrl({
                category: "artifact",
                museumType: null,
                price: null,
                maxPrice: null,
                sort:
                    sort === "price_asc" || sort === "price_desc"
                        ? null
                        : sort,
            });
        } else {
            updateUrl({
                category: null,
                museumType: null,
                price: null,
                maxPrice: null,
                period: null,
                objectType: null,
                museumId: null,
                has3D: null,
                sort:
                    sort === "price_asc" || sort === "price_desc"
                        ? null
                        : sort,
            });
        }
    };

    const handleMuseumFilterChange = (
        updates: Record<string, string | null>,
    ) => {
        const activating = Object.values(updates).some(Boolean);
        updateUrl({
            ...(category === "all" && activating ? { category: "museum" } : {}),
            period: null,
            objectType: null,
            museumId: null,
            has3D: null,
            ...updates,
        });
    };

    const handleArtifactFilterChange = (
        updates: Record<string, string | null>,
    ) => {
        const activating = Object.values(updates).some(Boolean);
        updateUrl({
            ...(category === "all" && activating ? { category: "artifact" } : {}),
            museumType: null,
            price: null,
            maxPrice: null,
            ...(sort === "price_asc" || sort === "price_desc" ? { sort: null } : {}),
            ...updates,
        });
    };

    const handlePageChange = (nextPage: number) => {
        updateUrl(
            { page: String(nextPage) },
            { resetPage: false, mode: "push", scrollToResults: true },
        );
    };

    const tabs = useMemo(
        () => [
            {
                id: "all" as const,
                label: tr("all"),
                count: counts.all,
                icon: Grid2X2,
            },
            {
                id: "museum" as const,
                label: tr("museums"),
                count: counts.museums,
                icon: Landmark,
            },
            {
                id: "artifact" as const,
                label: tr("artifacts"),
                count: counts.artifacts,
                icon: Gem,
            },
        ],
        [counts, tr],
    );

    // Active filter chips for visual clarity
    const activeChips = useMemo(() => {
        const chips: Array<{ key: string; label: string; onRemove: () => void }> = [];

        if (museumType) {
            const opt = museumTypesList.find((o) => o.value === museumType);
            chips.push({
                key: "museumType",
                label: `${tr("museumType")}: ${opt ? opt[lang] : museumType}`,
                onRemove: () => updateUrl({ museumType: null }),
            });
        }
        if (price) {
            chips.push({
                key: "price",
                label: `${tr("entryPrice")}: ${price === "free" ? tr("freeEntry") : tr("paidEntry")}`,
                onRemove: () => updateUrl({ price: null }),
            });
        }
        if (period) {
            const opt = periodsList.find((o) => o.value === period);
            chips.push({
                key: "period",
                label: `${tr("period")}: ${opt ? opt[lang] : period}`,
                onRemove: () => updateUrl({ period: null }),
            });
        }
        if (objectType) {
            const opt = objectTypesList.find((o) => o.value === objectType);
            chips.push({
                key: "objectType",
                label: `${tr("objectType")}: ${opt ? opt[lang] : objectType}`,
                onRemove: () => updateUrl({ objectType: null }),
            });
        }
        if (museumId) {
            const m = museumsWithArtifacts.find((o) => o._id === museumId);
            chips.push({
                key: "museumId",
                label: `${tr("museumLocation")}: ${m ? m[lang] : museumId}`,
                onRemove: () => updateUrl({ museumId: null }),
            });
        }
        if (has3D) {
            chips.push({
                key: "has3D",
                label: tr("badge3D"),
                onRemove: () => updateUrl({ has3D: null }),
            });
        }

        return chips;
    }, [
        museumType,
        price,
        period,
        objectType,
        museumId,
        has3D,
        museumTypesList,
        periodsList,
        objectTypesList,
        museumsWithArtifacts,
        lang,
        tr,
        updateUrl,
    ]);

    const showMuseumFilters = category === "museum" || (category === "all" && !hasArtifactFilters);
    const showArtifactFilters = category === "artifact" || (category === "all" && !hasMuseumFilters);

    const rangeFrom = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
    const rangeTo = Math.min(pagination.page * pagination.limit, pagination.total);

    return (
        <main
            dir={rtl ? "rtl" : "ltr"}
            className={`min-h-screen ${bodyFont}`}
            style={{ backgroundColor: C.black, color: C.ivory }}
        >
            {/* Hero */}
            <section
                className="relative isolate overflow-hidden border-b"
                style={{ borderColor: C.hairline }}
            >
                <div className="absolute inset-0 -z-20">
                    <Image
                        src={HERO_IMAGE}
                        alt={tr("title")}
                        fill
                        priority
                        unoptimized
                        className={`object-cover object-center opacity-80 ${
                            rtl ? "" : "-scale-x-100"
                        }`}
                    />
                </div>

                <div
                    className="absolute inset-0 -z-10"
                    style={{
                        background: `linear-gradient(${
                            rtl ? "90deg" : "270deg"
                        }, ${a(C.black, 0.15)} 0%, ${a(C.black, 0.55)} 55%, ${a(
                            C.black,
                            0.92,
                        )} 100%)`,
                    }}
                />
                <div
                    className="absolute inset-0 -z-10"
                    style={{
                        background: `linear-gradient(0deg, ${C.black} 0%, transparent 45%)`,
                    }}
                />

                <div className="mx-auto flex min-h-150 max-w-[1440px] flex-col justify-end px-5 pb-14 pt-24 lg:px-20">
                    <div className="me-auto w-full max-w-[640px] text-start">
                        <h1
                            className={`${headingFont} text-4xl leading-[1.3] sm:text-6xl ${
                                rtl
                                    ? "font-semibold"
                                    : "leading-[1.15] tracking-tight"
                            }`}
                            style={{ color: C.ivory }}
                        >
                            {tr("title")}
                        </h1>
                        <p
                            className="mt-4 text-sm leading-relaxed sm:text-base"
                            style={{ color: a(C.ivory, 0.78) }}
                        >
                            {tr("subtitle")}
                        </p>

                        <form
                            onSubmit={handleSubmit}
                            className={`relative mt-10 flex w-full items-center rounded-full border p-1.5 ps-5 backdrop-blur-md transition-colors duration-200 ${
                                isPending
                                    ? "border-[#2D8F8A]/55"
                                    : "border-[#EAE4DA]/[0.18] focus-within:border-[#C29E68]/65"
                            }`}
                            style={{
                                backgroundColor: a(C.black, 0.82),
                                boxShadow: "0 12px 32px rgba(0, 0, 0, 0.45)",
                            }}
                        >
                            <input
                                aria-label={tr("search")}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder={tr("search")}
                                autoComplete="off"
                                className="min-w-0 flex-1 bg-transparent px-2 py-3.5 text-sm outline-none sm:text-base"
                                style={{ color: C.ivory }}
                            />
                            {query && (
                                <button
                                    type="button"
                                    onClick={handleClearSearch}
                                    aria-label={tr("clearSearch")}
                                    className="me-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 hover:bg-white/10"
                                    style={{ color: C.gray }}
                                >
                                    <X className="h-4 w-4" strokeWidth={1.6} />
                                </button>
                            )}
                            <button
                                type="submit"
                                aria-label={tr("search")}
                                className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 hover:bg-white/10"
                            >
                                <Search
                                    className={`h-5 w-5 ${isPending ? "animate-pulse" : ""}`}
                                    strokeWidth={1.6}
                                    style={{
                                        color: isPending
                                            ? C.turquoise
                                            : C.champagne,
                                    }}
                                />
                            </button>
                        </form>
                    </div>
                </div>
            </section>

            {/* Collection */}
            <section
                id="collection"
                ref={collectionRef}
                className="mx-auto max-w-[1440px] scroll-mt-24 px-5 py-10 lg:px-20"
            >
                {/* Category Tabs */}
                <div className="flex justify-center">
                    <div
                        className="inline-flex flex-wrap items-stretch justify-center overflow-hidden rounded-full border p-1"
                        style={{
                            borderColor: C.hairline,
                            backgroundColor: C.charcoal,
                        }}
                    >
                        {tabs.map(({ id, label, count, icon: Icon }) => {
                            const active = category === id;
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    disabled={isPending}
                                    onClick={() => handleCategoryChange(id)}
                                    className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 text-xs transition-colors duration-200 sm:gap-3 sm:px-6 sm:text-sm ${
                                        active
                                            ? "border-[#EAE4DA]/[0.16] bg-[#181C1A] font-medium text-[#EAE4DA]"
                                            : "border-transparent text-[#9E9B94] hover:text-[#EAE4DA]"
                                    }`}
                                >
                                    <Icon
                                        className="h-4 w-4"
                                        strokeWidth={1.6}
                                        style={{
                                            color: active
                                                ? C.champagne
                                                : C.muted,
                                        }}
                                    />
                                    <span>{label}</span>
                                    <span
                                        className="rounded-full px-2 py-0.5 font-mono tabular-nums text-[11px] font-normal"
                                        style={{
                                            backgroundColor: active
                                                ? a(C.ivory, 0.08)
                                                : "transparent",
                                            color: active
                                                ? C.champagne
                                                : C.muted,
                                        }}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Toolbar: Results Count + Filters Toggle + Sort */}
                <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                    <p
                        className="text-sm font-medium tabular-nums"
                        style={{ color: C.ivory }}
                    >
                        {tr("results", { count: pagination.total })}
                    </p>

                    <button
                        type="button"
                        onClick={() => setFiltersOpen((v) => !v)}
                        aria-expanded={filtersOpen}
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium text-[#EAE4DA] transition-colors duration-200 ${
                            filtersOpen || activeFilterCount > 0
                                ? "border-[#EAE4DA]/[0.18] bg-[#181C1A]"
                                : "border-[#EAE4DA]/[0.09] bg-[#111412] hover:border-[#EAE4DA]/[0.18]"
                        }`}
                    >
                        <SlidersHorizontal
                            className="h-3.5 w-3.5"
                            strokeWidth={1.6}
                            style={{
                                color:
                                    filtersOpen || activeFilterCount > 0
                                        ? C.champagne
                                        : C.gray,
                            }}
                        />
                        <span>{tr("filters")}</span>
                        {activeFilterCount > 0 && (
                            <span
                                className="flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono tabular-nums text-[10px] font-medium"
                                style={{
                                    backgroundColor: C.champagne,
                                    color: C.black,
                                }}
                            >
                                {activeFilterCount}
                            </span>
                        )}
                    </button>

                    <span
                        className="hidden h-px flex-1 md:block"
                        style={{
                            backgroundColor: C.hairline,
                        }}
                    />

                    <div className="relative ms-auto flex items-center md:ms-0">
                        <select
                            aria-label={tr("sortBy")}
                            value={sort}
                            disabled={isPending}
                            onChange={(e) =>
                                updateUrl({ sort: e.target.value as Sort })
                            }
                            className="cursor-pointer appearance-none rounded-full border border-[#EAE4DA]/[0.09] bg-[#111412] py-2.5 pe-10 ps-5 text-xs text-[#EAE4DA] outline-none transition-colors duration-200 hover:border-[#EAE4DA]/[0.18] focus:border-[#C29E68]/60"
                        >
                            <option value="relevant">
                                {tr("sortBy")}: {tr("relevant")}
                            </option>
                            <option value="az">
                                {tr("sortBy")}: {tr("az")}
                            </option>
                            <option value="za">
                                {tr("sortBy")}: {tr("za")}
                            </option>
                            {category !== "artifact" && (
                                <>
                                    <option value="price_asc">
                                        {tr("sortBy")}: {tr("priceAsc")}
                                    </option>
                                    <option value="price_desc">
                                        {tr("sortBy")}: {tr("priceDesc")}
                                    </option>
                                </>
                            )}
                        </select>
                        <ChevronDown
                            className="pointer-events-none absolute end-4 h-4 w-4"
                            strokeWidth={1.6}
                            style={{ color: C.gray }}
                        />
                    </div>
                </div>

                {/* Collapsible Filter Panel */}
                {filtersOpen && (
                    <div
                        className="mt-5 rounded-2xl border p-5 sm:p-6"
                        style={{
                            borderColor: C.hairline,
                            backgroundColor: C.charcoal,
                        }}
                    >
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                            {/* Museum Filters */}
                            {showMuseumFilters && (
                                <div
                                    className={
                                        showArtifactFilters
                                            ? "space-y-4 lg:col-span-5"
                                            : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-12"
                                    }
                                >
                                    <div>
                                        <label
                                            htmlFor="museum-type-filter"
                                            className="mb-2 flex items-center gap-2 text-xs font-medium"
                                            style={{ color: C.gray }}
                                        >
                                            <Landmark
                                                className="h-3.5 w-3.5"
                                                strokeWidth={1.6}
                                                style={{ color: C.gold }}
                                            />
                                            {tr("museumType")}
                                        </label>
                                        <div className="relative">
                                            <select
                                                id="museum-type-filter"
                                                value={museumType}
                                                disabled={isPending}
                                                onChange={(e) =>
                                                    handleMuseumFilterChange({
                                                        museumType: e.target.value || null,
                                                    })
                                                }
                                                className="w-full appearance-none rounded-xl border py-2.5 pe-9 ps-4 text-xs outline-none transition-colors duration-200 cursor-pointer"
                                                style={{
                                                    borderColor: museumType
                                                        ? a(C.champagne, 0.45)
                                                        : C.hairline,
                                                    backgroundColor: museumType
                                                        ? C.raised
                                                        : C.black,
                                                    color: C.ivory,
                                                }}
                                            >
                                                <option value="">
                                                    {tr("allMuseumTypes")}
                                                </option>
                                                {museumTypesList.map((opt) => (
                                                    <option key={opt.value} value={opt.value}>
                                                        {opt[lang]}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown
                                                className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2"
                                                strokeWidth={1.6}
                                                style={{ color: C.gray }}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <span
                                            className="mb-2 flex items-center gap-2 text-xs font-medium"
                                            style={{ color: C.gray }}
                                        >
                                            <Ticket
                                                className="h-3.5 w-3.5"
                                                strokeWidth={1.6}
                                                style={{ color: C.gold }}
                                            />
                                            {tr("entryPrice")}
                                        </span>
                                        <div
                                            className="inline-flex w-full rounded-xl border p-1"
                                            style={{
                                                borderColor: C.hairline,
                                                backgroundColor: C.black,
                                            }}
                                        >
                                            {(
                                                [
                                                    { val: "", label: tr("allPrices") },
                                                    { val: "free", label: tr("freeEntry") },
                                                    { val: "paid", label: tr("paidEntry") },
                                                ] as const
                                            ).map((opt) => {
                                                const active = price === opt.val;
                                                return (
                                                    <button
                                                        key={opt.val || "all"}
                                                        type="button"
                                                        disabled={isPending}
                                                        onClick={() =>
                                                            handleMuseumFilterChange({
                                                                price: opt.val || null,
                                                            })
                                                        }
                                                        className={`flex-1 cursor-pointer rounded-lg border py-2 text-xs font-medium transition-colors duration-200 ${
                                                            active
                                                                ? "border-[#EAE4DA]/[0.16] bg-[#181C1A] text-[#EAE4DA]"
                                                                : "border-transparent text-[#9E9B94] hover:text-[#EAE4DA]"
                                                        }`}
                                                    >
                                                        {opt.label}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Divider when both groups shown on desktop */}
                            {showMuseumFilters && showArtifactFilters && (
                                <div
                                    className="hidden lg:col-span-1 lg:flex lg:justify-center"
                                    aria-hidden="true"
                                >
                                    <div
                                        className="h-full w-px"
                                        style={{ backgroundColor: C.hairline }}
                                    />
                                </div>
                            )}

                            {/* Artifact Filters */}
                            {showArtifactFilters && (
                                <div
                                    className={
                                        showMuseumFilters
                                            ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6"
                                            : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-12 lg:grid-cols-4"
                                    }
                                >
                                    <div>
                                        <label
                                            htmlFor="artifact-period-filter"
                                            className="mb-2 flex items-center gap-2 text-xs font-medium"
                                            style={{ color: C.gray }}
                                        >
                                            <Gem
                                                className="h-3.5 w-3.5"
                                                strokeWidth={1.6}
                                                style={{ color: C.turquoise }}
                                            />
                                            {tr("period")}
                                        </label>
                                        <div className="relative">
                                            <select
                                                id="artifact-period-filter"
                                                value={period}
                                                disabled={isPending}
                                                onChange={(e) =>
                                                    handleArtifactFilterChange({
                                                        period: e.target.value || null,
                                                    })
                                                }
                                                className="w-full appearance-none rounded-xl border py-2.5 pe-9 ps-4 text-xs outline-none transition-colors duration-200 cursor-pointer"
                                                style={{
                                                    borderColor: period
                                                        ? a(C.champagne, 0.45)
                                                        : C.hairline,
                                                    backgroundColor: period
                                                        ? C.raised
                                                        : C.black,
                                                    color: C.ivory,
                                                }}
                                            >
                                                <option value="">{tr("allPeriods")}</option>
                                                {periodsList.map((opt) => (
                                                    <option key={opt.value} value={opt.value}>
                                                        {opt[lang]}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown
                                                className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2"
                                                strokeWidth={1.6}
                                                style={{ color: C.gray }}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="artifact-type-filter"
                                            className="mb-2 block text-xs font-medium"
                                            style={{ color: C.gray }}
                                        >
                                            {tr("objectType")}
                                        </label>
                                        <div className="relative">
                                            <select
                                                id="artifact-type-filter"
                                                value={objectType}
                                                disabled={isPending}
                                                onChange={(e) =>
                                                    handleArtifactFilterChange({
                                                        objectType: e.target.value || null,
                                                    })
                                                }
                                                className="w-full appearance-none rounded-xl border py-2.5 pe-9 ps-4 text-xs outline-none transition-colors duration-200 cursor-pointer"
                                                style={{
                                                    borderColor: objectType
                                                        ? a(C.champagne, 0.45)
                                                        : C.hairline,
                                                    backgroundColor: objectType
                                                        ? C.raised
                                                        : C.black,
                                                    color: C.ivory,
                                                }}
                                            >
                                                <option value="">
                                                    {tr("allObjectTypes")}
                                                </option>
                                                {objectTypesList.map((opt) => (
                                                    <option key={opt.value} value={opt.value}>
                                                        {opt[lang]}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown
                                                className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2"
                                                strokeWidth={1.6}
                                                style={{ color: C.gray }}
                                            />
                                        </div>
                                    </div>

                                    {museumsWithArtifacts.length > 0 && (
                                        <div>
                                            <label
                                                htmlFor="artifact-museum-filter"
                                                className="mb-2 block text-xs font-medium"
                                                style={{ color: C.gray }}
                                            >
                                                {tr("museumLocation")}
                                            </label>
                                            <div className="relative">
                                                <select
                                                    id="artifact-museum-filter"
                                                    value={museumId}
                                                    disabled={isPending}
                                                    onChange={(e) =>
                                                        handleArtifactFilterChange({
                                                            museumId: e.target.value || null,
                                                        })
                                                    }
                                                    className="w-full appearance-none rounded-xl border py-2.5 pe-9 ps-4 text-xs outline-none transition-colors duration-200 cursor-pointer"
                                                    style={{
                                                        borderColor: museumId
                                                            ? a(C.champagne, 0.45)
                                                            : C.hairline,
                                                        backgroundColor: museumId
                                                            ? C.raised
                                                            : C.black,
                                                        color: C.ivory,
                                                    }}
                                                >
                                                    <option value="">
                                                        {tr("allMuseums")}
                                                    </option>
                                                    {museumsWithArtifacts.map((m) => (
                                                        <option key={m._id} value={m._id}>
                                                            {m[lang]}
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDown
                                                    className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2"
                                                    strokeWidth={1.6}
                                                    style={{ color: C.gray }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex items-end">
                                        <button
                                            type="button"
                                            disabled={isPending}
                                            onClick={() =>
                                                handleArtifactFilterChange({
                                                    has3D: has3D ? null : "true",
                                                })
                                            }
                                            className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium transition-colors duration-200 ${
                                                has3D
                                                    ? "border-[#2D8F8A]/45 bg-[#181C1A] text-[#EAE4DA]"
                                                    : "border-[#EAE4DA]/[0.09] bg-[#080A09] text-[#9E9B94] hover:border-[#EAE4DA]/[0.18] hover:text-[#EAE4DA]"
                                            }`}
                                        >
                                            <Box
                                                className="h-4 w-4 shrink-0"
                                                strokeWidth={1.6}
                                                style={{
                                                    color: has3D
                                                        ? C.turquoise
                                                        : C.muted,
                                                }}
                                            />
                                            <span className="truncate">{tr("only3D")}</span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Active Filter Chips */}
                {(activeChips.length > 0 || urlText) && (
                    <div className="mt-5 flex flex-wrap items-center gap-2">
                        {urlText && (
                            <span
                                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs"
                                style={{
                                    borderColor: a(C.ivory, 0.14),
                                    backgroundColor: C.raised,
                                    color: C.champagne,
                                }}
                            >
                                <span>&ldquo;{urlText}&rdquo;</span>
                                <button
                                    type="button"
                                    onClick={handleClearSearch}
                                    aria-label={tr("clearSearch")}
                                    className="cursor-pointer rounded-full p-0.5 transition-colors duration-150 hover:bg-white/[0.08]"
                                >
                                    <X className="h-3.5 w-3.5" strokeWidth={1.6} />
                                </button>
                            </span>
                        )}

                        {activeChips.map((chip) => (
                            <span
                                key={chip.key}
                                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs"
                                style={{
                                    borderColor: a(C.ivory, 0.14),
                                    backgroundColor: C.raised,
                                    color: C.ivory,
                                }}
                            >
                                <span>{chip.label}</span>
                                <button
                                    type="button"
                                    onClick={chip.onRemove}
                                    aria-label={chip.label}
                                    className="cursor-pointer rounded-full p-0.5 text-[#9E9B94] transition-colors duration-150 hover:bg-white/[0.08] hover:text-[#EAE4DA]"
                                >
                                    <X className="h-3.5 w-3.5" strokeWidth={1.6} />
                                </button>
                            </span>
                        ))}

                        <button
                            type="button"
                            onClick={handleResetAll}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-[#9E9B94] transition-colors duration-150 hover:bg-white/[0.06] hover:text-[#EAE4DA]"
                        >
                            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                            {tr("clearFilters")}
                        </button>
                    </div>
                )}

                {/* Results Grid / States */}
                <div className="mt-8">
                    {hasError ? (
                        <div
                            className="my-12 flex min-h-[280px] flex-col items-center justify-center rounded-2xl border p-8 text-center"
                            style={{
                                borderColor: C.hairline,
                                backgroundColor: C.charcoal,
                            }}
                        >
                            <AlertCircle
                                className="mb-4 h-9 w-9"
                                strokeWidth={1.6}
                                style={{ color: C.gold }}
                            />
                            <h2
                                className={`${headingFont} text-2xl font-medium`}
                                style={{ color: C.ivory }}
                            >
                                {tr("errorTitle")}
                            </h2>
                            <p
                                className="mt-2 max-w-md text-sm"
                                style={{ color: C.gray }}
                            >
                                {tr("errorHint")}
                            </p>
                            <button
                                type="button"
                                onClick={() => router.refresh()}
                                className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#EAE4DA]/[0.18] bg-[#181C1A] px-6 py-2.5 text-xs font-medium text-[#EAE4DA] transition-colors duration-200 hover:border-[#D9BC8E]/50 hover:bg-[#1F2421]"
                            >
                                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                                {tr("retry")}
                            </button>
                        </div>
                    ) : isPending && items.length === 0 ? (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                            {Array.from({ length: 6 }).map((_, idx) => (
                                <div
                                    key={idx}
                                    className="animate-pulse overflow-hidden rounded-2xl border"
                                    style={{
                                        borderColor: C.hairline,
                                        backgroundColor: C.charcoal,
                                    }}
                                >
                                    <div className="aspect-[4/3] w-full bg-white/[0.04]" />
                                    <div className="space-y-3 p-5">
                                        <div className="h-5 w-3/4 rounded bg-white/[0.06]" />
                                        <div className="h-4 w-1/2 rounded bg-white/[0.04]" />
                                        <div className="h-10 w-full rounded bg-white/[0.04]" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : items.length === 0 ? (
                        <div
                            className="my-12 flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center"
                            style={{
                                borderColor: C.hairline,
                                backgroundColor: C.charcoal,
                            }}
                        >
                            <span
                                className="mb-4 text-5xl"
                                style={{ color: a(C.gold, 0.65) }}
                            >
                                𓂀
                            </span>
                            <h2
                                className={`${headingFont} text-2xl font-medium`}
                                style={{ color: C.ivory }}
                            >
                                {tr("empty")}
                            </h2>
                            <p
                                className="mt-2 max-w-md text-sm"
                                style={{ color: C.gray }}
                            >
                                {tr("emptyHint")}
                            </p>
                            {(urlText || activeFilterCount > 0 || category !== "all") && (
                                <button
                                    type="button"
                                    onClick={handleResetAll}
                                    className="mt-6 cursor-pointer rounded-full border border-[#EAE4DA]/[0.18] bg-[#181C1A] px-6 py-2.5 text-xs font-medium text-[#EAE4DA] transition-colors duration-200 hover:border-[#D9BC8E]/50 hover:bg-[#1F2421]"
                                >
                                    {tr("resetSearch")}
                                </button>
                            )}
                        </div>
                    ) : (
                        <div
                            className={`transition-opacity duration-200 ${
                                isPending ? "opacity-55 pointer-events-none" : "opacity-100"
                            }`}
                        >
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                                {items.map((item) => {
                                    const isMuseum = item.kind === "museum";
                                    const museumCopy = isMuseum
                                        ? item[lang] || item.ar || item.en
                                        : null;
                                    const artifactCopy = !isMuseum
                                        ? item[lang] || item.ar || item.en
                                        : null;
                                    const name =
                                        museumCopy?.name || artifactCopy?.name || "";
                                    const about =
                                        museumCopy?.about || artifactCopy?.about || "";
                                    const key = `${item.kind}-${item._id}`;
                                    const image = item.pics?.[0];
                                    const ok = image && !failedImages[key];
                                    const BadgeIcon = isMuseum ? Landmark : Gem;
                                    const sub = isMuseum
                                        ? museumCopy?.type
                                        : artifactCopy?.objectType;
                                    const periodText = !isMuseum
                                        ? artifactCopy?.period
                                        : undefined;
                                    const accent = isMuseum ? C.gold : C.turquoise;
                                    const isLiked = !!liked[key];
                                    const egPrice = isMuseum
                                        ? item.ticketsPrice?.egyptian
                                        : undefined;

                                    return (
                                        <Link
                                            key={key}
                                            href={`/museums-artifacts/${
                                                isMuseum ? "museums" : "artifacts"
                                            }/${item._id}`}
                                            className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] transition-colors duration-200 hover:border-white/[0.2]"
                                            style={{
                                                backgroundColor: C.charcoal,
                                            }}
                                        >
                                            {/* Image */}
                                            <div
                                                className="relative aspect-[4/3] w-full overflow-hidden"
                                                style={{ backgroundColor: C.black }}
                                            >
                                                {ok ? (
                                                    <Image
                                                        src={image}
                                                        alt={name}
                                                        fill
                                                        unoptimized
                                                        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                                        className="object-cover"
                                                        onError={() =>
                                                            setFailedImages((p) => ({
                                                                ...p,
                                                                [key]: true,
                                                            }))
                                                        }
                                                    />
                                                ) : (
                                                    <div
                                                        className="flex h-full w-full items-center justify-center text-6xl"
                                                        style={{
                                                            color: a(C.gold, 0.5),
                                                            backgroundColor: C.raised,
                                                        }}
                                                    >
                                                        {isMuseum ? "𓉐" : "𓂀"}
                                                    </div>
                                                )}

                                                {/* Top Badges */}
                                                <div className="absolute start-3 top-3 flex flex-wrap items-center gap-1.5">
                                                    <span
                                                        className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-md"
                                                        style={{
                                                            borderColor: a(C.ivory, 0.14),
                                                            backgroundColor: a(C.black, 0.78),
                                                            color: C.ivory,
                                                        }}
                                                    >
                                                        <BadgeIcon
                                                            className="h-3.5 w-3.5"
                                                            strokeWidth={1.6}
                                                            style={{ color: accent }}
                                                        />
                                                        {isMuseum
                                                            ? tr("museum")
                                                            : tr("artifact")}
                                                    </span>

                                                    {!isMuseum && item.has3D && (
                                                        <span
                                                            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md"
                                                            style={{
                                                                borderColor: a(C.ivory, 0.14),
                                                                backgroundColor: a(C.black, 0.78),
                                                                color: C.ivory,
                                                            }}
                                                        >
                                                            <Box
                                                                className="h-3 w-3"
                                                                strokeWidth={1.6}
                                                                style={{ color: C.turquoise }}
                                                            />
                                                            3D
                                                        </span>
                                                    )}

                                                    {isMuseum &&
                                                        typeof egPrice === "number" && (
                                                            <span
                                                                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium tabular-nums backdrop-blur-md"
                                                                style={{
                                                                    borderColor: a(
                                                                        C.ivory,
                                                                        0.14,
                                                                    ),
                                                                    backgroundColor: a(
                                                                        C.black,
                                                                        0.78,
                                                                    ),
                                                                    color:
                                                                        egPrice <= 0
                                                                            ? C.gray
                                                                            : C.champagne,
                                                                }}
                                                            >
                                                                {egPrice <= 0
                                                                    ? tr("notAvailable")
                                                                    : tr("priceEgp", {
                                                                          price: egPrice,
                                                                      })}
                                                            </span>
                                                        )}
                                                </div>

                                                {/* Heart */}
                                                <button
                                                    type="button"
                                                    aria-label="favorite"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        setLiked((p) => ({
                                                            ...p,
                                                            [key]: !p[key],
                                                        }));
                                                    }}
                                                    className="absolute end-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-[#080A09]/65 backdrop-blur-sm transition-colors duration-200 hover:border-white/[0.25]"
                                                    style={{
                                                        color: isLiked
                                                            ? C.turquoise
                                                            : C.ivory,
                                                    }}
                                                >
                                                    <Heart
                                                        className="h-4 w-4"
                                                        strokeWidth={1.6}
                                                        fill={
                                                            isLiked
                                                                ? "currentColor"
                                                                : "none"
                                                        }
                                                    />
                                                </button>
                                            </div>

                                            {/* Body */}
                                            <div className="flex flex-1 flex-col p-5">
                                                <h3
                                                    className={`${headingFont} line-clamp-1 text-xl font-medium text-[#EAE4DA] transition-colors duration-200 group-hover:text-[#D9BC8E]`}
                                                >
                                                    {name}
                                                </h3>
                                                {sub && (
                                                    <p
                                                        className="mt-1.5 line-clamp-1 text-sm"
                                                        style={{ color: C.gray }}
                                                    >
                                                        {sub}
                                                    </p>
                                                )}
                                                {periodText && (
                                                    <p
                                                        className="mt-1 line-clamp-1 text-xs"
                                                        style={{
                                                            color: C.gold,
                                                        }}
                                                    >
                                                        {periodText}
                                                    </p>
                                                )}
                                                <p
                                                    className="mt-3 line-clamp-2 text-xs leading-relaxed"
                                                    style={{
                                                        color: C.gray,
                                                    }}
                                                >
                                                    {about}
                                                </p>

                                                <div className="mt-auto pt-5">
                                                    <div className="flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs font-medium text-[#EAE4DA] transition-colors duration-200 group-hover:text-[#D9BC8E]">
                                                        <span>
                                                            {tr("exploreDetails")}
                                                        </span>
                                                        <ArrowRight
                                                            className={`h-4 w-4 text-[#C29E68] transition-transform duration-200 ${
                                                                rtl
                                                                    ? "rotate-180 group-hover:-translate-x-0.5"
                                                                    : "group-hover:translate-x-0.5"
                                                            }`}
                                                            strokeWidth={1.6}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>

                            {/* Pagination Controls */}
                            <PaginationControls
                                pagination={pagination}
                                onPageChange={handlePageChange}
                                rtl={rtl}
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

                            {pagination.pagesCount <= 1 && (
                                <p
                                    className="py-12 text-center text-xs"
                                    style={{ color: C.muted }}
                                >
                                    — {tr("end")} —
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}
