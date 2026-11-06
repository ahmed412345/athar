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
import {
    ArrowRight,
    ChevronDown,
    Grid2X2,
    Search,
    Landmark,
    Gem,
    Heart,
    X,
} from "lucide-react";

import { arabic, sans, serif } from "@/lib/fonts";

export interface LocalizedCopy {
    name: string;
    about: string;
    type?: string;
    objectType?: string;
}

export interface MuseumItem {
    _id: string;
    ar: LocalizedCopy;
    en: LocalizedCopy;
    pics?: string[];
    score?: number;
}

export interface ArtifactItem {
    _id: string;
    ar: LocalizedCopy;
    en: LocalizedCopy;
    pics?: string[];
    score?: number;
}

export interface SearchDataProps {
    museums?: MuseumItem[];
    artifacts?: ArtifactItem[];
}

type Category = "all" | "museum" | "artifact";
type Sort = "relevant" | "az" | "za";
type MixedResult =
    | { kind: "museum"; item: MuseumItem }
    | { kind: "artifact"; item: ArtifactItem };

const HERO_IMAGE = "/m-a-h.png";

const DEBOUNCE_MS = 500;

// يضيف شفافية للون hex (مثلاً a(C.gold, 0.4))
const a = (hex: string, alpha: number) =>
    hex +
    Math.round(alpha * 255)
        .toString(16)
        .padStart(2, "0");

export default function SearchPage({ data }: { data: SearchDataProps }) {
    const locale = useLocale();
    const tr = useTranslations("Museum_Artifact");
    const lang = locale === "ar" ? "ar" : "en";
    const rtl = lang === "ar";

    // جوه SearchPage بعد تعريف rtl
    const bodyFont = rtl ? arabic.className : sans.className;
    const headingFont = rtl ? arabic.className : serif.className;

    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();

    const urlText = searchParams.get("text") || "";

    const [query, setQuery] = useState(urlText);
    const [category, setCategory] = useState<Category>("all");
    const [sort, setSort] = useState<Sort>("relevant");
    const [failedImages, setFailedImages] = useState<Record<string, boolean>>(
        {},
    );
    const [liked, setLiked] = useState<Record<string, boolean>>({});

    const lastPushed = useRef(urlText);

    const pushQuery = useCallback(
        (text: string) => {
            lastPushed.current = text;
            const params = new URLSearchParams(searchParams.toString());
            if (text) params.set("text", text);
            else params.delete("text");
            const qs = params.toString();
            startTransition(() => {
                router.replace(qs ? `${pathname}?${qs}` : pathname, {
                    scroll: false,
                });
            });
        },
        [pathname, router, searchParams],
    );

    // مزامنة الحقل لو الرابط اتغير من برا (زر الرجوع مثلاً)
    useEffect(() => {
        if (urlText !== lastPushed.current) {
            lastPushed.current = urlText;
            setQuery(urlText);
        }
    }, [urlText]);

    // بحث تلقائي بعد توقف الكتابة نص ثانية
    useEffect(() => {
        const trimmed = query.trim();
        if (trimmed === lastPushed.current) return;
        const id = setTimeout(() => pushQuery(trimmed), DEBOUNCE_MS);
        return () => clearTimeout(id);
    }, [query, pushQuery]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = query.trim();
        if (trimmed !== lastPushed.current) pushQuery(trimmed);
    };

    const handleClear = () => {
        setQuery("");
        if (lastPushed.current !== "") pushQuery("");
    };

    const museumsList = useMemo(() => data?.museums ?? [], [data?.museums]);
    const artifactsList = useMemo(
        () => data?.artifacts ?? [],
        [data?.artifacts],
    );

    const results = useMemo<MixedResult[]>(() => {
        const all: MixedResult[] = [
            ...museumsList.map((item) => ({
                kind: "museum" as const,
                item,
            })),
            ...artifactsList.map((item) => ({
                kind: "artifact" as const,
                item,
            })),
        ].filter((r) => category === "all" || r.kind === category);

        return all.sort((x, y) => {
            if (sort === "relevant") {
                return (y.item.score ?? 0) - (x.item.score ?? 0);
            }
            const dir = sort === "az" ? 1 : -1;
            return (
                dir * x.item[lang].name.localeCompare(y.item[lang].name, locale)
            );
        });
    }, [museumsList, artifactsList, category, sort, lang, locale]);

    const tabs = [
        {
            id: "all" as const,
            label: tr("all"),
            count: museumsList.length + artifactsList.length,
            icon: Grid2X2,
        },
        {
            id: "museum" as const,
            label: tr("museums"),
            count: museumsList.length,
            icon: Landmark,
        },
        {
            id: "artifact" as const,
            label: tr("artifacts"),
            count: artifactsList.length,
            icon: Gem,
        },
    ];

    return (
        <main
            dir={rtl ? "rtl" : "ltr"}
            className={`min-h-screen ${bodyFont}`}
            style={{ backgroundColor: C.black, color: C.ivory }}
        >
            {/* Hero */}
            <section
                className="relative isolate overflow-hidden border-b"
                style={{ borderColor: a(C.bronze, 0.45) }}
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

                {/* التدرج بيغمّق ناحية النص: يمين في العربي، شمال في الإنجليزي */}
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
                    {/* me-auto = المحتوى بيلزق في بداية الاتجاه: يمين في AR وشمال في EN */}
                    <div className="me-auto w-full max-w-[640px] text-start">
                        <h1
                            className={`${headingFont} text-4xl leading-[1.3] sm:text-6xl ${
                                rtl
                                    ? "font-semibold"
                                    : "leading-[1.15] tracking-tight"
                            }`}
                            style={{ color: C.champagne }}
                        >
                            {tr("title")}
                        </h1>
                        <p
                            className="mt-4 text-sm leading-relaxed sm:text-base"
                            style={{ color: a(C.ivory, 0.75) }}
                        >
                            {tr("subtitle")}
                        </p>

                        <form
                            onSubmit={handleSubmit}
                            className="relative mt-10 flex w-full items-center rounded-full border-2 p-1.5 ps-5 backdrop-blur-md transition"
                            style={{
                                borderColor: isPending ? C.turquoise : C.gold,
                                backgroundColor: a(C.black, 0.8),
                                boxShadow: `0 0 30px ${a(
                                    isPending ? C.turquoise : C.gold,
                                    0.18,
                                )}`,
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
                                    onClick={handleClear}
                                    aria-label={tr("clearSearch")}
                                    className="me-2 flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/10"
                                    style={{ color: C.gray }}
                                >
                                    <X size={18} />
                                </button>
                            )}
                            <button
                                type="submit"
                                aria-label={tr("search")}
                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition hover:bg-white/10"
                            >
                                <Search
                                    size={21}
                                    className={isPending ? "animate-pulse" : ""}
                                    style={{
                                        color: isPending
                                            ? C.turquoise
                                            : C.ivory,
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
                className="mx-auto max-w-[1440px] px-5 py-10 lg:px-20"
            >
                {/* Tabs */}
                <div className="flex justify-center">
                    <div
                        className="inline-flex items-stretch overflow-hidden rounded-full border"
                        style={{
                            borderColor: a(C.bronze, 0.8),
                            backgroundColor: a(C.charcoal, 0.9),
                        }}
                    >
                        {tabs.map(({ id, label, count, icon: Icon }) => {
                            const active = category === id;
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => setCategory(id)}
                                    className="flex items-center gap-2 px-5 py-3.5 text-xs transition sm:gap-3 sm:px-8 sm:text-sm"
                                    style={
                                        active
                                            ? {
                                                  color: C.ivory,
                                                  fontWeight: 500,
                                                  borderRadius: 9999,
                                                  border: `1px solid ${C.turquoise}`,
                                                  backgroundColor: a(
                                                      C.turquoise,
                                                      0.18,
                                                  ),
                                                  boxShadow: `0 0 18px ${a(
                                                      C.turquoise,
                                                      0.35,
                                                  )}`,
                                              }
                                            : {
                                                  color: C.gray,
                                                  border: "1px solid transparent",
                                              }
                                    }
                                >
                                    <Icon
                                        size={18}
                                        style={{
                                            color: active
                                                ? C.turquoise
                                                : C.gold,
                                        }}
                                    />
                                    <span>{label}</span>
                                    <span
                                        className="text-[10px]"
                                        style={{
                                            color: active
                                                ? C.turquoise
                                                : C.bronze,
                                        }}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Toolbar */}
                <div className="mt-10 flex flex-wrap items-center gap-4">
                    <p className="text-sm" style={{ color: C.ivory }}>
                        {tr("results", { count: results.length })}
                    </p>

                    <span
                        className="hidden h-px flex-1 sm:block"
                        style={{
                            background: `linear-gradient(90deg, transparent, ${a(
                                C.gold,
                                0.5,
                            )}, transparent)`,
                        }}
                    />

                    <div className="relative ms-auto flex items-center sm:ms-0">
                        <select
                            aria-label={tr("sortBy")}
                            value={sort}
                            onChange={(e) => setSort(e.target.value as Sort)}
                            className="appearance-none rounded-full border py-2.5 pe-10 ps-5 text-xs outline-none transition"
                            style={{
                                borderColor: a(C.bronze, 0.8),
                                backgroundColor: C.charcoal,
                                color: C.ivory,
                            }}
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
                        </select>
                        <ChevronDown
                            size={15}
                            className="pointer-events-none absolute end-4"
                            style={{ color: C.gold }}
                        />
                    </div>
                </div>

                {/* Grid */}
                <div
                    className={`transition-opacity duration-200 ${
                        isPending ? "opacity-60" : "opacity-100"
                    }`}
                >
                    {results.length === 0 ? (
                        <div
                            className="my-12 flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center"
                            style={{
                                borderColor: a(C.bronze, 0.5),
                                backgroundColor: a(C.charcoal, 0.5),
                            }}
                        >
                            <span
                                className="mb-4 text-5xl"
                                style={{ color: a(C.gold, 0.8) }}
                            >
                                𓂀
                            </span>
                            <h2
                                className={`${headingFont} text-2xl`}
                                style={{ color: C.champagne }}
                            >
                                {tr("empty")}
                            </h2>
                            <p
                                className="mt-2 max-w-md text-sm"
                                style={{ color: C.gray }}
                            >
                                {tr("emptyHint")}
                            </p>
                            {urlText && (
                                <button
                                    type="button"
                                    onClick={handleClear}
                                    className="mt-6 rounded-full border px-6 py-2 text-xs transition hover:opacity-80"
                                    style={{
                                        borderColor: C.gold,
                                        color: C.champagne,
                                    }}
                                >
                                    {tr("resetSearch")}
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                            {results.map(({ kind, item }) => {
                                const copy = item[lang];
                                const key = `${kind}-${item._id}`;
                                const image = item.pics?.[0];
                                const ok = image && !failedImages[key];
                                const isMuseum = kind === "museum";
                                const BadgeIcon = isMuseum ? Landmark : Gem;
                                const sub = isMuseum
                                    ? copy.type
                                    : copy.objectType;
                                const accent = isMuseum ? C.gold : C.turquoise;
                                const isLiked = !!liked[key];

                                return (
                                    <Link
                                        key={key}
                                        href={`/museums-artifacts/${
                                            isMuseum ? "museums" : "artifacts"
                                        }/${item._id}`}
                                        className="group relative flex flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1.5"
                                        style={{
                                            borderColor: a(C.bronze, 0.6),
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
                                                    alt={copy.name}
                                                    fill
                                                    unoptimized
                                                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                                    className="object-cover transition duration-700 group-hover:scale-105"
                                                    onError={() =>
                                                        setFailedImages(
                                                            (p) => ({
                                                                ...p,
                                                                [key]: true,
                                                            }),
                                                        )
                                                    }
                                                />
                                            ) : (
                                                <div
                                                    className="flex h-full w-full items-center justify-center text-6xl"
                                                    style={{
                                                        color: a(C.gold, 0.6),
                                                        background: `radial-gradient(circle, ${a(
                                                            C.bronze,
                                                            0.8,
                                                        )} 0%, ${C.black} 75%)`,
                                                    }}
                                                >
                                                    {isMuseum ? "𓉐" : "𓂀"}
                                                </div>
                                            )}

                                            {/* Kind badge */}
                                            <span
                                                className="absolute start-3 top-3 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium backdrop-blur-md"
                                                style={{
                                                    borderColor: a(accent, 0.7),
                                                    backgroundColor: a(
                                                        C.black,
                                                        0.75,
                                                    ),
                                                    color: isMuseum
                                                        ? C.champagne
                                                        : C.turquoise,
                                                }}
                                            >
                                                <BadgeIcon size={14} />
                                                {isMuseum
                                                    ? tr("museum")
                                                    : tr("artifact")}
                                            </span>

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
                                                className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full transition hover:scale-110"
                                                style={{
                                                    color: isLiked
                                                        ? C.turquoise
                                                        : C.ivory,
                                                }}
                                            >
                                                <Heart
                                                    size={22}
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
                                                className={`${headingFont} line-clamp-1 text-xl ${rtl ? "font-medium" : ""}`}
                                                style={{ color: C.ivory }}
                                            >
                                                {copy.name}
                                            </h3>
                                            {sub && (
                                                <p
                                                    className="mt-1.5 text-sm"
                                                    style={{ color: C.gray }}
                                                >
                                                    {sub}
                                                </p>
                                            )}
                                            <p
                                                className="mt-3 line-clamp-2 text-xs leading-relaxed"
                                                style={{
                                                    color: a(C.gray, 0.8),
                                                }}
                                            >
                                                {copy.about}
                                            </p>

                                            <div className="mt-5 flex items-center justify-between">
                                                <span
                                                    className="inline-flex items-center gap-2 rounded-full border px-5 py-2 text-xs transition group-hover:bg-white/5"
                                                    style={{
                                                        borderColor: a(
                                                            C.gold,
                                                            0.7,
                                                        ),
                                                        color: C.ivory,
                                                    }}
                                                >
                                                    {tr("exploreDetails")}
                                                    <ArrowRight
                                                        size={15}
                                                        className={`transition duration-300 ${
                                                            rtl
                                                                ? "rotate-180 group-hover:-translate-x-1"
                                                                : "group-hover:translate-x-1"
                                                        }`}
                                                        style={{
                                                            color: C.turquoise,
                                                        }}
                                                    />
                                                </span>
                                            </div>
                                        </div>

                                        {/* hover glow */}
                                        <span
                                            className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition duration-300 group-hover:opacity-100"
                                            style={{
                                                boxShadow: `inset 0 0 0 1px ${C.gold}, 0 14px 40px -12px ${a(
                                                    C.gold,
                                                    0.3,
                                                )}`,
                                            }}
                                        />
                                    </Link>
                                );
                            })}
                        </div>
                    )}

                    {results.length > 0 && (
                        <p
                            className="py-12 text-center text-[11px] uppercase tracking-[.25em]"
                            style={{ color: C.bronze }}
                        >
                            — {tr("end")} —
                        </p>
                    )}
                </div>
            </section>
        </main>
    );
}
