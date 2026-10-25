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
    ArrowLeft,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock,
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

const displayFont = Amiri({
    subsets: ["arabic"],
    weight: ["400", "700"],
    variable: "--mm-display",
});
const bodyFont = IBM_Plex_Sans_Arabic({
    subsets: ["arabic"],
    weight: ["300", "400", "500", "600"],
    variable: "--mm-body",
});

const C = {
    black: "#050707",
    charcoal: "#101412",
    gold: "#C5A06A",
    champagne: "#E0BD86",
    turquoise: "#16A6A0",
    ivory: "#E8E2D8",
    gray: "#AAA9A3",
    bronze: "#705337",
};

/* ------------------------------------------------------------------ */
/* Sample itinerary data — replace with the finalized trip when ready. */
/* Coordinates are the real locations of each site in Luxor.           */
/* ------------------------------------------------------------------ */

const CATEGORY = {
    temple: { label: "معبد", color: C.gold },
    necropolis: { label: "جبانة ملكية", color: C.turquoise },
    monument: { label: "أثر تذكاري", color: C.champagne },
};

/* ------------------------------ Utilities ----------------------------- */

const pad = n => String(n).padStart(2, "0");
const smoothstep = t => t * t * (3 - 2 * t);

function haversineKm(a, b) {
    const R = 6371;
    const toRad = d => (d * Math.PI) / 180;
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
    const totalStops = stops.length;
    if (!legs || legs.length === 0)
        return {
            lat: stops[0].coords[0],
            lng: stops[0].coords[1],
            heading: 0,
            seg: 0,
        };

    // تحديد رقم المرحلة الحالية (seg) والتقدم داخلها (t من 0 إلى 1)
    const normalizedP = Math.max(0, Math.min(totalStops - 1, p));
    const seg = Math.min(Math.floor(normalizedP), totalStops - 2);
    const t = normalizedP - seg; // القيمة من 0 إلى 1 للمرحلة الحالية فقط

    // جلب نقاط الشارع الخاصة بهذه المرحلة فقط
    const legPoints = legs[seg] || [stops[seg].coords, stops[seg + 1].coords];
    const totalPoints = legPoints.length;

    // إسقاط التقدم (t) على نقاط هذه المرحلة بدقة تامة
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

const subscribeReducedMotion = cb => {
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
/* Position `p` runs from 0 to n-1 along the ordered route. It lives in a  */
/* ref and is broadcast to subscribers so the page does not re-render on   */
/* every animation frame.                                                  */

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
        listenersRef.current.forEach(fn => fn(pRef.current));
    }, []);

    const tick = useCallback(
        now => {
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

                // تعديل السرعة لتكون سلسة وثابتة على طول المسافة
                // إذا كانت الرحلة تعمل (playing)، نجعل السرعة تعتمد على الزمن (مثلاً قطع المسافة في ثوانٍ معدودة لكل محطة)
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
                    dwellUntilRef.current = now + 1300; // وقت التوقف عند المحطة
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
        index => {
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

    const subscribe = useCallback(fn => {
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
    return (
        <p className="flex items-center gap-3 text-xs tracking-[0.2em] text-[#C5A06A]">
            <span className="h-px w-8 bg-[#C5A06A]/60" aria-hidden="true" />
            {children}
        </p>
    );
}

function GoldButton({ children, className = "", ...props }) {
    return (
        <button
            type="button"
            className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-sm bg-[#C5A06A] px-6 py-3 text-sm font-medium text-[#050707] transition-all duration-300 hover:bg-[#E0BD86] hover:shadow-[0_8px_30px_-8px_rgba(197,160,106,0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0BD86] ${className}`}
            {...props}
        >
            <span className="mm-sheen" aria-hidden="true" />
            {children}
        </button>
    );
}

function GhostButton({ children, className = "", ...props }) {
    return (
        <button
            type="button"
            className={`inline-flex items-center justify-center gap-2 rounded-sm border border-[#705337] px-4 py-2.5 text-sm text-[#E8E2D8] transition-colors duration-300 hover:border-[#C5A06A] hover:text-[#E0BD86] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0BD86] ${className}`}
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

function SiteHeader() {
    const links = [
        { label: "الرئيسية", href: "#" },
        { label: "المتاحف", href: "#" },
        { label: "الرحلات", href: "#", active: true },
        { label: "عن الموقع", href: "#" },
    ];
    return (
        <header className="absolute inset-x-0 top-0 z-30 border-b border-[#E8E2D8]/10 bg-[#050707]/40 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-10">
                <a
                    href="#"
                    className="flex items-center gap-3"
                    aria-label="MuseMap Egypt — الرئيسية"
                >
                    <Logo />
                    <span className="text-sm tracking-wide text-[#E8E2D8]">
                        MuseMap <span className="text-[#C5A06A]">Egypt</span>
                    </span>
                </a>
                <nav aria-label="التنقل الرئيسي">
                    <ul className="flex items-center gap-5 text-sm md:gap-8">
                        {links.map(l => (
                            <li
                                key={l.label}
                                className={l.active ? "" : "hidden sm:block"}
                            >
                                <a
                                    href={l.href}
                                    aria-current={l.active ? "page" : undefined}
                                    className={`relative py-5 transition-colors ${
                                        l.active
                                            ? "text-[#E0BD86]"
                                            : "text-[#AAA9A3] hover:text-[#E8E2D8]"
                                    }`}
                                >
                                    {l.label}
                                    {l.active && (
                                        <span className="absolute inset-x-0 -bottom-px h-px bg-[#C5A06A]" />
                                    )}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </header>
    );
}

/* -------------------------------- Hero -------------------------------- */

function TripHero({ distanceKm, onStart, onExplore, reducedMotion, TRIP }) {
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
        { icon: MapPin, label: "المحطات", value: `${TRIP.stops.length} محطات` },
        {
            icon: Route,
            label: "المسافة",
            value: `≈ ${distanceKm.toFixed(1)} كم`,
        },
    ];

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
                        src="/images/trips/hero-luxor.png"
                        alt=""
                        fill
                        priority
                        sizes="100vw"
                        className="object-cover object-center"
                    />
                </div>
                <div className="absolute inset-0 bg-linear-to-l from-[#050707] via-[#050707]/75 to-[#050707]/10" />
                <div className="absolute inset-0 bg-linear-to-t from-[#050707] via-transparent to-[#050707]/50" />
            </div>

            <div className="mx-auto flex min-h-[48vh] max-w-7xl flex-col justify-center px-5 py-14 lg:min-h-[52vh] lg:px-10">
                <nav
                    aria-label="مسار التنقل"
                    className="mm-rise mb-6 text-xs text-[#AAA9A3]"
                    style={{ animationDelay: "0ms" }}
                >
                    <a href="#" className="hover:text-[#E0BD86]">
                        الرحلات
                    </a>
                    <span className="mx-2 text-[#705337]">/</span>
                    <span className="text-[#E8E2D8]">{TRIP.subtitle}</span>
                </nav>

                <p
                    className="mm-rise text-xs tracking-[0.3em] text-[#C5A06A]"
                    style={{ animationDelay: "80ms" }}
                >
                    رحلة استكشافية
                    <span className="mx-2 text-[#705337]">·</span>
                    <span dir="ltr" className="tracking-[0.35em]">
                        EXPLORE THE JOURNEY
                    </span>
                </p>

                <h1
                    id="trip-title"
                    className="mm-rise mt-4 max-w-2xl text-balance text-5xl leading-tight text-[#E0BD86] md:text-6xl lg:text-7xl"
                    style={{
                        fontFamily: "var(--mm-display)",
                        animationDelay: "160ms",
                    }}
                >
                    {TRIP.title}
                </h1>
                <span
                    className="mm-line mt-4 block h-px w-40 bg-gradient-to-l from-[#C5A06A] to-transparent"
                    aria-hidden="true"
                />

                <p
                    className="mm-rise mt-6 max-w-xl text-pretty text-base leading-relaxed text-[#E8E2D8]/85 md:text-lg"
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
                                className="size-5 text-[#C5A06A]"
                                strokeWidth={1.4}
                                aria-hidden="true"
                            />
                            <div>
                                <dt className="text-[11px] text-[#AAA9A3]">
                                    {s.label}
                                </dt>
                                <dd className="text-sm text-[#E8E2D8]">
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
                        ابدأ الرحلة
                        <ArrowLeft
                            className="size-4 transition-transform duration-300 group-hover:-translate-x-1"
                            aria-hidden="true"
                        />
                    </GoldButton>
                    <button
                        type="button"
                        onClick={onExplore}
                        className="group inline-flex items-center gap-2 text-sm text-[#E8E2D8] transition-colors hover:text-[#E0BD86] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E0BD86]"
                    >
                        <span className="border-b border-[#705337] pb-0.5 transition-colors group-hover:border-[#C5A06A]">
                            استكشف المحطات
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
  <rect x="3" y="30" width="14" height="3" rx="1.5" fill="#101412"/>
  <rect x="1.5" y="4" width="17" height="26" rx="4" fill="${C.bronze}"/>
  <rect x="2.5" y="5" width="15" height="24" rx="3.5" fill="${C.gold}"/>
  <rect x="4" y="8" width="12" height="6" rx="1.5" fill="#101412"/>
  <rect x="4.5" y="16" width="11" height="10" rx="1" fill="${C.champagne}" opacity=".55"/>
  <path d="M5 18h10M5 20.5h10M5 23h10" stroke="${C.bronze}" stroke-width=".8"/>
  <circle cx="10" cy="31.5" r="2.4" fill="#101412" stroke="${C.bronze}" stroke-width=".8"/>
  <rect x="4" y="2.5" width="3" height="2.2" rx=".8" fill="${C.ivory}"/>
  <rect x="13" y="2.5" width="3" height="2.2" rx=".8" fill="${C.ivory}"/>
  <rect x="0" y="7" width="2" height="5" rx="1" fill="#101412"/>
  <rect x="18" y="7" width="2" height="5" rx="1" fill="#101412"/>
  <rect x="0" y="22" width="2" height="5" rx="1" fill="#101412"/>
  <rect x="18" y="22" width="2" height="5" rx="1" fill="#101412"/>
</svg>`;

function pinHtml(stop, index, active, flash) {
    const color = CATEGORY[stop.category].color;
    return `<div class="mm-pin${active ? " is-active" : ""}${flash ? " is-flash" : ""}" style="--pin:${color}">
    <span class="mm-pin-ring"></span>
    <span class="mm-pin-body">${index + 1}</span>
    <span class="mm-pin-label">${stop.name}</span>
  </div>`;
}

function TripProgress({ subscribe, count, selected }) {
    const barRef = useRef(null);
    useEffect(
        () =>
            subscribe(p => {
                if (barRef.current)
                    barRef.current.style.transform = `scaleX(${p / (count - 1)})`;
            }),
        [subscribe, count],
    );
    return (
        <div className="pointer-events-auto rounded-sm border border-[#705337]/60 bg-[#050707]/85 px-4 py-3 backdrop-blur-md">
            <div className="flex items-center justify-between gap-6 text-xs">
                <span className="text-[#AAA9A3]">تقدّم الرحلة</span>
                <span className="text-[#E0BD86]" aria-live="polite">
                    المحطة {selected + 1} من {count}
                </span>
            </div>
            <div className="mt-2 h-0.5 w-48 overflow-hidden bg-[#E8E2D8]/10">
                <div
                    ref={barRef}
                    className="h-full origin-right bg-[#16A6A0]"
                    style={{ transform: "scaleX(0)" }}
                />
            </div>
        </div>
    );
}

function TripPlaybackControls({ player, count }) {
    const barRef = useRef(null);
    const { subscribe, playing, play, pause, goTo, selected } = player;
    useEffect(
        () =>
            subscribe(p => {
                if (barRef.current)
                    barRef.current.style.transform = `scaleX(${p / (count - 1)})`;
            }),
        [subscribe, count],
    );
    const iconBtn =
        "grid size-10 place-items-center rounded-full border border-[#705337] text-[#E8E2D8] transition-colors hover:border-[#C5A06A] hover:text-[#E0BD86] disabled:opacity-30 disabled:hover:border-[#705337] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0BD86]";
    return (
        <div
            role="group"
            aria-label="التحكم في تشغيل الرحلة"
            className="pointer-events-auto w-full max-w-md rounded-sm border border-[#705337]/60 bg-[#050707]/90 p-3 shadow-2xl backdrop-blur-md"
        >
            <div className="flex items-center justify-between gap-3">
                <button
                    type="button"
                    className={iconBtn}
                    onClick={() => goTo(selected - 1)}
                    disabled={selected === 0}
                    aria-label="المحطة السابقة"
                    title="المحطة السابقة"
                >
                    <ChevronRight className="size-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={playing ? pause : play}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#C5A06A] px-4 py-2.5 text-sm font-medium text-[#050707] transition-colors hover:bg-[#E0BD86] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0BD86]"
                >
                    {playing ? (
                        <>
                            <Pause className="size-4" aria-hidden="true" />{" "}
                            إيقاف مؤقت
                        </>
                    ) : (
                        <>
                            <Play className="size-4" aria-hidden="true" /> تشغيل
                            الرحلة
                        </>
                    )}
                </button>
                <button
                    type="button"
                    className={iconBtn}
                    onClick={() => goTo(selected + 1)}
                    disabled={selected === count - 1}
                    aria-label="المحطة التالية"
                    title="المحطة التالية"
                >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                </button>
            </div>
            <div
                className="mt-3 h-1 overflow-hidden rounded-full bg-[#E8E2D8]/10"
                aria-hidden="true"
            >
                <div
                    ref={barRef}
                    className="h-full origin-right rounded-full bg-gradient-to-l from-[#16A6A0] to-[#C5A06A]"
                    style={{ transform: "scaleX(0)" }}
                />
            </div>
        </div>
    );
}

function MapLegend() {
    return (
        <div className="pointer-events-auto rounded-sm border border-[#705337]/60 bg-[#050707]/85 p-3 text-xs backdrop-blur-md">
            <p className="mb-2 text-[#AAA9A3]">دليل الخريطة</p>
            <ul className="space-y-1.5">
                {Object.entries(CATEGORY).map(([key, c]) => (
                    <li
                        key={key}
                        className="flex items-center gap-2 text-[#E8E2D8]"
                    >
                        <span
                            className="size-2.5 rounded-full"
                            style={{ background: c.color }}
                            aria-hidden="true"
                        />
                        {c.label}
                    </li>
                ))}
                <li className="flex items-center gap-2 text-[#E8E2D8]">
                    <span
                        className="h-0.5 w-4 bg-[#16A6A0]"
                        aria-hidden="true"
                    />
                    المسار المقطوع
                </li>
            </ul>
        </div>
    );
}

/* Illustrative fallback used only if the map library fails to load. */
function FallbackRouteMap({ stops, selected, onSelect, subscribe }) {
    const carRef = useRef(null);
    const trailRef = useRef(null);
    const W = 800;
    const H = 560;
    const { project } = useMemo(() => {
        const lats = stops.map(s => s.coords[0]);
        const lngs = stops.map(s => s.coords[1]);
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
    const pts = stops.map(s => project(s.coords[0], s.coords[1]));

    useEffect(
        () =>
            subscribe(p => {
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
                        done.map(q => q.join(",")).join(" "),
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
            aria-label="خريطة توضيحية لمسار الرحلة"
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
                points={pts.map(q => q.join(",")).join(" ")}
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
                return (
                    <g
                        key={s.id}
                        transform={`translate(${x} ${y})`}
                        role="button"
                        tabIndex={0}
                        aria-label={`${i + 1}. ${s.name}`}
                        className="cursor-pointer focus:outline-none"
                        onClick={() => onSelect(i)}
                        onKeyDown={e =>
                            (e.key === "Enter" || e.key === " ") &&
                            (e.preventDefault(), onSelect(i))
                        }
                    >
                        <circle
                            r={active ? 20 : 15}
                            fill={active ? CATEGORY[s.category].color : C.black}
                            stroke={CATEGORY[s.category].color}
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
            .then(mod => {
                const L = mod.default ?? mod;
                if (cancelled || !containerRef.current) return;
                map = L.map(containerRef.current, {
                    zoomControl: false,
                    scrollWheelZoom: true,
                    attributionControl: true,
                });
                mapRef.current = map;

                // const latlngs = stops.map(s => s.coords);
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
                            iconSize: [36, 36],
                            iconAnchor: [18, 18],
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
        return subscribe(p => {
            // 1. حساب موقع السيارة بدقة باستخدام المراحل (legs) والمحطات (stops)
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

            // 2. تحديث خط الأثر (Trail) بناءً على المرحلة الحالية والتقدم (p) بدقة تامة
            const totalStops = stops.length;
            const normalizedP = Math.max(0, Math.min(totalStops - 1, p));
            const currentSeg = Math.min(
                Math.floor(normalizedP),
                totalStops - 2,
            );
            const t = normalizedP - currentSeg; // التقدم داخل المرحلة الحالية (من 0 إلى 1)

            // جمع كل النقاط من بداية الرحلة وحتى بداية المرحلة الحالية
            let currentTrailCoords = [];
            for (let i = 0; i < currentSeg; i++) {
                if (legs[i]) currentTrailCoords.push(...legs[i]);
            }

            // إضافة جزء من نقاط المرحلة الحالية بناءً على تقدم السيارة (t)
            const activeLeg = legs[currentSeg] || [
                stops[currentSeg].coords,
                stops[currentSeg + 1].coords,
            ];
            const subIndex = Math.floor(t * (activeLeg.length - 1));

            for (let j = 0; j <= subIndex; j++) {
                currentTrailCoords.push(activeLeg[j]);
            }

            // وضع موقع السيارة الحالي كآخر نقطة في الخط ليلتصق بها تماماً
            currentTrailCoords.push([pos.lat, pos.lng]);

            // تحديث خط الأثر على الخريطة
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
        "grid size-9 place-items-center text-[#E8E2D8] transition-colors hover:bg-[#C5A06A]/15 hover:text-[#E0BD86] focus-visible:outline-2 focus-visible:outline-[#E0BD86]";

    return (
        <div className="mm-map relative h-[460px] overflow-hidden rounded-sm border border-[#705337]/50 bg-[#101412] md:h-[560px] lg:h-[660px]">
            {status === "error" ? (
                <FallbackRouteMap
                    stops={stops}
                    selected={selected}
                    onSelect={i => onSelect(i, { flash: false })}
                    subscribe={subscribe}
                />
            ) : (
                <div
                    ref={containerRef}
                    className="absolute inset-0"
                    aria-label="خريطة تفاعلية لمسار الرحلة في الأقصر"
                    role="region"
                />
            )}

            {status === "loading" && (
                <div className="absolute inset-0 z-[1000] grid place-items-center bg-[#101412]">
                    <div className="flex items-center gap-3 text-sm text-[#AAA9A3]">
                        <Compass
                            className="size-5 animate-spin text-[#C5A06A] [animation-duration:3s]"
                            aria-hidden="true"
                        />
                        جارٍ تحميل الخريطة…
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
                <p className="absolute inset-x-3 top-20 z-[1000] mx-auto w-fit rounded-sm border border-[#705337] bg-[#050707]/90 px-3 py-2 text-xs text-[#E0BD86]">
                    <Info className="me-1 inline size-3.5" aria-hidden="true" />
                    {status === "error"
                        ? "تعذّر تحميل الخريطة الجغرافية — تُعرض خريطة توضيحية للمسار."
                        : "تعذّر تحميل صور الخريطة — المواقع والمسار ما زالا دقيقين."}
                </p>
            )}

            {status === "ready" && (
                <div className="absolute end-3 top-1/2 z-[1000] flex -translate-y-1/2 flex-col divide-y divide-[#705337]/60 overflow-hidden rounded-sm border border-[#705337]/60 bg-[#050707]/85 backdrop-blur-md">
                    <button
                        type="button"
                        className={ctrlBtn}
                        onClick={() => mapRef.current?.zoomIn()}
                        aria-label="تكبير"
                    >
                        <Plus className="size-4" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        className={ctrlBtn}
                        onClick={() => mapRef.current?.zoomOut()}
                        aria-label="تصغير"
                    >
                        <Minus className="size-4" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        className={ctrlBtn}
                        onClick={reset}
                        aria-label="إعادة ضبط الخريطة"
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
                    جارٍ تشغيل الرحلة
                </span>
            )}
        </div>
    );
}

/* --------------------------- Details panel ---------------------------- */

function DestinationDetailsPanel({
    stop,
    index,
    total,
    onShowOnMap,
    onShowDetails,
}) {
    const [imageIndex, setImageIndex] = useState(0);
    const image = stop.images[imageIndex];
    const cat = CATEGORY[stop.category];
    return (
        <article
            className="mm-fade flex h-full flex-col overflow-hidden rounded-sm border border-[#705337]/50 bg-[#101412]"
            aria-live="polite"
        >
            <div className="group relative aspect-[16/10] overflow-hidden">
                <img
                    key={image.src}
                    src={image.src || "/placeholder.svg"}
                    alt={image.alt}
                    className="mm-fade size-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101412] via-transparent to-transparent" />
                <span
                    className="absolute start-4 top-4 rounded-sm border px-2 py-1 text-[11px] backdrop-blur-sm"
                    style={{
                        borderColor: cat.color,
                        color: cat.color,
                        background: "rgba(5,7,7,.6)",
                    }}
                >
                    {cat.label}
                </span>
            </div>

            <div
                className="flex gap-2 px-5 pt-3"
                role="tablist"
                aria-label="معرض صور المحطة"
            >
                {stop.images.map((img, i) => (
                    <button
                        key={img.src}
                        type="button"
                        role="tab"
                        aria-selected={i === imageIndex}
                        aria-label={img.alt}
                        onClick={() => setImageIndex(i)}
                        className={`h-12 w-16 overflow-hidden rounded-sm border transition-all ${
                            i === imageIndex
                                ? "border-[#C5A06A]"
                                : "border-transparent opacity-50 hover:opacity-90"
                        }`}
                    >
                        <img
                            src={img.src || "/placeholder.svg"}
                            alt=""
                            className="size-full object-cover"
                        />
                    </button>
                ))}
            </div>

            <div className="flex flex-1 flex-col p-5">
                <p className="flex items-center gap-2 text-xs text-[#C5A06A]">
                    <span className="text-[#E0BD86]">{pad(index + 1)}</span>
                    <span
                        className="h-px w-6 bg-[#705337]"
                        aria-hidden="true"
                    />
                    المحطة {index + 1} من {total}
                </p>
                <h3
                    className="mt-2 text-3xl text-[#E0BD86]"
                    style={{ fontFamily: "var(--mm-display)" }}
                >
                    {stop.name}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#AAA9A3]">
                    <MapPin className="size-3.5" aria-hidden="true" />{" "}
                    {stop.governorate}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#E8E2D8]/85">
                    {stop.description}
                </p>
                {stop.period && (
                    <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#705337]/40 pt-4 text-xs">
                        <div>
                            <dt className="flex items-center gap-1.5 text-[#AAA9A3]">
                                <Landmark
                                    className="size-3.5"
                                    aria-hidden="true"
                                />{" "}
                                الفترة التاريخية
                            </dt>
                            <dd className="mt-1 leading-relaxed text-[#E8E2D8]">
                                {stop.period}
                            </dd>
                        </div>
                    </dl>
                )}
                {stop.tip && (
                    <p className="mt-4 flex gap-2 rounded-sm bg-[#16A6A0]/10 p-3 text-xs leading-relaxed text-[#E8E2D8]/90">
                        <Info
                            className="mt-0.5 size-3.5 shrink-0 text-[#16A6A0]"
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
                        عرض التفاصيل
                    </GoldButton>

                    <Link
                        href={stop?.mapURL}
                        target="_blank"
                        className={`inline-flex items-center justify-center gap-2 rounded-sm border border-[#705337] px-4 py-2.5 text-sm text-[#E8E2D8] transition-colors duration-300 hover:border-[#C5A06A] hover:text-[#E0BD86] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0BD86]`}
                    >
                        <LocateFixed className="size-4" aria-hidden="true" />{" "}
                        عرض في خرائط جوجل
                    </Link>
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
    const cat = CATEGORY[stop.category];
    return (
        <div
            className={`group relative flex h-full flex-col overflow-hidden rounded-sm border bg-[#101412] transition-all duration-500 ${
                active
                    ? "border-[#C5A06A] shadow-[0_20px_50px_-20px_rgba(197,160,106,0.45)] lg:-translate-y-2"
                    : "border-[#705337]/40 hover:border-[#705337]"
            }`}
        >
            <button
                type="button"
                onClick={onSelect}
                aria-pressed={active}
                className="flex flex-1 flex-col text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#E0BD86]"
            >
                <div
                    className={`relative h-40 w-full overflow-hidden ${CARD_IMAGE_HEIGHTS[index % CARD_IMAGE_HEIGHTS.length]}`}
                >
                    <img
                        src={stop.images[0].src || "/placeholder.svg"}
                        alt={stop.images[0].alt}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101412] to-transparent opacity-70" />
                </div>
                <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2">
                        <span
                            className={`text-lg ${active ? "text-[#E0BD86]" : "text-[#C5A06A]/80"}`}
                            style={{ fontFamily: "var(--mm-display)" }}
                        >
                            {pad(index + 1)}
                        </span>
                        <span
                            className="text-[10px]"
                            style={{ color: cat.color }}
                        >
                            {cat.label}
                        </span>
                    </div>
                    <h3 className="mt-1 text-base font-medium text-[#E8E2D8]">
                        {stop.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#AAA9A3]">
                        {stop.short}
                    </p>
                </div>
            </button>
            <button
                type="button"
                onClick={onShowOnMap}
                className="flex items-center justify-center gap-2 border-t border-[#705337]/40 py-2.5 text-xs text-[#E0BD86] transition-colors hover:bg-[#C5A06A]/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#E0BD86]"
            >
                <LocateFixed className="size-3.5" aria-hidden="true" /> عرض على
                الخريطة
            </button>
        </div>
    );
}

function TripTimeline({ stops, selected, onSelect, onShowOnMap }) {
    const fill = selected / (stops.length - 1);
    return (
        <div className="relative">
            <div
                className="absolute bottom-0 start-[11px] top-0 w-px bg-[#705337]/40 lg:hidden"
                aria-hidden="true"
            >
                <div
                    className="w-full bg-[#C5A06A] transition-[height] duration-700"
                    style={{ height: `${fill * 100}%` }}
                />
            </div>

            <ol className="flex flex-col gap-6 ps-10 lg:flex-row lg:items-end lg:gap-4 lg:ps-0">
                {stops.map((stop, i) => (
                    <Reveal
                        as="li"
                        key={stop.id}
                        delay={i * 90}
                        className="relative lg:flex-1"
                    >
                        <span
                            className={`absolute -start-[34px] top-6 size-3 rounded-full border-2 transition-colors lg:hidden ${
                                i <= selected
                                    ? "border-[#C5A06A] bg-[#C5A06A]"
                                    : "border-[#705337] bg-[#050707]"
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
                <div className="absolute inset-x-[8.333%] top-1/2 h-px -translate-y-1/2 bg-[#705337]/40">
                    <div
                        className="absolute inset-y-0 start-0 bg-gradient-to-l from-[#C5A06A] to-[#16A6A0] transition-[width] duration-700"
                        style={{ width: `${fill * 100}%` }}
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
                                className={`size-3 rounded-full border-2 transition-all duration-500 ${
                                    i === selected
                                        ? "scale-150 border-[#E0BD86] bg-[#C5A06A] shadow-[0_0_0_6px_rgba(197,160,106,0.15)]"
                                        : i < selected
                                          ? "border-[#C5A06A] bg-[#C5A06A]"
                                          : "border-[#705337] bg-[#050707]"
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
    const ref = useRef(null);
    const [imageIndex, setImageIndex] = useState(0);
    const image = stop.images[imageIndex];

    const handleMove = e => {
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
        ["--rx", "--ry", "--tx", "--ty"].forEach(v =>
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
                className="mm-tilt relative aspect-[4/3] overflow-hidden rounded-sm border border-[#705337]/50"
            >
                <img
                    key={image.src}
                    src={image.src || "/placeholder.svg"}
                    alt={image.alt}
                    className="mm-fade mm-tilt-img absolute inset-0 size-full object-cover"
                />
                <div
                    className="mm-tilt-glare pointer-events-none absolute inset-0"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050707]/80 via-transparent to-transparent"
                    aria-hidden="true"
                />
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3">
                    <div className="flex gap-2">
                        {stop.images.map((img, i) => (
                            <button
                                key={img.src}
                                type="button"
                                onClick={() => setImageIndex(i)}
                                aria-label={`عرض الصورة ${i + 1}: ${img.alt}`}
                                aria-pressed={i === imageIndex}
                                className={`h-1.5 rounded-full transition-all ${i === imageIndex ? "w-8 bg-[#C5A06A]" : "w-4 bg-[#E8E2D8]/40 hover:bg-[#E8E2D8]/70"}`}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function DestinationImmersion({ stop, index, reducedMotion, onShowOnMap }) {
    const cat = CATEGORY[stop.category];
    const facts = [
        { label: "الموقع", value: stop.governorate },
        { label: "نوع الموقع", value: cat.label },
        // {
        //     label: "التراث العالمي",
        //     value: "ضمن موقع طيبة القديمة وجبانتها — يونسكو 1979",
        // },
    ];
    if (stop.period) facts.push({ label: "الفترة", value: stop.period });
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
                <SectionLabel>المحطة {pad(index + 1)} — نظرة أعمق</SectionLabel>
                <h2
                    className="mt-4 text-4xl text-[#E0BD86] md:text-5xl"
                    style={{ fontFamily: "var(--mm-display)" }}
                >
                    {stop.name}
                </h2>
                <p className="mt-5 text-pretty leading-relaxed text-[#E8E2D8]/85">
                    {stop.description}
                </p>
                <dl className="mt-8 divide-y divide-[#705337]/40 border-y border-[#705337]/40">
                    {facts.map(f => (
                        <div
                            key={f.label}
                            className="grid grid-cols-3 gap-4 py-3 text-sm"
                        >
                            <dt className="text-[#AAA9A3]">{f.label}</dt>
                            <dd className="col-span-2 text-[#E8E2D8]">
                                {f.value}
                            </dd>
                        </div>
                    ))}
                </dl>
                <GhostButton onClick={onShowOnMap} className="mt-8">
                    <LocateFixed className="size-4" aria-hidden="true" /> عرض
                    على الخريطة
                </GhostButton>
            </div>
        </div>
    );
}

/* --------------------------- Practical info --------------------------- */

function TripInformation({ distanceKm, onSelect, TRIP }) {
    const rows = [
        {
            icon: MapPin,
            label: "عدد المحطات",
            value: `${TRIP.stops.length} محطات`,
        },
        {
            icon: Route,
            label: "المسافة التقريبية",
            value: `≈ ${distanceKm.toFixed(1)} كم`,
        },
    ];
    return (
        <div className="grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
                <SectionLabel>معلومات عملية</SectionLabel>
                <h2
                    className="mt-4 text-4xl text-[#E0BD86]"
                    style={{ fontFamily: "var(--mm-display)" }}
                >
                    قبل أن تنطلق
                </h2>
                <dl className="mt-8 divide-y divide-[#705337]/40 border-y border-[#705337]/40">
                    {rows.map(r => (
                        <div
                            key={r.label}
                            className="flex items-start gap-4 py-4"
                        >
                            <r.icon
                                className="mt-0.5 size-5 shrink-0 text-[#C5A06A]"
                                strokeWidth={1.4}
                                aria-hidden="true"
                            />
                            <div>
                                <dt className="text-xs text-[#AAA9A3]">
                                    {r.label}
                                </dt>
                                <dd className="mt-1 text-[#E8E2D8]">
                                    {r.value}
                                </dd>
                                {r.note && (
                                    <dd className="mt-0.5 text-[11px] text-[#705337]">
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
                            label: "وزارة السياحة والآثار — المواقع الأثرية",
                            href: "https://egymonuments.gov.eg/",
                        },
                        {
                            label: "اليونسكو — طيبة القديمة وجبانتها",
                            href: "https://whc.unesco.org/en/list/87/",
                        },
                    ].map(l => (
                        <li key={l.href}>
                            <a
                                href={l.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-sm text-[#E0BD86] underline-offset-4 hover:underline"
                            >
                                <ExternalLink
                                    className="size-3.5"
                                    aria-hidden="true"
                                />
                                {l.label}
                            </a>
                        </li>
                    ))}
                </ul>
            </Reveal>

            <Reveal delay={120} className="lg:col-span-7">
                <p className="flex items-center gap-2 text-sm text-[#AAA9A3]">
                    <ScrollText
                        className="size-4 text-[#C5A06A]"
                        aria-hidden="true"
                    />
                    ترتيب الزيارة
                </p>
                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                    <div className="border-t border-[#C5A06A]/60 pt-4">
                        <ol className="mt-4 space-y-3">
                            {TRIP.stops.map((stop, index) => {
                                return (
                                    <li key={stop.name}>
                                        <button
                                            type="button"
                                            onClick={() => onSelect(index)}
                                            className="group flex w-full items-center justify-between gap-3 text-start text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0BD86]"
                                        >
                                            <span className="flex items-center gap-3">
                                                <span className="grid size-6 place-items-center rounded-full border border-[#705337] text-[11px] text-[#E0BD86] transition-colors group-hover:border-[#C5A06A]">
                                                    {index + 1}
                                                </span>
                                                <span className="text-[#E8E2D8] transition-colors group-hover:text-[#E0BD86]">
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

export default function TripDetailsPage({ TRIP, routeLatlngs, legs }) {
    const reducedMotion = useReducedMotion();
    const stops = TRIP.stops;
    const player = useJourneyPlayer(stops.length, reducedMotion);
    const [flashKey, setFlashKey] = useState(0);
    const mapSectionRef = useRef(null);
    const timelineRef = useRef(null);
    const immersionRef = useRef(null);
    const { selected, goTo, play } = player;

    const distanceKm = useMemo(() => {
        // إذا كانت legs موجودة، نحسب المسافة الحقيقية للشارع
        if (!legs || legs.length === 0) return 0;

        let total = 0;
        legs.forEach(leg => {
            for (let i = 0; i < leg.length - 1; i++) {
                total += haversineKm(leg[i], leg[i + 1]);
            }
        });
        return total;
    }, [legs]);

    const handleSelect = useCallback(
        (i, opts = {}) => {
            goTo(i);
            if (opts.flash) setFlashKey(k => k + 1);
        },
        [goTo],
    );

    const showOnMap = useCallback(
        i => {
            goTo(i);
            setFlashKey(k => k + 1);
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
            dir="rtl"
            lang="ar"
            className={`${displayFont.variable} ${bodyFont.variable} mm-root min-h-screen bg-[#050707] text-[#E8E2D8]`}
        >
            <style>{CSS}</style>
            {/* <SiteHeader /> */}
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

                <section
                    ref={mapSectionRef}
                    aria-labelledby="map-title"
                    className="scroll-mt-4 border-t border-[#705337]/30 py-16 lg:py-20"
                >
                    <div className="mx-auto max-w-7xl px-5 lg:px-10">
                        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-6">
                            <div>
                                <SectionLabel>الخريطة التفاعلية</SectionLabel>
                                <h2
                                    id="map-title"
                                    className="mt-3 text-4xl text-[#E0BD86] md:text-5xl"
                                    style={{ fontFamily: "var(--mm-display)" }}
                                >
                                    اكتشف المحطات
                                </h2>
                            </div>
                            <p className="max-w-md text-sm leading-relaxed text-[#AAA9A3]">
                                المواقع على الخريطة حقيقية، ويصل بينها مسار
                                توضيحي
                            </p>
                        </Reveal>

                        <div className="grid gap-6 lg:grid-cols-12">
                            <Reveal delay={100} className="lg:col-span-4">
                                <DestinationDetailsPanel
                                    key={stop.id}
                                    stop={stop}
                                    index={selected}
                                    total={stops.length}
                                    onShowOnMap={() => showOnMap(selected)}
                                    onShowDetails={() =>
                                        immersionRef.current?.scrollIntoView({
                                            behavior: "smooth",
                                            block: "start",
                                        })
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
                    className="scroll-mt-4 border-t border-[#705337]/30 py-16 lg:py-20"
                >
                    <div className="mx-auto max-w-7xl px-5 lg:px-10">
                        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <SectionLabel>رحلة الاستكشاف</SectionLabel>
                                <h2
                                    id="timeline-title"
                                    className="mt-3 text-4xl text-[#E0BD86] md:text-5xl"
                                    style={{ fontFamily: "var(--mm-display)" }}
                                >
                                    محطات الرحلة
                                </h2>
                            </div>
                            <p dir="ltr" className="text-sm text-[#AAA9A3]">
                                {pad(selected + 1)}{" "}
                                <span className="text-[#705337]">/</span>{" "}
                                {pad(stops.length)}
                            </p>
                        </Reveal>
                        <TripTimeline
                            stops={stops}
                            selected={selected}
                            onSelect={i => goTo(i)}
                            onShowOnMap={showOnMap}
                        />
                    </div>
                </section>

                <section
                    ref={immersionRef}
                    aria-label="نظرة أعمق على المحطة المختارة"
                    className="scroll-mt-4 border-t border-[#705337]/30 bg-gradient-to-b from-[#101412] to-[#050707] py-16 lg:py-24"
                >
                    <div className="mx-auto max-w-7xl px-5 lg:px-10">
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

                <section
                    aria-label="معلومات عملية عن الرحلة"
                    className="border-t border-[#705337]/30 py-16 lg:py-24"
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

            <footer className="border-t border-[#705337]/30 py-8">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 text-xs text-[#AAA9A3] lg:px-10">
                    <span className="flex items-center gap-3">
                        <Logo /> MuseMap Egypt
                    </span>
                </div>
            </footer>
        </div>
    );
}

const CSS = `
.mm-root { font-family: var(--mm-body), system-ui, sans-serif; }
.mm-root ::selection { background: ${C.gold}; color: ${C.black}; }

@keyframes mm-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
@keyframes mm-line { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes mm-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes mm-pulse { 0% { transform: scale(1); opacity: .7; } 100% { transform: scale(2.4); opacity: 0; } }
@keyframes mm-flash { 0%,100% { box-shadow: 0 0 0 0 rgba(22,166,160,0); } 30% { box-shadow: 0 0 0 14px rgba(22,166,160,.35); } }
@keyframes mm-sheen { from { transform: translateX(120%) skewX(-20deg); } to { transform: translateX(-220%) skewX(-20deg); } }

.mm-rise { opacity: 0; animation: mm-rise .9s cubic-bezier(.2,.7,.2,1) forwards; }
.mm-line { transform-origin: right; transform: scaleX(0); animation: mm-line 1.2s .5s cubic-bezier(.2,.7,.2,1) forwards; }
.mm-fade { animation: mm-fade .6s ease both; }

.mm-reveal { opacity: 0; transform: translateY(28px); transition: opacity .9s cubic-bezier(.2,.7,.2,1), transform .9s cubic-bezier(.2,.7,.2,1); }
.mm-reveal.is-in { opacity: 1; transform: none; }

.mm-sheen { position: absolute; inset: 0; width: 40%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.45), transparent); transform: translateX(120%) skewX(-20deg); }
.group:hover > .mm-sheen { animation: mm-sheen .9s ease; }

.mm-map .leaflet-container { background: ${C.charcoal}; font-family: inherit; }
.mm-map .leaflet-tile-pane { filter: saturate(.55) sepia(.3) brightness(.62) contrast(1.08); }
.mm-map .leaflet-control-attribution { background: rgba(5,7,7,.75) !important; color: ${C.gray} !important; font-size: 10px; }
.mm-map .leaflet-control-attribution a { color: ${C.gold} !important; }
.mm-map .mm-trail { filter: drop-shadow(0 0 6px rgba(22,166,160,.8)); }
.mm-icon { background: none; border: 0; }

.mm-pin { position: relative; width: 36px; height: 36px; display: grid; place-items: center; cursor: pointer; }
.mm-pin-body { position: relative; z-index: 1; width: 28px; height: 28px; border-radius: 9999px; display: grid; place-items: center;
  background: ${C.black}; color: ${C.ivory}; border: 2px solid var(--pin); font-size: 12px; font-weight: 600;
  box-shadow: 0 4px 14px rgba(0,0,0,.6); transition: transform .35s cubic-bezier(.2,.7,.2,1), background .35s, color .35s; }
.mm-pin:hover .mm-pin-body { transform: scale(1.12); }
.mm-pin.is-active .mm-pin-body { background: var(--pin); color: ${C.black}; transform: scale(1.25); }
.mm-pin-ring { position: absolute; inset: 4px; border-radius: 9999px; border: 2px solid var(--pin); opacity: 0; }
.mm-pin.is-active .mm-pin-ring { animation: mm-pulse 1.8s ease-out infinite; }
.mm-pin.is-flash .mm-pin-body { animation: mm-flash 1.1s ease-out 2; }
.mm-pin-label { position: absolute; bottom: calc(100% + 6px); left: 50%; transform: translate(-50%, 4px); white-space: nowrap;
  background: rgba(5,7,7,.92); color: ${C.champagne}; border: 1px solid ${C.bronze}; padding: 3px 8px; border-radius: 2px;
  font-size: 12px; opacity: 0; pointer-events: none; transition: opacity .25s, transform .25s; }
.mm-pin:hover .mm-pin-label, .mm-pin.is-active .mm-pin-label { opacity: 1; transform: translate(-50%, 0); }

.mm-car { width: 20px; height: 34px; filter: drop-shadow(0 5px 4px rgba(0,0,0,.7)); transition: transform .5s ease; transform-origin: 50% 50%; }

.mm-tilt { --rx: 0deg; --ry: 0deg; --tx: 0px; --ty: 0px; --gx: 50%; --gy: 50%;
  transform: rotateX(var(--rx)) rotateY(var(--ry)); transition: transform .5s cubic-bezier(.2,.7,.2,1); transform-style: preserve-3d; }
.mm-tilt-img { transform: translate3d(var(--tx), var(--ty), 0) scale(1.1); transition: transform .5s cubic-bezier(.2,.7,.2,1); }
.mm-tilt-glare { background: radial-gradient(circle at var(--gx) var(--gy), rgba(224,189,134,.22), transparent 55%); mix-blend-mode: soft-light; }

@media (prefers-reduced-motion: reduce) {
  .mm-rise, .mm-line, .mm-fade { animation: none; opacity: 1; transform: none; }
  .mm-reveal { opacity: 1; transform: none; transition: none; }
  .mm-pin.is-active .mm-pin-ring, .mm-pin.is-flash .mm-pin-body { animation: none; }
  .mm-car, .mm-tilt, .mm-tilt-img { transition: none; }
}
`;
