"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BrandMark } from "@/components/home/BrandMark";
import { Closing } from "@/components/home/Closing";
import { Hero } from "@/components/home/Hero";
import { MapSection } from "@/components/home/MapSection";
import { GallerySection } from "@/components/home/GallerySection";
import { JourneysSection } from "@/components/home/JourneysSection";
import { QUIZ } from "@/lib/quiz";
import { C } from "@/lib/colors";
import {
    AnimatePresence,
    motion,
    useInView,
    useReducedMotion,
    useScroll,
    useTransform,
} from "framer-motion";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Sparkles } from "@react-three/drei";
import {
    Cormorant_Garamond,
    Manrope,
    Noto_Kufi_Arabic,
} from "next/font/google";
import {
    Accessibility,
    ArrowRight,
    Baby,
    BookOpen,
    Check,
    Headphones,
    Info,
    Layers,
    Library,
    Pause,
    Play,
    RotateCcw,
    Video,
    X,
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";

/* ---------------- fonts & constants ---------------- */

const serif = Cormorant_Garamond({
    subsets: ["latin"],
    weight: ["400", "500", "600"],
    style: ["normal", "italic"],
    display: "swap",
});
const sans = Manrope({
    subsets: ["latin"],
    weight: ["300", "400", "500", "600"],
    display: "swap",
});
const arabic = Noto_Kufi_Arabic({
    subsets: ["arabic"],
    weight: ["300", "400", "500", "600"],
    display: "swap",
});

const EASE = [0.22, 1, 0.36, 1];

const VIDEOS = [
    {
        id: "v1",
        title: "Inside the Hypostyle Hall",
        len: "12:40",
        img: "/musemap/karnak.png",
    },
    {
        id: "v2",
        title: "The Craft of Golden Masks",
        len: "08:15",
        img: "/musemap/mask.png",
    },
    {
        id: "v3",
        title: "Night at Abu Simbel",
        len: "15:02",
        img: "/musemap/closing.png",
    },
    {
        id: "v4",
        title: "Reading Canopic Jars",
        len: "06:30",
        img: "/musemap/canopic.png",
    },
];

/* ---------------- primitives ---------------- */

function GoldRule({ className = "" }) {
    return (
        <motion.span
            aria-hidden="true"
            className={`block h-px origin-left ${className}`}
            style={{
                background: `linear-gradient(90deg, ${C.gold}, transparent)`,
            }}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: EASE }}
        />
    );
}

function Eyebrow({ children, tone = "gold" }) {
    const col = tone === "gold" ? C.gold : C.turquoise;
    return (
        <p
            className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.32em]"
            style={{ color: col }}
        >
            <span
                className="h-px w-8"
                style={{ background: col }}
                aria-hidden="true"
            />
            {children}
        </p>
    );
}

export function Reveal({ children, delay = 0, y = 28, className = "" }) {
    return (
        <motion.div
            className={className}
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, delay }}
        >
            {children}
        </motion.div>
    );
}

function SectionTitle({ eyebrow, title, gold, lead, align = "start", id }) {
    return (
        <div
            className={
                align === "center"
                    ? "mx-auto max-w-3xl text-center"
                    : "max-w-3xl"
            }
        >
            <Reveal>
                <div
                    className={align === "center" ? "flex justify-center" : ""}
                >
                    <Eyebrow>{eyebrow}</Eyebrow>
                </div>
            </Reveal>
            <Reveal delay={0.08}>
                <h2
                    id={id}
                    className="mm-serif mt-5 text-balance text-4xl leading-[1.02] md:text-6xl"
                    style={{ color: C.ivory }}
                >
                    {title}{" "}
                    {gold && (
                        <em
                            className="not-italic"
                            style={{ color: C.champagne }}
                        >
                            {gold}
                        </em>
                    )}
                </h2>
            </Reveal>
            {lead && (
                <Reveal delay={0.16}>
                    <p
                        className={`mt-6 max-w-xl text-pretty text-base leading-relaxed ${align === "center" ? "mx-auto" : ""}`}
                        style={{ color: C.gray }}
                    >
                        {lead}
                    </p>
                </Reveal>
            )}
        </div>
    );
}

function PrototypeTag({ children = "Illustrative prototype content" }) {
    return (
        <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.18em]"
            style={{ borderColor: `${C.bronze}aa`, color: C.gray }}
        >
            <Info className="h-3 w-3" aria-hidden="true" />
            {children}
        </span>
    );
}

function GoldButton({
    children,
    href,
    onClick,
    variant = "solid",
    className = "",
}) {
    const Comp = href ? "a" : "button";
    const solid = variant === "solid";
    return (
        <Comp
            href={href}
            onClick={onClick}
            type={href ? undefined : "button"}
            className={`group inline-flex cursor-pointer items-center justify-center gap-3 rounded-full px-6 py-3.5 text-sm font-medium tracking-wide transition-all duration-500 hover:shadow-[0_10px_40px_-10px_rgba(224,189,134,0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 ${className}`}
            style={
                solid
                    ? {
                          background: `linear-gradient(135deg, ${C.champagne}, ${C.gold} 55%, #9c7a48)`,
                          color: C.black,
                          outlineColor: C.champagne,
                      }
                    : {
                          border: `1px solid ${C.gold}88`,
                          color: C.ivory,
                          outlineColor: C.champagne,
                      }
            }
        >
            {children}
            <ArrowRight
                className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                aria-hidden="true"
            />
        </Comp>
    );
}

/* ---------------- 3D (procedural, no external assets) ---------------- */

function Obelisk() {
    return (
        <group position={[0, -1.6, 0]}>
            <mesh position={[0, 0.12, 0]}>
                <boxGeometry args={[1.5, 0.24, 1.5]} />
                <meshStandardMaterial
                    color="#2a241c"
                    roughness={0.85}
                    metalness={0.1}
                />
            </mesh>
            <mesh position={[0, 1.65, 0]} rotation={[0, Math.PI / 4, 0]}>
                <cylinderGeometry args={[0.24, 0.36, 2.8, 4, 1]} />
                <meshStandardMaterial
                    color="#7a6548"
                    roughness={0.78}
                    metalness={0.15}
                    flatShading
                />
            </mesh>
            <mesh position={[0, 3.27, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[0.24, 0.45, 4]} />
                <meshStandardMaterial
                    color={C.champagne}
                    metalness={0.95}
                    roughness={0.2}
                    emissive="#4a3414"
                    emissiveIntensity={0.4}
                    flatShading
                />
            </mesh>
            {[0.8, 1.3, 1.8, 2.3].map((y) => {
                const r = 0.36 - ((y - 0.25) / 2.8) * 0.12 + 0.008;
                return (
                    <mesh
                        key={y}
                        position={[0, y, 0]}
                        rotation={[0, Math.PI / 4, 0]}
                    >
                        <cylinderGeometry args={[r, r, 0.02, 4]} />
                        <meshStandardMaterial
                            color={C.gold}
                            metalness={0.9}
                            roughness={0.3}
                        />
                    </mesh>
                );
            })}
        </group>
    );
}

function SceneLights() {
    return (
        <>
            <ambientLight intensity={0.25} />
            <directionalLight
                position={[4, 5, 3]}
                intensity={2.4}
                color={C.champagne}
            />
            <directionalLight
                position={[-5, 2, -2]}
                intensity={0.8}
                color="#ffffff"
            />
            <pointLight
                position={[-2, -1, 2]}
                intensity={6}
                color={C.turquoise}
                distance={8}
            />
        </>
    );
}

function LazyCanvas({
    children,
    className = "",
    camera = { position: [0, 0, 6], fov: 40 },
    label,
}) {
    const wrap = useRef(null);
    const inView = useInView(wrap, { margin: "200px" });
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        if (inView) setMounted(true);
    }, [inView]);
    return (
        <div
            ref={wrap}
            className={className}
            role={label ? "img" : undefined}
            aria-label={label}
        >
            {mounted && (
                <Canvas
                    dpr={[1, 1.6]}
                    camera={camera}
                    gl={{
                        antialias: true,
                        alpha: true,
                        powerPreference: "high-performance",
                    }}
                    frameloop={inView ? "always" : "never"}
                >
                    {children}
                </Canvas>
            )}
        </div>
    );
}

/* ---------------- Education ---------------- */

function Quiz() {
    const locale = useLocale();
    const t = useTranslations("EducationSection");
    const isAr = locale === "ar";

    const [step, setStep] = useState(0);
    const [picked, setPicked] = useState(null);
    const [score, setScore] = useState(0);

    const done = step >= QUIZ.length;
    const rawCur = QUIZ[step];

    const cur = rawCur
        ? {
              q: isAr ? rawCur.q_ar : rawCur.q_en,
              options: isAr ? rawCur.options_ar : rawCur.options_en,
              note: isAr ? rawCur.note_ar : rawCur.note_en,
              answer: rawCur.answer,
          }
        : null;

    const choose = (i) => {
        if (picked !== null) return;
        setPicked(i);
        if (i === cur.answer) setScore((s) => s + 1);
    };

    const next = () => {
        setPicked(null);
        setStep((s) => s + 1);
    };

    const restart = () => {
        setStep(0);
        setPicked(null);
        setScore(0);
    };

    return (
        <div
            id="learning-hub"
            className="scroll-mt-28 rounded-[26px] border p-6 md:p-8"
            dir={isAr ? "rtl" : "ltr"}
            style={{
                borderColor: `${C.turquoise}55`,
                background:
                    "linear-gradient(160deg, rgba(22,166,160,0.08), rgba(16,20,18,0.9))",
            }}
        >
            <div className="flex items-center justify-between">
                <p
                    className="flex items-center gap-2 text-[10px] uppercase tracking-[0.26em]"
                    style={{ color: C.turquoise }}
                >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />{" "}
                    {t("quizPreview")}
                </p>
                <p className="text-xs" style={{ color: C.gray }}>
                    {done ? t("complete") : `${step + 1} / ${QUIZ.length}`}
                </p>
            </div>
            <div
                className="mt-3 h-px w-full"
                style={{ background: `${C.bronze}55` }}
            >
                <motion.div
                    className="h-px"
                    animate={{
                        width: `${(Math.min(step, QUIZ.length) / QUIZ.length) * 100}%`,
                    }}
                    style={{ background: C.champagne }}
                />
            </div>
            <AnimatePresence mode="wait">
                {done ? (
                    <motion.div
                        key="done"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="py-8 text-center"
                    >
                        <p
                            className="mm-serif text-5xl"
                            style={{ color: C.champagne }}
                        >
                            {score}/{QUIZ.length}
                        </p>
                        <p className="mt-2 text-sm" style={{ color: C.gray }}>
                            {t("completionMessage")}
                        </p>
                        <button
                            type="button"
                            onClick={restart}
                            className="mt-5 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs"
                            style={{ borderColor: C.gold, color: C.ivory }}
                        >
                            <RotateCcw
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                            />{" "}
                            {t("tryAgain")}
                        </button>
                    </motion.div>
                ) : (
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -16 }}
                    >
                        <p
                            className="mm-serif mt-6 text-2xl leading-snug"
                            style={{ color: C.ivory }}
                        >
                            {cur.q}
                        </p>
                        <div
                            className="mt-5 grid gap-2"
                            role="group"
                            aria-label="Answer options"
                        >
                            {cur.options.map((o, i) => {
                                const isRight =
                                    picked !== null && i === cur.answer;
                                const isWrong =
                                    picked === i && i !== cur.answer;
                                return (
                                    <button
                                        key={o}
                                        type="button"
                                        onClick={() => choose(i)}
                                        disabled={picked !== null}
                                        className="flex items-center justify-between rounded-xl border px-4 py-3 text-start text-sm transition-colors enabled:hover:border-[#C5A06A]"
                                        style={{
                                            borderColor: isRight
                                                ? C.turquoise
                                                : isWrong
                                                  ? "#a0533f"
                                                  : `${C.bronze}88`,
                                            background: isRight
                                                ? "rgba(22,166,160,0.12)"
                                                : "transparent",
                                            color: C.ivory,
                                        }}
                                    >
                                        <span>{o}</span>
                                        {isRight && (
                                            <Check
                                                className="h-4 w-4 shrink-0"
                                                style={{ color: C.turquoise }}
                                                aria-label="Correct"
                                            />
                                        )}
                                        {isWrong && (
                                            <X
                                                className="h-4 w-4 shrink-0"
                                                style={{ color: "#d0806a" }}
                                                aria-label="Incorrect"
                                            />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                        {picked !== null && (
                            <motion.div
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-4 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end"
                                aria-live="polite"
                            >
                                <p
                                    className="text-xs leading-relaxed"
                                    style={{ color: C.gray }}
                                >
                                    {cur.note}
                                </p>
                                <button
                                    type="button"
                                    onClick={next}
                                    className="shrink-0 rounded-full px-4 py-2 text-xs font-medium"
                                    style={{
                                        background: C.gold,
                                        color: C.black,
                                    }}
                                >
                                    {step === QUIZ.length - 1
                                        ? t("finish")
                                        : t("next")}
                                </button>
                            </motion.div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export function EducationSection() {
    const tr = useTranslations("EducationSection");
    const ref = useRef(null);

    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end start"],
    });

    const imgY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

    return (
        <section
            id="education"
            ref={ref}
            className="relative scroll-mt-20 py-28 md:py-36"
            aria-labelledby="edu-title"
        >
            <div className="mx-auto max-w-360 px-5 md:px-10">
                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="relative lg:col-span-7">
                        <Reveal className="h-full">
                            <div
                                className="relative h-120 overflow-hidden rounded-[28px] border lg:sticky lg:top-28 lg:h-180"
                                style={{ borderColor: `${C.bronze}66` }}
                            >
                                <motion.img
                                    style={{ y: imgY }}
                                    src="/musemap/education.png"
                                    alt={tr("imgAlt")}
                                    className="absolute inset-x-0 top-[-8%] h-[116%] w-full object-cover"
                                />
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        background:
                                            "linear-gradient(to top, rgba(5,7,7,0.95) 5%, transparent 55%), linear-gradient(to right, rgba(5,7,7,0.5), transparent 50%)",
                                    }}
                                />
                                <div className="absolute inset-x-0 bottom-0 p-7 md:p-12">
                                    <Eyebrow tone="turquoise">
                                        {tr("eyebrow")}
                                    </Eyebrow>
                                    <h2
                                        id="edu-title"
                                        className="mm-serif mt-5 max-w-xl text-balance text-4xl leading-none md:text-6xl"
                                        style={{ color: C.ivory }}
                                    >
                                        {tr("titlePart1")}{" "}
                                        <em style={{ color: C.champagne }}>
                                            {tr("titleEmphasized")}
                                        </em>
                                    </h2>
                                    <div className="mt-8">
                                        <Link href="/museum-education">
                                            <GoldButton>
                                                {tr("buttonText")}
                                            </GoldButton>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </Reveal>
                    </div>

                    <div className="flex flex-col gap-6 lg:col-span-5">
                        {/* Card A - Young Explorers */}
                        <Reveal delay={0.1}>
                            <div
                                className="relative overflow-hidden rounded-[26px] border p-7"
                                style={{
                                    borderColor: `${C.gold}55`,
                                    background: C.charcoal,
                                }}
                            >
                                <p
                                    className="text-[10px] uppercase tracking-[0.26em]"
                                    style={{ color: C.gold }}
                                >
                                    A
                                </p>
                                <Baby
                                    className="mt-3 h-7 w-7"
                                    style={{ color: C.champagne }}
                                    aria-hidden="true"
                                />
                                <h3
                                    className="mm-serif mt-4 text-3xl"
                                    style={{ color: C.ivory }}
                                >
                                    {tr("cardA.title")}
                                </h3>
                                <p
                                    className="mt-2 text-sm leading-relaxed"
                                    style={{ color: C.gray }}
                                >
                                    {tr("cardA.desc")}
                                </p>
                                <div
                                    className="mt-5 flex gap-2"
                                    aria-hidden="true"
                                >
                                    {["𓂀", "𓋹", "𓆣", "𓇳", "𓃭"].map((g, i) => (
                                        <motion.span
                                            key={g}
                                            whileHover={{ y: -6, rotate: -6 }}
                                            className="grid h-12 w-12 place-items-center rounded-xl border text-2xl"
                                            style={{
                                                borderColor: `${C.bronze}88`,
                                                color:
                                                    i % 2
                                                        ? C.turquoise
                                                        : C.champagne,
                                            }}
                                        >
                                            {g}
                                        </motion.span>
                                    ))}
                                </div>
                            </div>
                        </Reveal>

                        <div className="grid gap-6 sm:grid-cols-2">
                            {/* Card B - University & Research */}
                            <Reveal delay={0.2}>
                                <div
                                    className="h-full rounded-[26px] border p-6"
                                    style={{ borderColor: `${C.bronze}66` }}
                                >
                                    <p
                                        className="text-[10px] uppercase tracking-[0.26em]"
                                        style={{ color: C.gold }}
                                    >
                                        B
                                    </p>
                                    <Library
                                        className="mt-3 h-6 w-6"
                                        style={{ color: C.gold }}
                                        aria-hidden="true"
                                    />
                                    <h3
                                        className="mm-serif mt-4 text-2xl"
                                        style={{ color: C.ivory }}
                                    >
                                        {tr("cardB.title")}
                                    </h3>
                                    <p
                                        className="mt-2 text-sm leading-relaxed"
                                        style={{ color: C.gray }}
                                    >
                                        {tr("cardB.desc")}
                                    </p>
                                </div>
                            </Reveal>

                            {/* Card C - Inclusive Experiences */}
                            <Reveal delay={0.3}>
                                <div
                                    className="h-full rounded-[26px] p-6"
                                    style={{
                                        background: `linear-gradient(160deg, ${C.champagne}, ${C.gold} 60%, #8a6b40)`,
                                    }}
                                >
                                    <p
                                        className="text-[10px] uppercase tracking-[0.26em]"
                                        style={{ color: "#3a2b18" }}
                                    >
                                        C
                                    </p>
                                    <Accessibility
                                        className="mt-3 h-6 w-6"
                                        style={{ color: C.black }}
                                        aria-hidden="true"
                                    />
                                    <h3
                                        className="mm-serif mt-4 text-2xl"
                                        style={{ color: C.black }}
                                    >
                                        {tr("cardC.title")}
                                    </h3>
                                    <p
                                        className="mt-2 text-sm leading-relaxed"
                                        style={{ color: "#2a2016" }}
                                    >
                                        {tr("cardC.desc")}
                                    </p>
                                </div>
                            </Reveal>
                        </div>

                        <Reveal delay={0.35}>
                            <Quiz />
                        </Reveal>
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ---------------- Immersive Digital Culture ---------------- */

function VirtualMuseum() {
    const [inside, setInside] = useState(false);
    const reduce = useReducedMotion();
    return (
        <div
            className="relative h-140 overflow-hidden rounded-[28px] border md:h-170"
            style={{ borderColor: `${C.bronze}66` }}
        >
            <motion.img
                src="/musemap/corridor.png"
                alt="A long museum corridor lined with pharaoh statues leading to a glowing turquoise portal"
                className="absolute inset-0 h-full w-full object-cover"
                animate={{
                    scale: inside ? 2.1 : 1,
                    filter: inside
                        ? "brightness(0.3) blur(3px)"
                        : "brightness(1) blur(0px)",
                }}
                transition={{ duration: reduce ? 0 : 1.8, ease: EASE }}
            />
            <div
                className="absolute inset-0"
                style={{
                    background:
                        "radial-gradient(ellipse at center, transparent 30%, rgba(5,7,7,0.85) 85%)",
                }}
            />
            <AnimatePresence mode="wait">
                {!inside ? (
                    <motion.div
                        key="out"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 flex flex-col justify-between p-7 md:p-12"
                    >
                        <div>
                            <p
                                className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em]"
                                style={{ color: C.turquoise }}
                            >
                                <Layers
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                />{" "}
                                Virtual Museums
                            </p>
                            <h3
                                className="mm-serif mt-4 max-w-md text-5xl leading-[0.95] md:text-6xl"
                                style={{ color: C.ivory }}
                            >
                                Walk the{" "}
                                <em style={{ color: C.champagne }}>halls</em>{" "}
                                from anywhere.
                            </h3>
                        </div>
                        <div className="flex flex-wrap items-end justify-between gap-6">
                            <p
                                className="max-w-sm text-sm leading-relaxed"
                                style={{ color: C.ivory }}
                            >
                                Dimensional galleries with rotatable artifacts,
                                spatial audio and curator notes.
                            </p>
                            <GoldButton onClick={() => setInside(true)}>
                                Step Inside
                            </GoldButton>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="in"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: reduce ? 0 : 0.9 }}
                        className="absolute inset-0 flex flex-col"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3 p-6">
                            <PrototypeTag>
                                3D prototype · drag to rotate
                            </PrototypeTag>
                            <button
                                type="button"
                                onClick={() => setInside(false)}
                                className="flex items-center gap-2 rounded-full border px-4 py-2 text-xs"
                                style={{
                                    borderColor: C.gold,
                                    color: C.ivory,
                                    background: "rgba(5,7,7,0.6)",
                                }}
                            >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />{" "}
                                Exit gallery
                            </button>
                        </div>
                        <div className="relative flex-1">
                            <LazyCanvas
                                className="absolute inset-0 cursor-grab active:cursor-grabbing"
                                camera={{ position: [3.4, 1.4, 5.6], fov: 40 }}
                                label="Interactive 3D obelisk with a golden pyramidion"
                            >
                                <SceneLights />
                                <Obelisk />
                                <Sparkles
                                    count={50}
                                    scale={6}
                                    size={2}
                                    speed={0.25}
                                    color={C.champagne}
                                />
                                <OrbitControls
                                    enablePan={false}
                                    enableZoom={false}
                                    autoRotate={!reduce}
                                    autoRotateSpeed={0.8}
                                    minPolarAngle={Math.PI / 3}
                                    maxPolarAngle={Math.PI / 1.8}
                                />
                            </LazyCanvas>
                        </div>
                        <div className="p-6 text-center">
                            <p
                                className="mm-serif text-2xl"
                                style={{ color: C.ivory }}
                            >
                                Granite Obelisk ·{" "}
                                <span style={{ color: C.champagne }}>
                                    Gilded Pyramidion
                                </span>
                            </p>
                            <p
                                className="mt-1 text-xs"
                                style={{ color: C.gray }}
                            >
                                Procedural 3D study — scanned museum models will
                                replace it in the full platform.
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function VideoGallery() {
    const [cur, setCur] = useState(VIDEOS[0]);
    const [notice, setNotice] = useState(false);
    return (
        <div
            className="flex h-full flex-col gap-4 rounded-[28px] border p-5"
            style={{ borderColor: `${C.bronze}66`, background: C.charcoal }}
        >
            <div className="flex items-center justify-between">
                <p
                    className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em]"
                    style={{ color: C.gold }}
                >
                    <Video className="h-3.5 w-3.5" aria-hidden="true" />{" "}
                    Educational Videos
                </p>
                <PrototypeTag>Previews</PrototypeTag>
            </div>
            <div className="relative aspect-video overflow-hidden rounded-2xl">
                <AnimatePresence mode="wait">
                    <motion.img
                        key={cur.id}
                        src={cur.img}
                        alt={`Thumbnail for ${cur.title}`}
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6 }}
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                </AnimatePresence>
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            "linear-gradient(to top, rgba(5,7,7,0.9), transparent 60%)",
                    }}
                />
                <div className="absolute inset-0 grid place-items-center">
                    <button
                        type="button"
                        onClick={() => setNotice(true)}
                        className="grid h-16 w-16 place-items-center rounded-full border backdrop-blur transition-transform hover:scale-110"
                        style={{
                            borderColor: C.champagne,
                            background: "rgba(5,7,7,0.4)",
                        }}
                        aria-label={`Play ${cur.title}`}
                    >
                        <Play
                            className="ms-1 h-6 w-6"
                            style={{ color: C.champagne }}
                        />
                    </button>
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
                    <p className="mm-serif text-2xl" style={{ color: C.ivory }}>
                        {cur.title}
                    </p>
                    <span className="text-xs" style={{ color: C.gray }}>
                        {cur.len}
                    </span>
                </div>
                <AnimatePresence>
                    {notice && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 grid place-items-center p-6 text-center"
                            style={{ background: "rgba(5,7,7,0.88)" }}
                            role="status"
                        >
                            <div>
                                <p
                                    className="mm-serif text-2xl"
                                    style={{ color: C.champagne }}
                                >
                                    Coming soon
                                </p>
                                <p
                                    className="mt-2 text-xs"
                                    style={{ color: C.gray }}
                                >
                                    This film is a preview card. Videos will be
                                    published with the full platform.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setNotice(false)}
                                    className="mt-4 rounded-full border px-4 py-1.5 text-xs"
                                    style={{
                                        borderColor: C.gold,
                                        color: C.ivory,
                                    }}
                                >
                                    Close
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            <div className="grid grid-cols-4 gap-3">
                {VIDEOS.map((v) => (
                    <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                            setCur(v);
                            setNotice(false);
                        }}
                        aria-pressed={cur.id === v.id}
                        aria-label={v.title}
                        className="relative aspect-4/3 overflow-hidden rounded-xl border-2 transition-all hover:opacity-100"
                        style={{
                            borderColor:
                                cur.id === v.id ? C.gold : "transparent",
                            opacity: cur.id === v.id ? 1 : 0.55,
                        }}
                    >
                        <img
                            src={v.img}
                            alt=""
                            className="h-full w-full object-cover"
                        />
                    </button>
                ))}
            </div>
        </div>
    );
}

function PodcastPlayer() {
    const [isMounted, setIsMounted] = useState(false);
    const [playing, setPlaying] = useState(false);
    const [elapsed, setElapsed] = useState(0);
    const audio = useRef(null);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Rounded to keep server and client markup identical (no hydration mismatch)
    const bars = useMemo(
        () =>
            Array.from({ length: 48 }, (_, i) =>
                (
                    0.25 +
                    Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 0.75
                ).toFixed(2),
            ),
        [],
    );

    const stop = useCallback(() => {
        const a = audio.current;
        if (a) {
            a.gain.gain.setTargetAtTime(0, a.ctx.currentTime, 0.3);
            const ctx = a.ctx;
            setTimeout(() => ctx.close(), 800);
            audio.current = null;
        }
        setPlaying(false);
    }, []);

    const toggle = () => {
        if (playing) return stop();
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        const ctx = new Ctx();
        const gain = ctx.createGain();
        gain.gain.value = 0;
        gain.connect(ctx.destination);
        [110, 164.81, 220.5].forEach((f, i) => {
            const o = ctx.createOscillator();
            o.type = i === 2 ? "triangle" : "sine";
            o.frequency.value = f;
            const g = ctx.createGain();
            g.gain.value = i === 2 ? 0.08 : 0.25;
            const lfo = ctx.createOscillator();
            lfo.frequency.value = 0.1 + i * 0.07;
            const lg = ctx.createGain();
            lg.gain.value = 0.12;
            lfo.connect(lg).connect(g.gain);
            o.connect(g).connect(gain);
            o.start();
            lfo.start();
        });
        gain.gain.setTargetAtTime(0.06, ctx.currentTime, 0.8);
        audio.current = { ctx, gain };
        setPlaying(true);
    };

    useEffect(() => {
        if (!playing) return;
        const iv = setInterval(() => setElapsed((e) => (e + 1) % 60), 1000);
        return () => clearInterval(iv);
    }, [playing]);

    useEffect(() => () => stop(), [stop]);

    const shellStyle = {
        borderColor: `${C.gold}44`,
        background: `radial-gradient(80% 80% at 100% 0%, rgba(22,166,160,0.1), transparent), ${C.black}`,
    };

    // Static shell during SSR to avoid hydration mismatch
    if (!isMounted) {
        return (
            <div
                className="flex h-full flex-col justify-between gap-6 rounded-[28px] border p-6"
                style={shellStyle}
            >
                <div className="h-24" />
            </div>
        );
    }

    const progress = elapsed / 60;
    return (
        <div
            className="flex h-full flex-col justify-between gap-6 rounded-[28px] border p-6"
            style={shellStyle}
        >
            <p
                className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em]"
                style={{ color: C.gold }}
            >
                <Headphones className="h-3.5 w-3.5" aria-hidden="true" />{" "}
                Cultural Podcasts
            </p>
            <div className="flex items-center gap-5">
                <div
                    className="relative h-24 w-24 shrink-0 overflow-hidden transition-[border-radius] duration-700"
                    style={{ borderRadius: playing ? "9999px" : "1rem" }}
                >
                    <img
                        src="/musemap/scarab.png"
                        alt="Episode artwork: a golden winged scarab"
                        className={`h-full w-full object-cover ${playing ? "mm-spin-slow" : ""}`}
                    />
                </div>
                <div>
                    <p
                        className="text-[10px] uppercase tracking-[0.24em]"
                        style={{ color: C.turquoise }}
                    >
                        Episode 01
                    </p>
                    <p
                        className="mm-serif mt-1 text-2xl leading-tight"
                        style={{ color: C.ivory }}
                    >
                        Voices of the Scarab
                    </p>
                    <p className="mt-1 text-xs" style={{ color: C.gray }}>
                        Symbols of rebirth in Egyptian art
                    </p>
                </div>
            </div>
            <div className="flex h-16 items-center gap-0.75" aria-hidden="true">
                {bars.map((h, i) => (
                    <span
                        key={i}
                        className={`mm-wave flex-1 rounded-full ${playing ? "" : "mm-wave-paused"}`}
                        style={{
                            height: `${h * 100}%`,
                            background:
                                i / bars.length < progress
                                    ? C.champagne
                                    : `${C.bronze}aa`,
                            animationDelay: `${(i % 12) * 0.08}s`,
                        }}
                    />
                ))}
            </div>
            <div className="flex items-center gap-4">
                <button
                    type="button"
                    onClick={toggle}
                    className="grid h-12 w-12 place-items-center rounded-full transition-transform hover:scale-105"
                    style={{
                        background: `linear-gradient(135deg, ${C.champagne}, ${C.gold})`,
                    }}
                    aria-label={
                        playing
                            ? "Pause ambient preview"
                            : "Play ambient preview"
                    }
                >
                    {playing ? (
                        <Pause className="h-5 w-5" style={{ color: C.black }} />
                    ) : (
                        <Play
                            className="ms-0.5 h-5 w-5"
                            style={{ color: C.black }}
                        />
                    )}
                </button>
                <div className="flex-1">
                    <p className="text-xs" style={{ color: C.ivory }}>
                        0:{String(elapsed).padStart(2, "0")}{" "}
                        <span style={{ color: C.gray }}>/ 1:00</span>
                    </p>
                    <p className="text-[11px]" style={{ color: C.gray }}>
                        Synthesized ambient sample — episodes coming soon
                    </p>
                </div>
            </div>
        </div>
    );
}

function CultureSection() {
    return (
        <section
            id="culture"
            className="relative scroll-mt-20 py-28 md:py-36"
            aria-labelledby="culture-title"
        >
            <div className="mx-auto max-w-360 px-5 md:px-10">
                <SectionTitle
                    id="culture-title"
                    eyebrow="06 — Immersive Digital Culture"
                    title="Heritage You Can"
                    gold="See, Hear & Enter."
                />
                <div className="mt-16 grid gap-6 lg:grid-cols-12">
                    <Reveal className="lg:col-span-7">
                        <VirtualMuseum />
                    </Reveal>
                    <div className="flex flex-col gap-6 lg:col-span-5">
                        <Reveal delay={0.1}>
                            <VideoGallery />
                        </Reveal>
                        <Reveal delay={0.2} className="flex-1">
                            <PodcastPlayer />
                        </Reveal>
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ---------------- Footer ---------------- */

function Footer() {
    const navItems = useTranslations().raw("Nav");

    return (
        <footer
            className="relative border-t"
            style={{ borderColor: `${C.bronze}55`, background: C.black }}
        >
            <svg
                className="pointer-events-none absolute inset-x-0 top-0 h-16 w-full"
                preserveAspectRatio="none"
                viewBox="0 0 1200 60"
                aria-hidden="true"
            >
                <path
                    d="M0 30 C 200 0, 400 60, 600 30 S 1000 0, 1200 30"
                    fill="none"
                    stroke={C.turquoise}
                    strokeOpacity="0.35"
                    strokeWidth="1"
                />
            </svg>
            <div className="mx-auto flex max-w-360 flex-col gap-10 px-5 py-14 md:flex-row md:items-center md:justify-between md:px-10">
                <div className="flex items-center gap-3">
                    <BrandMark className="h-10 w-10" />
                    <div>
                        <p
                            className="mm-serif tracking-[0.24em]"
                            style={{ color: C.champagne }}
                        >
                            MUSEMAP EGYPT
                        </p>
                        <p
                            className="text-[10px] uppercase tracking-[0.36em]"
                            style={{ color: C.gray }}
                        >
                            Egyptian Museums Digital Hub
                        </p>
                    </div>
                </div>
                <nav aria-label="Footer">
                    <ul className="flex flex-wrap gap-x-7 gap-y-3 text-sm">
                        {Array.isArray(navItems) &&
                            navItems.map((item, index) => (
                                <li key={index}>
                                    <Link
                                        href={item.href}
                                        className="transition-colors hover:text-[#E0BD86]"
                                        style={{ color: C.gray }}
                                    >
                                        {item.title}
                                    </Link>
                                </li>
                            ))}
                    </ul>
                </nav>
            </div>
            <div
                className="mx-auto flex max-w-360 flex-col gap-2 border-t px-5 py-6 text-[11px] md:flex-row md:justify-between md:px-10"
                style={{ borderColor: `${C.bronze}33`, color: C.gray }}
            >
                <p>
                    © 2026 MuseMap Egypt · University graduation project
                    prototype
                </p>
            </div>
        </footer>
    );
}

/* ---------------- Root ---------------- */

export default function MuseMapEgypt({ museums, artifacts, homeTrip }) {
    const lang = useLocale();
    const isAr = lang === "ar";
    const [selectedId, setSelectedId] = useState(null);

    useEffect(() => {
        document.documentElement.lang = lang;
        document.documentElement.dir = isAr ? "rtl" : "ltr";
    }, [lang, isAr]);

    const goToDestination = useCallback((id) => {
        setSelectedId(id);
        document.getElementById("map")?.scrollIntoView({ behavior: "smooth" });
    }, []);

    const headingFont = isAr ? arabic.style.fontFamily : serif.style.fontFamily;

    return (
        <div
            dir={isAr ? "rtl" : "ltr"}
            className={`${sans.className} relative min-h-screen overflow-x-clip antialiased selection:bg-[#C5A06A]/30`}
            style={{
                background: C.black,
                color: C.ivory,
                "--mm-serif": headingFont,
                fontFamily: isAr ? arabic.style.fontFamily : undefined,
            }}
        >
            <style>{`
                html { scroll-behavior: smooth; background: ${C.black}; }
                .mm-serif { font-family: var(--mm-serif); font-weight: 400; letter-spacing: -0.01em; }
                .mm-float { animation: mmFloat 7s ease-in-out infinite; }
                @keyframes mmFloat { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
                .mm-spin-slow { animation: mmSpin 90s linear infinite; }
                .mm-spin-origin { transform-origin: 400px 260px; animation: mmSpin 40s linear infinite; }
                @keyframes mmSpin { to { transform: rotate(360deg) } }
                .mm-pulse { transform-box: fill-box; transform-origin: center; animation: mmPulse 2.6s ease-out infinite; }
                @keyframes mmPulse { 0% { transform: scale(.6); opacity: .5 } 100% { transform: scale(2.4); opacity: 0 } }
                .mm-dash { stroke-dasharray: 6 10; animation: mmDash 6s linear infinite; }
                .mm-dash-fast { animation: mmDash 1.6s linear infinite; }
                @keyframes mmDash { to { stroke-dashoffset: -64 } }
                .mm-scroll { animation: mmScroll 2.2s cubic-bezier(.22,1,.36,1) infinite; }
                @keyframes mmScroll { 0% { transform: translateY(-100%) } 100% { transform: translateY(320%) } }
                .mm-beam { background: linear-gradient(180deg, rgba(224,189,134,0.22), rgba(224,189,134,0) 80%); filter: blur(18px); animation: mmBeam 8s ease-in-out infinite; }
                @keyframes mmBeam { 0%,100% { opacity: .5 } 50% { opacity: 1 } }
                .mm-bounce { animation: mmBounce 1s ease-in-out infinite; }
                @keyframes mmBounce { 0%,100% { transform: translateY(0); opacity: .4 } 50% { transform: translateY(-4px); opacity: 1 } }
                .mm-wave { transform-origin: center; animation: mmWave 1.1s ease-in-out infinite; }
                .mm-wave-paused { animation-play-state: paused; }
                @keyframes mmWave { 0%,100% { transform: scaleY(.55) } 50% { transform: scaleY(1) } }
                .mm-scrollbar::-webkit-scrollbar { height: 4px; width: 4px }
                .mm-scrollbar::-webkit-scrollbar-thumb { background: ${C.bronze}; border-radius: 4px }
                .mm-leaflet { background: ${C.black}; }
                .mm-leaflet .leaflet-tile-pane { filter: sepia(.45) saturate(.7) hue-rotate(-8deg) brightness(.95) contrast(1.05); }
                .mm-leaflet .leaflet-control-zoom a { background: ${C.charcoal}; color: ${C.champagne}; border-color: ${C.bronze}; }
                .mm-leaflet .leaflet-control-attribution { background: rgba(5,7,7,.75); color: ${C.gray}; font-size: 10px; }
                .mm-leaflet .leaflet-control-attribution a { color: ${C.gold}; }
                .mm-marker { position: relative; display: grid; place-items: center; width: 30px; height: 30px; }
                .mm-marker i { width: 10px; height: 10px; border-radius: 9999px; background: ${C.champagne}; box-shadow: 0 0 0 4px rgba(224,189,134,.18), 0 0 18px ${C.champagne}; transition: transform .3s; }
                .mm-marker.is-site i { background: ${C.turquoise}; box-shadow: 0 0 0 4px rgba(22,166,160,.2), 0 0 18px ${C.turquoise}; }
                .mm-marker::after { content: ''; position: absolute; inset: 4px; border-radius: 9999px; border: 1px solid ${C.gold}; opacity: 0; transform: scale(.6); transition: all .35s; }
                .mm-marker:hover i, .mm-marker.is-active i { transform: scale(1.35); }
                .mm-marker.is-active::after { opacity: 1; transform: scale(1.3); }
                .mm-tip { background: ${C.charcoal}; color: ${C.ivory}; border: 1px solid ${C.bronze}; border-radius: 9999px; padding: 4px 12px; font-size: 11px; box-shadow: none; }
                .mm-tip::before { display: none; }
                @media (prefers-reduced-motion: reduce) {
                  html { scroll-behavior: auto; }
                  .mm-float, .mm-spin-slow, .mm-spin-origin, .mm-pulse, .mm-dash, .mm-dash-fast, .mm-scroll, .mm-beam, .mm-bounce, .mm-wave { animation: none !important; }
                }
            `}</style>

            <a
                href="#map"
                className="sr-only focus:not-sr-only focus:fixed focus:inset-s-4 focus:top-4 focus:z-60 focus:rounded-full focus:px-4 focus:py-2"
                style={{ background: C.gold, color: C.black }}
            >
                Skip to content
            </a>

            <main>
                <Hero
                    lang={lang}
                    LazyCanvas={LazyCanvas}
                    GoldButton={GoldButton}
                />
                <MapSection
                    SectionTitle={SectionTitle}
                    museums={museums}
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                />
                <GallerySection
                    onDiscover={goToDestination}
                    DESTINATIONS={museums}
                    SectionTitle={SectionTitle}
                    Reveal={Reveal}
                    PrototypeTag={PrototypeTag}
                    GoldButton={GoldButton}
                    GoldRule={GoldRule}
                    artifacts={artifacts}
                />
                <JourneysSection
                    SectionTitle={SectionTitle}
                    Reveal={Reveal}
                    journeys={homeTrip}
                />
                <EducationSection />
                <CultureSection />
                <Closing
                    Eyebrow={Eyebrow}
                    Reveal={Reveal}
                    GoldButton={GoldButton}
                />
            </main>
            <Footer />
        </div>
    );
}
