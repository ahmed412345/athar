"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { Amiri, IBM_Plex_Sans_Arabic } from "next/font/google";
import {
    AnimatePresence,
    MotionConfig,
    motion,
    useReducedMotion,
} from "framer-motion";
import {
    ArrowLeft,
    Award,
    BookOpen,
    Check,
    ChevronLeft,
    ChevronRight,
    CircleHelp,
    Coins,
    Compass,
    Eye,
    FlipHorizontal,
    Hand,
    Hourglass,
    Info,
    Landmark,
    Lightbulb,
    Minus,
    Move,
    Network,
    Plus,
    RefreshCw,
    RotateCcw,
    ScanSearch,
    Search,
    Sparkles,
    X,
    ZoomIn,
    ZoomOut,
} from "lucide-react";
import { C } from "@/lib/colors";

/* ------------------------------------------------------------------ */
/* Design tokens — shared with PAGE 02 "One Coin, Seven Worlds"        */
/* ------------------------------------------------------------------ */

const displayFont = Amiri({
    subsets: ["arabic", "latin"],
    weight: ["400", "700"],
    variable: "--font-mm-display",
    display: "swap",
});

const bodyFont = IBM_Plex_Sans_Arabic({
    subsets: ["arabic", "latin"],
    weight: ["300", "400", "500", "600"],
    variable: "--font-mm-body",
    display: "swap",
});

const EASE = [0.22, 1, 0.36, 1];

const ASSETS = {
    front: "/coin-front.png",
    reverse: "/coin-reverse.png",
    inscription: "/coin-closeup-inscription.png",
    edge: "/coin-closeup-edge.png",
    portrait: "/coin-closeup-portrait.png",
    hall: "/museum-hall.png",
    value: "/portal-value.png",
    time: "/portal-time.png",
    future: "/portal-future.png",
};

const DEMO_LABEL = "عملة توضيحية لأغراض التعلم";

/* The source photographs include a dark margin around the coin; this scale crops it to the disc. */
const DISC_SCALE = 1.16;

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

const STAGES = [
    { num: "01", title: "لاحظ", full: "لاحظ القطعة", icon: Eye },
    { num: "02", title: "استكشف", full: "استكشف الأدلة", icon: ScanSearch },
    { num: "03", title: "حلّل", full: "حلّل القصة", icon: Network },
    { num: "04", title: "اكتشف", full: "اكتشف وتعلّم", icon: Lightbulb },
];

const PRINCIPLES = [
    {
        icon: Eye,
        title: "الملاحظة والاستكشاف",
        text: "ننظر ببطء ونسأل قبل أن نحكم؛ فكل تفصيلة صغيرة قد تكون بداية سؤال كبير.",
    },
    {
        icon: Network,
        title: "التحليل وربط الأدلة",
        text: "نجمع ما نراه، ونربطه بما نعرفه، ونفرّق بوضوح بين الدليل والاستنتاج.",
    },
    {
        icon: Hand,
        title: "التعلم بالتجربة والمشاركة",
        text: "نتعلم حين نجرّب بأنفسنا، ونناقش ما توصلنا إليه مع الآخرين.",
    },
];

const HOTSPOTS = [
    {
        id: "obverse",
        label: "الوجه الأمامي",
        side: "front",
        x: 63,
        y: 45,
        r: 24,
        image: ASSETS.portrait,
        text: "يحمل الوجه الأمامي صورة جانبية بارزة لرجل ملتحٍ يرتدي تاجًا مشعًا. وجود صورة شخصية على عملة كثيرًا ما يرتبط بالجهة التي أصدرتها، لكن الصورة وحدها لا تحدد هوية صاحبها.",
    },
    {
        id: "reverse",
        label: "الوجه الخلفي",
        side: "reverse",
        x: 52,
        y: 50,
        r: 30,
        image: ASSETS.reverse,
        text: "يظهر على الوجه الخلفي شخص واقف يحمل ميزانًا وعصا، مع نجمة وإكليل. الرموز على الظهر غالبًا ما تحمل فكرة أو رسالة أرادت الجهة المُصدرة نشرها بين الناس.",
    },
    {
        id: "relief",
        label: "النقوش",
        side: "front",
        x: 40,
        y: 29,
        r: 13,
        image: ASSETS.portrait,
        text: "النقوش البارزة — مثل أشعة التاج وتفاصيل الشعر والثوب — تنتج عادة عن ضرب المعدن بقالب محفور. عمق البروز ودقته يكشفان مهارة صانع القالب.",
    },
    {
        id: "inscription",
        label: "الكتابات",
        side: "front",
        x: 51,
        y: 14,
        r: 12,
        image: ASSETS.inscription,
        text: "تدور حول الحافة كتابة بحروف لاتينية بارزة. قراءة الكتابات ومقارنتها بالمراجع المتخصصة خطوة أساسية لتحديد الجهة المُصدرة — ولا نعتمد هنا على قراءة نهائية.",
    },
    {
        id: "edge",
        label: "الحواف",
        side: "front",
        x: 6,
        y: 62,
        r: 11,
        image: ASSETS.edge,
        text: "الحافة غير منتظمة تمامًا وعليها آثار تآكل. شكل الحافة قد يشير إلى طريقة الصنع أو إلى الاستخدام الطويل، لكنه يحتاج إلى فحص مباشر للقطعة.",
    },
    {
        id: "patina",
        label: "اللون والملمس الظاهري",
        side: "front",
        x: 79,
        y: 62,
        r: 13,
        image: ASSETS.inscription,
        text: "تظهر بقع خضراء مائلة إلى الفيروزي في التجاويف، وتباين بين الأجزاء البارزة الفاتحة والعميقة الداكنة. هذا اللون الظاهري يرتبط عادة بتفاعل السطح مع البيئة، لكنه لا يثبت وحده نوع المعدن أو عمر القطعة.",
    },
];

const OBSERVATIONS = [
    {
        id: "writing",
        text: "وجود كتابات ونقوش دائرية.",
        feedback:
            "ملاحظة دقيقة. الكتابات الدائرية حول الحافة من أهم مفاتيح القراءة، لأنها قد تحمل اسمًا أو لقبًا أو عبارة.",
    },
    {
        id: "image",
        text: "وجود صورة أو رمز بارز.",
        feedback:
            "صحيح. الصورة البارزة على الوجه، والشخص الواقف على الظهر، يدعوانا إلى السؤال: من أراد أن يُرى، ولماذا؟",
    },
    {
        id: "color",
        text: "وجود اختلافات في اللون والملمس.",
        feedback:
            "انتباه جميل. التباين في اللون والملمس جزء من قصة القطعة، لكنه ملاحظة ظاهرية وليس تحليلًا للمعدن.",
    },
    {
        id: "edges",
        text: "وجود تفاصيل على الحواف.",
        feedback:
            "ملاحظة مهمة. الإطار المنقّط والتآكل على الحافة يخبراننا شيئًا عن الصنع والاستخدام.",
    },
];

const EVIDENCE = [
    {
        id: "inscriptions",
        title: "النقوش والكتابات",
        icon: BookOpen,
        image: ASSETS.inscription,
        tags: ["اللغة", "السلطة السياسية"],
        observe: [
            "حروف لاتينية بارزة تدور حول الحافة على الوجهين.",
            "بعض الحروف متآكلة أو غير واضحة القراءة.",
        ],
        interpret: [
            "قد تحمل الكتابة اسم الجهة المُصدرة أو ألقابها أو شعارًا.",
            "اللغة المستخدمة قد تدل على المحيط الثقافي أو الإداري الذي تداول العملة.",
        ],
        caution:
            "القراءة النهائية تحتاج إلى متخصص ومقارنة بالفهارس — لا نعتمد على قراءة تقريبية.",
    },
    {
        id: "symbols",
        title: "الصور والرموز",
        icon: Sparkles,
        image: ASSETS.portrait,
        tags: ["الأعراف الفنية", "السلطة السياسية"],
        observe: [
            "صورة جانبية لرجل ملتحٍ يرتدي تاجًا مشعًا.",
            "على الظهر شخص واقف يحمل ميزانًا وعصا.",
        ],
        interpret: [
            "الصورة الشخصية قد تعبّر عن السلطة التي أصدرت العملة.",
            "الميزان رمز شائع للعدل والإنصاف، وقد يحمل رسالة موجّهة إلى الناس.",
        ],
        caution:
            "الرمز لا يحمل معنى واحدًا ثابتًا؛ يتغير معناه بحسب الثقافة والعصر.",
    },
    {
        id: "metal",
        title: "المعدن والخصائص الظاهرية",
        icon: Coins,
        image: ASSETS.edge,
        tags: ["النظام الاقتصادي"],
        observe: [
            "لون بني داكن مع بقع خضراء فيروزية في التجاويف.",
            "آثار تآكل على الأجزاء البارزة وعلى الحافة.",
        ],
        interpret: [
            "قد يوحي اللون بسبيكة تحتوي على النحاس.",
            "التآكل قد يدل على تداول طويل أو على ظروف حفظ ودفن.",
        ],
        caution:
            "المظهر لا يثبت تركيب المعدن ولا الأصالة ولا التاريخ؛ يلزم الوزن والقياس والتحليل المعملي.",
    },
    {
        id: "context",
        title: "السياق التاريخي",
        icon: Landmark,
        image: ASSETS.reverse,
        tags: ["السياق التاريخي", "التبادل"],
        observe: [
            "لا تتوفر معلومات موثقة عن مكان العثور على القطعة أو مسار وصولها.",
            "يشبه تصميمها أنماطًا معروفة من العملات القديمة.",
        ],
        interpret: [
            "مكان العثور، والقطع المصاحبة، وسجلات المتحف هي ما يربط العملة بعصرها الحقيقي.",
        ],
        caution:
            "التشابه في الأسلوب لا يكفي لتحديد العصر — السياق الموثّق هو الحَكَم.",
    },
];

const EVIDENCE_TOPICS = [
    "اللغة",
    "السلطة السياسية",
    "النظم الاقتصادية",
    "الأعراف الفنية",
    "السياق التاريخي",
];

const INTERPRETATIONS = [
    {
        id: "authority",
        title: "أصدرتها سلطة حاكمة أرادت إظهار حضورها",
        strength: 3,
        strengthLabel: "مدعوم جزئيًا",
        rows: [
            {
                see: "صورة شخصية بارزة بتاج مشع",
                infer: "الصورة تمثّل شخصية ذات مكانة أو سلطة",
                type: "support",
            },
            {
                see: "كتابة دائرية تحيط بالصورة",
                infer: "قد تذكر الكتابة اسمًا أو لقبًا رسميًا",
                type: "support",
            },
            {
                see: "حروف متآكلة لا تُقرأ بثقة",
                infer: "لا يمكن تحديد صاحب الصورة الآن",
                type: "weaken",
            },
        ],
        needed: [
            "قراءة متخصصة للكتابات كاملة",
            "مقارنة الطراز بفهارس العملات الموثقة",
        ],
    },
    {
        id: "economy",
        title: "استُخدمت في التبادل داخل نظام اقتصادي منظّم",
        strength: 2,
        strengthLabel: "يحتاج إلى أدلة",
        rows: [
            {
                see: "شكل دائري وإطار منقّط منتظم",
                infer: "تصميم مقصود قابل للتكرار والإنتاج",
                type: "support",
            },
            {
                see: "ميزان في يد الشخص على الظهر",
                infer: "رمز يرتبط بالعدل والقياس",
                type: "support",
            },
            {
                see: "لا نعرف الوزن ولا الفئة",
                infer: "لا يمكن تحديد القيمة الشرائية من الشكل",
                type: "weaken",
            },
        ],
        needed: [
            "قياس الوزن والقطر",
            "تحليل المعدن معمليًا",
            "توثيق مكان العثور والقطع المصاحبة",
        ],
    },
    {
        id: "decorative",
        title: "قطعة تذكارية أو زخرفية لم تُتداول",
        strength: 1,
        strengthLabel: "ضعيف",
        rows: [
            {
                see: "تفاصيل فنية دقيقة في البروز",
                infer: "عناية فنية عالية بالتصميم",
                type: "support",
            },
            {
                see: "كتابات وتصميم يتبع نمط العملات",
                infer: "الأرجح أنها صُممت لتعمل كعملة",
                type: "weaken",
            },
            {
                see: "تآكل على الأجزاء البارزة",
                infer: "قد يشير إلى تداول بين الأيدي",
                type: "weaken",
            },
        ],
        needed: [
            "دراسة أنماط التآكل تحت المجهر",
            "البحث عن قطع مماثلة في مجموعات موثقة",
        ],
    },
];

const LEARNED = [
    "أهمية الملاحظة الدقيقة.",
    "قراءة الرموز والنقوش.",
    "الربط بين العملة والسياق التاريخي.",
    "التمييز بين الدليل والاستنتاج.",
    "فهم أهمية العملات في دراسة التاريخ والتبادل.",
];

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

export default function ArtifactDiscoveryJourney({
    nextPageHref = "/museum-education/one-coin-seven-worlds",
    homeHref = "/",
}) {
    return (
        <MotionConfig reducedMotion="user">
            <div
                dir="rtl"
                lang="ar"
                className={`${displayFont.variable} ${bodyFont.variable} mm-root relative min-h-screen overflow-x-clip antialiased`}
                style={{ background: C.black, color: C.ivory }}
            >
                <style>{GLOBAL_CSS}</style>
                <main>
                    <div className="w-full h-30"></div>
                    <Hero />
                    <EducationPrinciples />
                    <Journey nextPageHref={nextPageHref} />
                    <DiscoveryPortals />
                    <Closing nextPageHref={nextPageHref} />
                </main>
            </div>
        </MotionConfig>
    );
}

/* ------------------------------------------------------------------ */
/* Shared primitives                                                   */
/* ------------------------------------------------------------------ */

function scrollToId(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

function Reveal({ children, delay = 0, className = "", y = 28 }) {
    return (
        <motion.div
            className={className}
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, delay, ease: EASE }}
        >
            {children}
        </motion.div>
    );
}

function Eyebrow({ children, color = C.turquoise }) {
    return (
        <p
            className="flex items-center gap-3 text-xs font-medium tracking-[0.2em]"
            style={{ color }}
        >
            <span
                aria-hidden="true"
                className="h-px w-8"
                style={{ background: color }}
            />
            {children}
        </p>
    );
}

function PrimaryButton({
    children,
    onClick,
    href,
    disabled,
    className = "",
    icon: Icon = ArrowLeft,
    type = "button",
}) {
    const classes = `mm-btn-primary group inline-flex items-center justify-center gap-3 rounded-full px-7 py-3.5 text-sm font-semibold transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-40 ${className}`;
    const content = (
        <>
            <span>{children}</span>
            {Icon && (
                <Icon
                    aria-hidden="true"
                    className="size-4 transition-transform duration-300 group-hover:-translate-x-1"
                />
            )}
        </>
    );
    if (href) {
        return (
            <Link href={href} className={classes}>
                {content}
            </Link>
        );
    }
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={classes}
        >
            {content}
        </button>
    );
}

function GhostButton({
    children,
    onClick,
    icon: Icon,
    className = "",
    pressed,
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={pressed}
            className={`mm-btn-ghost inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-all duration-300 ${className}`}
        >
            {Icon && <Icon aria-hidden="true" className="size-4" />}
            <span>{children}</span>
        </button>
    );
}

function IconButton({ label, onClick, children, pressed }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            title={label}
            aria-pressed={pressed}
            className="mm-icon-btn grid size-11 place-items-center rounded-full transition-all duration-300"
        >
            {children}
        </button>
    );
}

function DemoBadge({ className = "" }) {
    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium ${className}`}
            style={{
                borderColor: `${C.gold}55`,
                color: C.champagne,
                background: `${C.black}b3`,
            }}
        >
            <Info aria-hidden="true" className="size-3.5" />
            {DEMO_LABEL}
        </span>
    );
}

function CoinFace({
    src,
    alt,
    priority,
    sizes = "(max-width: 768px) 80vw, 520px",
}) {
    return (
        <div className="absolute inset-0 overflow-hidden rounded-full">
            <Image
                src={src}
                alt={alt}
                fill
                priority={priority}
                sizes={sizes}
                className="object-cover"
                style={{ transform: `scale(${DISC_SCALE})` }}
                draggable={false}
            />
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Coin3D — image-based 3D coin built from two photographed faces      */
/* ------------------------------------------------------------------ */

function Coin3D({
    command,
    zoom = 1,
    autoRotate = true,
    interactive = true,
    parallax = false,
    thickness = 16,
    priority = false,
    onVisibleSideChange,
    className = "",
    ariaLabel = "عملة توضيحية ثلاثية الأبعاد",
}) {
    const reduced = useReducedMotion();
    const bodyRef = useRef(null);
    const onVisRef = useRef(onVisibleSideChange);
    const reducedRef = useRef(reduced);
    const state = useRef({
        angle: -22,
        target: -22,
        tilt: 6,
        tiltTarget: 6,
        z: 1,
        zoomTarget: 1,
        dragging: false,
        lastX: 0,
        lastY: 0,
        auto: autoRotate,
        px: 0,
        py: 0,
        pxs: 0,
        pys: 0,
        visible: "front",
        resumeTimer: null,
    });

    useEffect(() => {
        onVisRef.current = onVisibleSideChange;
    }, [onVisibleSideChange]);

    useEffect(() => {
        reducedRef.current = reduced;
    }, [reduced]);

    useEffect(() => {
        state.current.zoomTarget = zoom;
    }, [zoom]);

    useEffect(() => {
        if (!command) return;
        const s = state.current;
        clearTimeout(s.resumeTimer);
        if (command.type === "side") {
            s.auto = false;
            const base = command.side === "front" ? 0 : 180;
            s.target = Math.round((s.target - base) / 360) * 360 + base;
            s.tiltTarget = 0;
        } else if (command.type === "reset") {
            s.auto = autoRotate;
            s.target = Math.round(s.target / 360) * 360 - 22;
            s.tiltTarget = 6;
        }
    }, [command, autoRotate]);

    useEffect(() => {
        const el = bodyRef.current;
        if (!el) return undefined;
        let raf = 0;
        let last = performance.now();
        const onMove = (e) => {
            if (!parallax) return;
            state.current.px = (e.clientX / window.innerWidth) * 2 - 1;
            state.current.py = (e.clientY / window.innerHeight) * 2 - 1;
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        const loop = (t) => {
            const dt = Math.min(50, t - last);
            last = t;
            const s = state.current;
            const still = reducedRef.current;
            if (s.auto && !s.dragging && !still) s.target += dt * 0.016;
            s.angle +=
                (s.target - s.angle) * (s.dragging ? 0.4 : still ? 1 : 0.07);
            s.tilt += (s.tiltTarget - s.tilt) * 0.08;
            s.z += (s.zoomTarget - s.z) * 0.12;
            if (!still) {
                s.pxs += (s.px * 10 - s.pxs) * 0.05;
                s.pys += (s.py * -7 - s.pys) * 0.05;
            }
            const a = s.angle + s.pxs;
            el.style.transform = `scale(${s.z.toFixed(4)}) rotateX(${(s.tilt + s.pys).toFixed(3)}deg) rotateY(${a.toFixed(3)}deg)`;
            const norm = ((a % 360) + 360) % 360;
            el.style.setProperty(
                "--mm-sheen",
                `${((norm / 360) * 220 - 60).toFixed(1)}%`,
            );
            const vis =
                Math.cos((a * Math.PI) / 180) >= 0 ? "front" : "reverse";
            if (vis !== s.visible) {
                s.visible = vis;
                onVisRef.current?.(vis);
            }
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("pointermove", onMove);
            clearTimeout(state.current.resumeTimer);
        };
    }, [parallax]);

    const handlePointerDown = (e) => {
        if (!interactive) return;
        const s = state.current;
        s.dragging = true;
        s.auto = false;
        s.lastX = e.clientX;
        s.lastY = e.clientY;
        clearTimeout(s.resumeTimer);
        e.currentTarget.setPointerCapture?.(e.pointerId);
    };
    const handlePointerMove = (e) => {
        const s = state.current;
        if (!s.dragging) return;
        const dx = e.clientX - s.lastX;
        const dy = e.clientY - s.lastY;
        s.lastX = e.clientX;
        s.lastY = e.clientY;
        s.target += dx * 0.55;
        if (e.pointerType === "mouse")
            s.tiltTarget = Math.max(-28, Math.min(28, s.tiltTarget - dy * 0.3));
    };
    const endDrag = () => {
        const s = state.current;
        if (!s.dragging) return;
        s.dragging = false;
        if (autoRotate) {
            s.resumeTimer = setTimeout(() => {
                s.auto = true;
            }, 2600);
        }
    };
    const handleKeyDown = (e) => {
        if (!interactive) return;
        const s = state.current;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            s.auto = false;
            s.target += e.key === "ArrowLeft" ? -20 : 20;
        } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            s.tiltTarget = Math.max(
                -28,
                Math.min(28, s.tiltTarget + (e.key === "ArrowUp" ? 6 : -6)),
            );
        }
    };

    const layers = 14;
    const half = thickness / 2;

    return (
        <div
            role={interactive ? "group" : "img"}
            aria-label={
                interactive
                    ? `${ariaLabel}. اسحب أو استخدم مفاتيح الأسهم للتدوير`
                    : ariaLabel
            }
            tabIndex={interactive ? 0 : -1}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={handleKeyDown}
            className={`mm-coin-stage relative aspect-square select-none rounded-full outline-none ${interactive ? "cursor-grab active:cursor-grabbing" : ""} ${className}`}
            style={{
                perspective: "1400px",
                touchAction: interactive ? "pan-y" : "auto",
            }}
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[12%] -bottom-[9%] h-[14%] rounded-[50%] blur-2xl"
                style={{ background: "rgba(0,0,0,0.85)" }}
            />
            <div
                ref={bodyRef}
                className="absolute inset-0"
                style={{
                    transformStyle: "preserve-3d",
                    willChange: "transform",
                }}
            >
                {Array.from({ length: layers }).map((_, i) => {
                    const z = -half + (thickness / (layers - 1)) * i;
                    return (
                        <div
                            key={i}
                            aria-hidden="true"
                            className="absolute inset-[0.6%] rounded-full"
                            style={{
                                transform: `translateZ(${z.toFixed(2)}px)`,
                                background: `radial-gradient(circle at 32% 28%, #9a7a52 0%, ${C.bronze} 38%, #2b1f14 78%)`,
                                boxShadow:
                                    "inset 0 0 0 1px rgba(224,189,134,0.18)",
                            }}
                        />
                    );
                })}
                <div
                    className="mm-face absolute inset-0 rounded-full"
                    style={{ transform: `translateZ(${half + 0.6}px)` }}
                >
                    <CoinFace
                        src={ASSETS.front}
                        alt="الوجه الأمامي للعملة التوضيحية: صورة جانبية بارزة بتاج مشع وكتابة دائرية"
                        priority={priority}
                    />
                    <div
                        aria-hidden="true"
                        className="mm-sheen absolute inset-0 rounded-full"
                    />
                    <div
                        aria-hidden="true"
                        className="mm-rim absolute inset-0 rounded-full"
                    />
                </div>
                <div
                    className="mm-face absolute inset-0 rounded-full"
                    style={{
                        transform: `rotateY(180deg) translateZ(${half + 0.6}px)`,
                    }}
                >
                    <CoinFace
                        src={ASSETS.reverse}
                        alt="الوجه الخلفي للعملة التوضيحية: شخص واقف يحمل ميزانًا وعصا"
                        priority={priority}
                    />
                    <div
                        aria-hidden="true"
                        className="mm-sheen absolute inset-0 rounded-full"
                    />
                    <div
                        aria-hidden="true"
                        className="mm-rim absolute inset-0 rounded-full"
                    />
                </div>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Header / Footer                                                     */
/* ------------------------------------------------------------------ */

function SiteHeader({ nextPageHref, homeHref }) {
    const links = [
        { id: "education", label: "التعليم المتحفي" },
        { id: "journey", label: "رحلة الاكتشاف" },
        { id: "portals", label: "بوابات الاكتشاف" },
    ];
    return (
        <header
            className="sticky top-0 z-50 border-b backdrop-blur-xl"
            style={{ borderColor: `${C.gold}22`, background: `${C.black}cc` }}
        >
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 lg:px-10">
                <Link
                    href={homeHref}
                    className="flex items-center gap-3"
                    aria-label="MUSEMAP EGYPT — الصفحة الرئيسية"
                >
                    <span
                        aria-hidden="true"
                        className="grid size-9 place-items-center rounded-full border"
                        style={{ borderColor: `${C.gold}66` }}
                    >
                        <span
                            className="size-3 rotate-45 border"
                            style={{ borderColor: C.champagne }}
                        />
                    </span>
                    <span
                        dir="ltr"
                        className="text-sm font-semibold tracking-[0.28em]"
                        style={{ color: C.champagne }}
                    >
                        MUSEMAP <span style={{ color: C.ivory }}>EGYPT</span>
                    </span>
                </Link>
                <nav
                    aria-label="أقسام الصفحة"
                    className="hidden items-center gap-7 md:flex"
                >
                    {links.map((l) => (
                        <button
                            key={l.id}
                            type="button"
                            onClick={() => scrollToId(l.id)}
                            className="mm-navlink text-sm transition-colors"
                        >
                            {l.label}
                        </button>
                    ))}
                </nav>
                <div
                    className="flex items-center gap-1 rounded-full border p-1 text-xs"
                    style={{ borderColor: `${C.gold}33` }}
                >
                    <span
                        aria-current="page"
                        className="rounded-full px-3 py-1.5 font-semibold"
                        style={{
                            background: `${C.gold}22`,
                            color: C.champagne,
                        }}
                    >
                        01 · رحلة الاكتشاف
                    </span>
                    <Link
                        href={nextPageHref}
                        className="mm-navlink hidden rounded-full px-3 py-1.5 sm:inline"
                    >
                        02 · عوالم المعرفة
                    </Link>
                </div>
            </div>
        </header>
    );
}

function SiteFooter({ nextPageHref, homeHref }) {
    return (
        <footer
            className="border-t"
            style={{ borderColor: `${C.gold}22`, background: C.black }}
        >
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm md:flex-row lg:px-10">
                <Link
                    href={homeHref}
                    dir="ltr"
                    className="font-semibold tracking-[0.28em]"
                    style={{ color: C.champagne }}
                >
                    MUSEMAP EGYPT
                </Link>
                <p style={{ color: C.gray }}>تعليم متحفي · الصفحة 01 من 02</p>
                <Link
                    href={nextPageHref}
                    className="mm-navlink inline-flex items-center gap-2"
                >
                    عملة واحدة، سبعة عوالم من المعرفة
                    <ArrowLeft aria-hidden="true" className="size-4" />
                </Link>
            </div>
        </footer>
    );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

function Hero() {
    const [command, setCommand] = useState(null);
    const [zoom, setZoom] = useState(1);
    const [visible, setVisible] = useState("front");
    const counter = useRef(0);
    const send = (cmd) => setCommand({ ...cmd, id: ++counter.current });

    return (
        <section
            aria-labelledby="hero-title"
            className="relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden"
        >
            <div aria-hidden="true" className="absolute inset-0 -z-10">
                <Image
                    src={ASSETS.hall}
                    alt=""
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover opacity-40"
                />
                <div
                    className="absolute inset-0"
                    style={{
                        background: `radial-gradient(ellipse at 30% 50%, transparent 0%, ${C.black}cc 55%, ${C.black} 100%)`,
                    }}
                />
                <div
                    className="absolute inset-x-0 bottom-0 h-40"
                    style={{
                        background: `linear-gradient(to top, ${C.black}, transparent)`,
                    }}
                />
                <Particles />
            </div>

            <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-14 lg:grid-cols-[1fr_1.05fr] lg:gap-6 lg:px-10">
                <div className="relative z-10 flex flex-col gap-7 text-center lg:text-start">
                    <Reveal>
                        <Eyebrow>رحلة اكتشاف القطعة الأثرية</Eyebrow>
                    </Reveal>
                    <Reveal delay={0.1}>
                        <h1
                            id="hero-title"
                            className="mm-display text-balance text-4xl leading-[1.35] sm:text-5xl lg:text-6xl"
                            style={{ color: C.champagne }}
                        >
                            كل قطعة أثرية تخفي حكاية...
                            <span className="block" style={{ color: C.ivory }}>
                                اكتشفها بنفسك.
                            </span>
                        </h1>
                    </Reveal>
                    <Reveal delay={0.2}>
                        <p
                            className="mx-auto max-w-lg text-pretty text-base leading-8 lg:mx-0 lg:text-lg"
                            style={{ color: C.gray }}
                        >
                            رحلة تفاعلية تحوّل زيارة المتحف من مشاهدة المقتنيات
                            إلى استكشاف التاريخ وفهمه.
                        </p>
                    </Reveal>
                    <Reveal
                        delay={0.3}
                        className="flex flex-wrap items-center justify-center gap-3 lg:justify-start"
                    >
                        <PrimaryButton onClick={() => scrollToId("journey")}>
                            ابدأ رحلة الاكتشاف
                        </PrimaryButton>
                        <GhostButton
                            onClick={() => scrollToId("education")}
                            icon={CircleHelp}
                        >
                            اكتشف كيف نتعلم من الآثار
                        </GhostButton>
                    </Reveal>
                    <Reveal delay={0.4}>
                        <ol
                            className="mx-auto flex max-w-md items-center justify-between gap-2 border-t pt-6 lg:mx-0"
                            style={{ borderColor: `${C.gold}22` }}
                        >
                            {STAGES.map((s) => (
                                <li
                                    key={s.num}
                                    className="flex flex-col items-center gap-1 lg:items-start"
                                >
                                    <span
                                        className="text-[11px] tracking-[0.2em]"
                                        style={{ color: C.turquoise }}
                                    >
                                        {s.num}
                                    </span>
                                    <span
                                        className="mm-display text-lg"
                                        style={{ color: C.ivory }}
                                    >
                                        {s.title}
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </Reveal>
                </div>

                <div className="relative flex flex-col items-center gap-6">
                    <div className="relative w-[min(76vw,500px)]">
                        <OrbitalDiagram />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 1.4, ease: EASE }}
                        >
                            <Coin3D
                                command={command}
                                zoom={zoom}
                                parallax
                                priority
                                onVisibleSideChange={setVisible}
                                ariaLabel="عملة توضيحية — القطعة المختارة للتعلم"
                            />
                        </motion.div>
                    </div>

                    <div className="flex flex-col items-center gap-3">
                        <p
                            className="flex items-center gap-2 text-xs"
                            style={{ color: C.gray }}
                        >
                            <span
                                className="mm-pulse-dot size-1.5 rounded-full"
                                style={{ background: C.turquoise }}
                            />
                            القطعة المختارة للتعلم ·{" "}
                            {visible === "front"
                                ? "الوجه الأمامي"
                                : "الوجه الخلفي"}
                        </p>
                        <DemoBadge />
                    </div>

                    <div
                        role="toolbar"
                        aria-label="أدوات عرض العملة"
                        className="flex flex-wrap items-center justify-center gap-2 rounded-full border p-1.5"
                        style={{
                            borderColor: `${C.gold}2a`,
                            background: `${C.charcoal}cc`,
                        }}
                    >
                        <button
                            type="button"
                            onClick={() =>
                                send({ type: "side", side: "front" })
                            }
                            aria-pressed={visible === "front"}
                            className="mm-seg rounded-full px-4 py-2 text-xs font-medium"
                        >
                            الوجه الأمامي
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                send({ type: "side", side: "reverse" })
                            }
                            aria-pressed={visible === "reverse"}
                            className="mm-seg rounded-full px-4 py-2 text-xs font-medium"
                        >
                            الوجه الخلفي
                        </button>
                        <span
                            aria-hidden="true"
                            className="mx-1 h-5 w-px"
                            style={{ background: `${C.gold}33` }}
                        />
                        <IconButton
                            label="تكبير"
                            onClick={() =>
                                setZoom((z) =>
                                    Math.min(1.45, +(z + 0.15).toFixed(2)),
                                )
                            }
                        >
                            <ZoomIn aria-hidden="true" className="size-4" />
                        </IconButton>
                        <IconButton
                            label="تصغير"
                            onClick={() =>
                                setZoom((z) =>
                                    Math.max(0.75, +(z - 0.15).toFixed(2)),
                                )
                            }
                        >
                            <ZoomOut aria-hidden="true" className="size-4" />
                        </IconButton>
                        <IconButton
                            label="إعادة ضبط العرض"
                            onClick={() => {
                                setZoom(1);
                                send({ type: "reset" });
                            }}
                        >
                            <RotateCcw aria-hidden="true" className="size-4" />
                        </IconButton>
                    </div>
                    <p
                        className="flex items-center gap-2 text-[11px]"
                        style={{ color: `${C.gray}cc` }}
                    >
                        <Move aria-hidden="true" className="size-3.5" />
                        معاينة ثلاثية الأبعاد مبنية على صور الوجهين — اسحب
                        للتدوير
                    </p>
                </div>
            </div>
        </section>
    );
}

function OrbitalDiagram() {
    const markers = [
        { angle: -60, label: "الكتابات", color: C.champagne },
        { angle: 25, label: "الحواف", color: C.turquoise },
        { angle: 150, label: "الصورة البارزة", color: C.champagne },
        { angle: 215, label: "اللون والملمس", color: C.turquoise },
    ];
    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[16%]"
        >
            <svg
                viewBox="0 0 200 200"
                className="mm-orbit-slow absolute inset-0 size-full"
            >
                <circle
                    cx="100"
                    cy="100"
                    r="96"
                    fill="none"
                    stroke={C.gold}
                    strokeOpacity="0.25"
                    strokeWidth="0.3"
                />
                <circle
                    cx="100"
                    cy="100"
                    r="90"
                    fill="none"
                    stroke={C.gold}
                    strokeOpacity="0.35"
                    strokeWidth="0.25"
                    strokeDasharray="0.6 2.4"
                />
                {Array.from({ length: 72 }).map((_, i) => {
                    const a = (i * 5 * Math.PI) / 180;
                    const r1 = i % 6 === 0 ? 92.5 : 94;
                    return (
                        <line
                            key={i}
                            x1={100 + Math.cos(a) * r1}
                            y1={100 + Math.sin(a) * r1}
                            x2={100 + Math.cos(a) * 96}
                            y2={100 + Math.sin(a) * 96}
                            stroke={C.gold}
                            strokeOpacity={i % 6 === 0 ? 0.6 : 0.25}
                            strokeWidth="0.25"
                        />
                    );
                })}
            </svg>
            <svg
                viewBox="0 0 200 200"
                className="mm-orbit-rev absolute inset-0 size-full"
            >
                <circle
                    cx="100"
                    cy="100"
                    r="82"
                    fill="none"
                    stroke={C.turquoise}
                    strokeOpacity="0.35"
                    strokeWidth="0.3"
                    strokeDasharray="22 6 2 6"
                />
            </svg>
            {markers.map((m) => {
                const a = (m.angle * Math.PI) / 180;
                const x = 50 + Math.cos(a) * 45;
                const y = 50 + Math.sin(a) * 45;
                return (
                    <div
                        key={m.label}
                        className="absolute hidden -translate-x-1/2 -translate-y-1/2 items-center gap-2 sm:flex"
                        style={{ left: `${x}%`, top: `${y}%` }}
                    >
                        <span
                            className="mm-pulse-dot size-2 rounded-full"
                            style={{
                                background: m.color,
                                boxShadow: `0 0 12px ${m.color}`,
                            }}
                        />
                        <span
                            className="whitespace-nowrap rounded-full px-2 py-0.5 text-[10px]"
                            style={{
                                color: m.color,
                                background: `${C.black}aa`,
                            }}
                        >
                            {m.label}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

function Particles() {
    const dots = [
        [12, 22, 6],
        [24, 70, 9],
        [38, 35, 7],
        [52, 82, 11],
        [66, 18, 8],
        [78, 60, 10],
        [88, 30, 7],
        [8, 88, 12],
        [46, 12, 9],
        [92, 78, 8],
    ];
    return (
        <div className="absolute inset-0">
            {dots.map(([x, y, d], i) => (
                <span
                    key={i}
                    className="mm-particle absolute size-[3px] rounded-full"
                    style={{
                        left: `${x}%`,
                        top: `${y}%`,
                        background: i % 3 === 0 ? C.turquoise : C.champagne,
                        animationDuration: `${d}s`,
                        animationDelay: `${i * 0.7}s`,
                    }}
                />
            ))}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* What is museum education                                            */
/* ------------------------------------------------------------------ */

function EducationPrinciples() {
    return (
        <section
            id="education"
            aria-labelledby="edu-title"
            className="relative scroll-mt-16 py-24 lg:py-32"
        >
            <div className="mx-auto max-w-6xl px-5 lg:px-10">
                <Reveal className="mx-auto flex max-w-2xl flex-col items-center gap-5 text-center">
                    <Eyebrow>ما التعليم المتحفي؟</Eyebrow>
                    <h2
                        id="edu-title"
                        className="mm-display text-balance text-3xl sm:text-4xl lg:text-5xl"
                        style={{ color: C.champagne }}
                    >
                        المتحف ليس مكانًا للمشاهدة فقط
                    </h2>
                    <p
                        className="text-pretty leading-8"
                        style={{ color: C.gray }}
                    >
                        في التعليم المتحفي تصبح القطعة الأثرية سؤالًا مفتوحًا،
                        والزائر باحثًا يقرأ الأدلة بنفسه.
                    </p>
                </Reveal>

                <ol className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-6">
                    <motion.span
                        aria-hidden="true"
                        className="absolute inset-x-[16%] top-8 hidden h-px origin-right md:block"
                        style={{
                            background: `linear-gradient(to left, ${C.gold}00, ${C.gold}88, ${C.turquoise}88, ${C.gold}00)`,
                        }}
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, amount: 0.5 }}
                        transition={{ duration: 1.6, ease: EASE }}
                    />
                    {PRINCIPLES.map((p, i) => (
                        <Reveal
                            key={p.title}
                            delay={0.2 + i * 0.18}
                            className="relative flex flex-col items-center gap-4 text-center"
                        >
                            <span
                                className="relative grid size-16 place-items-center rounded-full border"
                                style={{
                                    borderColor: `${C.gold}55`,
                                    background: C.charcoal,
                                }}
                            >
                                <p.icon
                                    aria-hidden="true"
                                    className="size-6"
                                    style={{ color: C.champagne }}
                                />
                                <span
                                    className="absolute -top-1 -left-1 grid size-6 place-items-center rounded-full text-[10px] font-semibold"
                                    style={{
                                        background: C.turquoise,
                                        color: C.black,
                                    }}
                                >
                                    {i + 1}
                                </span>
                            </span>
                            <h3
                                className="mm-display text-2xl"
                                style={{ color: C.ivory }}
                            >
                                {p.title}
                            </h3>
                            <p
                                className="max-w-xs text-sm leading-7"
                                style={{ color: C.gray }}
                            >
                                {p.text}
                            </p>
                        </Reveal>
                    ))}
                </ol>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* Journey                                                             */
/* ------------------------------------------------------------------ */

function Journey({ nextPageHref }) {
    const [stage, setStage] = useState(0);
    const [completed, setCompleted] = useState(() => new Set());
    const [notice, setNotice] = useState(false);
    const [explored, setExplored] = useState(() => new Set());
    const [observations, setObservations] = useState(() => new Set());
    const [observationsChecked, setObservationsChecked] = useState(false);
    const [openedEvidence, setOpenedEvidence] = useState(() => new Set());
    const [interpretation, setInterpretation] = useState(null);
    const [finished, setFinished] = useState(false);

    const complete = useCallback((i) => {
        setCompleted((prev) => {
            if (prev.has(i)) return prev;
            const next = new Set(prev);
            next.add(i);
            return next;
        });
    }, []);

    const goTo = (i, scroll = true) => {
        setStage(i);
        setNotice(i > 0 && !completed.has(i - 1));
        if (scroll) scrollToId("journey-stage");
    };

    const advance = (from) => {
        complete(from);
        setStage(from + 1);
        setNotice(false);
        scrollToId("journey-stage");
    };

    const restart = () => {
        setCompleted(new Set());
        setExplored(new Set());
        setObservations(new Set());
        setObservationsChecked(false);
        setOpenedEvidence(new Set());
        setInterpretation(null);
        setFinished(false);
        setNotice(false);
        setStage(0);
        scrollToId("journey");
    };

    const progress = completed.size / STAGES.length;

    return (
        <section
            id="journey"
            aria-labelledby="journey-title"
            className="relative scroll-mt-16 border-y py-20 lg:py-28"
            style={{
                borderColor: `${C.gold}1a`,
                background: `linear-gradient(180deg, ${C.black}, ${C.charcoal} 30%, ${C.charcoal} 70%, ${C.black})`,
            }}
        >
            <div
                aria-hidden="true"
                className="mm-grid pointer-events-none absolute inset-0 opacity-50"
            />
            <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
                <Reveal className="flex flex-col items-center gap-4 text-center">
                    <Eyebrow>المعرض التفاعلي</Eyebrow>
                    <h2
                        id="journey-title"
                        className="mm-display text-balance text-3xl sm:text-4xl lg:text-5xl"
                        style={{ color: C.champagne }}
                    >
                        أربع مراحل لقراءة قطعة واحدة
                    </h2>
                    <p
                        className="max-w-xl text-pretty leading-8"
                        style={{ color: C.gray }}
                    >
                        لن نخبرك بالإجابة الآن. لاحظ، واجمع الأدلة، وحلّلها، ثم
                        اكتشف ما يمكن أن تقوله العملة حقًا.
                    </p>
                </Reveal>

                <div
                    id="journey-stage"
                    className="relative z-30 mt-12 lg:sticky lg:top-16 scroll-mt-20 rounded-2xl border px-4 py-4 backdrop-blur-xl sm:px-6"
                    style={{
                        borderColor: `${C.gold}26`,
                        background: `${C.black}d9`,
                    }}
                >
                    <div
                        className="mb-3 flex items-center justify-between text-xs"
                        style={{ color: C.gray }}
                    >
                        <span>
                            المرحلة{" "}
                            <span style={{ color: C.champagne }}>
                                {STAGES[stage].num}
                            </span>{" "}
                            من 04
                        </span>
                        <span>
                            اكتمل{" "}
                            <span style={{ color: C.turquoise }}>
                                {Math.round(progress * 100)}%
                            </span>
                        </span>
                    </div>
                    <div
                        className="relative mb-4 h-[3px] overflow-hidden rounded-full"
                        style={{ background: `${C.gold}1f` }}
                        role="progressbar"
                        aria-label="تقدم رحلة الاكتشاف"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(progress * 100)}
                    >
                        <motion.div
                            className="absolute inset-y-0 right-0 rounded-full"
                            style={{
                                background: `linear-gradient(to left, ${C.gold}, ${C.turquoise})`,
                            }}
                            animate={{ width: `${progress * 100}%` }}
                            transition={{ duration: 0.9, ease: EASE }}
                        />
                    </div>
                    <ol className="grid grid-cols-4 gap-2">
                        {STAGES.map((s, i) => {
                            const done = completed.has(i);
                            const active = stage === i;
                            return (
                                <li key={s.num}>
                                    <button
                                        type="button"
                                        onClick={() => goTo(i)}
                                        aria-current={
                                            active ? "step" : undefined
                                        }
                                        className="mm-step flex w-full flex-col items-center gap-1.5 rounded-xl px-1 py-2 transition-all sm:flex-row sm:gap-3 sm:px-3"
                                        data-active={active}
                                    >
                                        <span
                                            className="grid size-8 shrink-0 place-items-center rounded-full border text-xs font-semibold transition-colors"
                                            style={{
                                                borderColor: done
                                                    ? C.turquoise
                                                    : active
                                                      ? C.champagne
                                                      : `${C.gold}40`,
                                                background: done
                                                    ? C.turquoise
                                                    : "transparent",
                                                color: done
                                                    ? C.black
                                                    : active
                                                      ? C.champagne
                                                      : C.gray,
                                            }}
                                        >
                                            {done ? (
                                                <Check
                                                    aria-hidden="true"
                                                    className="size-4"
                                                />
                                            ) : (
                                                s.num
                                            )}
                                        </span>
                                        <span
                                            className="text-xs sm:text-sm"
                                            style={{
                                                color: active
                                                    ? C.ivory
                                                    : C.gray,
                                            }}
                                        >
                                            <span className="sm:hidden">
                                                {s.title}
                                            </span>
                                            <span className="hidden sm:inline">
                                                {s.full}
                                            </span>
                                            {done && (
                                                <span className="sr-only">
                                                    {" "}
                                                    — مكتملة
                                                </span>
                                            )}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                </div>

                <AnimatePresence>
                    {notice && (
                        <motion.p
                            role="status"
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="mt-4 flex items-center justify-center gap-2 text-center text-sm"
                            style={{ color: C.champagne }}
                        >
                            <Info aria-hidden="true" className="size-4" />
                            يمكنك التنقل بحرية، لكن الرحلة أعمق حين تُكمل
                            المراحل بالترتيب.
                            <button
                                type="button"
                                onClick={() => goTo(Math.max(0, stage - 1))}
                                className="underline underline-offset-4"
                                style={{ color: C.turquoise }}
                            >
                                عُد للمرحلة السابقة
                            </button>
                        </motion.p>
                    )}
                </AnimatePresence>

                <div className="relative mt-10 min-h-[560px]">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={stage}
                            initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
                            transition={{ duration: 0.6, ease: EASE }}
                        >
                            {stage === 0 && (
                                <StageObserve
                                    explored={explored}
                                    setExplored={setExplored}
                                    observations={observations}
                                    setObservations={setObservations}
                                    checked={observationsChecked}
                                    setChecked={(v) => {
                                        setObservationsChecked(v);
                                        if (v) complete(0);
                                    }}
                                    onNext={() => advance(0)}
                                />
                            )}
                            {stage === 1 && (
                                <StageExplore
                                    opened={openedEvidence}
                                    setOpened={setOpenedEvidence}
                                    onNext={() => advance(1)}
                                />
                            )}
                            {stage === 2 && (
                                <StageAnalyze
                                    selected={interpretation}
                                    setSelected={(id) => {
                                        setInterpretation(id);
                                        complete(2);
                                    }}
                                    onNext={() => advance(2)}
                                />
                            )}
                            {stage === 3 && (
                                <StageDiscover
                                    finished={finished}
                                    onFinish={() => {
                                        setFinished(true);
                                        complete(3);
                                    }}
                                    completedCount={completed.size}
                                    exploredCount={explored.size}
                                    evidenceCount={openedEvidence.size}
                                    interpretation={INTERPRETATIONS.find(
                                        (x) => x.id === interpretation,
                                    )}
                                    onRestart={restart}
                                    nextPageHref={nextPageHref}
                                />
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </section>
    );
}

function StageHeading({ num, title, prompt, children }) {
    return (
        <div className="flex flex-col gap-3">
            <p
                className="text-xs tracking-[0.22em]"
                style={{ color: C.turquoise }}
            >
                المرحلة {num}
            </p>
            <h3
                className="mm-display text-balance text-3xl lg:text-4xl"
                style={{ color: C.champagne }}
            >
                {title}
            </h3>
            {prompt && (
                <p className="text-pretty leading-8" style={{ color: C.gray }}>
                    {prompt}
                </p>
            )}
            {children}
        </div>
    );
}

/* ---------- Stage 01 ---------- */

function StageObserve({
    explored,
    setExplored,
    observations,
    setObservations,
    checked,
    setChecked,
    onNext,
}) {
    const [active, setActive] = useState(null);
    const [side, setSide] = useState("front");
    const [zoom, setZoom] = useState(1);
    const hotspot = HOTSPOTS.find((h) => h.id === active);

    const select = (h) => {
        setActive(h.id);
        setSide(h.side);
        setExplored((prev) =>
            prev.has(h.id) ? prev : new Set(prev).add(h.id),
        );
    };

    const toggleObservation = (id) => {
        setObservations((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
        if (checked) setChecked(false);
    };

    const highlight = hotspot && hotspot.side === side ? hotspot : null;

    return (
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
            <div className="flex flex-col items-center gap-5">
                <div
                    className="relative w-full max-w-[520px]"
                    style={{ perspective: "1600px" }}
                >
                    <motion.div
                        className="relative aspect-square w-full"
                        style={{ transformStyle: "preserve-3d" }}
                        animate={{
                            rotateY: side === "front" ? 0 : 180,
                            scale: zoom,
                        }}
                        transition={{ duration: 0.9, ease: EASE }}
                    >
                        {["front", "reverse"].map((faceSide) => (
                            <div
                                key={faceSide}
                                className="mm-face absolute inset-0"
                                style={{
                                    transform:
                                        faceSide === "reverse"
                                            ? "rotateY(180deg)"
                                            : undefined,
                                }}
                                aria-hidden={side !== faceSide}
                            >
                                <div
                                    className="absolute inset-0 overflow-hidden rounded-full"
                                    style={{
                                        boxShadow: `0 40px 80px -30px #000, 0 0 0 1px ${C.gold}33`,
                                    }}
                                >
                                    <CoinFace
                                        src={
                                            faceSide === "front"
                                                ? ASSETS.front
                                                : ASSETS.reverse
                                        }
                                        alt={
                                            faceSide === "front"
                                                ? "الوجه الأمامي للعملة التوضيحية"
                                                : "الوجه الخلفي للعملة التوضيحية"
                                        }
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="mm-rim absolute inset-0 rounded-full"
                                    />
                                    <AnimatePresence>
                                        {highlight &&
                                            highlight.side === faceSide && (
                                                <motion.div
                                                    key={highlight.id}
                                                    aria-hidden="true"
                                                    className="absolute inset-0"
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    exit={{ opacity: 0 }}
                                                    transition={{
                                                        duration: 0.5,
                                                    }}
                                                    style={{
                                                        background: `radial-gradient(circle at ${highlight.x}% ${highlight.y}%, transparent 0 ${highlight.r}%, rgba(5,7,7,0.72) ${highlight.r + 3}%)`,
                                                    }}
                                                />
                                            )}
                                    </AnimatePresence>
                                </div>
                                {HOTSPOTS.filter(
                                    (h) => h.side === faceSide,
                                ).map((h) => (
                                    <HotspotDot
                                        key={h.id}
                                        h={h}
                                        active={active === h.id}
                                        seen={explored.has(h.id)}
                                        onSelect={() => select(h)}
                                        hidden={side !== faceSide}
                                    />
                                ))}
                            </div>
                        ))}
                    </motion.div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                    <GhostButton
                        icon={FlipHorizontal}
                        onClick={() =>
                            setSide((s) =>
                                s === "front" ? "reverse" : "front",
                            )
                        }
                    >
                        {side === "front"
                            ? "اقلب إلى الوجه الخلفي"
                            : "اقلب إلى الوجه الأمامي"}
                    </GhostButton>
                    <IconButton
                        label="تكبير"
                        onClick={() =>
                            setZoom((z) => Math.min(1.3, +(z + 0.1).toFixed(2)))
                        }
                    >
                        <ZoomIn aria-hidden="true" className="size-4" />
                    </IconButton>
                    <IconButton
                        label="تصغير"
                        onClick={() =>
                            setZoom((z) => Math.max(0.8, +(z - 0.1).toFixed(2)))
                        }
                    >
                        <ZoomOut aria-hidden="true" className="size-4" />
                    </IconButton>
                    <IconButton
                        label="إعادة ضبط العرض"
                        onClick={() => {
                            setZoom(1);
                            setSide("front");
                            setActive(null);
                        }}
                    >
                        <RotateCcw aria-hidden="true" className="size-4" />
                    </IconButton>
                </div>
                <DemoBadge />
            </div>

            <div className="flex flex-col gap-8">
                <StageHeading
                    num="01"
                    title="لاحظ القطعة"
                    prompt="انظر جيدًا قبل أن تحكم. اختر النقاط المضيئة على العملة، أو استخدم القائمة أدناه."
                >
                    <div
                        className="flex flex-wrap gap-2 pt-2"
                        role="list"
                        aria-label="نقاط الملاحظة"
                    >
                        {HOTSPOTS.map((h) => (
                            <button
                                key={h.id}
                                type="button"
                                role="listitem"
                                onClick={() => select(h)}
                                aria-pressed={active === h.id}
                                className="mm-chip inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs"
                            >
                                {explored.has(h.id) ? (
                                    <Check
                                        aria-hidden="true"
                                        className="size-3.5"
                                        style={{ color: C.turquoise }}
                                    />
                                ) : (
                                    <span
                                        aria-hidden="true"
                                        className="size-1.5 rounded-full"
                                        style={{ background: C.gold }}
                                    />
                                )}
                                {h.label}
                            </button>
                        ))}
                    </div>
                    <p className="text-xs" style={{ color: C.gray }}>
                        استكشفت {explored.size} من {HOTSPOTS.length} نقاط
                    </p>
                </StageHeading>

                <AnimatePresence mode="wait">
                    {hotspot && (
                        <motion.div
                            key={hotspot.id}
                            role="region"
                            aria-live="polite"
                            aria-label={`ملاحظة: ${hotspot.label}`}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.45, ease: EASE }}
                            className="mm-panel relative flex gap-4 rounded-2xl p-4"
                        >
                            <div className="relative size-24 shrink-0 overflow-hidden rounded-xl sm:size-28">
                                <Image
                                    src={hotspot.image}
                                    alt={`لقطة مقرّبة: ${hotspot.label}`}
                                    fill
                                    sizes="112px"
                                    className="object-cover"
                                />
                            </div>
                            <div className="flex flex-1 flex-col gap-2 pe-8">
                                <h4
                                    className="mm-display text-xl"
                                    style={{ color: C.champagne }}
                                >
                                    {hotspot.label}
                                </h4>
                                <p
                                    className="text-sm leading-7"
                                    style={{ color: C.ivory }}
                                >
                                    {hotspot.text}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setActive(null)}
                                aria-label="إغلاق الملاحظة"
                                className="mm-icon-btn absolute top-3 left-3 grid size-8 place-items-center rounded-full"
                            >
                                <X aria-hidden="true" className="size-4" />
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>

                <fieldset className="mm-panel flex flex-col gap-4 rounded-2xl p-5">
                    <legend className="sr-only">
                        ما التفاصيل التي يمكنك ملاحظتها على العملة؟
                    </legend>
                    <p
                        className="mm-display text-xl"
                        style={{ color: C.ivory }}
                        aria-hidden="true"
                    >
                        ما التفاصيل التي يمكنك ملاحظتها على العملة؟
                    </p>
                    <p className="text-xs" style={{ color: C.gray }}>
                        يمكنك اختيار أكثر من إجابة.
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                        {OBSERVATIONS.map((o) => {
                            const on = observations.has(o.id);
                            return (
                                <label
                                    key={o.id}
                                    className="mm-option flex cursor-pointer items-start gap-3 rounded-xl p-3 text-sm"
                                    data-on={on}
                                >
                                    <input
                                        type="checkbox"
                                        className="sr-only"
                                        checked={on}
                                        onChange={() => toggleObservation(o.id)}
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition-colors"
                                        style={{
                                            borderColor: on
                                                ? C.turquoise
                                                : `${C.gold}55`,
                                            background: on
                                                ? C.turquoise
                                                : "transparent",
                                        }}
                                    >
                                        {on && (
                                            <Check
                                                className="size-3.5"
                                                style={{ color: C.black }}
                                            />
                                        )}
                                    </span>
                                    <span style={{ color: C.ivory }}>
                                        {o.text}
                                    </span>
                                </label>
                            );
                        })}
                    </div>

                    <AnimatePresence>
                        {checked && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden"
                                aria-live="polite"
                            >
                                <ul
                                    className="flex flex-col gap-2 border-t pt-4"
                                    style={{ borderColor: `${C.gold}22` }}
                                >
                                    {OBSERVATIONS.filter((o) =>
                                        observations.has(o.id),
                                    ).map((o, i) => (
                                        <motion.li
                                            key={o.id}
                                            initial={{ opacity: 0, x: -8 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.1 }}
                                            className="flex gap-2 text-sm leading-7"
                                            style={{ color: C.gray }}
                                        >
                                            <Sparkles
                                                aria-hidden="true"
                                                className="mt-1.5 size-3.5 shrink-0"
                                                style={{ color: C.turquoise }}
                                            />
                                            {o.feedback}
                                        </motion.li>
                                    ))}
                                </ul>
                                <p
                                    className="mt-3 rounded-xl p-3 text-sm leading-7"
                                    style={{
                                        background: `${C.turquoise}14`,
                                        color: C.ivory,
                                    }}
                                >
                                    {observations.size === OBSERVATIONS.length
                                        ? "لاحظت كل ما يمكن رؤيته بالعين. وانتبه: كل ما اخترته ملاحظات وليس استنتاجات — وهذا بالضبط ما نحتاجه في البداية."
                                        : `اخترت ${observations.size} من ${OBSERVATIONS.length}. جميع الخيارات ملاحظات صحيحة؛ عُد إلى النقاط المضيئة لتكتشف ما فاتك.`}
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="flex flex-wrap items-center gap-3">
                        {!checked ? (
                            <GhostButton
                                icon={Search}
                                onClick={() =>
                                    observations.size > 0 && setChecked(true)
                                }
                                className={
                                    observations.size === 0
                                        ? "pointer-events-none opacity-40"
                                        : ""
                                }
                            >
                                تحقق من ملاحظاتي
                            </GhostButton>
                        ) : (
                            <PrimaryButton onClick={onNext}>
                                تابع إلى استكشاف الأدلة
                            </PrimaryButton>
                        )}
                    </div>
                </fieldset>
            </div>
        </div>
    );
}

function HotspotDot({ h, active, seen, onSelect, hidden }) {
    return (
        <button
            type="button"
            onClick={onSelect}
            tabIndex={hidden ? -1 : 0}
            aria-label={`نقطة ملاحظة: ${h.label}`}
            aria-pressed={active}
            className="group absolute z-10 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
            style={{ left: `${h.x}%`, top: `${h.y}%` }}
        >
            <span
                aria-hidden="true"
                className={`absolute inset-0 rounded-full ${active ? "" : "mm-ping"}`}
                style={{
                    border: `1px solid ${active ? C.champagne : C.turquoise}`,
                }}
            />
            <span
                aria-hidden="true"
                className="relative size-3 rounded-full transition-transform group-hover:scale-125"
                style={{
                    background: active
                        ? C.champagne
                        : seen
                          ? C.gold
                          : C.turquoise,
                    boxShadow: `0 0 14px ${active ? C.champagne : C.turquoise}`,
                }}
            />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute top-full mt-1 hidden whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] group-hover:block group-focus-visible:block"
                style={{ background: C.black, color: C.champagne }}
            >
                {h.label}
            </span>
        </button>
    );
}

/* ---------- Stage 02 ---------- */

function StageExplore({ opened, setOpened, onNext }) {
    const [active, setActive] = useState(null);
    const item = EVIDENCE.find((e) => e.id === active);
    const positions = [
        { x: 16, y: 16 },
        { x: 84, y: 16 },
        { x: 16, y: 84 },
        { x: 84, y: 84 },
    ];

    const open = (id) => {
        setActive(id);
        setOpened((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
    };

    const allOpened = opened.size === EVIDENCE.length;

    return (
        <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
            <div className="flex flex-col gap-6">
                <StageHeading
                    num="02"
                    title="استكشف الأدلة"
                    prompt="تحوّلت العملة إلى لوحة تحقيق. افتح كل وحدة أدلة، وافصل بين ما تراه وما تستنتجه."
                >
                    <div className="flex flex-wrap gap-2 pt-1">
                        {EVIDENCE_TOPICS.map((t) => (
                            <span
                                key={t}
                                className="rounded-full border px-3 py-1 text-[11px]"
                                style={{
                                    borderColor: `${C.turquoise}55`,
                                    color: C.turquoise,
                                }}
                            >
                                {t}
                            </span>
                        ))}
                    </div>
                    <p className="text-sm leading-7" style={{ color: C.gray }}>
                        يمكن للعملات أن تقدّم أدلة عن هذه الجوانب، لكن المظهر
                        وحده لا يثبت الأصالة ولا تركيب المعدن ولا التاريخ
                        الدقيق.
                    </p>
                </StageHeading>

                <div
                    className="relative mx-auto aspect-square w-full max-w-[460px] rounded-3xl border"
                    style={{
                        borderColor: `${C.gold}22`,
                        background: `radial-gradient(circle at center, ${C.bronze}33, transparent 65%)`,
                    }}
                >
                    <div
                        aria-hidden="true"
                        className="mm-grid absolute inset-0 rounded-3xl opacity-70"
                    />
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 100 100"
                        className="absolute inset-0 size-full"
                    >
                        {positions.map((p, i) => {
                            const on = opened.has(EVIDENCE[i].id);
                            return (
                                <motion.line
                                    key={i}
                                    x1={p.x}
                                    y1={p.y}
                                    x2="50"
                                    y2="50"
                                    stroke={on ? C.turquoise : C.gold}
                                    strokeOpacity={on ? 0.9 : 0.35}
                                    strokeWidth="0.35"
                                    strokeDasharray="1.2 1.2"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{
                                        duration: 1.2,
                                        delay: i * 0.15,
                                        ease: EASE,
                                    }}
                                />
                            );
                        })}
                    </svg>
                    <div className="absolute left-1/2 top-1/2 w-[36%] -translate-x-1/2 -translate-y-1/2">
                        <div
                            className="relative aspect-square overflow-hidden rounded-full"
                            style={{
                                boxShadow: `0 0 0 1px ${C.gold}44, 0 30px 60px -20px #000`,
                            }}
                        >
                            <CoinFace
                                src={ASSETS.front}
                                alt="العملة التوضيحية في مركز لوحة التحقيق"
                                sizes="180px"
                            />
                        </div>
                    </div>
                    {EVIDENCE.map((e, i) => {
                        const p = positions[i];
                        const on = opened.has(e.id);
                        const isActive = active === e.id;
                        return (
                            <button
                                key={e.id}
                                type="button"
                                onClick={() => open(e.id)}
                                aria-pressed={isActive}
                                className="mm-evidence absolute flex w-[30%] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 rounded-2xl p-2.5 text-center"
                                data-active={isActive}
                                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                            >
                                <span
                                    className="relative grid size-9 place-items-center rounded-full"
                                    style={{
                                        background: on
                                            ? `${C.turquoise}26`
                                            : `${C.gold}1a`,
                                    }}
                                >
                                    {!on && (
                                        <span
                                            aria-hidden="true"
                                            className="mm-ping absolute inset-0 rounded-full"
                                            style={{
                                                border: `1px solid ${C.gold}`,
                                            }}
                                        />
                                    )}
                                    <e.icon
                                        aria-hidden="true"
                                        className="size-4"
                                        style={{
                                            color: on
                                                ? C.turquoise
                                                : C.champagne,
                                        }}
                                    />
                                </span>
                                <span
                                    className="text-[11px] leading-5 sm:text-xs"
                                    style={{ color: C.ivory }}
                                >
                                    {e.title}
                                </span>
                                {on && (
                                    <span className="sr-only">
                                        — تمت مراجعته
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="flex flex-col gap-5">
                <AnimatePresence mode="wait">
                    {item ? (
                        <motion.article
                            key={item.id}
                            aria-live="polite"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ duration: 0.5, ease: EASE }}
                            className="mm-panel overflow-hidden rounded-3xl"
                        >
                            <div className="relative aspect-[16/8] w-full">
                                <Image
                                    src={item.image}
                                    alt={`لقطة مقرّبة: ${item.title}`}
                                    fill
                                    sizes="(max-width: 1024px) 100vw, 600px"
                                    className="object-cover"
                                />
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        background: `linear-gradient(to top, ${C.charcoal}, transparent 60%)`,
                                    }}
                                />
                                <div className="absolute bottom-4 right-5 flex flex-col gap-2">
                                    <div className="flex gap-2">
                                        {item.tags.map((t) => (
                                            <span
                                                key={t}
                                                className="rounded-full px-2.5 py-0.5 text-[10px]"
                                                style={{
                                                    background: `${C.black}cc`,
                                                    color: C.turquoise,
                                                }}
                                            >
                                                {t}
                                            </span>
                                        ))}
                                    </div>
                                    <h4
                                        className="mm-display text-2xl"
                                        style={{ color: C.champagne }}
                                    >
                                        {item.title}
                                    </h4>
                                </div>
                            </div>
                            <div className="grid gap-4 p-5 sm:grid-cols-2">
                                <EvidenceColumn
                                    title="ما نلاحظه"
                                    tone="observe"
                                    items={item.observe}
                                />
                                <EvidenceColumn
                                    title="ما قد نفسّره"
                                    tone="interpret"
                                    items={item.interpret}
                                />
                            </div>
                            <p
                                className="mx-5 mb-5 flex gap-2 rounded-xl p-3 text-sm leading-7"
                                style={{
                                    background: `${C.bronze}33`,
                                    color: C.champagne,
                                }}
                            >
                                <Info
                                    aria-hidden="true"
                                    className="mt-1.5 size-4 shrink-0"
                                />
                                {item.caution}
                            </p>
                        </motion.article>
                    ) : (
                        <motion.div
                            key="empty"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="mm-panel flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-3xl p-8 text-center"
                        >
                            <ScanSearch
                                aria-hidden="true"
                                className="size-10"
                                style={{ color: C.gold }}
                            />
                            <p
                                className="mm-display text-2xl"
                                style={{ color: C.ivory }}
                            >
                                اختر وحدة أدلة من اللوحة
                            </p>
                            <p
                                className="max-w-sm text-sm leading-7"
                                style={{ color: C.gray }}
                            >
                                كل وحدة تعرض ما نلاحظه مباشرة، وما يمكن أن
                                نفسّره، وحدود ما نستطيع قوله.
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div
                        className="flex items-center gap-2"
                        aria-label={`راجعت ${opened.size} من ${EVIDENCE.length} وحدات أدلة`}
                    >
                        {EVIDENCE.map((e) => (
                            <span
                                key={e.id}
                                aria-hidden="true"
                                className="h-1.5 w-8 rounded-full transition-colors"
                                style={{
                                    background: opened.has(e.id)
                                        ? C.turquoise
                                        : `${C.gold}2a`,
                                }}
                            />
                        ))}
                        <span
                            className="ms-2 text-xs"
                            style={{ color: C.gray }}
                        >
                            {opened.size} / {EVIDENCE.length}
                        </span>
                    </div>
                    <PrimaryButton onClick={onNext} disabled={!allOpened}>
                        جمعت الأدلة — تابع التحليل
                    </PrimaryButton>
                </div>
                {!allOpened && (
                    <p className="text-xs" style={{ color: C.gray }}>
                        افتح الوحدات الأربع لتفعيل مرحلة التحليل.
                    </p>
                )}
            </div>
        </div>
    );
}

function EvidenceColumn({ title, tone, items }) {
    const color = tone === "observe" ? C.turquoise : C.champagne;
    return (
        <div
            className="flex flex-col gap-2 rounded-xl border p-4"
            style={{ borderColor: `${color}33` }}
        >
            <p
                className="flex items-center gap-2 text-xs font-semibold"
                style={{ color }}
            >
                {tone === "observe" ? (
                    <Eye aria-hidden="true" className="size-3.5" />
                ) : (
                    <Lightbulb aria-hidden="true" className="size-3.5" />
                )}
                {title}
            </p>
            <ul className="flex flex-col gap-2">
                {items.map((t, i) => (
                    <motion.li
                        key={t}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 + i * 0.1 }}
                        className="text-sm leading-7"
                        style={{ color: C.ivory }}
                    >
                        {t}
                    </motion.li>
                ))}
            </ul>
        </div>
    );
}

/* ---------- Stage 03 ---------- */

function StageAnalyze({ selected, setSelected, onNext }) {
    const item = INTERPRETATIONS.find((i) => i.id === selected);
    const groupId = useId();
    return (
        <div className="flex flex-col gap-10">
            <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:items-end">
                <StageHeading
                    num="03"
                    title="حلّل القصة"
                    prompt="ماذا يمكن أن تخبرنا هذه العملة عن العصر الذي تنتمي إليه؟ اختر تفسيرًا، ثم اختبره أمام الأدلة."
                />
                <div
                    role="radiogroup"
                    aria-labelledby={groupId}
                    className="grid gap-3 sm:grid-cols-3"
                >
                    <span id={groupId} className="sr-only">
                        التفسيرات المقترحة
                    </span>
                    {INTERPRETATIONS.map((it, i) => {
                        const on = selected === it.id;
                        return (
                            <button
                                key={it.id}
                                type="button"
                                role="radio"
                                aria-checked={on}
                                onClick={() => setSelected(it.id)}
                                className="mm-option flex flex-col items-start gap-3 rounded-2xl p-4 text-start"
                                data-on={on}
                            >
                                <span
                                    className="text-[11px] tracking-[0.2em]"
                                    style={{ color: on ? C.turquoise : C.gold }}
                                >
                                    تفسير {i + 1}
                                </span>
                                <span
                                    className="mm-display text-lg leading-8"
                                    style={{ color: C.ivory }}
                                >
                                    {it.title}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {item ? (
                    <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.5, ease: EASE }}
                        className="mm-panel flex flex-col gap-6 rounded-3xl p-5 sm:p-8"
                        aria-live="polite"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p
                                className="mm-display text-2xl"
                                style={{ color: C.champagne }}
                            >
                                {item.title}
                            </p>
                            <div
                                className="flex items-center gap-3 text-xs"
                                style={{ color: C.gray }}
                            >
                                قوة التفسير:
                                <span className="flex gap-1" aria-hidden="true">
                                    {[1, 2, 3].map((n) => (
                                        <span
                                            key={n}
                                            className="h-1.5 w-6 rounded-full"
                                            style={{
                                                background:
                                                    n <= item.strength
                                                        ? C.turquoise
                                                        : `${C.gold}2a`,
                                            }}
                                        />
                                    ))}
                                </span>
                                <span style={{ color: C.turquoise }}>
                                    {item.strengthLabel}
                                </span>
                            </div>
                        </div>

                        <div className="hidden grid-cols-[1fr_120px_1fr] gap-4 text-xs font-semibold md:grid">
                            <p
                                className="flex items-center gap-2"
                                style={{ color: C.turquoise }}
                            >
                                <Eye aria-hidden="true" className="size-4" />
                                ما نراه بالفعل
                            </p>
                            <span />
                            <p
                                className="flex items-center gap-2"
                                style={{ color: C.champagne }}
                            >
                                <Lightbulb
                                    aria-hidden="true"
                                    className="size-4"
                                />
                                ما يمكن أن نستنتجه
                            </p>
                        </div>

                        <ul className="flex flex-col gap-3">
                            {item.rows.map((r, i) => {
                                const support = r.type === "support";
                                const lineColor = support
                                    ? C.turquoise
                                    : C.bronze;
                                return (
                                    <li
                                        key={r.see}
                                        className="grid items-center gap-2 md:grid-cols-[1fr_120px_1fr] md:gap-4"
                                    >
                                        <motion.div
                                            initial={{ opacity: 0, x: 16 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.18 }}
                                            className="rounded-xl border p-3 text-sm leading-7"
                                            style={{
                                                borderColor: `${C.turquoise}33`,
                                                color: C.ivory,
                                                background: `${C.black}66`,
                                            }}
                                        >
                                            <span className="sr-only">
                                                ما نراه:{" "}
                                            </span>
                                            {r.see}
                                        </motion.div>
                                        <div className="relative flex h-8 items-center md:h-auto">
                                            <motion.span
                                                aria-hidden="true"
                                                className="absolute inset-x-0 top-1/2 h-px origin-right"
                                                style={{
                                                    background: `linear-gradient(to left, ${C.turquoise}, ${lineColor})`,
                                                }}
                                                initial={{ scaleX: 0 }}
                                                animate={{ scaleX: 1 }}
                                                transition={{
                                                    delay: 0.2 + i * 0.18,
                                                    duration: 0.6,
                                                    ease: EASE,
                                                }}
                                            />
                                            <motion.span
                                                initial={{
                                                    opacity: 0,
                                                    scale: 0.6,
                                                }}
                                                animate={{
                                                    opacity: 1,
                                                    scale: 1,
                                                }}
                                                transition={{
                                                    delay: 0.5 + i * 0.18,
                                                }}
                                                className="relative mx-auto rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                                                style={{
                                                    background: support
                                                        ? C.turquoise
                                                        : C.bronze,
                                                    color: support
                                                        ? C.black
                                                        : C.ivory,
                                                }}
                                            >
                                                {support ? "يدعم" : "يُضعف"}
                                            </motion.span>
                                        </div>
                                        <motion.div
                                            initial={{ opacity: 0, x: -16 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{
                                                delay: 0.35 + i * 0.18,
                                            }}
                                            className="rounded-xl border p-3 text-sm leading-7"
                                            style={{
                                                borderColor: `${C.gold}33`,
                                                color: C.ivory,
                                                background: `${C.black}66`,
                                            }}
                                        >
                                            <span className="sr-only">
                                                ما نستنتجه:{" "}
                                            </span>
                                            {r.infer}
                                        </motion.div>
                                    </li>
                                );
                            })}
                        </ul>

                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8 }}
                            className="rounded-2xl border border-dashed p-4"
                            style={{
                                borderColor: `${C.champagne}55`,
                                background: `${C.bronze}1f`,
                            }}
                        >
                            <p
                                className="mb-2 flex items-center gap-2 text-sm font-semibold"
                                style={{ color: C.champagne }}
                            >
                                <CircleHelp
                                    aria-hidden="true"
                                    className="size-4"
                                />
                                ما يحتاج إلى تحقق تاريخي
                            </p>
                            <ul className="flex flex-wrap gap-2">
                                {item.needed.map((n) => (
                                    <li
                                        key={n}
                                        className="rounded-full px-3 py-1 text-xs"
                                        style={{
                                            background: `${C.black}88`,
                                            color: C.ivory,
                                        }}
                                    >
                                        {n}
                                    </li>
                                ))}
                            </ul>
                        </motion.div>

                        <div
                            className="flex flex-wrap items-center justify-between gap-4 border-t pt-5"
                            style={{ borderColor: `${C.gold}1f` }}
                        >
                            <p
                                className="max-w-lg text-sm leading-7"
                                style={{ color: C.gray }}
                            >
                                جرّب تفسيرًا آخر وقارن. المؤرخ لا يختار الإجابة
                                الأجمل، بل الأكثر استنادًا إلى الأدلة.
                            </p>
                            <PrimaryButton onClick={onNext}>
                                تابع إلى الاكتشاف
                            </PrimaryButton>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="mm-panel grid gap-4 rounded-3xl p-8 md:grid-cols-3"
                    >
                        {[
                            { icon: Eye, t: "ما نراه بالفعل", c: C.turquoise },
                            {
                                icon: Lightbulb,
                                t: "ما يمكن أن نستنتجه",
                                c: C.champagne,
                            },
                            {
                                icon: CircleHelp,
                                t: "ما يحتاج إلى تحقق تاريخي",
                                c: C.gold,
                            },
                        ].map((b) => (
                            <div
                                key={b.t}
                                className="flex flex-col items-center gap-3 rounded-2xl border border-dashed p-6 text-center"
                                style={{ borderColor: `${b.c}44` }}
                            >
                                <b.icon
                                    aria-hidden="true"
                                    className="size-6"
                                    style={{ color: b.c }}
                                />
                                <p
                                    className="text-sm"
                                    style={{ color: C.ivory }}
                                >
                                    {b.t}
                                </p>
                            </div>
                        ))}
                        <p
                            className="text-center text-sm md:col-span-3"
                            style={{ color: C.gray }}
                        >
                            اختر أحد التفسيرات الثلاثة لترى كيف تصمد أمام
                            الأدلة.
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/* ---------- Stage 04 ---------- */

function StageDiscover({
    finished,
    onFinish,
    completedCount,
    exploredCount,
    evidenceCount,
    interpretation,
    onRestart,
    nextPageHref,
}) {
    return (
        <AnimatePresence mode="wait">
            {!finished ? (
                <motion.div
                    key="learn"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14"
                >
                    <div className="flex flex-col gap-6">
                        <StageHeading num="04" title="اكتشف وتعلّم" />
                        <div className="mm-panel flex flex-col gap-4 rounded-3xl p-6">
                            <DemoBadge className="self-start" />
                            <p
                                className="text-xs font-semibold tracking-[0.15em]"
                                style={{ color: C.turquoise }}
                            >
                                تفسير نموذجي — هوية القطعة غير موثقة
                            </p>
                            <p
                                className="mm-display text-2xl leading-[1.7]"
                                style={{ color: C.ivory }}
                            >
                                تُظهر هذه العملة كيف تجمع قطعة صغيرة بين الفن
                                والسلطة والاقتصاد.
                            </p>
                            <p
                                className="text-sm leading-8"
                                style={{ color: C.gray }}
                            >
                                صورة بارزة توحي بجهة مُصدرة ذات مكانة، ورمز
                                للعدل والقياس على الظهر، وكتابات تنتظر قراءة
                                متخصصة. أقوى ما يمكن قوله بثقة هو أنها صُممت
                                لتُرى وتُتداول — أما تحديد هويتها وعصرها ومعدنها
                                فيحتاج إلى توثيق متحفي وتحليل علمي.
                            </p>
                            {interpretation && (
                                <p
                                    className="rounded-xl p-3 text-sm leading-7"
                                    style={{
                                        background: `${C.turquoise}14`,
                                        color: C.ivory,
                                    }}
                                >
                                    تفسيرك المختار:{" "}
                                    <span style={{ color: C.champagne }}>
                                        {interpretation.title}
                                    </span>{" "}
                                    — {interpretation.strengthLabel}.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-6">
                        <div className="mm-panel rounded-3xl p-6">
                            <p
                                className="mm-display mb-4 text-2xl"
                                style={{ color: C.champagne }}
                            >
                                ما تعلّمته في هذه الرحلة
                            </p>
                            <ul className="flex flex-col gap-3">
                                {LEARNED.map((l, i) => (
                                    <motion.li
                                        key={l}
                                        initial={{ opacity: 0, x: -14 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{
                                            delay: 0.2 + i * 0.12,
                                            ease: EASE,
                                        }}
                                        className="flex items-center gap-3 rounded-xl border p-3 text-sm"
                                        style={{
                                            borderColor: `${C.gold}22`,
                                            color: C.ivory,
                                        }}
                                    >
                                        <span
                                            className="grid size-6 shrink-0 place-items-center rounded-full"
                                            style={{ background: C.turquoise }}
                                        >
                                            <Check
                                                aria-hidden="true"
                                                className="size-3.5"
                                                style={{ color: C.black }}
                                            />
                                        </span>
                                        {l}
                                    </motion.li>
                                ))}
                            </ul>
                        </div>
                        <PrimaryButton
                            onClick={onFinish}
                            icon={Award}
                            className="self-start"
                        >
                            اختم الرحلة
                        </PrimaryButton>
                    </div>
                </motion.div>
            ) : (
                <motion.div
                    key="done"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, ease: EASE }}
                    className="mm-panel relative overflow-hidden rounded-[2rem] px-6 py-14 text-center sm:px-12"
                >
                    <div
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                            background: `radial-gradient(circle at 50% 30%, ${C.gold}22, transparent 60%)`,
                        }}
                    />
                    <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-6">
                        <div className="relative size-40">
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 100 100"
                                className="absolute -inset-4 size-[calc(100%+2rem)] -rotate-90"
                            >
                                <circle
                                    cx="50"
                                    cy="50"
                                    r="47"
                                    fill="none"
                                    stroke={`${C.gold}2a`}
                                    strokeWidth="1.2"
                                />
                                <motion.circle
                                    cx="50"
                                    cy="50"
                                    r="47"
                                    fill="none"
                                    stroke={C.turquoise}
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: completedCount / 4 }}
                                    transition={{ duration: 1.6, ease: EASE }}
                                />
                            </svg>
                            <Coin3D
                                autoRotate
                                interactive={false}
                                thickness={8}
                                ariaLabel="وسام إكمال الرحلة"
                            />
                        </div>
                        <p
                            className="text-xs tracking-[0.22em]"
                            style={{ color: C.turquoise }}
                        >
                            اكتملت الرحلة · {completedCount} / 4
                        </p>
                        <h3
                            className="mm-display text-balance text-4xl sm:text-5xl"
                            style={{ color: C.champagne }}
                        >
                            أحسنت! أصبحت مستكشفًا للتراث.
                        </h3>
                        <dl className="grid w-full grid-cols-3 gap-3">
                            {[
                                {
                                    k: "نقاط لاحظتها",
                                    v: `${exploredCount}/${HOTSPOTS.length}`,
                                },
                                {
                                    k: "أدلة جمعتها",
                                    v: `${evidenceCount}/${EVIDENCE.length}`,
                                },
                                {
                                    k: "مراحل أكملتها",
                                    v: `${completedCount}/4`,
                                },
                            ].map((s) => (
                                <div
                                    key={s.k}
                                    className="rounded-2xl border p-3"
                                    style={{
                                        borderColor: `${C.gold}22`,
                                        background: `${C.black}66`,
                                    }}
                                >
                                    <dt
                                        className="text-[11px]"
                                        style={{ color: C.gray }}
                                    >
                                        {s.k}
                                    </dt>
                                    <dd
                                        className="mm-display text-2xl"
                                        style={{ color: C.ivory }}
                                    >
                                        {s.v}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        <p
                            className="max-w-lg text-sm leading-8"
                            style={{ color: C.gray }}
                        >
                            تعلّمت أن تلاحظ قبل أن تحكم، وأن تقرأ الرموز
                            والنقوش، وأن تفرّق بين الدليل والاستنتاج، وأن تربط
                            القطعة بسياقها التاريخي.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-3">
                            <GhostButton icon={RefreshCw} onClick={onRestart}>
                                أعد التجربة
                            </GhostButton>
                            <PrimaryButton href={nextPageHref}>
                                انتقل إلى عوالم المعرفة
                            </PrimaryButton>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

/* ------------------------------------------------------------------ */
/* Discovery portals                                                   */
/* ------------------------------------------------------------------ */

const PORTALS = [
    {
        id: "shape",
        title: "سر شكلها",
        text: "الوجه والظهر والحواف والبروز والنقوش.",
        image: ASSETS.portrait,
        icon: Compass,
    },
    {
        id: "value",
        title: "حكاية قيمتها",
        text: "القيمة والتبادل والفئات وقرار الشراء.",
        image: ASSETS.value,
        icon: Coins,
    },
    {
        id: "time",
        title: "رحلتها عبر الزمن",
        text: "من المقايضة إلى المدفوعات الرقمية.",
        image: ASSETS.time,
        icon: Hourglass,
    },
    {
        id: "future",
        title: "مستقبلها",
        text: "العملة والورق والرقمي: مقارنة وتأمّل.",
        image: ASSETS.future,
        icon: Sparkles,
    },
];

function DiscoveryPortals() {
    const [open, setOpen] = useState(null);
    const close = useCallback(() => setOpen(null), []);
    const portal = PORTALS.find((p) => p.id === open);

    return (
        <section
            id="portals"
            aria-labelledby="portals-title"
            className="relative scroll-mt-16 py-24 lg:py-32"
        >
            <div className="mx-auto max-w-7xl px-5 lg:px-10">
                <Reveal className="mb-12 flex flex-col items-center gap-4 text-center">
                    <Eyebrow>بوابات اكتشاف اختيارية</Eyebrow>
                    <h2
                        id="portals-title"
                        className="mm-display text-balance text-3xl sm:text-4xl lg:text-5xl"
                        style={{ color: C.champagne }}
                    >
                        أربعة أبواب أخرى إلى العملة نفسها
                    </h2>
                </Reveal>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {PORTALS.map((p, i) => (
                        <Reveal key={p.id} delay={i * 0.1}>
                            <button
                                type="button"
                                onClick={() => setOpen(p.id)}
                                className="mm-portal group relative flex aspect-[3/4] w-full flex-col justify-end overflow-hidden rounded-3xl p-6 text-start"
                                aria-haspopup="dialog"
                            >
                                <Image
                                    src={p.image}
                                    alt=""
                                    fill
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                    className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-110"
                                />
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        background: `linear-gradient(to top, ${C.black} 10%, ${C.black}99 45%, transparent)`,
                                    }}
                                />
                                <div
                                    aria-hidden="true"
                                    className="absolute inset-3 rounded-[1.25rem] border opacity-60 transition-opacity group-hover:opacity-100"
                                    style={{ borderColor: `${C.gold}44` }}
                                />
                                <div className="relative flex flex-col gap-3">
                                    <span
                                        className="grid size-11 place-items-center rounded-full border backdrop-blur"
                                        style={{
                                            borderColor: `${C.gold}55`,
                                            background: `${C.black}88`,
                                        }}
                                    >
                                        <p.icon
                                            aria-hidden="true"
                                            className="size-5"
                                            style={{ color: C.champagne }}
                                        />
                                    </span>
                                    <h3
                                        className="mm-display text-2xl"
                                        style={{ color: C.ivory }}
                                    >
                                        {p.title}
                                    </h3>
                                    <p
                                        className="text-sm leading-7"
                                        style={{ color: C.gray }}
                                    >
                                        {p.text}
                                    </p>
                                    <span
                                        className="inline-flex items-center gap-2 text-xs font-semibold"
                                        style={{ color: C.turquoise }}
                                    >
                                        افتح البوابة
                                        <ArrowLeft
                                            aria-hidden="true"
                                            className="size-3.5 transition-transform group-hover:-translate-x-1"
                                        />
                                    </span>
                                </div>
                            </button>
                        </Reveal>
                    ))}
                </div>
            </div>

            <Modal
                open={!!portal}
                onClose={close}
                title={portal?.title}
                image={portal?.image}
            >
                {open === "shape" && <ShapePortal />}
                {open === "value" && <ValuePortal />}
                {open === "time" && <TimePortal />}
                {open === "future" && <FuturePortal />}
            </Modal>
        </section>
    );
}

function Modal({ open, onClose, title, image, children }) {
    const closeRef = useRef(null);
    const titleId = useId();
    useEffect(() => {
        if (!open) return undefined;
        const previous = document.activeElement;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        closeRef.current?.focus();
        const onKey = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", onKey);
            previous?.focus?.();
        };
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    dir="rtl"
                >
                    <button
                        type="button"
                        aria-label="إغلاق النافذة"
                        tabIndex={-1}
                        onClick={onClose}
                        className="absolute inset-0 cursor-default backdrop-blur-md"
                        style={{ background: `${C.black}cc` }}
                    />
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby={titleId}
                        initial={{ opacity: 0, y: 40, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 30, scale: 0.98 }}
                        transition={{ duration: 0.5, ease: EASE }}
                        className="relative flex max-h-[92svh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border sm:rounded-3xl"
                        style={{
                            borderColor: `${C.gold}33`,
                            background: C.charcoal,
                        }}
                    >
                        <div className="relative h-28 shrink-0 sm:h-36">
                            {image && (
                                <Image
                                    src={image}
                                    alt=""
                                    fill
                                    sizes="768px"
                                    className="object-cover opacity-60"
                                />
                            )}
                            <div
                                className="absolute inset-0"
                                style={{
                                    background: `linear-gradient(to top, ${C.charcoal}, transparent)`,
                                }}
                            />
                            <h2
                                id={titleId}
                                className="mm-display absolute bottom-3 right-6 text-3xl"
                                style={{ color: C.champagne }}
                            >
                                {title}
                            </h2>
                            <button
                                ref={closeRef}
                                type="button"
                                onClick={onClose}
                                aria-label="إغلاق"
                                className="mm-icon-btn absolute top-4 left-4 grid size-10 place-items-center rounded-full"
                            >
                                <X aria-hidden="true" className="size-5" />
                            </button>
                        </div>
                        <div className="overflow-y-auto p-6 pt-4">
                            {children}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

function ShapePortal() {
    const tabs = [
        {
            id: "front",
            label: "الوجه",
            image: ASSETS.front,
            text: "الوجه الأمامي يحمل عادة الصورة الأهم — هنا صورة جانبية بتاج مشع. اتجاه الصورة وطريقة قص الكتفين من سمات الطراز الفني.",
        },
        {
            id: "reverse",
            label: "الظهر",
            image: ASSETS.reverse,
            text: "الظهر يحمل الرسالة: شخص واقف يحمل ميزانًا وعصا. اختيار الرمز ليس عشوائيًا، بل يعكس قيمة أرادت الجهة المُصدرة إبرازها.",
        },
        {
            id: "edge",
            label: "الحواف",
            image: ASSETS.edge,
            text: "الحافة تكشف أثر الصنع والاستخدام: هل هي منتظمة؟ هل فيها تشققات من الضرب؟ هل تآكلت من كثرة التداول؟",
        },
        {
            id: "relief",
            label: "البروز",
            image: ASSETS.portrait,
            text: "البروز هو ارتفاع التصميم عن سطح العملة. الأجزاء الأعلى تتآكل أولًا، لذلك تبدو أفتح لونًا من التجاويف.",
        },
        {
            id: "text",
            label: "النقوش",
            image: ASSETS.inscription,
            text: "النقوش الكتابية تدور غالبًا مع الإطار. قراءتها تبدأ من نقطة محددة وتحتاج إلى معرفة باللغة والاختصارات المستخدمة.",
        },
    ];
    const [tab, setTab] = useState(tabs[0].id);
    const t = tabs.find((x) => x.id === tab);
    return (
        <div className="flex flex-col gap-5">
            <div
                role="tablist"
                aria-label="عناصر شكل العملة"
                className="flex flex-wrap gap-2"
            >
                {tabs.map((x) => (
                    <button
                        key={x.id}
                        type="button"
                        role="tab"
                        aria-selected={tab === x.id}
                        onClick={() => setTab(x.id)}
                        className="mm-seg rounded-full px-4 py-2 text-xs font-medium"
                    >
                        {x.label}
                    </button>
                ))}
            </div>
            <AnimatePresence mode="wait">
                <motion.div
                    key={t.id}
                    role="tabpanel"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="grid items-center gap-5 sm:grid-cols-[200px_1fr]"
                >
                    <div
                        className="relative mx-auto aspect-square w-48 overflow-hidden rounded-full"
                        style={{ boxShadow: `0 0 0 1px ${C.gold}44` }}
                    >
                        {t.id === "front" || t.id === "reverse" ? (
                            <CoinFace
                                src={t.image}
                                alt={`العملة التوضيحية — ${t.label}`}
                                sizes="200px"
                            />
                        ) : (
                            <Image
                                src={t.image}
                                alt={`لقطة مقرّبة — ${t.label}`}
                                fill
                                sizes="200px"
                                className="object-cover"
                            />
                        )}
                    </div>
                    <p className="leading-8" style={{ color: C.ivory }}>
                        {t.text}
                    </p>
                </motion.div>
            </AnimatePresence>
            <DemoBadge className="self-start" />
        </div>
    );
}

function ValuePortal() {
    const items = [
        { name: "رغيف خبز", price: 3 },
        { name: "جرة زيت", price: 12 },
        { name: "قطعة قماش", price: 27 },
    ];
    const denominations = [1, 5, 10];
    const [itemIdx, setItemIdx] = useState(0);
    const [counts, setCounts] = useState({ 1: 0, 5: 0, 10: 0 });
    const total = denominations.reduce((s, d) => s + d * counts[d], 0);
    const price = items[itemIdx].price;
    const diff = total - price;

    const change = (d, delta) =>
        setCounts((c) => ({
            ...c,
            [d]: Math.max(0, Math.min(9, c[d] + delta)),
        }));

    let status;
    if (total === 0)
        status = { tone: C.gray, text: "أضف قطعًا نقدية لتدفع ثمن السلعة." };
    else if (diff < 0)
        status = {
            tone: C.champagne,
            text: `ينقصك ${-diff} وحدة. فكّر: أي فئة تكمل المبلغ بأقل عدد من القطع؟`,
        };
    else if (diff === 0)
        status = {
            tone: C.turquoise,
            text: "دفعت المبلغ بدقة! هكذا تسهّل الفئات المختلفة التبادل دون حاجة إلى باقٍ.",
        };
    else
        status = {
            tone: C.champagne,
            text: `دفعت أكثر بـ ${diff} وحدة. سيحتاج البائع إلى «فكّة» من فئات أصغر — ولهذا وُجدت الفئات الصغيرة.`,
        };

    return (
        <div className="flex flex-col gap-6">
            <p className="leading-8" style={{ color: C.gray }}>
                القيمة اتفاق بين الناس. حين تحمل العملة قيمة متفقًا عليها، يصبح
                التبادل أسرع من المقايضة. جرّب أن تدفع ثمن سلعة في سوق افتراضي.
            </p>
            <div
                role="radiogroup"
                aria-label="اختر سلعة"
                className="grid grid-cols-3 gap-2"
            >
                {items.map((it, i) => (
                    <button
                        key={it.name}
                        type="button"
                        role="radio"
                        aria-checked={itemIdx === i}
                        onClick={() => {
                            setItemIdx(i);
                            setCounts({ 1: 0, 5: 0, 10: 0 });
                        }}
                        className="mm-option flex flex-col items-center gap-1 rounded-xl p-3"
                        data-on={itemIdx === i}
                    >
                        <span className="text-sm" style={{ color: C.ivory }}>
                            {it.name}
                        </span>
                        <span
                            className="text-xs"
                            style={{ color: C.turquoise }}
                        >
                            {it.price} وحدة
                        </span>
                    </button>
                ))}
            </div>
            <div className="grid grid-cols-3 gap-3">
                {denominations.map((d) => (
                    <div
                        key={d}
                        className="flex flex-col items-center gap-3 rounded-2xl border p-4"
                        style={{ borderColor: `${C.gold}22` }}
                    >
                        <span
                            className="mm-display grid size-14 place-items-center rounded-full text-xl"
                            style={{
                                background: `radial-gradient(circle at 35% 30%, ${C.champagne}, ${C.bronze})`,
                                color: C.black,
                            }}
                        >
                            {d}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                aria-label={`إزالة قطعة من فئة ${d}`}
                                onClick={() => change(d, -1)}
                                className="mm-icon-btn grid size-8 place-items-center rounded-full"
                            >
                                <Minus
                                    aria-hidden="true"
                                    className="size-3.5"
                                />
                            </button>
                            <span
                                className="w-5 text-center text-sm"
                                aria-live="polite"
                                style={{ color: C.ivory }}
                            >
                                {counts[d]}
                            </span>
                            <button
                                type="button"
                                aria-label={`إضافة قطعة من فئة ${d}`}
                                onClick={() => change(d, 1)}
                                className="mm-icon-btn grid size-8 place-items-center rounded-full"
                            >
                                <Plus aria-hidden="true" className="size-3.5" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            <div
                className="flex flex-col gap-2 rounded-2xl p-4"
                style={{ background: `${C.black}88` }}
                aria-live="polite"
            >
                <p className="text-sm" style={{ color: C.gray }}>
                    المجموع:{" "}
                    <span
                        className="mm-display text-xl"
                        style={{ color: C.ivory }}
                    >
                        {total}
                    </span>{" "}
                    / {price} وحدة
                </p>
                <p className="text-sm leading-7" style={{ color: status.tone }}>
                    {status.text}
                </p>
            </div>
            <p className="text-xs" style={{ color: C.gray }}>
                الأسعار والفئات افتراضية لأغراض التعلم، ولا تمثل نظامًا نقديًا
                تاريخيًا بعينه.
            </p>
        </div>
    );
}

function TimePortal() {
    const steps = [
        {
            title: "المقايضة",
            icon: Hand,
            text: "تبادل سلعة بسلعة مباشرة. المشكلة: يجب أن يريد كل طرف ما يملكه الآخر في الوقت نفسه.",
            shift: "القيمة مرتبطة بالسلعة ذاتها.",
        },
        {
            title: "العملات المعدنية",
            icon: Coins,
            text: "قطع معدنية بقيمة متفق عليها وتصميم يدل على الجهة الضامنة. يسهل عدّها وحملها وادخارها.",
            shift: "القيمة مضمونة بالمعدن والسلطة المُصدرة.",
        },
        {
            title: "النقود الورقية",
            icon: BookOpen,
            text: "ورقة خفيفة تمثل قيمة أكبر من قيمة مادتها، وتعتمد على ثقة الناس في الجهة التي أصدرتها.",
            shift: "القيمة قائمة على الثقة لا على المادة.",
        },
        {
            title: "المدفوعات الرقمية",
            icon: Sparkles,
            text: "انتقال القيمة عبر بطاقات وتطبيقات وشبكات، دون أن يلمس أحد أي نقود.",
            shift: "القيمة أصبحت معلومة تنتقل عبر الشبكة.",
        },
    ];
    const [i, setI] = useState(1);
    const s = steps[i];
    return (
        <div className="flex flex-col gap-6">
            <ol className="relative grid grid-cols-4 gap-2">
                <span
                    aria-hidden="true"
                    className="absolute inset-x-[12%] top-5 h-px"
                    style={{ background: `${C.gold}33` }}
                />
                {steps.map((st, idx) => (
                    <li key={st.title} className="relative flex justify-center">
                        <button
                            type="button"
                            onClick={() => setI(idx)}
                            aria-current={i === idx ? "step" : undefined}
                            className="flex flex-col items-center gap-2"
                        >
                            <span
                                className="grid size-10 place-items-center rounded-full border transition-colors"
                                style={{
                                    borderColor:
                                        i === idx ? C.turquoise : `${C.gold}44`,
                                    background:
                                        i === idx ? C.turquoise : C.charcoal,
                                }}
                            >
                                <st.icon
                                    aria-hidden="true"
                                    className="size-4"
                                    style={{
                                        color:
                                            i === idx ? C.black : C.champagne,
                                    }}
                                />
                            </span>
                            <span
                                className="text-center text-[11px] sm:text-xs"
                                style={{ color: i === idx ? C.ivory : C.gray }}
                            >
                                {st.title}
                            </span>
                        </button>
                    </li>
                ))}
            </ol>
            <AnimatePresence mode="wait">
                <motion.div
                    key={s.title}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 14 }}
                    className="flex flex-col gap-3 rounded-2xl border p-5"
                    style={{ borderColor: `${C.gold}22` }}
                >
                    <p
                        className="mm-display text-2xl"
                        style={{ color: C.champagne }}
                    >
                        {s.title}
                    </p>
                    <p className="leading-8" style={{ color: C.ivory }}>
                        {s.text}
                    </p>
                    <p className="text-sm" style={{ color: C.turquoise }}>
                        ما الذي تغيّر؟ {s.shift}
                    </p>
                </motion.div>
            </AnimatePresence>
            <div className="flex items-center justify-between">
                <GhostButton
                    icon={ChevronRight}
                    onClick={() => setI((v) => Math.max(0, v - 1))}
                >
                    السابق
                </GhostButton>
                <span className="text-xs" style={{ color: C.gray }}>
                    {i + 1} / {steps.length}
                </span>
                <button
                    type="button"
                    onClick={() =>
                        setI((v) => Math.min(steps.length - 1, v + 1))
                    }
                    className="mm-btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm"
                >
                    التالي
                    <ChevronLeft aria-hidden="true" className="size-4" />
                </button>
            </div>
            <p className="text-xs" style={{ color: C.gray }}>
                تسلسل مفاهيمي مبسّط؛ في الواقع تعايشت هذه الوسائل وتداخلت عبر
                مجتمعات وعصور مختلفة.
            </p>
        </div>
    );
}

function FuturePortal() {
    const criteria = [
        { k: "يمكن لمسها", v: ["نعم", "نعم", "لا"] },
        { k: "تعمل دون شبكة", v: ["نعم", "نعم", "غالبًا لا"] },
        { k: "سهولة الحمل بكميات كبيرة", v: ["صعبة", "متوسطة", "سهلة جدًا"] },
        { k: "تترك أثرًا ماديًا للمتاحف", v: ["نعم", "نعم", "أثر رقمي"] },
        { k: "سرعة الدفع عن بُعد", v: ["غير ممكنة", "غير ممكنة", "فورية"] },
    ];
    const options = [
        {
            id: "digital",
            t: "رقميًا بالكامل",
            r: "ربما. لكن فكّر: كيف سيدرس مؤرخو المستقبل عصرنا إن لم تبقَ عملات يمكن لمسها؟",
        },
        {
            id: "mixed",
            t: "مزيج من الوسائل",
            r: "هذا ما حدث كثيرًا عبر التاريخ: الوسائل الجديدة لا تلغي القديمة فورًا، بل تتعايش معها.",
        },
        {
            id: "new",
            t: "بطريقة لم تُخترع بعد",
            r: "خيال المستكشف! كل وسيلة دفع كانت يومًا فكرة جديدة لم يتخيلها من سبقوها.",
        },
    ];
    const [choice, setChoice] = useState(null);
    const heads = ["العملة المعدنية", "النقود الورقية", "الدفع الرقمي"];
    return (
        <div className="flex flex-col gap-6">
            <div
                className="overflow-x-auto rounded-2xl border"
                style={{ borderColor: `${C.gold}22` }}
            >
                <table className="w-full min-w-[480px] text-sm">
                    <caption className="sr-only">
                        مقارنة بين وسائل الدفع
                    </caption>
                    <thead>
                        <tr style={{ background: `${C.black}88` }}>
                            <th
                                scope="col"
                                className="p-3 text-start font-medium"
                                style={{ color: C.gray }}
                            >
                                المعيار
                            </th>
                            {heads.map((h) => (
                                <th
                                    key={h}
                                    scope="col"
                                    className="p-3 text-start font-semibold"
                                    style={{ color: C.champagne }}
                                >
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {criteria.map((c) => (
                            <tr
                                key={c.k}
                                className="border-t"
                                style={{ borderColor: `${C.gold}1a` }}
                            >
                                <th
                                    scope="row"
                                    className="p-3 text-start font-normal"
                                    style={{ color: C.gray }}
                                >
                                    {c.k}
                                </th>
                                {c.v.map((v, i) => (
                                    <td
                                        key={i}
                                        className="p-3"
                                        style={{ color: C.ivory }}
                                    >
                                        {v}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="flex flex-col gap-3">
                <p className="mm-display text-xl" style={{ color: C.ivory }}>
                    كيف تتوقع أن يدفع الناس بعد عشرين عامًا؟
                </p>
                <div
                    role="radiogroup"
                    aria-label="توقعك لمستقبل الدفع"
                    className="grid gap-2 sm:grid-cols-3"
                >
                    {options.map((o) => (
                        <button
                            key={o.id}
                            type="button"
                            role="radio"
                            aria-checked={choice === o.id}
                            onClick={() => setChoice(o.id)}
                            className="mm-option rounded-xl p-3 text-sm"
                            data-on={choice === o.id}
                            style={{ color: C.ivory }}
                        >
                            {o.t}
                        </button>
                    ))}
                </div>
                <AnimatePresence mode="wait">
                    {choice && (
                        <motion.p
                            key={choice}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="rounded-xl p-3 text-sm leading-7"
                            style={{
                                background: `${C.turquoise}14`,
                                color: C.ivory,
                            }}
                            aria-live="polite"
                        >
                            {options.find((o) => o.id === choice).r}
                        </motion.p>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Closing                                                             */
/* ------------------------------------------------------------------ */

function Closing({ nextPageHref }) {
    return (
        <section
            aria-labelledby="closing-title"
            className="relative isolate overflow-hidden border-t py-24 lg:py-32"
            style={{ borderColor: `${C.gold}1a` }}
        >
            <div aria-hidden="true" className="absolute inset-0 -z-10">
                <Image
                    src={ASSETS.hall}
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-cover opacity-25"
                />
                <div
                    className="absolute inset-0"
                    style={{
                        background: `radial-gradient(ellipse at center, transparent 0%, ${C.black} 70%)`,
                    }}
                />
            </div>
            <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 px-5 text-center">
                <Reveal>
                    <div className="w-40 sm:w-48">
                        <Coin3D
                            interactive={false}
                            thickness={10}
                            ariaLabel="العملة التوضيحية"
                        />
                    </div>
                </Reveal>
                <Reveal delay={0.1}>
                    <h2
                        id="closing-title"
                        className="mm-display text-balance text-3xl leading-[1.5] sm:text-4xl lg:text-5xl"
                        style={{ color: C.champagne }}
                    >
                        الماضي لا يتحدث وحده... نحن نتعلم كيف نقرأه.
                    </h2>
                </Reveal>
                <Reveal delay={0.2}>
                    <p
                        className="max-w-xl text-pretty leading-8"
                        style={{ color: C.gray }}
                    >
                        ابدأ رحلتك، واكتشف كيف يمكن لقطعة صغيرة أن تفتح نافذة
                        على عالم كامل.
                    </p>
                </Reveal>
                <Reveal delay={0.3}>
                    <PrimaryButton href={nextPageHref}>
                        انتقل إلى عوالم المعرفة
                    </PrimaryButton>
                </Reveal>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* Scoped styles                                                       */
/* ------------------------------------------------------------------ */

const GLOBAL_CSS = `
.mm-root { font-family: var(--font-mm-body), system-ui, sans-serif; }
.mm-display { font-family: var(--font-mm-display), serif; font-weight: 700; }
.mm-root ::selection { background: ${C.turquoise}; color: ${C.black}; }
.mm-root :focus-visible { outline: 2px solid ${C.turquoise}; outline-offset: 3px; }

.mm-face { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.mm-sheen {
  background: linear-gradient(115deg, transparent 30%, rgba(255,236,200,0.22) 48%, rgba(255,236,200,0.05) 56%, transparent 70%);
  background-size: 260% 260%;
  background-position: var(--mm-sheen, 50%) 50%;
  mix-blend-mode: screen;
}
.mm-rim {
  box-shadow: inset 0 0 0 1px rgba(224,189,134,0.28), inset 0 -18px 40px rgba(0,0,0,0.55), inset 0 14px 30px rgba(255,230,190,0.08);
}

.mm-btn-primary {
  background: linear-gradient(135deg, ${C.champagne}, ${C.gold});
  color: ${C.black};
  box-shadow: 0 10px 30px -10px ${C.gold}99;
}
.mm-btn-primary:hover:not(:disabled) { box-shadow: 0 14px 40px -10px ${C.champagne}cc; transform: translateY(-1px); }
.mm-btn-ghost { border: 1px solid ${C.gold}55; color: ${C.ivory}; background: ${C.black}66; }
.mm-btn-ghost:hover { border-color: ${C.turquoise}; color: ${C.turquoise}; }
.mm-icon-btn { border: 1px solid ${C.gold}40; color: ${C.champagne}; background: ${C.black}88; }
.mm-icon-btn:hover { border-color: ${C.turquoise}; color: ${C.turquoise}; }
.mm-seg { color: ${C.gray}; transition: all .3s; }
.mm-seg:hover { color: ${C.ivory}; }
.mm-seg[aria-pressed="true"], .mm-seg[aria-selected="true"] { background: ${C.turquoise}; color: ${C.black}; }
.mm-navlink { color: ${C.gray}; }
.mm-navlink:hover { color: ${C.champagne}; }
.mm-chip { border: 1px solid ${C.gold}33; color: ${C.ivory}; background: ${C.black}66; transition: all .3s; }
.mm-chip:hover { border-color: ${C.turquoise}88; }
.mm-chip[aria-pressed="true"] { border-color: ${C.champagne}; background: ${C.gold}22; color: ${C.champagne}; }
.mm-panel { border: 1px solid ${C.gold}22; background: linear-gradient(160deg, ${C.charcoal}f2, ${C.black}f2); box-shadow: 0 30px 80px -40px #000; }
.mm-option { border: 1px solid ${C.gold}26; background: ${C.black}66; transition: all .3s; }
.mm-option:hover { border-color: ${C.turquoise}77; }
.mm-option[data-on="true"] { border-color: ${C.turquoise}; background: ${C.turquoise}14; box-shadow: 0 0 0 1px ${C.turquoise}44, 0 10px 30px -15px ${C.turquoise}88; }
.mm-step[data-active="true"] { background: ${C.gold}14; }
.mm-step:hover { background: ${C.gold}0d; }
.mm-evidence { border: 1px solid ${C.gold}33; background: ${C.black}cc; backdrop-filter: blur(6px); transition: all .35s; }
.mm-evidence:hover { border-color: ${C.turquoise}99; scale: 1.04; }
.mm-evidence[data-active="true"] { border-color: ${C.turquoise}; box-shadow: 0 0 30px -6px ${C.turquoise}99; }
.mm-portal { border: 1px solid ${C.gold}22; box-shadow: 0 30px 60px -30px #000; transition: transform .6s cubic-bezier(.22,1,.36,1), box-shadow .6s; }
.mm-portal:hover { transform: translateY(-6px) perspective(900px) rotateX(2deg); box-shadow: 0 40px 80px -30px ${C.gold}55; }

.mm-grid {
  background-image: linear-gradient(${C.gold}0d 1px, transparent 1px), linear-gradient(90deg, ${C.gold}0d 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(ellipse at center, #000 30%, transparent 75%);
}

@keyframes mm-spin { to { transform: rotate(360deg); } }
@keyframes mm-spin-rev { to { transform: rotate(-360deg); } }
@keyframes mm-ping { 0% { transform: scale(1); opacity: .9; } 80%, 100% { transform: scale(2); opacity: 0; } }
@keyframes mm-pulse { 50% { opacity: .35; } }
@keyframes mm-float { 0%, 100% { transform: translateY(0); opacity: 0; } 20%, 80% { opacity: .8; } 50% { transform: translateY(-40px); } }
.mm-orbit-slow { animation: mm-spin 120s linear infinite; }
.mm-orbit-rev { animation: mm-spin-rev 80s linear infinite; }
.mm-ping { animation: mm-ping 2.2s cubic-bezier(0,0,.2,1) infinite; }
.mm-pulse-dot { animation: mm-pulse 2.4s ease-in-out infinite; }
.mm-particle { animation: mm-float 8s ease-in-out infinite; opacity: 0; }

@media (prefers-reduced-motion: reduce) {
  .mm-orbit-slow, .mm-orbit-rev, .mm-ping, .mm-pulse-dot, .mm-particle { animation: none !important; }
  .mm-particle { opacity: .5; }
  .mm-portal:hover, .mm-btn-primary:hover:not(:disabled) { transform: none; }
}
`;
