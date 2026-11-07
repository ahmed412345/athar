"use client";

import { Link } from "@/i18n/routing";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    Clock3,
    Compass,
    Gem,
    Globe2,
    Landmark,
    Layers,
    MapPin,
    Maximize2,
    Plus,
    Sparkles,
    Users,
    WalletCards,
    X,
} from "lucide-react";
import type { DivIcon } from "leaflet";
import "leaflet/dist/leaflet.css";
import { C } from "@/lib/colors";
import { arabic, sans, serif } from "@/lib/fonts";

/* ---------- Leaflet (client only، عشان ميكسرش الـ SSR) ---------- */
const MapContainer = dynamic(
    () => import("react-leaflet").then((m) => m.MapContainer),
    { ssr: false },
);
const TileLayer = dynamic(
    () => import("react-leaflet").then((m) => m.TileLayer),
    { ssr: false },
);
const Marker = dynamic(() => import("react-leaflet").then((m) => m.Marker), {
    ssr: false,
});
const Popup = dynamic(() => import("react-leaflet").then((m) => m.Popup), {
    ssr: false,
});

/* ---------- Types (نفس شكل الـ response بتاع الـ API) ---------- */
type Localized = {
    name: string;
    about?: string;
    type?: string;
    owner?: string;
    collectionData?: {
        name: string;
        description: string;
        subCollection?: string[];
    }[];
    eventsAndExhibitions?: { title: string; description: string }[];
};

type ArtifactItem = {
    _id: string;
    ar: { name: string; about?: string };
    en: { name: string; about?: string };
    pics?: string[];
};

export type MuseumData = {
    _id: string;
    ar: Localized;
    en: Localized;
    locationOnMap?: [number, number]; // [longitude, latitude]
    openingDate?: string;
    capacity?: number;
    workTime?: { open?: { time?: string }; close?: { time?: string } };
    ticketsPrice?: { egyptian?: number; else?: number };
    pics?: string[];
    artifacts?: ArtifactItem[];
};

const fallbackImage =
    "https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=1600&q=85";

/* ---------- helpers ---------- */
const alpha = (hex: string, a: number) => {
    const h = hex.replace("#", "");
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/* ---------- Sub-components ---------- */
function SectionHeader({
    index,
    eyebrowText,
    title,
    subtitle,
    headingFont,
}: {
    index: string;
    eyebrowText: string;
    title: string;
    subtitle?: string;
    headingFont: string;
}) {
    return (
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
            <div>
                <div className="mb-3 inline-flex items-center gap-2.5 rounded-full border border-[#16A6A0]/30 bg-[#16A6A0]/10 px-3.5 py-1.5 backdrop-blur-md">
                    <span className="font-mono text-[11px] font-semibold tracking-widest text-[#16A6A0]">
                        {index}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-[#C5A06A]" />
                    <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#E0BD86]">
                        {eyebrowText}
                    </span>
                </div>
                <h2
                    className={`${headingFont} bg-gradient-to-br from-[#F7EFE4] via-[#E8E2D8] to-[#C5A06A] bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15]`}
                >
                    {title}
                </h2>
            </div>
            {subtitle && (
                <p className="max-w-md text-sm font-light leading-relaxed text-[#AAA9A3]">
                    {subtitle}
                </p>
            )}
        </div>
    );
}

function SafeImage({
    src,
    alt,
    fill = true,
    className = "",
    sizes = "100vw",
    priority = false,
}: {
    src?: string;
    alt: string;
    fill?: boolean;
    className?: string;
    sizes?: string;
    priority?: boolean;
}) {
    const [imgSrc, setImgSrc] = useState(src || fallbackImage);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        setImgSrc(src || fallbackImage);
    }, [src]);

    return (
        <>
            {!loaded && (
                <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#161C19] via-[#101412] to-[#1D1812]" />
            )}
            <Image
                src={imgSrc}
                alt={alt}
                fill={fill}
                sizes={sizes}
                priority={priority}
                onLoad={() => setLoaded(true)}
                onError={() => {
                    if (imgSrc !== fallbackImage) {
                        setImgSrc(fallbackImage);
                    }
                    setLoaded(true);
                }}
                className={`${className} ${loaded ? "opacity-100" : "opacity-0"} transition-opacity duration-500`}
            />
        </>
    );
}

/* ---------- Main Component ---------- */
export default function MuseumDetails({ museum }: { museum: MuseumData }) {
    const locale = useLocale() === "ar" ? "ar" : "en";
    const tr = useTranslations("Museum");
    const rtl = locale === "ar";
    const content = museum?.[locale] ?? { name: "" };

    const bodyFont = rtl ? arabic.className : sans.className;
    const headingFont = rtl ? arabic.className : serif.className;

    const images = useMemo(
        () => (museum?.pics?.length ? museum.pics : [fallbackImage]),
        [museum?.pics],
    );
    const artifacts = museum?.artifacts ?? [];
    const [active, setActive] = useState(0);
    const [expanded, setExpanded] = useState(false);
    const [markerIcon, setMarkerIcon] = useState<DivIcon | null>(null);

    const previous = useCallback(
        () => setActive((v) => (v - 1 + images.length) % images.length),
        [images.length],
    );
    const next = useCallback(
        () => setActive((v) => (v + 1) % images.length),
        [images.length],
    );

    // أيقونة الماركر (بتتعمل في المتصفح بس)
    useEffect(() => {
        let cancelled = false;
        import("leaflet").then((L) => {
            if (cancelled) return;
            setMarkerIcon(
                L.divIcon({
                    className: "",
                    html: `<span style="display:block;width:24px;height:24px;border-radius:9999px;background:${C.turquoise};border:3px solid ${C.champagne};box-shadow:0 0 0 8px ${alpha(C.turquoise, 0.28)}, 0 8px 20px rgba(0,0,0,0.6)"></span>`,
                    iconSize: [24, 24],
                    iconAnchor: [12, 12],
                }),
            );
        });
        return () => {
            cancelled = true;
        };
    }, []);

    // إغلاق المعرض والتنقل بالكيبورد
    useEffect(() => {
        if (!expanded) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setExpanded(false);
            if (e.key === "ArrowRight") rtl ? previous() : next();
            if (e.key === "ArrowLeft") rtl ? next() : previous();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [expanded, next, previous, rtl]);

    const coords = museum?.locationOnMap;
    const hasCoords =
        Array.isArray(coords) &&
        coords.length === 2 &&
        coords.every((v) => Number.isFinite(v));
    const longitude = hasCoords ? coords![0] : 0;
    const latitude = hasCoords ? coords![1] : 0;

    const facts = useMemo(() => {
        const open = museum?.workTime?.open?.time;
        const close = museum?.workTime?.close?.time;
        const price = museum?.ticketsPrice;
        return [
            {
                icon: CalendarDays,
                label: tr("opened"),
                value: museum?.openingDate
                    ? new Date(museum.openingDate).toLocaleDateString(locale, {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                      })
                    : undefined,
                accent: C.gold,
            },
            {
                icon: Clock3,
                label: tr("hours"),
                value: open && close ? `${open} — ${close}` : undefined,
                split:
                    open && close
                        ? [
                              {
                                  title: rtl ? "الفتح" : "Opens",
                                  val: open,
                                  dot: C.turquoise,
                              },
                              {
                                  title: rtl ? "الإغلاق" : "Closes",
                                  val: close,
                                  dot: C.gold,
                              },
                          ]
                        : undefined,
                accent: C.turquoise,
            },
            {
                icon: Users,
                label: tr("capacity"),
                value: museum?.capacity?.toLocaleString(locale),
                accent: C.champagne,
            },
            {
                icon: WalletCards,
                label: tr("tickets"),
                value:
                    price?.egyptian != null || price?.else != null
                        ? "tickets"
                        : undefined,
                split:
                    price?.egyptian != null || price?.else != null
                        ? [
                              ...(price?.egyptian != null
                                  ? [
                                        {
                                            title: tr("egyptians"),
                                            val: price.egyptian.toLocaleString(
                                                locale,
                                            ),
                                            unit: tr("egp"),
                                            dot: C.turquoise,
                                        },
                                    ]
                                  : []),
                              ...(price?.else != null
                                  ? [
                                        {
                                            title: tr("foreigners"),
                                            val: price.else.toLocaleString(
                                                locale,
                                            ),
                                            unit: tr("egp"),
                                            dot: C.gold,
                                        },
                                    ]
                                  : []),
                          ]
                        : undefined,
                accent: C.gold,
            },
        ].filter((f) => f.value);
    }, [locale, museum, rtl, tr]);

    const rootVars = {
        "--black": C.black,
        "--charcoal": C.charcoal,
        "--gold": C.gold,
        "--champagne": C.champagne,
        "--turquoise": C.turquoise,
        "--ivory": C.ivory,
        "--gray": C.gray,
        "--bronze": C.bronze,
    } as React.CSSProperties;

    const PrevIcon = rtl ? ArrowRight : ArrowLeft;
    const NextIcon = rtl ? ArrowLeft : ArrowRight;

    return (
        <main
            dir={rtl ? "rtl" : "ltr"}
            style={rootVars}
            className={`${bodyFont} relative min-h-screen overflow-x-hidden bg-[#050707] text-[#E8E2D8] selection:bg-[#C5A06A]/30 selection:text-[#E0BD86]`}
        >
            {/* إضاءات محيطية وخلفية نقطية فاخرة */}
            <div
                className="pointer-events-none fixed inset-0 opacity-20"
                style={{
                    backgroundImage: `radial-gradient(${C.gold} 0.65px, transparent 0.65px)`,
                    backgroundSize: "28px 28px",
                }}
            />
            <div
                className="pointer-events-none fixed -top-48 start-1/4 h-[520px] w-[520px] rounded-full blur-[160px]"
                style={{ background: alpha(C.gold, 0.08) }}
            />
            <div
                className="pointer-events-none fixed top-1/3 -end-48 h-[480px] w-[480px] rounded-full blur-[160px]"
                style={{ background: alpha(C.turquoise, 0.06) }}
            />

            {/* مسافة الهيدر العلوي */}
            <div className="h-20 w-full sm:h-24" />

            {/* ==================== HERO BENTO SHOWCASE ==================== */}
            <section className="relative z-10 mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 lg:px-10">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
                    {/* البطاقة الرئيسية للعرض (Main Hero Stage) */}
                    <div
                        className={`relative min-h-[480px] overflow-hidden rounded-[2rem] border border-white/10 bg-[#101412] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)] sm:min-h-[560px] lg:min-h-[620px] ${
                            images.length > 1
                                ? "lg:col-span-9"
                                : "lg:col-span-12"
                        }`}
                    >
                        {/* الصورة النشطة */}
                        <div
                            key={images[active]}
                            className="absolute inset-0 transition-transform duration-700 ease-out"
                        >
                            <SafeImage
                                src={images[active]}
                                alt={content.name}
                                priority
                                sizes="(max-width: 1024px) 100vw, 75vw"
                                className="object-cover"
                            />
                        </div>

                        {/* طبقات الإضاءة والتدرج السينمائي */}
                        <div
                            className="pointer-events-none absolute inset-0"
                            style={{
                                backgroundImage: `linear-gradient(${
                                    rtl ? 270 : 90
                                }deg, ${alpha(C.black, 0.94)} 0%, ${alpha(
                                    C.black,
                                    0.62,
                                )} 45%, ${alpha(
                                    C.black,
                                    0.12,
                                )} 85%), linear-gradient(0deg, ${alpha(
                                    C.black,
                                    0.96,
                                )} 0%, ${alpha(C.black, 0.4)} 42%, transparent 75%)`,
                            }}
                        />

                        {/* شريط علوي عائم داخل الهيرو */}
                        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-5 sm:p-7">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#050707]/65 px-3.5 py-1.5 font-mono text-xs text-[#E0BD86] backdrop-blur-md">
                                    {(active + 1).toLocaleString(locale)}
                                    <span className="text-[#AAA9A3]">/</span>
                                    {images.length.toLocaleString(locale)}
                                </span>
                            </div>

                            <button
                                onClick={() => setExpanded(true)}
                                aria-label={tr("viewFullscreen")}
                                className="group flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#050707]/65 text-[#E0BD86] backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#C5A06A] hover:bg-[#C5A06A] hover:text-[#050707] hover:shadow-lg active:scale-95"
                            >
                                <Maximize2
                                    className="h-4 w-4 transition-transform duration-300 group-hover:scale-110"
                                    strokeWidth={1.75}
                                />
                            </button>
                        </div>

                        {/* محتوى الهيرو السفلي */}
                        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col justify-end p-6 sm:p-10 lg:p-12">
                            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                                <div className="max-w-3xl">
                                    <h1
                                        className={`${headingFont} bg-gradient-to-br from-[#FFF8EC] via-[#E0BD86] to-[#C5A06A] bg-clip-text text-4xl leading-[1.08] font-extrabold tracking-tight text-transparent sm:text-5xl lg:text-6xl`}
                                    >
                                        {content.name}
                                    </h1>

                                    {content.about && (
                                        <p className="mt-4 max-w-2xl text-sm font-light leading-7 text-[#E8E2D8]/80 sm:text-base sm:leading-8">
                                            {content.about}
                                        </p>
                                    )}

                                    {content.owner && (
                                        <div className="mt-6 inline-flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs text-[#AAA9A3] backdrop-blur-md">
                                            <Globe2
                                                className="h-4 w-4 shrink-0 text-[#C5A06A]"
                                                strokeWidth={1.75}
                                            />
                                            <span>{tr("owner")}:</span>
                                            <span className="font-semibold text-[#E8E2D8]">
                                                {content.owner}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* أزرار التنقل بين الصور */}
                                {images.length > 1 && (
                                    <div className="flex items-center gap-2.5 self-end">
                                        {[
                                            {
                                                fn: previous,
                                                label: tr("previousImage"),
                                                Icon: PrevIcon,
                                            },
                                            {
                                                fn: next,
                                                label: tr("nextImage"),
                                                Icon: NextIcon,
                                            },
                                        ].map(({ fn, label, Icon }) => (
                                            <button
                                                key={label}
                                                onClick={fn}
                                                aria-label={label}
                                                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#050707]/75 text-[#E0BD86] backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#C5A06A] hover:bg-[#C5A06A] hover:text-[#050707] hover:shadow-lg active:scale-95"
                                            >
                                                <Icon
                                                    className="h-5 w-5"
                                                    strokeWidth={1.75}
                                                />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* العمود الجانبي لمعرض الصور المصغرة (Asymmetric Bento Filmstrip) */}
                    {images.length > 1 && (
                        <div className="flex flex-row gap-3 overflow-x-auto pb-2 lg:col-span-3 lg:max-h-[620px] lg:flex-col lg:overflow-y-auto lg:pb-0 lg:pe-1">
                            {images.map((image, index) => {
                                const isCurrent = active === index;
                                return (
                                    <button
                                        key={`${image}-${index}`}
                                        onClick={() => setActive(index)}
                                        aria-label={`${content.name} ${index + 1}`}
                                        className={`group relative h-24 w-36 shrink-0 cursor-pointer overflow-hidden rounded-2xl border transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg active:scale-95 lg:h-36 lg:w-full ${
                                            isCurrent
                                                ? "border-[#16A6A0] ring-2 ring-[#16A6A0]/35"
                                                : "border-white/10 opacity-60 hover:border-[#C5A06A]/60 hover:opacity-100"
                                        }`}
                                    >
                                        <SafeImage
                                            src={image}
                                            alt={`${content.name} ${index + 1}`}
                                            sizes="(max-width: 1024px) 160px, 320px"
                                            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#050707]/80 via-transparent to-transparent" />
                                        <span className="absolute bottom-2.5 start-3 rounded-md bg-[#050707]/70 px-2 py-0.5 font-mono text-[10px] font-medium text-[#E0BD86] backdrop-blur-sm">
                                            {(index + 1)
                                                .toString()
                                                .padStart(2, "0")}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* ==================== BENTO GRID: DETAILS & LOCATION ==================== */}
            <section className="relative z-10 mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
                <SectionHeader
                    index="01"
                    eyebrowText={tr("details")}
                    title={tr("museumIntro")}
                    subtitle={
                        content.owner
                            ? `${tr("owner")}: ${content.owner}`
                            : undefined
                    }
                    headingFont={headingFont}
                />

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* الجانب الأيسر/الأيمن: شبكة Bento لحقائق المتحف */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                        {facts.length > 0 ? (
                            facts.map(
                                (
                                    { icon: Icon, label, value, accent, split },
                                    idx,
                                ) => {
                                    // جعل البطاقة الأخيرة تمتد على عمودين إذا كان العدد فردياً
                                    const isWide =
                                        facts.length === 3 && idx === 2
                                            ? "sm:col-span-2"
                                            : facts.length === 1
                                              ? "sm:col-span-2"
                                              : "";
                                    return (
                                        <div
                                            key={label}
                                            className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#141A17]/90 via-[#101412]/90 to-[#0B0E0D]/90 p-6 backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#C5A06A]/45 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.7)] sm:p-7 ${isWide}`}
                                        >
                                            {/* إضاءة خلفية ناعمة عند التمرير */}
                                            <div
                                                className="pointer-events-none absolute -top-16 -end-16 h-36 w-36 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                                                style={{
                                                    background: alpha(
                                                        accent,
                                                        0.18,
                                                    ),
                                                }}
                                            />

                                            <div className="flex items-center justify-between gap-4">
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 transition-transform duration-300 ease-out group-hover:scale-105"
                                                        style={{
                                                            background: alpha(
                                                                accent,
                                                                0.12,
                                                            ),
                                                        }}
                                                    >
                                                        <Icon
                                                            className="h-5 w-5 text-[#E0BD86]"
                                                            style={{
                                                                color: accent,
                                                            }}
                                                            strokeWidth={1.75}
                                                        />
                                                    </div>
                                                    <p className="text-xs font-medium tracking-wider text-[#AAA9A3] uppercase">
                                                        {label}
                                                    </p>
                                                </div>
                                                <span className="font-mono text-xs text-white/20">
                                                    0{idx + 1}
                                                </span>
                                            </div>

                                            {split && split.length > 0 ? (
                                                <div
                                                    className={`mt-6 grid overflow-hidden rounded-2xl border border-white/10 bg-[#050707]/55 ${
                                                        split.length > 1
                                                            ? "grid-cols-2 divide-x divide-white/10 rtl:divide-x-reverse"
                                                            : "grid-cols-1"
                                                    }`}
                                                >
                                                    {split.map((part) => (
                                                        <div
                                                            key={part.title}
                                                            className="flex flex-col justify-between p-3.5 transition-colors duration-300 hover:bg-white/[0.02] sm:p-4"
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <span
                                                                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                                                                    style={{
                                                                        background:
                                                                            part.dot,
                                                                    }}
                                                                />
                                                                <span className="text-[11px] font-light text-[#AAA9A3]">
                                                                    {part.title}
                                                                </span>
                                                            </div>
                                                            <div className="mt-2 flex items-baseline gap-1.5">
                                                                <span className="text-base font-extrabold text-[#E8E2D8] sm:text-lg">
                                                                    {part.val}
                                                                </span>
                                                                {"unit" in
                                                                    part &&
                                                                    part.unit && (
                                                                        <span className="text-[11px] font-semibold text-[#C5A06A]">
                                                                            {
                                                                                part.unit
                                                                            }
                                                                        </span>
                                                                    )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="mt-6 rounded-2xl border border-white/10 bg-[#050707]/45 p-4">
                                                    <p className="text-lg font-extrabold leading-snug text-[#E8E2D8] sm:text-xl">
                                                        {value}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    );
                                },
                            )
                        ) : (
                            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-[#101412]/50 p-8 text-center sm:col-span-2">
                                <Landmark
                                    className="mb-3 h-5 w-5 text-[#C5A06A]"
                                    strokeWidth={1.75}
                                />
                                <p className="text-sm font-light text-[#AAA9A3]">
                                    {tr("museumIntro")}
                                </p>
                            </div>
                        )}

                        {/* بطاقة الملكية والإدارة كجزء من شبكة الـ Bento */}
                        {content.owner && (
                            <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-[#16A6A0]/10 via-[#101412] to-[#C5A06A]/10 p-6 backdrop-blur-md sm:col-span-2 sm:flex-row sm:items-center sm:p-7">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#C5A06A]/30 bg-[#C5A06A]/10">
                                        <Globe2
                                            className="h-5 w-5 text-[#E0BD86]"
                                            strokeWidth={1.75}
                                        />
                                    </div>
                                    <div>
                                        <span className="block text-xs font-light text-[#AAA9A3]">
                                            {tr("owner")}
                                        </span>
                                        <strong className="mt-0.5 block text-base font-bold text-[#E8E2D8] sm:text-lg">
                                            {content.owner}
                                        </strong>
                                    </div>
                                </div>
                                {content.type && (
                                    <span className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-[#050707]/60 px-4 py-1.5 text-xs font-medium text-[#16A6A0] sm:mt-0">
                                        <Landmark
                                            className="h-4 w-4"
                                            strokeWidth={1.75}
                                        />
                                        {content.type}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>

                    {/* بطاقة الخريطة التفاعلية (Map Bento Card) */}
                    <div className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#101412]/90 p-3 backdrop-blur-md lg:col-span-5">
                        <div className="flex items-center justify-between px-4 py-3">
                            <div className="flex items-center gap-2.5">
                                <MapPin
                                    className="h-5 w-5 text-[#16A6A0]"
                                    strokeWidth={1.75}
                                />
                                <h3
                                    className={`${headingFont} text-xl font-bold text-[#E0BD86]`}
                                >
                                    {tr("location")}
                                </h3>
                            </div>
                            {hasCoords && (
                                <span
                                    dir="ltr"
                                    className="rounded-full border border-white/10 bg-[#050707]/70 px-3 py-1 font-mono text-[11px] text-[#AAA9A3]"
                                >
                                    {latitude.toFixed(3)}° N,{" "}
                                    {longitude.toFixed(3)}° E
                                </span>
                            )}
                        </div>

                        {!hasCoords ? (
                            <div className="flex min-h-[340px] flex-1 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/10 bg-[#050707]/60 p-8 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
                                    <Compass
                                        className="h-5 w-5 text-[#AAA9A3]"
                                        strokeWidth={1.75}
                                    />
                                </div>
                                <p className="text-sm font-light text-[#AAA9A3]">
                                    {tr("locationUnavailable")}
                                </p>
                            </div>
                        ) : (
                            <div className="relative min-h-[340px] flex-1 overflow-hidden rounded-2xl border border-white/10">
                                {!markerIcon && (
                                    <div className="absolute inset-0 z-10 animate-pulse bg-[#141917]" />
                                )}
                                <MapContainer
                                    key={`${latitude},${longitude}`}
                                    center={[latitude, longitude]}
                                    zoom={13}
                                    scrollWheelZoom={false}
                                    className="h-full min-h-[340px] w-full"
                                    style={{ background: C.charcoal }}
                                >
                                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                    {markerIcon && (
                                        <Marker
                                            position={[latitude, longitude]}
                                            icon={markerIcon}
                                        >
                                            <Popup>
                                                <div className="rounded-xl border border-[#C5A06A]/40 bg-[#050707]/95 px-3 py-2 text-xs font-semibold text-[#E0BD86] shadow-xl backdrop-blur-md">
                                                    {content.name}
                                                </div>
                                            </Popup>
                                        </Marker>
                                    )}
                                </MapContainer>

                                <a
                                    className="group absolute bottom-4 start-4 z-[1000] inline-flex items-center gap-2 rounded-full border border-[#C5A06A]/60 bg-[#050707]/85 px-4 py-2.5 text-xs font-semibold text-[#E0BD86] backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#C5A06A] hover:bg-[#C5A06A] hover:text-[#050707] hover:shadow-lg active:scale-95"
                                    target="_blank"
                                    rel="noreferrer"
                                    href={`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`}
                                >
                                    <span>{tr("openMaps")}</span>
                                    <ArrowUpRight
                                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                        strokeWidth={1.75}
                                    />
                                </a>
                            </div>
                        )}
                    </div>
                </div>

                {/* ==================== 02 / COLLECTIONS ==================== */}
                {content.collectionData?.length ? (
                    <section className="mt-24 lg:mt-32">
                        <SectionHeader
                            index="02"
                            eyebrowText={tr("collections")}
                            title={tr("collections")}
                            headingFont={headingFont}
                        />

                        <div className="grid grid-cols-1 gap-5 items-start md:grid-cols-2">
                            {content.collectionData.map((collection, index) => (
                                <details
                                    key={collection.name}
                                    open={index === 0}
                                    className="group relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#141917]/90 to-[#0B0E0D]/90 p-6 backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#C5A06A]/50 hover:shadow-lg sm:p-8"
                                >
                                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#16A6A0]/30 bg-[#16A6A0]/10 font-mono text-xs font-bold text-[#16A6A0]">
                                                {(index + 1)
                                                    .toString()
                                                    .padStart(2, "0")}
                                            </span>
                                            <h3
                                                className={`${headingFont} text-xl font-bold text-[#E0BD86] transition-colors group-hover:text-[#FFF8EC] sm:text-2xl`}
                                            >
                                                {collection.name}
                                            </h3>
                                        </div>
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[#16A6A0] transition-all duration-300 ease-out group-open:rotate-45 group-open:border-[#C5A06A]/50 group-open:bg-[#C5A06A]/15 group-open:text-[#E0BD86]">
                                            <Plus
                                                className="h-4 w-4"
                                                strokeWidth={1.75}
                                            />
                                        </span>
                                    </summary>

                                    <div className="mt-6 border-t border-white/10 pt-5">
                                        <p className="text-sm font-light leading-7 text-[#AAA9A3]">
                                            {collection.description}
                                        </p>

                                        {collection.subCollection?.length ? (
                                            <div className="mt-5 flex flex-wrap gap-2">
                                                {collection.subCollection.map(
                                                    (item) => (
                                                        <span
                                                            key={item}
                                                            className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A06A]/30 bg-[#C5A06A]/10 px-3.5 py-1.5 text-xs font-medium text-[#E0BD86] transition-colors hover:border-[#C5A06A] hover:bg-[#C5A06A]/20"
                                                        >
                                                            <Layers
                                                                className="h-4 w-4 text-[#C5A06A]"
                                                                strokeWidth={
                                                                    1.75
                                                                }
                                                            />
                                                            {item}
                                                        </span>
                                                    ),
                                                )}
                                            </div>
                                        ) : null}
                                    </div>
                                </details>
                            ))}
                        </div>
                    </section>
                ) : null}

                {/* ==================== 03 / EVENTS & EXHIBITIONS ==================== */}
                {content.eventsAndExhibitions?.length ? (
                    <section className="mt-24 lg:mt-32">
                        <SectionHeader
                            index="03"
                            eyebrowText={tr("exhibitions")}
                            title={tr("exhibitions")}
                            headingFont={headingFont}
                        />

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                            {content.eventsAndExhibitions.map((event, idx) => {
                                // توزيع Bento غير متماثل عند وجود أكثر من فعالية
                                const spanClass =
                                    content.eventsAndExhibitions!.length > 1 &&
                                    idx % 3 === 0
                                        ? "md:col-span-7"
                                        : content.eventsAndExhibitions!.length >
                                                1 && idx % 3 === 1
                                          ? "md:col-span-5"
                                          : "md:col-span-6";
                                return (
                                    <article
                                        key={event.title}
                                        className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 p-7 backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#C5A06A]/50 hover:shadow-lg sm:p-9 ${spanClass}`}
                                        style={{
                                            backgroundImage: `linear-gradient(135deg, ${alpha(
                                                C.gold,
                                                0.1,
                                            )} 0%, ${alpha(
                                                C.charcoal,
                                                0.88,
                                            )} 55%, ${alpha(C.black, 0.95)} 100%)`,
                                        }}
                                    >
                                        <div className="mb-8 flex items-center justify-between">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C5A06A]/35 bg-[#C5A06A]/10 text-[#E0BD86] transition-transform duration-300 group-hover:scale-105">
                                                <CalendarDays
                                                    className="h-5 w-5"
                                                    strokeWidth={1.75}
                                                />
                                            </div>
                                            <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-[#AAA9A3]">
                                                {(idx + 1)
                                                    .toString()
                                                    .padStart(2, "0")}
                                            </span>
                                        </div>

                                        <div>
                                            <h3
                                                className={`${headingFont} text-2xl font-bold text-[#E8E2D8] transition-colors group-hover:text-[#E0BD86]`}
                                            >
                                                {event.title}
                                            </h3>
                                            <p className="mt-3 text-sm font-light leading-7 text-[#AAA9A3]">
                                                {event.description}
                                            </p>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </section>
                ) : null}

                {/* ==================== 04 / RELATED ARTIFACTS ==================== */}
                {artifacts.length > 0 && (
                    <section className="mt-24 lg:mt-32">
                        <SectionHeader
                            index="04"
                            eyebrowText={tr("artifactsIn")}
                            title={tr("artifactsIn")}
                            headingFont={headingFont}
                        />

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {artifacts.map((artifact) => {
                                const artifactContent =
                                    artifact[locale] ?? artifact.en;
                                return (
                                    <Link
                                        href={`/museums-artifacts/artifacts/${artifact._id}`}
                                        key={artifact._id}
                                        className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#101412]/90 p-3.5 backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#C5A06A]/60 hover:shadow-[0_24px_48px_-12px_rgba(0,0,0,0.85)] active:scale-95"
                                    >
                                        <div className="relative h-52 w-full overflow-hidden rounded-2xl bg-[#050707]">
                                            <SafeImage
                                                src={
                                                    artifact.pics?.[0] ??
                                                    fallbackImage
                                                }
                                                alt={artifactContent.name}
                                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                                className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-[#050707]/85 via-transparent to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-60" />

                                            <div className="absolute top-3 end-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#050707]/70 text-[#E0BD86] backdrop-blur-md transition-all duration-300 group-hover:border-[#C5A06A] group-hover:bg-[#C5A06A] group-hover:text-[#050707]">
                                                <Gem
                                                    className="h-4 w-4"
                                                    strokeWidth={1.75}
                                                />
                                            </div>
                                        </div>

                                        <div className="flex flex-1 flex-col justify-between px-2 pt-5 pb-2">
                                            <div>
                                                <h3
                                                    className={`${headingFont} text-lg font-bold leading-snug text-[#E8E2D8] transition-colors group-hover:text-[#E0BD86]`}
                                                >
                                                    {artifactContent.name}
                                                </h3>
                                                {artifactContent.about && (
                                                    <p className="mt-2 line-clamp-2 text-xs font-light leading-6 text-[#AAA9A3]">
                                                        {artifactContent.about}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] font-medium text-[#16A6A0]">
                                                <span>
                                                    {tr("museumArchive")}
                                                </span>
                                                <ArrowUpRight
                                                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                                    strokeWidth={1.75}
                                                />
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                )}
            </section>

            {/* ==================== FULLSCREEN LIGHTBOX ==================== */}
            {expanded && (
                <div
                    role="dialog"
                    aria-modal="true"
                    className="fixed inset-0 z-[2000] flex flex-col items-center justify-center bg-[#050707]/90 p-4 backdrop-blur-xl sm:p-8"
                    onClick={() => setExpanded(false)}
                >
                    {/* شريط التحكم العلوي في العرض الكامل */}
                    <div
                        className="mb-4 flex w-full max-w-6xl items-center justify-between"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center gap-3">
                            <span className="rounded-full border border-white/15 bg-white/[0.05] px-4 py-1.5 font-mono text-xs text-[#E0BD86]">
                                {(active + 1).toLocaleString(locale)} /{" "}
                                {images.length.toLocaleString(locale)}
                            </span>
                            <span
                                className={`${headingFont} hidden text-lg font-bold text-[#E8E2D8] sm:inline`}
                            >
                                {content.name}
                            </span>
                        </div>

                        <button
                            aria-label={tr("closeFullscreen")}
                            onClick={() => setExpanded(false)}
                            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-[#E0BD86] backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#C5A06A] hover:bg-[#C5A06A] hover:text-[#050707] hover:shadow-lg active:scale-95"
                        >
                            <X className="h-5 w-5" strokeWidth={1.75} />
                        </button>
                    </div>

                    {/* منطقة الصورة الرئيسية */}
                    <div
                        className="relative flex h-[72vh] w-full max-w-6xl items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-[#101412]/70"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <SafeImage
                            src={images[active]}
                            alt={content.name}
                            sizes="100vw"
                            className="object-contain p-2 sm:p-6"
                        />

                        {images.length > 1 && (
                            <>
                                <button
                                    onClick={previous}
                                    aria-label={tr("previousImage")}
                                    className="absolute start-4 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#050707]/80 text-[#E0BD86] backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#C5A06A] hover:bg-[#C5A06A] hover:text-[#050707] hover:shadow-lg active:scale-95"
                                >
                                    <PrevIcon
                                        className="h-5 w-5"
                                        strokeWidth={1.75}
                                    />
                                </button>
                                <button
                                    onClick={next}
                                    aria-label={tr("nextImage")}
                                    className="absolute end-4 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#050707]/80 text-[#E0BD86] backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#C5A06A] hover:bg-[#C5A06A] hover:text-[#050707] hover:shadow-lg active:scale-95"
                                >
                                    <NextIcon
                                        className="h-5 w-5"
                                        strokeWidth={1.75}
                                    />
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </main>
    );
}
