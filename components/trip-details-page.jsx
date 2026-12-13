"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";
import Image from "next/image";
import { Amiri, IBM_Plex_Sans_Arabic } from "next/font/google";

import {
    FALLBACK_HERO_IMAGE,
    FALLBACK_TRIP_IMAGE,
    getLocalizedTrip,
} from "@/lib/getLocalizedTrip";
import { C } from "@/lib/colors";
import {
    ArrowLeft,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Compass,
    ExternalLink,
    Info,
    Landmark,
    LocateFixed,
    MapPin,
    Minus,
    Pause,
    Play,
    Plus,
    RotateCcw,
    Route,
    ScrollText,
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Footer } from "./home/Footer";

const displayFont = Amiri({
    subsets: ["arabic", "latin"],
    weight: ["400", "700"],
    variable: "--mm-display",
});
const bodyFont = IBM_Plex_Sans_Arabic({
    subsets: ["arabic", "latin"],
    weight: ["300", "400", "500", "600"],
    variable: "--mm-body",
});

/* ------------------------------------------------------------------ */
/* Sample itinerary data — replace with the finalized trip when ready. */
/* Coordinates are the real locations of each site in Luxor.           */
/* ------------------------------------------------------------------ */

const categoryColors = {
    museum: "#C29E68",
    landmark: "#B0825B",
    restaurant: "#B86E5C",
    cafe: "#9A7456",
    park: "#6B9277",
    beach: "#2D8F8A",
    sweets: "#A87886",
    rest_stop: "#5F7E99",
    supermarket: "#799168",
    mall: "#847299",
    hotel: "#B88C54",
    other: "#8B8880",
};

const CATEGORY_KEYS = Object.keys(categoryColors);

// اللون فقط (بدون ترجمة) — يستخدم في الأماكن غير المرتبطة بـ React
const getCategoryColor = (key) => categoryColors[key] ?? C.champagne;

// Hook يرجّع دالة: (key) => { label, color } مترجمة حسب اللغة
function useCategory() {
    const t = useTranslations("TripDetails");
    return (key) => ({
        label: CATEGORY_KEYS.includes(key)
            ? t(`categories.${key}`)
            : t("categories.unknown", { key }),
        color: getCategoryColor(key),
    });
}

/* ------------------------------ Utilities ----------------------------- */

const pad = (n) => String(n).padStart(2, "0");

function getValidStopImages(images, fallbackAlt = "") {
    const valid = (Array.isArray(images) ? images : []).filter(
        (img) => img && typeof img.src === "string" && img.src.trim().length > 0,
    );
    if (valid.length > 0) return valid;
    return [
        {
            _id: "fallback",
            src: FALLBACK_TRIP_IMAGE,
            alt: fallbackAlt,
            isFallback: true,
        },
    ];
}

function getStopMapHref(stop) {
    if (typeof stop?.mapURL === "string" && stop.mapURL.trim()) {
        return stop.mapURL.trim();
    }
    if (Array.isArray(stop?.coords) && stop.coords.length >= 2) {
        return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${stop.coords[0]},${stop.coords[1]}`,
        )}`;
    }
    return "";
}

function haversineKm(a, b) {
    const R = 6371;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(b[0] - a[0]);
    const dLng = toRad(b[1] - a[1]);
    const h =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
}

function bearingDeg(a, b) {
    const dy = b[0] - a[0];
    const dx = (b[1] - a[1]) * Math.cos((a[0] * Math.PI) / 180);
    return (Math.atan2(dx, dy) * 180) / Math.PI;
}

function routePoint(legs, stops, p) {
    const totalStops = stops?.length || 0;
    if (totalStops === 0 || !Array.isArray(stops[0]?.coords)) {
        return { lat: 0, lng: 0, heading: 0, seg: 0 };
    }
    if (!legs || legs.length === 0 || totalStops < 2)
        return {
            lat: stops[0].coords[0],
            lng: stops[0].coords[1],
            heading: 0,
            seg: 0,
        };

    const normalizedP = Math.max(0, Math.min(totalStops - 1, p));
    const seg = Math.min(Math.floor(normalizedP), totalStops - 2);
    const t = normalizedP - seg;

    const legPoints = legs[seg] || [stops[seg].coords, stops[seg + 1].coords];
    const totalPoints = legPoints.length;

    const pointIndexFloat = t * (totalPoints - 1);
    const pIndex = Math.floor(pointIndexFloat);
    const subT = pointIndexFloat - pIndex;

    const a = legPoints[pIndex];
    const b = legPoints[Math.min(pIndex + 1, totalPoints - 1)];

    if (!a || !b) {
        const fallback = stops[seg].coords;
        return { lat: fallback[0], lng: fallback[1], heading: 0, seg };
    }

    return {
        lat: a[0] + (b[0] - a[0]) * subT,
        lng: a[1] + (b[1] - a[1]) * subT,
        heading: bearingDeg(a, b),
        seg,
    };
}

const subscribeReducedMotion = (cb) => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", cb);
    return () => mq.removeEventListener("change", cb);
};

function useReducedMotion() {
    return useSyncExternalStore(
        subscribeReducedMotion,
        () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        () => false,
    );
}

function scrollIntoViewIfNeeded(el) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const visible = r.top >= 0 && r.top < window.innerHeight * 0.35;
    if (!visible) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* --------------------------- Journey player --------------------------- */

function useJourneyPlayer(count, reducedMotion) {
    const [selected, setSelected] = useState(0);
    const [playing, setPlaying] = useState(false);
    const pRef = useRef(0);
    const targetRef = useRef(0);
    const playingRef = useRef(false);
    const dwellUntilRef = useRef(0);
    const rafRef = useRef(null);
    const lastRef = useRef(null);
    const listenersRef = useRef(new Set());
    const reducedRef = useRef(reducedMotion);
    reducedRef.current = reducedMotion;

    const emit = useCallback(() => {
        listenersRef.current.forEach((fn) => fn(pRef.current));
    }, []);

    const tick = useCallback(
        (now) => {
            const last = lastRef.current ?? now;
            const dt = Math.min(0.05, (now - last) / 1000);
            lastRef.current = now;

            if (now < dwellUntilRef.current) {
                rafRef.current = requestAnimationFrame(tick);
                return;
            }

            let p = pRef.current;
            const target = targetRef.current;

            if (p !== target) {
                const reduced = reducedRef.current;

                const travelSpeed = playingRef.current
                    ? reduced
                        ? 0.25
                        : 0.15
                    : 2.5;

                const step = travelSpeed * dt;
                p =
                    Math.abs(target - p) <= step
                        ? target
                        : p + Math.sign(target - p) * step;

                pRef.current = p;
                emit();
            }

            if (p === target) {
                if (playingRef.current) {
                    setSelected(Math.round(target));
                    if (target >= count - 1) {
                        playingRef.current = false;
                        setPlaying(false);
                        rafRef.current = null;
                        return;
                    }
                    dwellUntilRef.current = now + 1300;
                    targetRef.current = target + 1;
                } else {
                    rafRef.current = null;
                    return;
                }
            }
            rafRef.current = requestAnimationFrame(tick);
        },
        [count, emit],
    );

    const ensureLoop = useCallback(() => {
        if (rafRef.current == null) {
            lastRef.current = null;
            rafRef.current = requestAnimationFrame(tick);
        }
    }, [tick]);

    useEffect(
        () => () => {
            if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
        },
        [],
    );

    const goTo = useCallback(
        (index) => {
            const i = Math.max(0, Math.min(count - 1, index));
            playingRef.current = false;
            setPlaying(false);
            dwellUntilRef.current = 0;
            targetRef.current = i;
            setSelected(i);
            ensureLoop();
        },
        [count, ensureLoop],
    );

    const play = useCallback(() => {
        if (pRef.current >= count - 1 - 1e-6) {
            pRef.current = 0;
            setSelected(0);
            emit();
        }
        playingRef.current = true;
        setPlaying(true);
        dwellUntilRef.current = 0;
        targetRef.current = Math.min(
            count - 1,
            Math.floor(pRef.current + 1e-6) + 1,
        );
        ensureLoop();
    }, [count, emit, ensureLoop]);

    const pause = useCallback(() => {
        playingRef.current = false;
        setPlaying(false);
        dwellUntilRef.current = 0;
        targetRef.current = pRef.current;
    }, []);

    const subscribe = useCallback((fn) => {
        listenersRef.current.add(fn);
        fn(pRef.current);
        return () => listenersRef.current.delete(fn);
    }, []);

    locate: {
        (selected, playing, goTo, play, pause, subscribe);
    }
    return { selected, playing, goTo, play, pause, subscribe };
}

/* ------------------------------ Primitives ---------------------------- */

function Reveal({
    as: Tag = "div",
    delay = 0,
    className = "",
    children,
    ...rest
}) {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true);
                    io.disconnect();
                }
            },
            { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);
    return (
        <Tag
            ref={ref}
            className={`mm-reveal ${inView ? "is-in" : ""} ${className}`}
            style={{ transitionDelay: `${delay}ms` }}
            {...rest}
        >
            {children}
        </Tag>
    );
}

function SectionLabel({ children }) {
    const isRtl = useLocale() === "ar";
    return (
        <p
            className={`flex items-center gap-3 text-xs text-[#C29E68] ${
                isRtl ? "tracking-normal" : "tracking-[0.12em]"
            }`}
        >
            <span className="h-px w-8 bg-[#C29E68]/45" aria-hidden="true" />
            {children}
        </p>
    );
}

function GoldButton({ children, className = "", ...props }) {
    return (
        <button
            type="button"
            className={`group relative inline-flex items-center justify-center gap-2 rounded-sm bg-[#D9BC8E] px-6 py-3 text-sm font-medium text-[#080A09] transition-colors duration-200 hover:bg-[#C29E68] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9BC8E] ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}

function GhostButton({ children, className = "", ...props }) {
    return (
        <button
            type="button"
            className={`inline-flex items-center justify-center gap-2 rounded-sm border border-[#EAE4DA]/15 bg-[#111412]/70 px-4 py-2.5 text-sm text-[#EAE4DA] transition-colors duration-200 hover:border-[#C29E68]/55 hover:text-[#D9BC8E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9BC8E] ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}

function Logo() {
    return (
        <svg
            width="40"
            height="24"
            viewBox="0 0 40 24"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M2 22 L14 6 L20 13 L26 4 L38 22 Z"
                stroke={C.gold}
                strokeWidth="1.5"
                strokeLinejoin="round"
            />
            <path
                d="M14 6 L17 22 M26 4 L23 22"
                stroke={C.gold}
                strokeWidth="1"
                opacity="0.6"
            />
        </svg>
    );
}

/* -------------------------------- Hero -------------------------------- */

function TripHero({ distanceKm, onStart, onExplore, reducedMotion, TRIP }) {
    const t = useTranslations("TripDetails");
    const local = useLocale();
    const isRtl = local === "ar";
    const imgRef = useRef(null);
    useEffect(() => {
        if (reducedMotion) return;
        let frame = 0;
        const onScroll = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const y = Math.min(window.scrollY, 800);
                if (imgRef.current)
                    imgRef.current.style.transform = `translate3d(0, ${y * 0.25}px, 0) scale(1.08)`;
            });
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", onScroll);
            cancelAnimationFrame(frame);
        };
    }, [reducedMotion]);

    const stats = [
        {
            icon: MapPin,
            label: t("hero.stops"),
            value: t("hero.stopsCount", { count: TRIP.stops.length }),
        },
        {
            icon: Route,
            label: t("hero.distance"),
            value: t("hero.distanceValue", { km: distanceKm.toFixed(1) }),
        },
    ];

    const StartArrow = isRtl ? ArrowLeft : ArrowRight;

    const firstStopImage =
        TRIP?.stops
            ?.flatMap((s) => (Array.isArray(s?.images) ? s.images : []))
            .find((img) => typeof img?.src === "string" && img.src.trim()) ||
        null;
    const [failedSrc, setFailedSrc] = useState(null);
    const useStopImage =
        Boolean(firstStopImage?.src) && failedSrc !== firstStopImage.src;
    const heroSrc = useStopImage ? firstStopImage.src : FALLBACK_HERO_IMAGE;
    const heroAlt = useStopImage
        ? firstStopImage.alt || TRIP?.title || ""
        : TRIP?.title || "";

    return (
        <section
            aria-labelledby="trip-title"
            className="relative isolate overflow-hidden pt-16"
        >
            <div className="absolute inset-0 -z-10 overflow-hidden">
                <div
                    ref={imgRef}
                    className="absolute inset-0 scale-[1.08] will-change-transform"
                >
                    <Image
                        src={heroSrc}
                        alt={heroAlt}
                        fill
                        priority
                        sizes="100vw"
                        onError={() => {
                            if (firstStopImage?.src) {
                                setFailedSrc(firstStopImage.src);
                            }
                        }}
                        className="object-cover object-center"
                    />
                </div>
                {isRtl ? (
                    <div className="absolute inset-0 bg-linear-to-l from-[#080A09] via-[#080A09]/75 to-[#080A09]/10" />
                ) : (
                    <div className="absolute inset-0 bg-linear-to-r from-[#080A09] via-[#080A09]/75 to-[#080A09]/10" />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-[#080A09] via-transparent to-[#080A09]/50" />
            </div>

            <div className="mx-auto flex min-h-[48vh] max-w-8xl flex-col justify-center px-5 py-14 lg:min-h-[52vh] lg:px-10">
                <nav
                    aria-label={t("hero.breadcrumbLabel")}
                    className="mm-rise mb-6 text-xs text-[#9E9B94]"
                    style={{ animationDelay: "0ms" }}
                >
                    <Link
                        href={`/${local}/trips`}
                        className="transition-colors duration-200 hover:text-[#D9BC8E]"
                    >
                        {t("hero.trips")}
                    </Link>
                    <span className="mx-2 text-[#76736C]">/</span>
                    <span className="text-[#EAE4DA]">{TRIP.subtitle}</span>
                </nav>

                <p
                    className={`mm-rise text-xs text-[#C29E68] ${
                        isRtl ? "tracking-normal" : "tracking-[0.12em]"
                    }`}
                    style={{ animationDelay: "80ms" }}
                >
                    {t("hero.badge")}
                    <span className="mx-2 text-[#76736C]">·</span>
                    <span dir="ltr" className="tracking-[0.12em]">
                        {t("hero.eyebrow")}
                    </span>
                </p>

                <h1
                    id="trip-title"
                    className="mm-rise mt-4 max-w-5xl text-balance text-5xl leading-tight text-[#D9BC8E] md:text-6xl lg:text-7xl"
                    style={{
                        fontFamily: "var(--mm-display)",
                        animationDelay: "160ms",
                    }}
                >
                    {TRIP.title}
                </h1>
                <span
                    className="mm-line mt-4 block h-px w-28 bg-[#EAE4DA]/15"
                    aria-hidden="true"
                />

                <p
                    className="mm-rise mt-6 max-w-3xl text-pretty text-base leading-relaxed text-[#EAE4DA]/80 md:text-lg"
                    style={{ animationDelay: "320ms" }}
                >
                    {TRIP.description}
                </p>

                <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
                    {stats.map((s, i) => (
                        <div
                            key={s.label}
                            className="mm-rise flex items-center gap-3"
                            style={{ animationDelay: `${420 + i * 90}ms` }}
                        >
                            <s.icon
                                className="size-5 text-[#C29E68]"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                            <div>
                                <dt className="text-[11px] text-[#9E9B94]">
                                    {s.label}
                                </dt>
                                <dd className="text-sm text-[#EAE4DA] tabular-nums">
                                    {s.value}
                                </dd>
                            </div>
                        </div>
                    ))}
                </dl>

                <div
                    className="mm-rise mt-10 flex flex-wrap items-center gap-6"
                    style={{ animationDelay: "720ms" }}
                >
                    <GoldButton onClick={onStart}>
                        {t("hero.start")}
                        <StartArrow
                            className={`size-4 transition-transform duration-200 ${
                                isRtl
                                    ? "group-hover:-translate-x-0.5"
                                    : "group-hover:translate-x-0.5"
                            }`}
                            strokeWidth={1.5}
                            aria-hidden="true"
                        />
                    </GoldButton>
                    <button
                        type="button"
                        onClick={onExplore}
                        className="group inline-flex items-center gap-2 text-sm text-[#EAE4DA] transition-colors duration-200 hover:text-[#D9BC8E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9BC8E]"
                    >
                        <span className="border-b border-[#EAE4DA]/20 pb-0.5 transition-colors duration-200 group-hover:border-[#C29E68]">
                            {t("hero.explore")}
                        </span>
                    </button>
                </div>
            </div>
        </section>
    );
}

/* ----------------------------- Map pieces ----------------------------- */

const VEHICLE_SVG = `
<svg width="20" height="34" viewBox="0 0 20 34" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <rect x="3" y="30" width="14" height="3" rx="1.5" fill="${C.charcoal}"/>
  <rect x="1.5" y="4" width="17" height="26" rx="4" fill="${C.bronze}"/>
  <rect x="2.5" y="5" width="15" height="24" rx="3.5" fill="${C.gold}"/>
  <rect x="4" y="8" width="12" height="6" rx="1.5" fill="${C.charcoal}"/>
  <rect x="4.5" y="16" width="11" height="10" rx="1" fill="${C.champagne}" opacity=".55"/>
  <path d="M5 18h10M5 20.5h10M5 23h10" stroke="${C.bronze}" stroke-width=".8"/>
  <circle cx="10" cy="31.5" r="2.4" fill="${C.charcoal}" stroke="${C.bronze}" stroke-width=".8"/>
  <rect x="4" y="2.5" width="3" height="2.2" rx=".8" fill="${C.ivory}"/>
  <rect x="13" y="2.5" width="3" height="2.2" rx=".8" fill="${C.ivory}"/>
  <rect x="0" y="7" width="2" height="5" rx="1" fill="${C.charcoal}"/>
  <rect x="18" y="7" width="2" height="5" rx="1" fill="${C.charcoal}"/>
  <rect x="0" y="22" width="2" height="5" rx="1" fill="${C.charcoal}"/>
  <rect x="18" y="22" width="2" height="5" rx="1" fill="${C.charcoal}"/>
</svg>`;

function pinHtml(stop, index, active, flash) {
    const color = getCategoryColor(stop.category);
    return `<div class="mm-pin${active ? " is-active" : ""}${flash ? " is-flash" : ""}" style="--pin:${color}">
    <span class="mm-pin-ring"></span>
    <span class="mm-pin-body">${index + 1}</span>
    <span class="mm-pin-label">${stop.name}</span>
  </div>`;
}

function TripProgress({ subscribe, count, selected }) {
    const t = useTranslations("TripDetails");
    const barRef = useRef(null);
    useEffect(
        () =>
            subscribe((p) => {
                if (barRef.current)
                    barRef.current.style.transform = `scaleX(${count > 1 ? p / (count - 1) : 1})`;
            }),
        [subscribe, count],
    );
    return (
        <div className="pointer-events-auto rounded-sm border border-[#EAE4DA]/[0.09] bg-[#080A09]/90 px-4 py-3 backdrop-blur-md">
            <div className="flex items-center justify-between gap-6 text-xs">
                <span className="text-[#9E9B94]">{t("progress.label")}</span>
                <span className="text-[#D9BC8E] tabular-nums" aria-live="polite">
                    {t("stationOf", { current: selected + 1, total: count })}
                </span>
            </div>
            <div className="mt-2 h-0.5 w-48 overflow-hidden bg-[#EAE4DA]/10">
                <div
                    ref={barRef}
                    className="h-full ltr:origin-left rtl:origin-right bg-[#2D8F8A]"
                    style={{ transform: "scaleX(0)" }}
                />
            </div>
        </div>
    );
}

function TripPlaybackControls({ player, count }) {
    const t = useTranslations("TripDetails");
    const isRtl = useLocale() === "ar";
    const barRef = useRef(null);
    const { subscribe, playing, play, pause, goTo, selected } = player;
    useEffect(
        () =>
            subscribe((p) => {
                if (barRef.current)
                    barRef.current.style.transform = `scaleX(${count > 1 ? p / (count - 1) : 1})`;
            }),
        [subscribe, count],
    );
    const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
    const NextIcon = isRtl ? ChevronLeft : ChevronRight;
    const iconBtn =
        "grid size-10 place-items-center rounded-full border border-[#EAE4DA]/[0.14] bg-[#111412]/85 text-[#EAE4DA] transition-colors duration-200 hover:border-[#C29E68]/55 hover:text-[#D9BC8E] disabled:opacity-30 disabled:hover:border-[#EAE4DA]/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9BC8E]";
    return (
        <div
            role="group"
            aria-label={t("controls.groupLabel")}
            className="pointer-events-auto w-full max-w-md rounded-sm border border-[#EAE4DA]/[0.09] bg-[#080A09]/92 p-3 shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md"
        >
            <div className="flex items-center justify-between gap-3">
                <button
                    type="button"
                    className={iconBtn}
                    onClick={() => goTo(selected - 1)}
                    disabled={selected === 0}
                    aria-label={t("controls.prev")}
                    title={t("controls.prev")}
                >
                    <PrevIcon className="size-4" strokeWidth={1.5} aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={playing ? pause : play}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#D9BC8E] px-4 py-2.5 text-sm font-medium text-[#080A09] transition-colors duration-200 hover:bg-[#C29E68] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9BC8E]"
                >
                    {playing ? (
                        <>
                            <Pause className="size-4" strokeWidth={1.5} aria-hidden="true" />{" "}
                            {t("controls.pause")}
                        </>
                    ) : (
                        <>
                            <Play className="size-4" strokeWidth={1.5} aria-hidden="true" />{" "}
                            {t("controls.play")}
                        </>
                    )}
                </button>
                <button
                    type="button"
                    className={iconBtn}
                    onClick={() => goTo(selected + 1)}
                    disabled={selected === count - 1}
                    aria-label={t("controls.next")}
                    title={t("controls.next")}
                >
                    <NextIcon className="size-4" strokeWidth={1.5} aria-hidden="true" />
                </button>
            </div>
            <div
                className="mt-3 h-1 overflow-hidden rounded-full bg-[#EAE4DA]/10"
                aria-hidden="true"
            >
                <div
                    ref={barRef}
                    className="h-full ltr:origin-left rtl:origin-right rounded-full bg-[#2D8F8A]"
                    style={{ transform: "scaleX(0)" }}
                />
            </div>
        </div>
    );
}

function MapLegend() {
    const t = useTranslations("TripDetails");
    return (
        <div className="pointer-events-auto rounded-sm border border-[#EAE4DA]/[0.09] bg-[#080A09]/90 p-3 text-xs backdrop-blur-md">
            <p className="mb-2 text-[#9E9B94]">{t("legend.title")}</p>
            <ul className="space-y-1.5">
                {CATEGORY_KEYS.map((key) => (
                    <li
                        key={key}
                        className="flex items-center gap-2 text-[#EAE4DA]"
                    >
                        <span
                            className="size-2.5 rounded-full"
                            style={{ background: categoryColors[key] }}
                            aria-hidden="true"
                        />
                        {t(`categories.${key}`)}
                    </li>
                ))}
                <li className="flex items-center gap-2 text-[#EAE4DA]">
                    <span
                        className="h-0.5 w-4 bg-[#2D8F8A]"
                        aria-hidden="true"
                    />
                    {t("legend.route")}
                </li>
            </ul>
        </div>
    );
}

/* Illustrative fallback used only if the map library fails to load. */
function FallbackRouteMap({ stops, selected, onSelect, subscribe }) {
    const t = useTranslations("TripDetails");
    const carRef = useRef(null);
    const trailRef = useRef(null);
    const W = 800;
    const H = 560;
    const { project } = useMemo(() => {
        const lats = stops.map((s) => s.coords[0]);
        const lngs = stops.map((s) => s.coords[1]);
        const minLat = Math.min(...lats);
        const maxLat = Math.max(...lats);
        const minLng = Math.min(...lngs);
        const maxLng = Math.max(...lngs);
        const padX = 100;
        const padY = 90;
        return {
            project: (lat, lng) => [
                padX + ((lng - minLng) / (maxLng - minLng)) * (W - padX * 2),
                padY + ((maxLat - lat) / (maxLat - minLat)) * (H - padY * 2),
            ],
        };
    }, [stops]);
    const pts = stops.map((s) => project(s.coords[0], s.coords[1]));

    useEffect(
        () =>
            subscribe((p) => {
                const pos = routePoint(stops, p);
                const [x, y] = project(pos.lat, pos.lng);
                if (carRef.current)
                    carRef.current.setAttribute(
                        "transform",
                        `translate(${x} ${y}) rotate(${pos.heading}) translate(-10 -17)`,
                    );
                if (trailRef.current) {
                    const done = pts.slice(0, pos.seg + 1).concat([[x, y]]);
                    trailRef.current.setAttribute(
                        "points",
                        done.map((q) => q.join(",")).join(" "),
                    );
                }
            }),
        [subscribe, stops, project, pts],
    );

    return (
        <svg
            viewBox={`0 0 ${W} ${H}`}
            className="size-full"
            role="img"
            aria-label={t("map.fallbackLabel")}
        >
            <defs>
                <pattern
                    id="mm-grid"
                    width="40"
                    height="40"
                    patternUnits="userSpaceOnUse"
                >
                    <path
                        d="M40 0H0V40"
                        fill="none"
                        stroke={C.bronze}
                        strokeOpacity="0.18"
                    />
                </pattern>
            </defs>
            <rect width={W} height={H} fill={C.charcoal} />
            <rect width={W} height={H} fill="url(#mm-grid)" />
            <polyline
                points={pts.map((q) => q.join(",")).join(" ")}
                fill="none"
                stroke={C.gold}
                strokeOpacity="0.6"
                strokeWidth="2"
                strokeDasharray="6 6"
            />
            <polyline
                ref={trailRef}
                fill="none"
                stroke={C.turquoise}
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <g
                ref={carRef}
                dangerouslySetInnerHTML={{
                    __html: VEHICLE_SVG.replace(/<svg[^>]*>|<\/svg>/g, ""),
                }}
            />
            {stops.map((s, i) => {
                const [x, y] = pts[i];
                const active = i === selected;
                const color = getCategoryColor(s.category);
                return (
                    <g
                        key={s.id}
                        transform={`translate(${x} ${y})`}
                        role="button"
                        tabIndex={0}
                        aria-label={`${i + 1}. ${s.name}`}
                        className="cursor-pointer focus:outline-none"
                        onClick={() => onSelect(i)}
                        onKeyDown={(e) =>
                            (e.key === "Enter" || e.key === " ") &&
                            (e.preventDefault(), onSelect(i))
                        }
                    >
                        <circle
                            r={active ? 20 : 15}
                            fill={active ? color : C.black}
                            stroke={color}
                            strokeWidth="2"
                        />
                        <text
                            textAnchor="middle"
                            dy="5"
                            fontSize="14"
                            fill={active ? C.black : C.ivory}
                        >
                            {i + 1}
                        </text>
                        <text
                            textAnchor="middle"
                            y={-28}
                            fontSize="14"
                            fill={C.ivory}
                        >
                            {s.name}
                        </text>
                    </g>
                );
            })}
        </svg>
    );
}

function InteractiveJourneyMap({
    player,
    stops,
    flashKey,
    onSelect,
    routeLatlngs,
    legs,
}) {
    const t = useTranslations("TripDetails");
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const markersRef = useRef([]);
    const carRef = useRef(null);
    const trailRef = useRef(null);
    const boundsRef = useRef(null);
    const headingRef = useRef(null);
    const [status, setStatus] = useState("loading");
    const [tilesFailed, setTilesFailed] = useState(false);
    const { selected, playing, subscribe } = player;
    const onSelectRef = useRef(onSelect);
    onSelectRef.current = onSelect;

    useEffect(() => {
        let cancelled = false;
        let map;
        import("leaflet")
            .then((mod) => {
                const L = mod.default ?? mod;
                if (cancelled || !containerRef.current) return;
                map = L.map(containerRef.current, {
                    zoomControl: false,
                    scrollWheelZoom: true,
                    attributionControl: true,
                });
                mapRef.current = map;

                const latlngs = routeLatlngs;

                boundsRef.current = L.latLngBounds(latlngs);
                map.fitBounds(boundsRef.current, { padding: [70, 70] });

                let loaded = 0;
                let failed = 0;
                L.tileLayer(
                    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
                    {
                        maxZoom: 18,
                    },
                )
                    .on("tileload", () => {
                        loaded++;
                    })
                    .on("tileerror", () => {
                        failed++;
                        if (failed > 4 && loaded === 0) setTilesFailed(true);
                    })
                    .addTo(map);

                L.polyline(latlngs, {
                    color: C.gold,
                    weight: 2,
                    opacity: 0.75,
                    dashArray: "6 8",
                    className: "mm-route",
                }).addTo(map);
                trailRef.current = L.polyline([latlngs[0], latlngs[0]], {
                    color: C.turquoise,
                    weight: 4,
                    opacity: 1,
                    lineCap: "round",
                    className: "mm-trail",
                }).addTo(map);

                carRef.current = L.marker(latlngs[0], {
                    icon: L.divIcon({
                        className: "mm-icon",
                        html: `<div class="mm-car">${VEHICLE_SVG}</div>`,
                        iconSize: [20, 34],
                        iconAnchor: [10, 17],
                    }),
                    interactive: false,
                    keyboard: false,
                    zIndexOffset: -1000,
                }).addTo(map);

                markersRef.current = stops.map((s, i) =>
                    L.marker(s.coords, {
                        icon: L.divIcon({
                            className: "mm-icon",
                            html: pinHtml(s, i, i === 0, false),
                            iconSize: [26, 26],
                            iconAnchor: [12, 12],
                        }),
                        title: s.name,
                        alt: `${i + 1}. ${s.name}`,
                        riseOnHover: true,
                    })
                        .on("click", () =>
                            onSelectRef.current(i, { flash: false }),
                        )
                        .addTo(map),
                );
                mapRef.current.__L = L;
                setStatus("ready");
            })
            .catch(() => !cancelled && setStatus("error"));
        return () => {
            cancelled = true;
            if (map) map.remove();
            mapRef.current = null;
            markersRef.current = [];
        };
    }, [stops]);

    useEffect(() => {
        if (status !== "ready") return;
        return subscribe((p) => {
            const pos = routePoint(legs, stops, p);

            carRef.current?.setLatLng([pos.lat, pos.lng]);
            const el = carRef.current?.getElement()?.querySelector(".mm-car");
            if (el) {
                let h = pos.heading;
                if (headingRef.current != null) {
                    let delta = h - (headingRef.current % 360);
                    delta = ((delta + 540) % 360) - 180;
                    h = headingRef.current + delta;
                }
                headingRef.current = h;
                el.style.transform = `rotate(${h}deg)`;
            }

            const totalStops = stops.length;
            if (totalStops < 2) return;
            const normalizedP = Math.max(0, Math.min(totalStops - 1, p));
            const currentSeg = Math.min(
                Math.floor(normalizedP),
                totalStops - 2,
            );
            const tt = normalizedP - currentSeg;

            let currentTrailCoords = [];
            for (let i = 0; i < currentSeg; i++) {
                if (legs[i]) currentTrailCoords.push(...legs[i]);
            }

            const activeLeg = legs[currentSeg] || [
                stops[currentSeg].coords,
                stops[currentSeg + 1].coords,
            ];
            const subIndex = Math.floor(tt * (activeLeg.length - 1));

            for (let j = 0; j <= subIndex; j++) {
                currentTrailCoords.push(activeLeg[j]);
            }

            currentTrailCoords.push([pos.lat, pos.lng]);

            trailRef.current?.setLatLngs(currentTrailCoords);
        });
    }, [status, subscribe, legs, stops]);

    const lastFlashRef = useRef(flashKey);
    useEffect(() => {
        if (status !== "ready") return;
        const L = mapRef.current.__L;
        const flash = flashKey !== lastFlashRef.current;
        lastFlashRef.current = flashKey;
        markersRef.current.forEach((m, i) => {
            m.setIcon(
                L.divIcon({
                    className: "mm-icon",
                    html: pinHtml(
                        stops[i],
                        i,
                        i === selected,
                        flash && i === selected,
                    ),
                    iconSize: [36, 36],
                    iconAnchor: [18, 18],
                }),
            );
            m.setZIndexOffset(i === selected ? 500 : 0);
        });
        const target = stops[selected].coords;
        if (flash) {
            mapRef.current.flyTo(target, 15, { duration: 1.2 });
        } else {
            mapRef.current.panInside(target, { padding: [90, 90] });
        }
    }, [status, selected, flashKey, stops]);

    const reset = () =>
        mapRef.current &&
        boundsRef.current &&
        mapRef.current.flyToBounds(boundsRef.current, {
            padding: [70, 70],
            duration: 1,
        });

    const ctrlBtn =
        "grid size-9 place-items-center text-[#EAE4DA] transition-colors duration-200 hover:bg-[#181C1A] hover:text-[#D9BC8E] focus-visible:outline-2 focus-visible:outline-[#D9BC8E]";

    return (
        <div className="mm-map relative h-[460px] overflow-hidden rounded-sm border border-[#EAE4DA]/[0.09] bg-[#111412] md:h-[560px] lg:h-[660px]">
            {status === "error" ? (
                <FallbackRouteMap
                    stops={stops}
                    selected={selected}
                    onSelect={(i) => onSelect(i, { flash: false })}
                    subscribe={subscribe}
                />
            ) : (
                <div
                    ref={containerRef}
                    className="absolute inset-0"
                    aria-label={t("map.regionLabel")}
                    role="region"
                />
            )}

            {status === "loading" && (
                <div className="absolute inset-0 z-[1000] grid place-items-center bg-[#111412]">
                    <div className="flex items-center gap-3 text-sm text-[#9E9B94]">
                        <Compass
                            className="size-5 animate-spin text-[#C29E68] [animation-duration:3s]"
                            strokeWidth={1.5}
                            aria-hidden="true"
                        />
                        {t("map.loading")}
                    </div>
                </div>
            )}

            <div className="pointer-events-none absolute inset-x-3 top-3 z-[1000] flex items-start justify-between gap-3">
                <TripProgress
                    subscribe={subscribe}
                    count={stops.length}
                    selected={selected}
                />
                <div className="hidden md:block">
                    <MapLegend />
                </div>
            </div>

            {(tilesFailed || status === "error") && (
                <p className="absolute inset-x-3 top-20 z-[1000] mx-auto w-fit rounded-sm border border-[#EAE4DA]/[0.14] bg-[#080A09]/92 px-3 py-2 text-xs text-[#D9BC8E]">
                    <Info className="me-1 inline size-3.5" aria-hidden="true" />
                    {status === "error"
                        ? t("map.errorFallback")
                        : t("map.tilesFailed")}
                </p>
            )}

            {status === "ready" && (
                <div className="absolute end-3 top-1/2 z-[1000] flex -translate-y-1/2 flex-col divide-y divide-[#EAE4DA]/[0.09] overflow-hidden rounded-sm border border-[#EAE4DA]/[0.09] bg-[#080A09]/90 backdrop-blur-md">
                    <button
                        type="button"
                        className={ctrlBtn}
                        onClick={() => mapRef.current?.zoomIn()}
                        aria-label={t("map.zoomIn")}
                    >
                        <Plus className="size-4" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        className={ctrlBtn}
                        onClick={() => mapRef.current?.zoomOut()}
                        aria-label={t("map.zoomOut")}
                    >
                        <Minus className="size-4" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        className={ctrlBtn}
                        onClick={reset}
                        aria-label={t("map.reset")}
                    >
                        <RotateCcw className="size-4" aria-hidden="true" />
                    </button>
                </div>
            )}

            <div className="pointer-events-none absolute inset-x-3 bottom-8 z-[1000] flex justify-center">
                <TripPlaybackControls player={player} count={stops.length} />
            </div>

            {playing && (
                <span className="sr-only" aria-live="polite">
                    {t("map.playingAnnounce")}
                </span>
            )}
        </div>
    );
}

/* --------------------------- Details panel ---------------------------- */

function DestinationDetailsPanel({ stop, index, total, onShowDetails }) {
    const t = useTranslations("TripDetails");
    const getCategory = useCategory();
    const images = useMemo(
        () => getValidStopImages(stop?.images, stop?.name || ""),
        [stop?.images, stop?.name],
    );
    const [imageIndex, setImageIndex] = useState(0);
    const [failedImages, setFailedImages] = useState({});
    const safeIndex = Math.min(imageIndex, images.length - 1);
    const image = images[safeIndex] || images[0];
    const imageKey = image?._id || image?.src || `img-${safeIndex}`;
    const resolvedSrc =
        !image?.src || failedImages[imageKey]
            ? FALLBACK_TRIP_IMAGE
            : image.src;
    const mapHref = getStopMapHref(stop);
    const cat = getCategory(stop.category);
    return (
        <article
            className="mm-fade flex h-full flex-col overflow-hidden rounded-sm border border-[#EAE4DA]/[0.09] bg-[#111412]"
            aria-live="polite"
        >
            <div className="relative aspect-[16/10] overflow-hidden">
                <img
                    key={imageKey}
                    src={resolvedSrc}
                    alt={image?.alt || stop.name || ""}
                    onError={() => {
                        if (resolvedSrc !== FALLBACK_TRIP_IMAGE) {
                            setFailedImages((prev) => ({
                                ...prev,
                                [imageKey]: true,
                            }));
                        }
                    }}
                    className="mm-fade size-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111412] via-transparent to-transparent" />
                <span
                    className="absolute start-4 top-4 inline-flex items-center gap-1.5 rounded-sm border border-[#EAE4DA]/15 bg-[#080A09]/85 px-2.5 py-1 text-[11px] text-[#EAE4DA] backdrop-blur-sm"
                >
                    <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ background: cat.color }}
                        aria-hidden="true"
                    />
                    {cat.label}
                </span>
            </div>

            {images.length > 1 && (
                <div
                    className="flex gap-2 px-5 pt-3"
                    role="tablist"
                    aria-label={t("details.galleryLabel")}
                >
                    {images.map((img, i) => {
                        const thumbKey = img?._id || `${img?.src || "img"}-${i}`;
                        const thumbSrc =
                            !img?.src || failedImages[thumbKey]
                                ? FALLBACK_TRIP_IMAGE
                                : img.src;
                        return (
                            <button
                                key={thumbKey}
                                type="button"
                                role="tab"
                                aria-selected={i === safeIndex}
                                aria-label={img?.alt || stop.name || ""}
                                onClick={() => setImageIndex(i)}
                                className={`h-12 w-16 overflow-hidden rounded-sm border transition-[opacity,border-color] duration-200 ${
                                    i === safeIndex
                                        ? "border-[#C29E68]"
                                        : "border-transparent opacity-50 hover:opacity-90"
                                }`}
                            >
                                <img
                                    src={thumbSrc}
                                    alt=""
                                    onError={() => {
                                        if (thumbSrc !== FALLBACK_TRIP_IMAGE) {
                                            setFailedImages((prev) => ({
                                                ...prev,
                                                [thumbKey]: true,
                                            }));
                                        }
                                    }}
                                    className="size-full object-cover"
                                />
                            </button>
                        );
                    })}
                </div>
            )}

            <div className="flex flex-1 flex-col p-5">
                <p className="flex items-center gap-2 text-xs text-[#C29E68] tabular-nums">
                    <span className="text-[#D9BC8E]">{pad(index + 1)}</span>
                    <span
                        className="h-px w-6 bg-[#EAE4DA]/15"
                        aria-hidden="true"
                    />
                    {t("stationOf", { current: index + 1, total })}
                </p>
                <h3
                    className="mt-2 text-3xl text-[#D9BC8E]"
                    style={{ fontFamily: "var(--mm-display)" }}
                >
                    {stop.name}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#9E9B94]">
                    <MapPin className="size-3.5" strokeWidth={1.5} aria-hidden="true" />{" "}
                    {stop.governorate}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#EAE4DA]/80">
                    {stop.description}
                </p>
                {stop.period && (
                    <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#EAE4DA]/[0.09] pt-4 text-xs">
                        <div>
                            <dt className="flex items-center gap-1.5 text-[#9E9B94]">
                                <Landmark
                                    className="size-3.5"
                                    strokeWidth={1.5}
                                    aria-hidden="true"
                                />{" "}
                                {t("details.period")}
                            </dt>
                            <dd className="mt-1 leading-relaxed text-[#EAE4DA]">
                                {stop.period}
                            </dd>
                        </div>
                    </dl>
                )}
                {stop.tip && (
                    <p className="mt-4 flex gap-2 rounded-sm border border-[#2D8F8A]/25 bg-[#2D8F8A]/10 p-3 text-xs leading-relaxed text-[#EAE4DA]/90">
                        <Info
                            className="mt-0.5 size-3.5 shrink-0 text-[#2D8F8A]"
                            strokeWidth={1.5}
                            aria-hidden="true"
                        />
                        {stop.tip}
                    </p>
                )}

                <div className="mt-auto flex flex-wrap gap-3 pt-5">
                    <GoldButton
                        onClick={onShowDetails}
                        className="flex-1 py-2.5"
                    >
                        {t("details.showDetails")}
                    </GoldButton>

                    {mapHref && (
                        <Link
                            href={mapHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#EAE4DA]/15 bg-[#181C1A]/60 px-4 py-2.5 text-sm text-[#EAE4DA] transition-colors duration-200 hover:border-[#C29E68]/55 hover:text-[#D9BC8E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9BC8E]"
                        >
                            <LocateFixed
                                className="size-4"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />{" "}
                            {t("details.openInGoogleMaps")}
                        </Link>
                    )}
                </div>
            </div>
        </article>
    );
}

/* ------------------------------ Timeline ------------------------------ */

const CARD_IMAGE_HEIGHTS = [
    "lg:h-44",
    "lg:h-56",
    "lg:h-40",
    "lg:h-52",
    "lg:h-48",
    "lg:h-60",
];

function DestinationCard({ stop, index, active, onSelect, onShowOnMap }) {
    const t = useTranslations("TripDetails");
    const getCategory = useCategory();
    const cat = getCategory(stop.category);
    const firstImage = getValidStopImages(stop?.images, stop?.name || "")[0];
    const [imgFailed, setImgFailed] = useState(false);

    useEffect(() => {
        setImgFailed(false);
    }, [firstImage?.src]);

    const imgSrc =
        imgFailed || !firstImage?.src ? FALLBACK_TRIP_IMAGE : firstImage.src;
    const imgAlt = firstImage?.alt || stop?.name || "";

    return (
        <div
            className={`group relative flex h-full flex-col overflow-hidden rounded-sm border transition-[border-color,background-color] duration-200 ${
                active
                    ? "border-[#C29E68]/65 bg-[#181C1A]"
                    : "border-[#EAE4DA]/[0.09] bg-[#111412] hover:border-[#EAE4DA]/20"
            }`}
        >
            <button
                type="button"
                onClick={onSelect}
                aria-pressed={active}
                className="flex flex-1 flex-col text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#D9BC8E]"
            >
                <div
                    className={`relative h-40 w-full overflow-hidden ${CARD_IMAGE_HEIGHTS[index % CARD_IMAGE_HEIGHTS.length]}`}
                >
                    <img
                        src={imgSrc}
                        alt={imgAlt}
                        loading="lazy"
                        onError={() => {
                            if (imgSrc !== FALLBACK_TRIP_IMAGE) {
                                setImgFailed(true);
                            }
                        }}
                        className="size-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111412] to-transparent opacity-70" />
                </div>
                <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2">
                        <span
                            className={`text-lg tabular-nums ${active ? "text-[#D9BC8E]" : "text-[#C29E68]/80"}`}
                            style={{ fontFamily: "var(--mm-display)" }}
                        >
                            {pad(index + 1)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-[#9E9B94]">
                            <span
                                className="size-1.5 shrink-0 rounded-full"
                                style={{ background: cat.color }}
                                aria-hidden="true"
                            />
                            {cat.label}
                        </span>
                    </div>
                    <h3 className="mt-1 text-base font-medium text-[#EAE4DA]">
                        {stop.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#9E9B94]">
                        {stop.short}
                    </p>
                </div>
            </button>
            <button
                type="button"
                onClick={onShowOnMap}
                className="flex items-center justify-center gap-2 border-t border-[#EAE4DA]/[0.09] py-2.5 text-xs text-[#D9BC8E] transition-colors duration-200 hover:bg-[#181C1A] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#D9BC8E]"
            >
                <LocateFixed className="size-3.5" strokeWidth={1.5} aria-hidden="true" />{" "}
                {t("showOnMap")}
            </button>
        </div>
    );
}

function TripTimeline({ stops, selected, onSelect, onShowOnMap }) {
    const fill = stops.length > 1 ? selected / (stops.length - 1) : 1;
    return (
        <div className="relative">
            <div
                className="absolute bottom-0 start-[11px] top-0 w-px bg-[#EAE4DA]/[0.09] lg:hidden"
                aria-hidden="true"
            >
                <div
                    className="w-full origin-top bg-[#C29E68] transition-transform duration-500"
                    style={{ height: "100%", transform: `scaleY(${fill})` }}
                />
            </div>

            <ol className="flex flex-col gap-6 ps-10 xl:flex-row xl:items-end xl:gap-4 xl:ps-0">
                {stops.map((stop, i) => (
                    <Reveal
                        as="li"
                        key={stop.id}
                        delay={i * 90}
                        className="relative lg:flex-1"
                    >
                        <span
                            className={`absolute -start-[34px] top-6 size-3 rounded-full border-2 transition-colors duration-200 lg:hidden ${
                                i <= selected
                                    ? "border-[#C29E68] bg-[#C29E68]"
                                    : "border-[#EAE4DA]/25 bg-[#080A09]"
                            }`}
                            aria-hidden="true"
                        />
                        <DestinationCard
                            stop={stop}
                            index={i}
                            active={i === selected}
                            onSelect={() => onSelect(i)}
                            onShowOnMap={() => onShowOnMap(i)}
                        />
                    </Reveal>
                ))}
            </ol>

            <div className="relative mt-8 hidden lg:block" aria-hidden="true">
                <div className="absolute inset-x-[8.333%] top-1/2 h-px -translate-y-1/2 bg-[#EAE4DA]/[0.09]">
                    <div
                        className="absolute inset-0 ltr:origin-left rtl:origin-right bg-[#C29E68] transition-transform duration-500"
                        style={{ transform: `scaleX(${fill})` }}
                    />
                </div>
                <div
                    className="relative grid"
                    style={{
                        gridTemplateColumns: `repeat(${stops.length}, minmax(0, 1fr))`,
                    }}
                >
                    {stops.map((s, i) => (
                        <span key={s.id} className="flex justify-center">
                            <span
                                className={`size-3 rounded-full border-2 transition-[transform,background-color,border-color] duration-200 ${
                                    i === selected
                                        ? "scale-125 border-[#D9BC8E] bg-[#D9BC8E]"
                                        : i < selected
                                          ? "border-[#C29E68] bg-[#C29E68]"
                                          : "border-[#EAE4DA]/25 bg-[#080A09]"
                                }`}
                            />
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}

/* ------------------------- Immersion / viewer ------------------------- */

function DepthImageViewer({ stop, reducedMotion }) {
    const t = useTranslations("TripDetails");
    const ref = useRef(null);
    const images = useMemo(
        () => getValidStopImages(stop?.images, stop?.name || ""),
        [stop?.images, stop?.name],
    );
    const [imageIndex, setImageIndex] = useState(0);
    const [failedImages, setFailedImages] = useState({});
    const safeIndex = Math.min(imageIndex, images.length - 1);
    const image = images[safeIndex] || images[0];
    const imageKey = image?._id || image?.src || `img-${safeIndex}`;
    const resolvedSrc =
        !image?.src || failedImages[imageKey]
            ? FALLBACK_TRIP_IMAGE
            : image.src;

    const handleMove = (e) => {
        if (reducedMotion || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        ref.current.style.setProperty("--rx", `${(-y * 6).toFixed(2)}deg`);
        ref.current.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
        ref.current.style.setProperty("--tx", `${(-x * 18).toFixed(1)}px`);
        ref.current.style.setProperty("--ty", `${(-y * 18).toFixed(1)}px`);
        ref.current.style.setProperty(
            "--gx",
            `${((x + 0.5) * 100).toFixed(0)}%`,
        );
        ref.current.style.setProperty(
            "--gy",
            `${((y + 0.5) * 100).toFixed(0)}%`,
        );
    };
    const handleLeave = () => {
        if (!ref.current) return;
        ["--rx", "--ry", "--tx", "--ty"].forEach((v) =>
            ref.current.style.setProperty(
                v,
                v.startsWith("--r") ? "0deg" : "0px",
            ),
        );
    };

    return (
        <div className="[perspective:1200px]">
            <div
                ref={ref}
                onPointerMove={handleMove}
                onPointerLeave={handleLeave}
                className="mm-tilt relative aspect-[4/3] overflow-hidden rounded-sm border border-[#EAE4DA]/[0.09]"
            >
                <img
                    key={imageKey}
                    src={resolvedSrc}
                    alt={image?.alt || stop?.name || ""}
                    onError={() => {
                        if (resolvedSrc !== FALLBACK_TRIP_IMAGE) {
                            setFailedImages((prev) => ({
                                ...prev,
                                [imageKey]: true,
                            }));
                        }
                    }}
                    className="mm-fade mm-tilt-img absolute inset-0 size-full object-cover"
                />
                <div
                    className="mm-tilt-glare pointer-events-none absolute inset-0"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080A09]/80 via-transparent to-transparent"
                    aria-hidden="true"
                />
                {images.length > 1 && (
                    <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3">
                        <div className="flex gap-2">
                            {images.map((img, i) => (
                                <button
                                    key={img?._id || `${img?.src || "img"}-${i}`}
                                    type="button"
                                    onClick={() => setImageIndex(i)}
                                    aria-label={t("immersion.viewImage", {
                                        number: i + 1,
                                        alt: img?.alt || stop?.name || "",
                                    })}
                                    aria-pressed={i === safeIndex}
                                    className={`h-1.5 w-6 rounded-full transition-colors duration-200 ${i === safeIndex ? "bg-[#D9BC8E]" : "bg-[#EAE4DA]/30 hover:bg-[#EAE4DA]/60"}`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function DestinationImmersion({ stop, index, reducedMotion, onShowOnMap }) {
    const t = useTranslations("TripDetails");
    const getCategory = useCategory();
    const cat = getCategory(stop.category);
    const facts = [
        { label: t("immersion.location"), value: stop.governorate },
        { label: t("immersion.type"), value: cat.label },
    ];
    if (stop.period)
        facts.push({ label: t("immersion.period"), value: stop.period });
    return (
        <div
            key={stop.id}
            className="mm-fade grid items-center gap-10 lg:grid-cols-12 lg:gap-14"
        >
            <div className="lg:col-span-7">
                <DepthImageViewer
                    key={stop.id}
                    stop={stop}
                    reducedMotion={reducedMotion}
                />
            </div>
            <div className="lg:col-span-5">
                <SectionLabel>
                    {t("immersion.sectionLabel", { number: pad(index + 1) })}
                </SectionLabel>
                <h2
                    className="mt-4 text-4xl text-[#D9BC8E] md:text-5xl"
                    style={{ fontFamily: "var(--mm-display)" }}
                >
                    {stop.name}
                </h2>
                <p className="mt-5 text-pretty leading-relaxed text-[#EAE4DA]/80">
                    {stop.description}
                </p>
                <dl className="mt-8 divide-y divide-[#EAE4DA]/[0.09] border-y border-[#EAE4DA]/[0.09]">
                    {facts.map((f) => (
                        <div
                            key={f.label}
                            className="grid grid-cols-3 gap-4 py-3 text-sm"
                        >
                            <dt className="text-[#9E9B94]">{f.label}</dt>
                            <dd className="col-span-2 text-[#EAE4DA]">
                                {f.value}
                            </dd>
                        </div>
                    ))}
                </dl>
                <GhostButton onClick={onShowOnMap} className="mt-8">
                    <LocateFixed className="size-4" strokeWidth={1.5} aria-hidden="true" />{" "}
                    {t("showOnMap")}
                </GhostButton>
            </div>
        </div>
    );
}

/* --------------------------- Practical info --------------------------- */

function TripInformation({ distanceKm, onSelect, TRIP }) {
    const t = useTranslations("TripDetails");
    const rows = [
        {
            icon: MapPin,
            label: t("info.stopsCount"),
            value: t("hero.stopsCount", { count: TRIP.stops.length }),
        },
        {
            icon: Route,
            label: t("info.approxDistance"),
            value: t("hero.distanceValue", { km: distanceKm.toFixed(1) }),
        },
    ];
    return (
        <div className="grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
                <SectionLabel>{t("info.label")}</SectionLabel>
                <h2
                    className="mt-4 text-4xl text-[#D9BC8E]"
                    style={{ fontFamily: "var(--mm-display)" }}
                >
                    {t("info.title")}
                </h2>
                <dl className="mt-8 divide-y divide-[#EAE4DA]/[0.09] border-y border-[#EAE4DA]/[0.09]">
                    {rows.map((r) => (
                        <div
                            key={r.label}
                            className="flex items-start gap-4 py-4"
                        >
                            <r.icon
                                className="mt-0.5 size-5 shrink-0 text-[#C29E68]"
                                strokeWidth={1.5}
                                aria-hidden="true"
                            />
                            <div>
                                <dt className="text-xs text-[#9E9B94]">
                                    {r.label}
                                </dt>
                                <dd className="mt-1 text-[#EAE4DA] tabular-nums">
                                    {r.value}
                                </dd>
                                {r.note && (
                                    <dd className="mt-0.5 text-[11px] text-[#76736C]">
                                        {r.note}
                                    </dd>
                                )}
                            </div>
                        </div>
                    ))}
                </dl>
                <ul className="mt-6 space-y-2">
                    {[
                        {
                            label: t("info.linkMonuments"),
                            href: "https://egymonuments.gov.eg/",
                        },
                        {
                            label: t("info.linkUnesco"),
                            href: "https://whc.unesco.org/en/list/87/",
                        },
                    ].map((l) => (
                        <li key={l.href}>
                            <a
                                href={l.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-sm text-[#D9BC8E] underline-offset-4 transition-colors duration-200 hover:underline"
                            >
                                <ExternalLink
                                    className="size-3.5"
                                    strokeWidth={1.5}
                                    aria-hidden="true"
                                />
                                {l.label}
                            </a>
                        </li>
                    ))}
                </ul>
            </Reveal>

            <Reveal delay={120} className="lg:col-span-7">
                <p className="flex items-center gap-2 text-sm text-[#9E9B94]">
                    <ScrollText
                        className="size-4 text-[#C29E68]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                    />
                    {t("info.visitOrder")}
                </p>
                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                    <div className="border-t border-[#EAE4DA]/[0.12] pt-4">
                        <ol className="mt-4 space-y-3">
                            {TRIP.stops.map((stop, index) => {
                                return (
                                    <li key={stop.id || stop._id || index}>
                                        <button
                                            type="button"
                                            onClick={() => onSelect(index)}
                                            className="group flex w-full items-center justify-between gap-3 text-start text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9BC8E]"
                                        >
                                            <span className="flex items-center gap-3">
                                                <span className="grid size-6 place-items-center rounded-full border border-[#EAE4DA]/15 text-[11px] text-[#D9BC8E] tabular-nums transition-colors duration-200 group-hover:border-[#C29E68]">
                                                    {index + 1}
                                                </span>
                                                <span className="text-[#EAE4DA] transition-colors duration-200 group-hover:text-[#D9BC8E]">
                                                    {stop.name}
                                                </span>
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ol>
                    </div>
                </div>
            </Reveal>
        </div>
    );
}

/* -------------------------------- Page -------------------------------- */

export default function TripDetailsPage({ arEnTrip, routeLatlngs, legs }) {
    const t = useTranslations("TripDetails");
    const lang = useLocale();
    const isRtl = lang === "ar";
    const TRIP = useMemo(
        () => getLocalizedTrip(arEnTrip, lang),
        [arEnTrip, lang],
    );

    const reducedMotion = useReducedMotion();
    const stops = TRIP?.stops || [];
    const player = useJourneyPlayer(stops.length, reducedMotion);
    const [flashKey, setFlashKey] = useState(0);
    const mapSectionRef = useRef(null);
    const timelineRef = useRef(null);
    const immersionRef = useRef(null);
    const { selected, goTo, play } = player;

    const distanceKm = useMemo(() => {
        if (!legs || legs.length === 0) return 0;

        let total = 0;
        legs.forEach((leg) => {
            for (let i = 0; i < leg.length - 1; i++) {
                total += haversineKm(leg[i], leg[i + 1]);
            }
        });
        return total;
    }, [legs]);

    const handleSelect = useCallback(
        (i, opts = {}) => {
            goTo(i);
            if (opts.flash) setFlashKey((k) => k + 1);
        },
        [goTo],
    );

    const showOnMap = useCallback(
        (i) => {
            goTo(i);
            setFlashKey((k) => k + 1);
            scrollIntoViewIfNeeded(mapSectionRef.current);
        },
        [goTo],
    );

    const startJourney = () => {
        mapSectionRef.current?.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "start",
        });
        play();
    };

    const stop = stops[selected];

    return (
        <div
            dir={isRtl ? "rtl" : "ltr"}
            lang={lang}
            className={`${displayFont.variable} ${bodyFont.variable} mm-root min-h-screen bg-[#080A09] text-[#EAE4DA]`}
        >
            <style>{CSS}</style>
            <main>
                <TripHero
                    TRIP={TRIP}
                    distanceKm={distanceKm}
                    reducedMotion={reducedMotion}
                    onStart={startJourney}
                    onExplore={() =>
                        timelineRef.current?.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                        })
                    }
                />

                {stop && (
                    <>
                        <section
                            ref={mapSectionRef}
                            aria-labelledby="map-title"
                            className="scroll-mt-4 border-t border-[#EAE4DA]/[0.09] py-16 lg:py-20"
                        >
                            <div className="mx-auto max-w-8xl px-5 lg:px-10">
                                <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-6">
                                    <div>
                                        <SectionLabel>
                                            {t("page.mapLabel")}
                                        </SectionLabel>
                                        <h2
                                            id="map-title"
                                            className="mt-3 text-4xl text-[#D9BC8E] md:text-5xl"
                                            style={{
                                                fontFamily: "var(--mm-display)",
                                            }}
                                        >
                                            {t("page.mapTitle")}
                                        </h2>
                                    </div>
                                    <p className="max-w-md text-sm leading-relaxed text-[#9E9B94]">
                                        {t("page.mapNote")}
                                    </p>
                                </Reveal>

                                <div className="grid gap-6 lg:grid-cols-12">
                                    <Reveal
                                        delay={100}
                                        className="lg:col-span-4"
                                    >
                                        <DestinationDetailsPanel
                                            key={stop.id}
                                            stop={stop}
                                            index={selected}
                                            total={stops.length}
                                            onShowOnMap={() =>
                                                showOnMap(selected)
                                            }
                                            onShowDetails={() =>
                                                immersionRef.current?.scrollIntoView(
                                                    {
                                                        behavior: "smooth",
                                                        block: "start",
                                                    },
                                                )
                                            }
                                        />
                                    </Reveal>
                                    <Reveal className="lg:col-span-8">
                                        <InteractiveJourneyMap
                                            player={player}
                                            stops={stops}
                                            flashKey={flashKey}
                                            onSelect={handleSelect}
                                            routeLatlngs={routeLatlngs}
                                            legs={legs}
                                        />
                                        <div className="mt-3 md:hidden">
                                            <MapLegend />
                                        </div>
                                    </Reveal>
                                </div>
                            </div>
                        </section>

                        <section
                            ref={timelineRef}
                            aria-labelledby="timeline-title"
                            className="scroll-mt-4 border-t border-[#EAE4DA]/[0.09] py-16 lg:py-20"
                        >
                            <div className="mx-auto max-w-8xl px-5 lg:px-10">
                                <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
                                    <div>
                                        <SectionLabel>
                                            {t("page.timelineLabel")}
                                        </SectionLabel>
                                        <h2
                                            id="timeline-title"
                                            className="mt-3 text-4xl text-[#D9BC8E] md:text-5xl"
                                            style={{
                                                fontFamily: "var(--mm-display)",
                                            }}
                                        >
                                            {t("page.timelineTitle")}
                                        </h2>
                                    </div>
                                    <p
                                        dir="ltr"
                                        className="text-sm text-[#9E9B94] tabular-nums"
                                    >
                                        {pad(selected + 1)}{" "}
                                        <span className="text-[#76736C]">
                                            /
                                        </span>{" "}
                                        {pad(stops.length)}
                                    </p>
                                </Reveal>
                                <TripTimeline
                                    stops={stops}
                                    selected={selected}
                                    onSelect={(i) => goTo(i)}
                                    onShowOnMap={showOnMap}
                                />
                            </div>
                        </section>

                        <section
                            ref={immersionRef}
                            aria-label={t("page.immersionAria")}
                            className="scroll-mt-4 border-t border-[#EAE4DA]/[0.09] bg-[#111412] py-16 lg:py-24"
                        >
                            <div className="mx-auto max-w-8xl px-5 lg:px-10">
                                <Reveal>
                                    <DestinationImmersion
                                        stop={stop}
                                        index={selected}
                                        reducedMotion={reducedMotion}
                                        onShowOnMap={() => showOnMap(selected)}
                                    />
                                </Reveal>
                            </div>
                        </section>
                    </>
                )}

                <section
                    aria-label={t("page.infoAria")}
                    className="border-t border-[#EAE4DA]/[0.09] py-16 lg:py-24"
                >
                    <div className="mx-auto max-w-7xl px-5 lg:px-10">
                        <TripInformation
                            distanceKm={distanceKm}
                            onSelect={showOnMap}
                            TRIP={TRIP}
                        />
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}

const CSS = `
.mm-root { font-family: var(--mm-body), system-ui, sans-serif; }
.mm-root ::selection { background: ${C.gold}; color: ${C.black}; }

@keyframes mm-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
@keyframes mm-line { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes mm-fade { from { opacity: 0; } to { opacity: 1; } }

.mm-rise { opacity: 0; animation: mm-rise .7s cubic-bezier(.22,1,.36,1) forwards; }
.mm-line { transform-origin: right; transform: scaleX(0); animation: mm-line .9s .35s cubic-bezier(.22,1,.36,1) forwards; }
.mm-fade { animation: mm-fade .45s ease both; }

.mm-reveal { opacity: 0; transform: translateY(20px); transition: opacity .7s cubic-bezier(.22,1,.36,1), transform .7s cubic-bezier(.22,1,.36,1); }
.mm-reveal.is-in { opacity: 1; transform: none; }

.mm-map .leaflet-container { background: ${C.charcoal}; font-family: inherit; }
.mm-map .leaflet-tile-pane { filter: saturate(.55) sepia(.28) brightness(.64) contrast(1.06); }
.mm-map .leaflet-control-attribution { background: rgba(8,10,9,.82) !important; color: ${C.gray} !important; font-size: 10px; }
.mm-map .leaflet-control-attribution a { color: ${C.gold} !important; }
.mm-icon { background: none; border: 0; }

.mm-pin { position: relative; width: 36px; height: 36px; display: grid; place-items: center; cursor: pointer; }
.mm-pin-body { position: relative; z-index: 1; width: 28px; height: 28px; border-radius: 9999px; display: grid; place-items: center;
  background: ${C.black}; color: ${C.ivory}; border: 2px solid var(--pin); font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums;
  box-shadow: 0 2px 8px rgba(0,0,0,.6); transition: transform .2s ease, background-color .2s ease, color .2s ease; }
.mm-pin:hover .mm-pin-body { transform: scale(1.1); }
.mm-pin.is-active .mm-pin-body { background: var(--pin); color: ${C.black}; border-color: ${C.ivory}; transform: scale(1.18); }
.mm-pin-ring { position: absolute; inset: 0; border-radius: 9999px; border: 1px solid var(--pin); opacity: 0; transition: opacity .2s ease; }
.mm-pin.is-active .mm-pin-ring { opacity: .55; }
.mm-pin.is-flash .mm-pin-body { outline: 2px solid ${C.ivory}; outline-offset: 2px; }
.mm-pin-label { position: absolute; bottom: calc(100% + 6px); left: 50%; transform: translate(-50%, 4px); white-space: nowrap;
  background: rgba(8,10,9,.94); color: ${C.ivory}; border: 1px solid rgba(234,228,218,.14); padding: 3px 8px; border-radius: 4px;
  font-size: 12px; opacity: 0; pointer-events: none; transition: opacity .2s ease, transform .2s ease; }
.mm-pin:hover .mm-pin-label, .mm-pin.is-active .mm-pin-label { opacity: 1; transform: translate(-50%, 0); }

.mm-car { width: 20px; height: 34px; filter: drop-shadow(0 3px 4px rgba(0,0,0,.65)); transition: transform .5s ease; transform-origin: 50% 50%; }

.mm-tilt { --rx: 0deg; --ry: 0deg; --tx: 0px; --ty: 0px; --gx: 50%; --gy: 50%;
  transform: rotateX(var(--rx)) rotateY(var(--ry)); transition: transform .5s cubic-bezier(.22,1,.36,1); transform-style: preserve-3d; }
.mm-tilt-img { transform: translate3d(var(--tx), var(--ty), 0) scale(1.06); transition: transform .5s cubic-bezier(.22,1,.36,1); }
.mm-tilt-glare { background: radial-gradient(circle at var(--gx) var(--gy), rgba(234,228,218,.06), transparent 55%); mix-blend-mode: soft-light; }

@media (prefers-reduced-motion: reduce) {
  .mm-rise, .mm-line, .mm-fade { animation: none; opacity: 1; transform: none; }
  .mm-reveal { opacity: 1; transform: none; transition: none; }
  .mm-car, .mm-tilt, .mm-tilt-img { transition: none; }
}
`;
