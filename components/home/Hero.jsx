"use client";
import { useMemo, useRef, useState } from "react";
import {
    AnimatePresence,
    motion,
    useMotionValue,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from "framer-motion";
import { C } from "@/lib/colors";

import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { ArrowRight, ArrowUpRight, MapPin, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

const EASE = [0.22, 1, 0.36, 1];
const EGYPT_OUTLINE = [
    [25, 31.6],
    [27, 31.4],
    [29, 30.9],
    [30, 31.3],
    [31, 31.6],
    [32.3, 31.1],
    [34.25, 31.3],
    [34.9, 29.5],
    [34.25, 27.73],
    [33.6, 28.2],
    [32.6, 29.9],
    [32.9, 29.0],
    [34.0, 26.6],
    [35.6, 23.9],
    [36.9, 22],
    [25, 22],
];
const NILE = [
    [31.2, 30.1],
    [30.85, 28.1],
    [31.7, 26.2],
    [32.6, 25.7],
    [32.9, 24.1],
    [31.6, 22],
];
const DELTA = [
    [31.2, 30.1],
    [30.3, 31.35],
    [31.2, 30.1],
    [31.8, 31.45],
];

const PINS = [
    { id: "alex", lng: 29.92, lat: 31.2, category: "Museum" },
    { id: "luxor", lng: 32.64, lat: 25.72, category: "Museum" },
    { id: "aswan", lng: 32.9, lat: 24.09, category: "Museum" },
    { id: "abusimbel", lng: 31.62, lat: 22.34, category: "Site" },
];

const SUGGESTIONS = [
    { label: "Grand Egyptian Museum", type: "Museum" },
    { label: "Egyptian Museum, Tahrir", type: "Museum" },
    { label: "Luxor Museum", type: "Museum" },
    { label: "Nubian Museum", type: "Museum" },
    { label: "Abu Simbel", type: "Site" },
    { label: "Tutankhamun Mask", type: "Artifact" },
];

function HeroSearch({ placeholder, onPick, items = SUGGESTIONS }) {
    const [q, setQ] = useState("");
    const [open, setOpen] = useState(false);
    const [idx, setIdx] = useState(0);

    const results = useMemo(() => {
        const term = q.trim().toLowerCase();
        if (!term) return items.slice(0, 5);
        return items
            .filter((r) => r.label.toLowerCase().includes(term))
            .slice(0, 6);
    }, [q, items]);

    const pick = (r) => {
        if (!r) return;
        setQ(r.label);
        setOpen(false);
        onPick?.(r);
    };

    const onKeyDown = (e) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setIdx((i) => Math.min(i + 1, results.length - 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setIdx((i) => Math.max(i - 1, 0));
        } else if (e.key === "Enter") {
            e.preventDefault();
            pick(results[idx] || results[0]);
        } else if (e.key === "Escape") {
            setOpen(false);
        }
    };

    return (
        <div className="relative w-full max-w-xl">
            <div
                className="flex items-center gap-3 rounded-full border py-2 ps-5 pe-2 transition-all duration-500 focus-within:shadow-[0_0_0_4px_rgba(197,160,106,0.12)]"
                style={{
                    borderColor: `${C.gold}88`,
                    background: "rgba(16,20,18,0.72)",
                    backdropFilter: "blur(10px)",
                }}
            >
                <Search
                    className="h-4 w-4 shrink-0"
                    style={{ color: C.gold }}
                    aria-hidden="true"
                />
                <label htmlFor="hero-search" className="sr-only">
                    {placeholder}
                </label>
                <input
                    id="hero-search"
                    role="combobox"
                    aria-expanded={open}
                    aria-controls="hero-search-list"
                    aria-autocomplete="list"
                    aria-activedescendant={
                        open && results[idx] ? `sr-${idx}` : undefined
                    }
                    autoComplete="off"
                    value={q}
                    onChange={(e) => {
                        setQ(e.target.value);
                        setIdx(0);
                        setOpen(true);
                    }}
                    onFocus={() => setOpen(true)}
                    onBlur={() => setOpen(false)}
                    onKeyDown={onKeyDown}
                    placeholder={placeholder}
                    className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-[#AAA9A3]/70"
                    style={{ color: C.ivory }}
                />
                <button
                    type="button"
                    onClick={() => pick(results[idx] || results[0])}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full transition-transform hover:scale-105"
                    style={{
                        background: `linear-gradient(135deg, ${C.champagne}, ${C.gold})`,
                    }}
                    aria-label="Search"
                >
                    <ArrowRight
                        className="h-4 w-4 rtl:rotate-180"
                        style={{ color: C.black }}
                    />
                </button>
            </div>
            <AnimatePresence>
                {open && results.length > 0 && (
                    <motion.ul
                        id="hero-search-list"
                        role="listbox"
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border py-2"
                        style={{
                            background: "rgba(12,15,14,0.97)",
                            borderColor: `${C.bronze}88`,
                            backdropFilter: "blur(14px)",
                        }}
                    >
                        {!q && (
                            <li
                                className="px-5 pb-1 pt-1 text-[10px] uppercase tracking-[0.24em]"
                                style={{ color: C.bronze }}
                                role="presentation"
                            >
                                Suggestions
                            </li>
                        )}
                        {results.map((r, i) => (
                            <li
                                key={`${r.type}-${r.label}`}
                                id={`sr-${i}`}
                                role="option"
                                aria-selected={i === idx}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    pick(r);
                                }}
                                onMouseEnter={() => setIdx(i)}
                                className="flex cursor-pointer items-center justify-between gap-4 px-5 py-2.5 text-sm"
                                style={{
                                    background:
                                        i === idx
                                            ? "rgba(197,160,106,0.08)"
                                            : "transparent",
                                    color: C.ivory,
                                }}
                            >
                                <span>{r.label}</span>
                                <span
                                    className="text-[10px] uppercase tracking-[0.2em]"
                                    style={{
                                        color:
                                            r.type === "Museum" ||
                                            r.type === "Site"
                                                ? C.turquoise
                                                : C.gold,
                                    }}
                                >
                                    {r.type}
                                </span>
                            </li>
                        ))}
                    </motion.ul>
                )}
            </AnimatePresence>
        </div>
    );
}

/* ---------------- Hero ---------------- */

function project([lon, lat], w = 300, h = 290) {
    return [((lon - 24.5) / (37.2 - 24.5)) * w, ((32 - lat) / (32 - 21.6)) * h];
}
const toPath = (pts, close, w, h) =>
    pts
        .map(
            (p, i) =>
                `${i ? "L" : "M"}${project(p, w, h)
                    .map((n) => n.toFixed(1))
                    .join(" ")}`,
        )
        .join(" ") + (close ? " Z" : "");

function HeroMap() {
    const reduce = useReducedMotion();
    const W = 300;
    const H = 290;
    const pins = useMemo(
        () =>
            PINS.map((d) => ({
                ...d,
                p: project([d.lng, d.lat], W, H),
            })),
        [],
    );
    const hub = project([31.2, 30.04], W, H);
    return (
        <svg
            viewBox={`-10 -10 ${W + 20} ${H + 20}`}
            className="h-full w-full overflow-visible"
            aria-hidden="true"
        >
            <defs>
                <radialGradient id="hubGlow">
                    <stop
                        offset="0%"
                        stopColor={C.champagne}
                        stopOpacity="0.9"
                    />
                    <stop
                        offset="100%"
                        stopColor={C.champagne}
                        stopOpacity="0"
                    />
                </radialGradient>
                <pattern
                    id="mapGrid"
                    width="12"
                    height="12"
                    patternUnits="userSpaceOnUse"
                >
                    <path
                        d="M12 0H0V12"
                        fill="none"
                        stroke={C.gold}
                        strokeOpacity="0.12"
                        strokeWidth="0.4"
                    />
                </pattern>
            </defs>
            <motion.path
                d={toPath(EGYPT_OUTLINE, true, W, H)}
                fill="url(#mapGrid)"
                stroke={C.gold}
                strokeWidth="1"
                strokeOpacity="0.85"
                initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 2.6, delay: 0.8, ease: EASE }}
            />
            <motion.path
                d={`${toPath(NILE, false, W, H)} ${toPath(DELTA, false, W, H)}`}
                fill="none"
                stroke={C.turquoise}
                strokeWidth="1.4"
                strokeLinecap="round"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2.4, delay: 1.6, ease: EASE }}
            />
            {pins.map((d, i) => (
                <motion.line
                    key={`l-${d.id}`}
                    x1={hub[0]}
                    y1={hub[1]}
                    x2={d.p[0]}
                    y2={d.p[1]}
                    stroke={C.gold}
                    strokeOpacity="0.45"
                    strokeWidth="0.6"
                    strokeDasharray="2 3"
                    initial={reduce ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.4, delay: 2.2 + i * 0.12 }}
                />
            ))}
            <circle
                cx={hub[0]}
                cy={hub[1]}
                r="26"
                fill="url(#hubGlow)"
                opacity="0.6"
            />
            {pins.map((d, i) => (
                <motion.g
                    key={d.id}
                    initial={reduce ? false : { opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.6,
                        delay: 2.4 + i * 0.14,
                        ease: EASE,
                    }}
                    // FIX: fill-box عشان الـ scale يبقى من مركز كل دبوس مش من أصل الـ viewBox
                    style={{
                        transformBox: "fill-box",
                        transformOrigin: "center",
                    }}
                >
                    <circle
                        cx={d.p[0]}
                        cy={d.p[1]}
                        r="6"
                        fill={C.champagne}
                        opacity="0.18"
                        className="mm-pulse"
                    />
                    <circle
                        cx={d.p[0]}
                        cy={d.p[1]}
                        r="2.4"
                        fill={
                            d.category === "Museum" ? C.champagne : C.turquoise
                        }
                    />
                </motion.g>
            ))}
        </svg>
    );
}

function FloatingPanel({ img, title, meta, sub, className, x, y, delay }) {
    const reduce = useReducedMotion();
    return (
        <motion.div className={`absolute ${className}`} style={{ x, y }}>
            <motion.div
                initial={
                    reduce ? false : { opacity: 0, y: 30, filter: "blur(8px)" }
                }
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 1.2, delay, ease: EASE }}
            >
                <div
                    className="mm-float flex items-center gap-3 rounded-2xl border p-2 pe-4 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]"
                    style={{
                        background: "rgba(10,13,12,0.72)",
                        borderColor: `${C.gold}66`,
                        backdropFilter: "blur(12px)",
                        animationDelay: `${delay}s`,
                    }}
                >
                    <img
                        src={img || "/placeholder.svg"}
                        alt=""
                        className="h-16 w-16 rounded-xl object-cover md:h-20 md:w-20"
                    />
                    <div>
                        <p
                            className="text-[11px] font-semibold uppercase tracking-[0.18em]"
                            style={{ color: C.champagne }}
                        >
                            {title}
                        </p>
                        <p
                            className="mt-1 text-[11px]"
                            style={{ color: C.gray }}
                        >
                            {meta}
                        </p>
                        <p className="text-[11px]" style={{ color: C.gray }}>
                            {sub}
                        </p>
                    </div>
                    <span
                        className="ms-1 grid h-6 w-6 place-items-center rounded-full border"
                        style={{ borderColor: C.turquoise }}
                    >
                        <ArrowUpRight
                            className="h-3 w-3"
                            style={{ color: C.turquoise }}
                            aria-hidden="true"
                        />
                    </span>
                </div>
            </motion.div>
        </motion.div>
    );
}

function GlyphRing() {
    const glyphs = "𓂀 𓋹 𓆣 𓇳 𓊽 𓃭 𓅓 𓏏 𓂋 𓈖 𓊪 𓆑 𓋴 𓇋 𓄿 𓅱 ".repeat(2);
    return (
        <svg
            viewBox="0 0 400 400"
            className="mm-spin-slow h-full w-full"
            aria-hidden="true"
        >
            <defs>
                <path
                    id="ringPath"
                    d="M200,200 m-170,0 a170,170 0 1,1 340,0 a170,170 0 1,1 -340,0"
                />
            </defs>
            <circle
                cx="200"
                cy="200"
                r="185"
                fill="none"
                stroke={C.gold}
                strokeOpacity="0.25"
                strokeWidth="0.6"
            />
            <circle
                cx="200"
                cy="200"
                r="155"
                fill="none"
                stroke={C.gold}
                strokeOpacity="0.18"
                strokeWidth="0.6"
                strokeDasharray="1 6"
            />
            <text
                fill={C.gold}
                fillOpacity="0.45"
                fontSize="15"
                letterSpacing="6"
            >
                <textPath href="#ringPath">{glyphs}</textPath>
            </text>
        </svg>
    );
}

function DustField({ count = 700 }) {
    const ref = useRef();
    const positions = useMemo(() => {
        const arr = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            arr[i * 3] = (Math.random() - 0.5) * 16;
            arr[i * 3 + 1] = (Math.random() - 0.5) * 10;
            arr[i * 3 + 2] = (Math.random() - 0.5) * 6;
        }
        return arr;
    }, [count]);
    useFrame((state, delta) => {
        if (!ref.current) return;
        ref.current.rotation.y += delta * 0.015;
        ref.current.position.y =
            Math.sin(state.clock.elapsedTime * 0.15) * 0.25;
    });
    return (
        <points ref={ref}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    args={[positions, 3]}
                />
            </bufferGeometry>
            <pointsMaterial
                size={0.028}
                color={C.champagne}
                transparent
                opacity={0.75}
                sizeAttenuation
                depthWrite={false}
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
}

// FIX: دالة words كانت مش معرّفة. بتعرض كل كلمة بأنيميشن وبتلوّن كلمات goldWords بالذهبي
function Words({ list, start = 0, gold = [], reduce }) {
    return list.map((w, i) => (
        <span
            key={`${w}-${i}`}
            className="me-[0.28em] inline-block overflow-hidden pb-[0.12em] align-bottom"
        >
            <motion.span
                className="inline-block"
                style={gold.includes(w) ? { color: C.gold } : undefined}
                initial={reduce ? false : { y: "110%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                    duration: 1,
                    delay: 0.3 + (start + i) * 0.08,
                    ease: EASE,
                }}
            >
                {w}
            </motion.span>
        </span>
    ));
}

export function Hero({ onSearchPick, LazyCanvas, GoldButton }) {
    // FIX: next-intl بيرجّع t كدالة. الـ keys النصية بتتنادى t("key")،
    // والمصفوفات لازم t.raw("key"). والـ eyebrow بتاع الهيرو موجود تحت Header مش Hero.
    const t = useTranslations("Hero");
    const th = useTranslations("Header");
    const locale = useLocale();
    const isAr = locale === "ar";

    const eyebrow = th.raw("eyebrow");
    const h1a = t.raw("h1a");
    const h1b = t.raw("h1b");
    const goldWords = t.raw("goldWords");

    const reduce = useReducedMotion();
    const ref = useRef(null);

    const mx = useMotionValue(0);
    const my = useMotionValue(0);
    const sx = useSpring(mx, { stiffness: 60, damping: 20 });
    const sy = useSpring(my, { stiffness: 60, damping: 20 });

    const backX = useTransform(sx, (v) => v * -14);
    const backY = useTransform(sy, (v) => v * -14);
    const midX = useTransform(sx, (v) => v * 10);
    const midY = useTransform(sy, (v) => v * 10);
    const frontX = useTransform(sx, (v) => v * 26);
    const frontY = useTransform(sy, (v) => v * 26);
    const panelX = useTransform(sx, (v) => v * 38);
    const panelY = useTransform(sy, (v) => v * 38);
    const panel2X = useTransform(sx, (v) => v * 30);
    const panel2Y = useTransform(sy, (v) => v * 30);

    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start start", "end start"],
    });
    const heroFade = useTransform(scrollYProgress, [0, 1], [1, 0.2]);
    const heroLift = useTransform(scrollYProgress, [0, 1], [0, -120]);

    const onMove = (e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
        my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
    };

    return (
        <section
            id="top"
            ref={ref}
            onMouseMove={onMove}
            className="relative isolate min-h-svh overflow-hidden pt-20"
            aria-labelledby="hero-title"
        >
            <div
                className="pointer-events-none absolute inset-0 -z-10"
                aria-hidden="true"
            >
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            "radial-gradient(60% 70% at 72% 40%, rgba(197,160,106,0.16), transparent 70%), radial-gradient(40% 40% at 20% 90%, rgba(22,166,160,0.08), transparent 70%)",
                    }}
                />
                <div
                    className="absolute inset-0 opacity-[0.07]"
                    style={{
                        backgroundImage: `linear-gradient(${C.gold} 1px, transparent 1px), linear-gradient(90deg, ${C.gold} 1px, transparent 1px)`,
                        backgroundSize: "80px 80px",
                        maskImage:
                            "radial-gradient(ellipse at 70% 50%, black, transparent 70%)",
                        WebkitMaskImage:
                            "radial-gradient(ellipse at 70% 50%, black, transparent 70%)",
                    }}
                />
            </div>

            <LazyCanvas
                className="pointer-events-none absolute inset-0 z-[-5]"
                camera={{ position: [0, 0, 6], fov: 55 }}
            >
                <DustField />
            </LazyCanvas>

            <motion.div
                style={{ opacity: heroFade, y: heroLift }}
                className="mx-auto grid min-h-[calc(100svh-5rem)] max-w-360 grid-cols-1 items-center gap-6 px-5 md:px-10 lg:grid-cols-12"
            >
                <div className="relative z-10 order-2 pb-16 lg:order-1 lg:col-span-6 lg:pb-0 xl:col-span-5">
                    <motion.div
                        initial={reduce ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1, delay: 0.1 }}
                    >
                        <p
                            className={`flex flex-wrap items-center gap-3 text-[11px] font-medium uppercase ${
                                isAr ? "tracking-normal" : "tracking-[0.42em]"
                            }`}
                            style={{ color: C.gold }}
                        >
                            {eyebrow.map((e, i) => (
                                <span
                                    key={e}
                                    className="flex items-center gap-3"
                                >
                                    {i > 0 && (
                                        <span
                                            className="h-1 w-1 rotate-45"
                                            style={{ background: C.turquoise }}
                                            aria-hidden="true"
                                        />
                                    )}
                                    {e}
                                </span>
                            ))}
                        </p>
                    </motion.div>
                    <h1
                        id="hero-title"
                        className="mm-serif mt-7 text-[2.9rem] font-normal leading-[0.98] sm:text-6xl xl:text-[5.4rem]"
                    >
                        <span className="block">
                            <Words
                                list={h1a}
                                start={0}
                                gold={goldWords}
                                reduce={reduce}
                            />
                        </span>
                        <span className={`block ${isAr ? "" : "italic"}`}>
                            <Words
                                list={h1b}
                                start={h1a.length}
                                gold={goldWords}
                                reduce={reduce}
                            />
                        </span>
                    </h1>
                    <motion.p
                        initial={reduce ? false : { opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 1.1, ease: EASE }}
                        className="mt-7 max-w-md text-pretty text-[15px] leading-relaxed"
                        style={{ color: C.gray }}
                    >
                        {t("sub")}
                    </motion.p>
                    <motion.div
                        initial={reduce ? false : { opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 1.3, ease: EASE }}
                        className="relative z-20 mt-9"
                    >
                        <HeroSearch
                            placeholder={t("search")}
                            onPick={onSearchPick}
                        />
                    </motion.div>
                    <motion.div
                        initial={reduce ? false : { opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 1.5, ease: EASE }}
                        className="mt-7 flex flex-wrap gap-3"
                    >
                        <GoldButton href="#museums">{t("cta1")}</GoldButton>
                        <a
                            href="#map"
                            className="group inline-flex items-center gap-3 rounded-full border px-6 py-3.5 text-sm tracking-wide transition-colors hover:border-[#16A6A0]"
                            style={{ borderColor: C.bronze, color: C.ivory }}
                        >
                            <MapPin
                                className="h-4 w-4"
                                style={{ color: C.turquoise }}
                                aria-hidden="true"
                            />
                            {t("cta2")}
                        </a>
                    </motion.div>
                </div>

                {/* الصور والرسومات الجانبية */}
                <div className="relative order-1 h-[62svh] min-h-110 lg:order-2 lg:col-span-6 lg:h-[86svh] xl:col-span-7">
                    <motion.div
                        style={{ x: backX, y: backY }}
                        className="absolute inset-0 flex items-center justify-center opacity-80"
                    >
                        <div className="aspect-square w-[118%] max-w-215">
                            <GlyphRing />
                        </div>
                    </motion.div>

                    <motion.div
                        style={{ x: midX, y: midY }}
                        className="absolute inset-0"
                    >
                        <motion.div
                            className="absolute inset-0"
                            initial={
                                reduce
                                    ? false
                                    : {
                                          clipPath: "inset(100% 0% 0% 0%)",
                                          scale: 1.08,
                                      }
                            }
                            animate={{
                                clipPath: "inset(0% 0% 0% 0%)",
                                scale: 1,
                            }}
                            transition={{ duration: 2.2, ease: EASE }}
                        >
                            <img
                                src="/musemap/hero-pharaoh.png"
                                alt="A monumental stone pharaoh bust wearing the nemes headdress, emerging from darkness under golden light"
                                className="h-full w-full object-cover object-[50%_20%]"
                                style={{
                                    maskImage:
                                        "radial-gradient(ellipse 62% 70% at 50% 42%, black 45%, transparent 78%)",
                                    WebkitMaskImage:
                                        "radial-gradient(ellipse 62% 70% at 50% 42%, black 45%, transparent 78%)",
                                }}
                            />
                        </motion.div>
                        <div
                            className="mm-beam pointer-events-none absolute -top-20 right-[18%] h-[120%] w-40 rotate-18"
                            aria-hidden="true"
                        />
                    </motion.div>

                    <motion.svg
                        style={{ x: frontX, y: frontY }}
                        viewBox="0 0 600 600"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-0 h-full w-full"
                        aria-hidden="true"
                    >
                        <motion.path
                            d="M-20 470 C 120 420, 200 520, 330 430 S 520 330, 640 380"
                            fill="none"
                            stroke={C.turquoise}
                            strokeWidth="1.2"
                            strokeOpacity="0.7"
                            className="mm-dash"
                            initial={reduce ? false : { pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 3, delay: 1.2 }}
                        />
                        <motion.path
                            d="M-20 500 C 140 460, 220 560, 350 470 S 530 380, 640 420"
                            fill="none"
                            stroke={C.turquoise}
                            strokeWidth="0.6"
                            strokeOpacity="0.35"
                            initial={reduce ? false : { pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 3.4, delay: 1.4 }}
                        />
                    </motion.svg>

                    <motion.div
                        style={{ x: frontX, y: frontY }}
                        className="absolute bottom-[4%] inset-e-[2%] w-[46%] max-w-75 md:inset-e-[4%]"
                    >
                        <div
                            className="rounded-3xl border p-4"
                            style={{
                                borderColor: `${C.gold}44`,
                                background:
                                    "linear-gradient(160deg, rgba(16,20,18,0.7), rgba(5,7,7,0.35))",
                                backdropFilter: "blur(6px)",
                            }}
                        >
                            <div
                                className="mb-2 flex items-center justify-between text-[9px] uppercase tracking-[0.24em]"
                                style={{ color: C.gold }}
                            >
                                <span>Heritage map</span>
                                <span
                                    className="flex items-center gap-1.5"
                                    style={{ color: C.turquoise }}
                                >
                                    <span
                                        className="h-1.5 w-1.5 animate-pulse rounded-full"
                                        style={{ background: C.turquoise }}
                                    />
                                    sites
                                </span>
                            </div>
                            <HeroMap />
                        </div>
                    </motion.div>

                    <FloatingPanel
                        x={panelX}
                        y={panelY}
                        delay={1.8}
                        img="/musemap/mask.png"
                        title={t("heroPanels.panelsA.title")}
                        meta={t("heroPanels.panelsA.meta")}
                        sub={t("heroPanels.panelsA.sub")}
                        className="inset-e-0 top-[8%] hidden sm:block md:inset-e-[2%]"
                    />
                    <FloatingPanel
                        x={panel2X}
                        y={panel2Y}
                        delay={2.1}
                        img="/musemap/canopic.png"
                        title={t("heroPanels.panelsB.title")}
                        meta={t("heroPanels.panelsB.meta")}
                        sub={t("heroPanels.panelsB.sub")}
                        className="inset-s-0 top-[50%] hidden md:block"
                    />
                </div>
            </motion.div>
        </section>
    );
}
