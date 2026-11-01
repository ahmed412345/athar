"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Reem_Kufi, IBM_Plex_Sans_Arabic } from "next/font/google";
import { C } from "@/lib/colors";
import {
    AnimatePresence,
    MotionConfig,
    motion,
    useReducedMotion,
    useScroll,
    useTransform,
} from "framer-motion";
import {
    ArrowDown,
    ArrowLeft,
    ArrowRight,
    ArrowUp,
    Bird,
    BookOpen,
    Calculator,
    Check,
    ChevronLeft,
    Download,
    FlaskConical,
    Gem,
    GripVertical,
    Landmark,
    Map as MapIcon,
    Menu,
    Palette,
    RotateCcw,
    Sailboat,
    Scale,
    Sparkles,
    Star,
    Sun,
    Undo2,
    Wheat,
    X,
} from "lucide-react";

const display = Reem_Kufi({
    subsets: ["arabic", "latin"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-display",
});
const body = IBM_Plex_Sans_Arabic({
    subsets: ["arabic", "latin"],
    weight: ["300", "400", "500", "600"],
    variable: "--font-body",
});

// Update to the route of PAGE ONE ("رحلة اكتشاف القطعة الأثرية") inside the larger application.
const PAGE_ONE_HREF = "/";
const COIN_SRC = "/musemap-coin.png";

const WRONG = "#D07A5E";

/* ---------------------------------------------------------------- */
/* Shared primitives                                                 */
/* ---------------------------------------------------------------- */

function cx(...c) {
    return c.filter(Boolean).join(" ");
}

const fmt = (cents) =>
    (cents / 100).toLocaleString("en-US", { maximumFractionDigits: 2 });

function Reveal({ children, delay = 0, className }) {
    return (
        <motion.div
            className={className}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
        >
            {children}
        </motion.div>
    );
}

function Eyebrow({ children }) {
    return (
        <p
            className="flex items-center gap-3 font-sans text-[11px] tracking-[0.35em] text-[#16A6A0]"
            dir="ltr"
        >
            <span className="h-px w-8 bg-[#16A6A0]/60" aria-hidden="true" />
            {children}
            <span className="h-px w-8 bg-[#16A6A0]/60" aria-hidden="true" />
        </p>
    );
}

function Btn({ children, variant = "gold", className, ...props }) {
    const styles = {
        gold: "bg-gradient-to-b from-[#E0BD86] to-[#C5A06A] text-[#050707] hover:brightness-110 shadow-[0_8px_30px_-10px_rgba(197,160,106,0.6)]",
        turquoise: "bg-[#16A6A0] text-[#050707] hover:brightness-110",
        ghost: "border border-[#C5A06A]/40 text-[#E0BD86] hover:bg-[#C5A06A]/10",
        subtle: "border border-white/10 text-[#E8E2D8] hover:border-[#16A6A0]/60 hover:text-white",
    };
    return (
        <button
            type="button"
            className={cx(
                "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050707] disabled:cursor-not-allowed disabled:opacity-40",
                styles[variant],
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}

function Note({ children, tone = "info" }) {
    return (
        <p
            className={cx(
                "rounded-xl border px-4 py-3 text-xs leading-relaxed",
                tone === "info"
                    ? "border-[#16A6A0]/25 bg-[#16A6A0]/5 text-[#AAA9A3]"
                    : "border-[#C5A06A]/30 bg-[#C5A06A]/5 text-[#E0BD86]",
            )}
        >
            {children}
        </p>
    );
}

function Feedback({ ok, children }) {
    return (
        <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={cx(
                "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed",
                ok
                    ? "border-[#16A6A0]/50 bg-[#16A6A0]/10 text-[#E8E2D8]"
                    : "border-[#D07A5E]/50 bg-[#D07A5E]/10 text-[#E8E2D8]",
            )}
        >
            <span
                className={cx(
                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                    ok
                        ? "bg-[#16A6A0] text-[#050707]"
                        : "bg-[#D07A5E] text-[#050707]",
                )}
                aria-hidden="true"
            >
                {ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
            </span>
            <div>{children}</div>
        </motion.div>
    );
}

function Coin({
    className,
    spin = true,
    alt = "عملة أثرية مضيئة في مركز عوالم المعرفة",
}) {
    const reduce = useReducedMotion();
    return (
        <motion.div
            className={cx("relative aspect-square", className)}
            style={{ perspective: 900 }}
            animate={spin && !reduce ? { y: [0, -8, 0] } : undefined}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
            <motion.div
                className="relative h-full w-full overflow-hidden rounded-full shadow-[0_30px_80px_-20px_rgba(197,160,106,0.55),inset_0_0_0_2px_rgba(224,189,134,0.25)]"
                animate={
                    spin && !reduce ? { rotateY: [-14, 14, -14] } : undefined
                }
                transition={{
                    duration: 10,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            >
                <img
                    src={COIN_SRC}
                    alt={alt}
                    className="absolute left-1/2 top-1/2 h-auto w-[250%] max-w-none -translate-x-1/2 -translate-y-1/2 select-none"
                    draggable={false}
                />
                <div
                    className="mm-glint pointer-events-none absolute inset-0 rounded-full"
                    aria-hidden="true"
                />
            </motion.div>
        </motion.div>
    );
}

function Modal({ open, onClose, title, subtitle, children }) {
    const closeRef = useRef(null);
    useEffect(() => {
        if (!open) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        closeRef.current?.focus();
        return () => {
            document.body.style.overflow = prev;
            window.removeEventListener("keydown", onKey);
        };
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <button
                        type="button"
                        aria-label="إغلاق النافذة"
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        onClick={onClose}
                    />
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-label={title}
                        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-t-3xl border border-[#C5A06A]/25 bg-[#0b0e0d] shadow-2xl sm:rounded-3xl"
                        initial={{ y: 60, opacity: 0, scale: 0.97 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: 40, opacity: 0, scale: 0.98 }}
                        transition={{
                            duration: 0.45,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                    >
                        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/5 bg-[#0b0e0d]/95 px-6 py-5 backdrop-blur">
                            <div>
                                <p
                                    className="text-[11px] tracking-[0.3em] text-[#16A6A0]"
                                    dir="ltr"
                                >
                                    {subtitle}
                                </p>
                                <h3 className="mt-1 font-display text-2xl text-[#E0BD86]">
                                    {title}
                                </h3>
                            </div>
                            <button
                                ref={closeRef}
                                type="button"
                                onClick={onClose}
                                aria-label="إغلاق"
                                className="rounded-full border border-white/10 p-2 text-[#E8E2D8] transition hover:border-[#16A6A0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="p-6">{children}</div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

/* ---------------------------------------------------------------- */
/* Sequence builder (World 01 + Workshop 03)                         */
/* ---------------------------------------------------------------- */

const PERMS = [
    [2, 4, 0, 3, 1],
    [3, 0, 4, 1, 2],
    [1, 3, 2, 4, 0],
];

function SequenceBuilder({ items, onSolved, successText, label }) {
    const [round, setRound] = useState(0);
    const [order, setOrder] = useState(() => PERMS[0].map((i) => items[i].id));
    const [checked, setChecked] = useState(false);
    const [dragId, setDragId] = useState(null);

    const byId = useMemo(
        () => Object.fromEntries(items.map((it) => [it.id, it])),
        [items],
    );
    const results = order.map((id, i) => id === items[i].id);
    const allOk = results.every(Boolean);

    const move = (idx, dir) => {
        const to = idx + dir;
        if (to < 0 || to >= order.length) return;
        const next = [...order];
        [next[idx], next[to]] = [next[to], next[idx]];
        setOrder(next);
        setChecked(false);
    };

    const dropOn = (targetId) => {
        if (!dragId || dragId === targetId) return;
        const next = order.filter((id) => id !== dragId);
        next.splice(
            next.indexOf(targetId) +
                (order.indexOf(dragId) < order.indexOf(targetId) ? 1 : 0),
            0,
            dragId,
        );
        setOrder(next);
        setChecked(false);
    };

    const submit = () => {
        setChecked(true);
        if (allOk) onSolved?.();
    };

    const restart = () => {
        const r = (round + 1) % PERMS.length;
        setRound(r);
        setOrder(PERMS[r].map((i) => items[i].id));
        setChecked(false);
    };

    return (
        <div className="space-y-4">
            <p className="text-sm text-[#AAA9A3]">{label}</p>
            <ol className="space-y-2.5" aria-label="ترتيب المحطات">
                {order.map((id, idx) => {
                    const it = byId[id];
                    const state = checked
                        ? results[idx]
                            ? "ok"
                            : "bad"
                        : "idle";
                    return (
                        <motion.li
                            layout
                            key={id}
                            draggable
                            onDragStart={() => setDragId(id)}
                            onDragEnd={() => setDragId(null)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={() => dropOn(id)}
                            className={cx(
                                "group flex items-center gap-3 rounded-2xl border bg-[#101412] p-3 transition-colors",
                                state === "ok" && "border-[#16A6A0]/70",
                                state === "bad" && "border-[#D07A5E]/70",
                                state === "idle" &&
                                    "border-white/10 hover:border-[#C5A06A]/50",
                                dragId === id && "opacity-50",
                            )}
                        >
                            <GripVertical
                                className="hidden h-4 w-4 shrink-0 cursor-grab text-[#AAA9A3] sm:block"
                                aria-hidden="true"
                            />
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C5A06A]/40 font-display text-[#E0BD86]">
                                {idx + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="font-medium text-[#E8E2D8]">
                                    {it.title}
                                </p>
                                {it.desc && (
                                    <p className="mt-0.5 text-xs leading-relaxed text-[#AAA9A3]">
                                        {it.desc}
                                    </p>
                                )}
                                {checked && results[idx] && it.why && (
                                    <p className="mt-1.5 text-xs leading-relaxed text-[#16A6A0]">
                                        {it.why}
                                    </p>
                                )}
                            </div>
                            <div className="flex shrink-0 flex-col gap-1">
                                <button
                                    type="button"
                                    onClick={() => move(idx, -1)}
                                    disabled={idx === 0}
                                    aria-label={`تحريك «${it.title}» إلى الأعلى`}
                                    className="rounded-md border border-white/10 p-1 text-[#E8E2D8] transition hover:border-[#16A6A0] disabled:opacity-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]"
                                >
                                    <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => move(idx, 1)}
                                    disabled={idx === order.length - 1}
                                    aria-label={`تحريك «${it.title}» إلى الأسفل`}
                                    className="rounded-md border border-white/10 p-1 text-[#E8E2D8] transition hover:border-[#16A6A0] disabled:opacity-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]"
                                >
                                    <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </motion.li>
                    );
                })}
            </ol>
            <div className="flex flex-wrap gap-3">
                <Btn onClick={submit}>
                    <Check className="h-4 w-4" /> تحقّق من الترتيب
                </Btn>
                <Btn variant="subtle" onClick={restart}>
                    <RotateCcw className="h-4 w-4" /> إعادة البدء
                </Btn>
            </div>
            {checked &&
                (allOk ? (
                    <Feedback ok>{successText}</Feedback>
                ) : (
                    <Feedback ok={false}>
                        {`${results.filter(Boolean).length} من ${results.length} في موضعها الصحيح. راجع المحطات المحددة باللون البرتقالي: فكّر في ما يجب أن يوجد أولًا حتى تظهر المحطة التالية.`}
                    </Feedback>
                ))}
        </div>
    );
}

/* ---------------------------------------------------------------- */
/* World 01 — History                                                */
/* ---------------------------------------------------------------- */

const CONCEPT_STAGES = [
    {
        id: "barter",
        title: "المقايضة والتبادل المباشر",
        desc: "سلعة مقابل سلعة دون وسيط.",
        why: "تبدأ الحاجة إلى التبادل قبل وجود وسيط متفق عليه.",
    },
    {
        id: "early",
        title: "أشكال النقود المبكرة",
        desc: "سلع أو أوزان متفق على قيمتها كوسيط للتبادل.",
        why: "اتفق الناس على وسيط مشترك يسهّل المقارنة بين السلع.",
    },
    {
        id: "metal",
        title: "العملات المعدنية",
        desc: "قطع معدنية مسكوكة تحمل صورًا ونقوشًا.",
        why: "السكّ يوحّد الشكل والوزن ويُظهر الجهة المُصدِرة.",
    },
    {
        id: "paper",
        title: "العملات الورقية",
        desc: "أوراق تمثّل قيمة تضمنها جهة مُصدِرة.",
        why: "الورق أخف حملًا ويعتمد على الثقة في الجهة المُصدِرة.",
    },
    {
        id: "digital",
        title: "المدفوعات الرقمية",
        desc: "تحويل القيمة إلكترونيًا دون نقود ملموسة.",
        why: "تنتقل القيمة كبيانات عبر أنظمة مصرفية وتقنية.",
    },
];

function HistoryActivity({ onDone }) {
    return (
        <div className="space-y-4">
            <SequenceBuilder
                items={CONCEPT_STAGES}
                onSolved={onDone}
                label="رتّب المراحل الخمس من الأقدم مفهوميًا إلى الأحدث. اسحب البطاقات أو استخدم أسهم التحريك."
                successText="أحسنت! كل مرحلة تبني على حاجة ظهرت في المرحلة السابقة: من صعوبة المقايضة إلى وسيط متفق عليه، ثم توحيد الوسيط بالسكّ، فالتخفيف بالورق، فالتحويل الرقمي."
            />
            <Note>
                هذا نموذج تعليمي مفاهيمي عام، وليس تسلسلًا تاريخيًا شاملًا لكل
                المجتمعات؛ فقد تعايشت أشكال تبادل مختلفة في الزمن نفسه، واختلف
                التوقيت من مجتمع لآخر.
            </Note>
        </div>
    );
}

/* ---------------------------------------------------------------- */
/* World 02 — Geography                                              */
/* ---------------------------------------------------------------- */

const PLACES = [
    {
        id: "coast",
        name: "ساحل بحري",
        x: 22,
        y: 16,
        resource: "ميناء وطرق بحرية",
        text: "تتيح الموانئ وصول السلع من مسافات بعيدة عبر البحر، فتنمو فيها الأسواق وتتنوّع البضائع وتلتقي فيها لغات وعملات مختلفة.",
    },
    {
        id: "river",
        name: "ضفاف نهر",
        x: 50,
        y: 50,
        resource: "مياه وتربة خصبة ونقل نهري",
        text: "يوفّر النهر مياهًا للزراعة وطريقًا سهلًا لنقل البضائع الثقيلة، فيتكوّن فائض زراعي يمكن مبادلته أو بيعه في أسواق أخرى.",
    },
    {
        id: "oasis",
        name: "واحة صحراوية",
        x: 20,
        y: 72,
        resource: "ماء وسط الصحراء",
        text: "تصبح الواحات محطات استراحة وتموين للقوافل، فتتبادل الماء والطعام والمنتجات المحلية مقابل سلع يحملها المسافرون.",
    },
    {
        id: "mountain",
        name: "منطقة جبلية",
        x: 80,
        y: 60,
        resource: "خامات وأحجار",
        text: "قرب الخامات والأحجار يجعل المكان مصدرًا للمواد الخام، لكن الوصول الصعب يرفع كلفة النقل ويؤثر في قيمة السلعة عند وصولها إلى السوق.",
    },
];

function GeographyActivity({ onDone }) {
    const [active, setActive] = useState(null);
    const [seen, setSeen] = useState([]);
    const select = (id) => {
        setActive(id);
        if (!seen.includes(id)) {
            const next = [...seen, id];
            setSeen(next);
            if (next.length === PLACES.length) onDone?.();
        }
    };
    const place = PLACES.find((p) => p.id === active);
    return (
        <div className="space-y-4">
            <p className="text-sm text-[#AAA9A3]">
                اختر موقعًا على الخريطة لتكتشف كيف يؤثر المكان ومصادره في
                التجارة.
            </p>
            <div className="relative aspect-[16/11] overflow-hidden rounded-2xl border border-[#C5A06A]/20 bg-[#0a1110]">
                <svg
                    viewBox="0 0 100 70"
                    className="absolute inset-0 h-full w-full"
                    aria-hidden="true"
                >
                    <defs>
                        <pattern
                            id="geo-grid"
                            width="5"
                            height="5"
                            patternUnits="userSpaceOnUse"
                        >
                            <path
                                d="M5 0H0V5"
                                fill="none"
                                stroke="#C5A06A"
                                strokeOpacity="0.08"
                                strokeWidth="0.2"
                            />
                        </pattern>
                        <linearGradient
                            id="geo-sea"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                offset="0"
                                stopColor="#16A6A0"
                                stopOpacity="0.35"
                            />
                            <stop
                                offset="1"
                                stopColor="#16A6A0"
                                stopOpacity="0.05"
                            />
                        </linearGradient>
                    </defs>
                    <rect width="100" height="70" fill="url(#geo-grid)" />
                    <path
                        d="M0 0H100V9C80 13 60 6 40 11S10 8 0 13Z"
                        fill="url(#geo-sea)"
                    />
                    <path
                        d="M52 10C48 20 55 28 50 35S46 50 50 58 47 66 49 70"
                        fill="none"
                        stroke="#16A6A0"
                        strokeWidth="1.1"
                        strokeOpacity="0.7"
                    />
                    <path
                        d="M70 34l5-8 5 8 4-6 6 10"
                        fill="none"
                        stroke="#C5A06A"
                        strokeOpacity="0.5"
                        strokeWidth="0.6"
                    />
                    <path
                        d="M66 48l5-7 5 7 5-9 6 11"
                        fill="none"
                        stroke="#C5A06A"
                        strokeOpacity="0.4"
                        strokeWidth="0.6"
                    />
                    <ellipse
                        cx="20"
                        cy="50"
                        rx="6"
                        ry="3"
                        fill="#C5A06A"
                        fillOpacity="0.08"
                    />
                    {PLACES.filter((p) => p.id !== "river").map((p) => (
                        <line
                            key={p.id}
                            x1={50}
                            y1={35}
                            x2={p.x}
                            y2={p.y * 0.7}
                            stroke={seen.includes(p.id) ? "#E0BD86" : "#C5A06A"}
                            strokeOpacity={seen.includes(p.id) ? 0.8 : 0.25}
                            strokeWidth="0.35"
                            strokeDasharray="1.2 1"
                            className="mm-dash"
                        />
                    ))}
                </svg>
                {PLACES.map((p) => (
                    <button
                        key={p.id}
                        type="button"
                        onClick={() => select(p.id)}
                        aria-pressed={active === p.id}
                        className="group absolute -translate-x-1/2 -translate-y-1/2 focus-visible:outline-none"
                        style={{ left: `${p.x}%`, top: `${p.y}%` }}
                    >
                        <span
                            className={cx(
                                "relative flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-[#16A6A0]",
                                active === p.id
                                    ? "scale-125 border-[#E0BD86] bg-[#16A6A0]"
                                    : seen.includes(p.id)
                                      ? "border-[#E0BD86] bg-[#C5A06A]"
                                      : "border-[#C5A06A] bg-[#050707]",
                            )}
                        >
                            <span
                                className="absolute inset-0 animate-ping rounded-full bg-[#C5A06A]/30"
                                aria-hidden="true"
                            />
                        </span>
                        <span className="mt-1.5 block whitespace-nowrap rounded-full bg-[#050707]/80 px-2 py-0.5 text-[11px] text-[#E8E2D8]">
                            {p.name}
                        </span>
                    </button>
                ))}
                <span className="absolute bottom-2 left-2 rounded-full bg-[#050707]/80 px-3 py-1 text-[10px] text-[#AAA9A3]">
                    خريطة توضيحية — ليست خريطة لمواقع أو طرق تاريخية محددة
                </span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#AAA9A3]">
                <span>{`المواقع المستكشفة: ${seen.length}/${PLACES.length}`}</span>
                <div className="h-1 w-32 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                        className="h-full bg-[#16A6A0]"
                        animate={{
                            width: `${(seen.length / PLACES.length) * 100}%`,
                        }}
                    />
                </div>
            </div>
            <AnimatePresence mode="wait">
                {place && (
                    <motion.div
                        key={place.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="rounded-2xl border border-[#C5A06A]/25 bg-[#101412] p-4"
                    >
                        <p className="font-display text-lg text-[#E0BD86]">
                            {place.name}
                        </p>
                        <p className="mt-1 text-xs text-[#16A6A0]">{`المورد الأبرز: ${place.resource}`}</p>
                        <p className="mt-2 text-sm leading-relaxed text-[#E8E2D8]">
                            {place.text}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
            {seen.length === PLACES.length && (
                <Feedback ok>
                    اكتشفت أن الموقع والموارد وسهولة الوصول تحدد ما يُنتَج وما
                    يُستورَد، وأين تنشأ الأسواق. لهذا قد تحمل العملات أحيانًا
                    دلائل على الصلات التجارية بين الأماكن، بشرط أن يُثبت ذلك
                    سياق موثّق.
                </Feedback>
            )}
        </div>
    );
}

/* ---------------------------------------------------------------- */
/* World 03 — Economy                                                */
/* ---------------------------------------------------------------- */

const TRADERS = [
    { id: "potter", name: "صانع الفخار", has: "جرة فخار", wants: "سمك" },
    { id: "fisher", name: "الصياد", has: "سمك", wants: "قمح" },
    { id: "weaver", name: "النسّاج", has: "قماش كتان", wants: "تمر" },
];
const WALLET = [
    { id: "w1", v: 10 },
    { id: "w2", v: 5 },
    { id: "w3", v: 5 },
    { id: "w4", v: 1 },
    { id: "w5", v: 1 },
];
const JAR_PRICE = 12;

function EconomyActivity({ onDone }) {
    const [phase, setPhase] = useState("barter");
    const [holding, setHolding] = useState("قمح");
    const [log, setLog] = useState([]);
    const [attempts, setAttempts] = useState(0);
    const [picked, setPicked] = useState([]);
    const [payResult, setPayResult] = useState(null);

    const offer = (t) => {
        const a = attempts + 1;
        setAttempts(a);
        if (t.wants === holding) {
            const got = t.has;
            setLog((l) => [
                ...l,
                { ok: true, text: `${t.name} قبل ${holding} مقابل ${got}.` },
            ]);
            setHolding(got);
            if (got === "جرة فخار") setPhase("barter-done");
        } else {
            setLog((l) => [
                ...l,
                {
                    ok: false,
                    text: `${t.name} رفض: يريد ${t.wants} وليس ${holding}.`,
                },
            ]);
        }
    };

    const sum = picked.reduce(
        (s, id) => s + WALLET.find((w) => w.id === id).v,
        0,
    );
    const toggle = (id) => {
        setPayResult(null);
        setPicked((p) =>
            p.includes(id) ? p.filter((x) => x !== id) : [...p, id],
        );
    };
    const pay = () => {
        if (sum < JAR_PRICE)
            setPayResult({
                ok: false,
                text: `المبلغ ${sum} أقل من السعر ${JAR_PRICE}. ينقصك ${JAR_PRICE - sum} وحدة.`,
            });
        else {
            const change = sum - JAR_PRICE;
            setPayResult({
                ok: true,
                text:
                    change === 0
                        ? "دفعت المبلغ تمامًا! عملية واحدة فقط، ولم تحتج إلى البحث عن شخص يريد ما تملكه."
                        : `تمّ الشراء! دفعت ${sum} والسعر ${JAR_PRICE}، فيعيد لك البائع ${change} وحدة باقيًا. عملية واحدة بدل سلسلة مقايضات.`,
            });
            onDone?.();
        }
    };
    const restart = () => {
        setPhase("barter");
        setHolding("قمح");
        setLog([]);
        setAttempts(0);
        setPicked([]);
        setPayResult(null);
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
                {["المقايضة", "الشراء بالنقود"].map((s, i) => {
                    const on =
                        i === 0
                            ? phase.startsWith("barter")
                            : phase === "money";
                    return (
                        <span
                            key={s}
                            className={cx(
                                "rounded-full border px-3 py-1",
                                on
                                    ? "border-[#16A6A0] text-[#16A6A0]"
                                    : "border-white/10 text-[#AAA9A3]",
                            )}
                        >
                            {`${i + 1}. ${s}`}
                        </span>
                    );
                })}
            </div>

            {phase !== "money" ? (
                <div className="space-y-3">
                    <p className="text-sm leading-relaxed text-[#AAA9A3]">
                        تملك{" "}
                        <strong className="text-[#E0BD86]">{holding}</strong>{" "}
                        وتحتاج إلى{" "}
                        <strong className="text-[#E0BD86]">جرة فخار</strong>.
                        اعرض ما تملكه على التجار.
                    </p>
                    <div className="grid gap-2 sm:grid-cols-3">
                        {TRADERS.map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                disabled={phase === "barter-done"}
                                onClick={() => offer(t)}
                                className="rounded-2xl border border-white/10 bg-[#101412] p-3 text-right transition hover:border-[#C5A06A]/60 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]"
                            >
                                <p className="font-medium text-[#E8E2D8]">
                                    {t.name}
                                </p>
                                <p className="mt-1 text-xs text-[#AAA9A3]">{`يملك: ${t.has}`}</p>
                                <p className="mt-2 text-xs text-[#16A6A0]">{`اعرض ${holding}`}</p>
                            </button>
                        ))}
                    </div>
                    <ul className="space-y-1.5" aria-live="polite">
                        {log.map((l, i) => (
                            <li
                                key={i}
                                className={cx(
                                    "text-xs",
                                    l.ok ? "text-[#16A6A0]" : "text-[#D07A5E]",
                                )}
                            >
                                {`${l.ok ? "✓" : "✕"} ${l.text}`}
                            </li>
                        ))}
                    </ul>
                    {phase === "barter-done" && (
                        <>
                            <Feedback ok>
                                {`حصلت على الجرة بعد ${attempts} محاولات! هذه هي مشكلة «توافق الرغبات»: يجب أن تجد من يريد ما تملكه ويملك ما تريده في الوقت نفسه.`}
                            </Feedback>
                            <Btn onClick={() => setPhase("money")}>
                                جرّب الشراء بالنقود{" "}
                                <ArrowLeft className="h-4 w-4" />
                            </Btn>
                        </>
                    )}
                </div>
            ) : (
                <div className="space-y-3">
                    <p className="text-sm text-[#AAA9A3]">
                        {`سعر جرة الفخار ${JAR_PRICE} وحدة. اختر من محفظتك العملات التي ستدفعها.`}
                    </p>
                    <div className="flex flex-wrap gap-3">
                        {WALLET.map((w) => (
                            <button
                                key={w.id}
                                type="button"
                                onClick={() => toggle(w.id)}
                                aria-pressed={picked.includes(w.id)}
                                className={cx(
                                    "flex h-14 w-14 items-center justify-center rounded-full border-2 font-display text-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                                    picked.includes(w.id)
                                        ? "-translate-y-1 border-[#16A6A0] bg-gradient-to-br from-[#E0BD86] to-[#705337] text-[#050707]"
                                        : "border-[#C5A06A]/50 bg-gradient-to-br from-[#2a241b] to-[#101412] text-[#E0BD86]",
                                )}
                            >
                                {w.v}
                                <span className="sr-only">وحدة</span>
                            </button>
                        ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm text-[#E8E2D8]">{`المبلغ المختار: ${sum}`}</span>
                        <Btn onClick={pay} disabled={picked.length === 0}>
                            ادفع
                        </Btn>
                    </div>
                    {payResult && (
                        <Feedback ok={payResult.ok}>{payResult.text}</Feedback>
                    )}
                    {payResult?.ok && (
                        <Note tone="gold">
                            انتبه للفرق بين: <strong>القيمة الاسمية</strong>{" "}
                            (الرقم المكتوب على العملة)، و
                            <strong>القوة الشرائية</strong> (ما يمكن شراؤه بها
                            فعلًا في زمن ما)، و
                            <strong>القيمة التاريخية أو الاقتنائية</strong>{" "}
                            (أهمية القطعة اليوم كأثر أو مقتنى).
                        </Note>
                    )}
                </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-[#AAA9A3]">
                    الأسعار قيم محاكاة خيالية لأغراض تعليمية.
                </span>
                <Btn variant="subtle" onClick={restart}>
                    <RotateCcw className="h-4 w-4" /> إعادة المحاكاة
                </Btn>
            </div>
        </div>
    );
}

/* ---------------------------------------------------------------- */
/* World 04 — Math mini-market                                       */
/* ---------------------------------------------------------------- */

const LEVELS = {
    easy: {
        label: "سهل",
        coins: [100, 500, 1000],
        products: [
            { id: "bread", name: "خبز", price: 200 },
            { id: "dates", name: "تمر", price: 300 },
            { id: "water", name: "ماء", price: 100 },
            { id: "cheese", name: "جبن", price: 400 },
        ],
    },
    medium: {
        label: "متوسط",
        coins: [100, 500, 1000, 2000, 5000],
        products: [
            { id: "bread", name: "خبز", price: 700 },
            { id: "dates", name: "تمر", price: 1200 },
            { id: "cheese", name: "جبن", price: 1500 },
            { id: "oil", name: "زيت", price: 2300 },
        ],
    },
    hard: {
        label: "متقدم",
        coins: [25, 50, 100, 500, 1000, 2000],
        products: [
            { id: "bread", name: "خبز", price: 350 },
            { id: "dates", name: "تمر", price: 725 },
            { id: "cheese", name: "جبن", price: 1275 },
            { id: "oil", name: "زيت", price: 1850 },
        ],
    },
};

function MathActivity({ onDone }) {
    const [level, setLevel] = useState("easy");
    const [basket, setBasket] = useState({});
    const [payment, setPayment] = useState([]);
    const [answer, setAnswer] = useState("");
    const [result, setResult] = useState(null);
    const L = LEVELS[level];

    const total = L.products.reduce(
        (s, p) => s + (basket[p.id] || 0) * p.price,
        0,
    );
    const paid = payment.reduce((s, v) => s + v, 0);
    const change = paid - total;

    const reset = (lv = level) => {
        setLevel(lv);
        setBasket({});
        setPayment([]);
        setAnswer("");
        setResult(null);
    };
    const qty = (id, d) => {
        setResult(null);
        setBasket((b) => ({
            ...b,
            [id]: Math.max(0, Math.min(9, (b[id] || 0) + d)),
        }));
    };
    const check = () => {
        const val = Math.round(parseFloat(answer.replace(",", ".")) * 100);
        if (Number.isNaN(val))
            return setResult({ ok: false, text: "اكتب رقمًا صحيحًا للباقي." });
        if (val === change) {
            setResult({
                ok: true,
                text: `صحيح! ${fmt(paid)} − ${fmt(total)} = ${fmt(change)}. الباقي هو الفرق بين المدفوع والمجموع.`,
            });
            onDone?.();
        } else {
            setResult({
                ok: false,
                text: `إجابتك ${fmt(val)} ${val > change ? "أكبر" : "أصغر"} من الباقي الصحيح. اطرح المجموع (${fmt(total)}) من المبلغ المدفوع (${fmt(paid)}) وحاول مرة أخرى.`,
            });
        }
    };

    return (
        <div className="space-y-4">
            <div
                className="flex flex-wrap gap-2"
                role="radiogroup"
                aria-label="مستوى الصعوبة"
            >
                {Object.entries(LEVELS).map(([k, v]) => (
                    <button
                        key={k}
                        type="button"
                        role="radio"
                        aria-checked={level === k}
                        onClick={() => reset(k)}
                        className={cx(
                            "rounded-full border px-4 py-1.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                            level === k
                                ? "border-[#16A6A0] bg-[#16A6A0]/15 text-[#16A6A0]"
                                : "border-white/10 text-[#AAA9A3] hover:text-[#E8E2D8]",
                        )}
                    >
                        {v.label}
                    </button>
                ))}
            </div>

            <div>
                <p className="mb-2 text-xs text-[#AAA9A3]">
                    1. اختر المنتجات وأضفها إلى السلة
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {L.products.map((p) => (
                        <div
                            key={p.id}
                            className="rounded-2xl border border-white/10 bg-[#101412] p-3"
                        >
                            <p className="text-sm text-[#E8E2D8]">{p.name}</p>
                            <p
                                className="font-display text-lg text-[#E0BD86]"
                                dir="ltr"
                            >
                                {fmt(p.price)}
                            </p>
                            <div className="mt-2 flex items-center justify-between">
                                <button
                                    type="button"
                                    onClick={() => qty(p.id, -1)}
                                    aria-label={`إزالة ${p.name}`}
                                    className="h-7 w-7 rounded-full border border-white/15 text-[#E8E2D8] hover:border-[#16A6A0]"
                                >
                                    −
                                </button>
                                <span
                                    className="text-sm text-[#E8E2D8]"
                                    aria-live="polite"
                                >
                                    {basket[p.id] || 0}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => qty(p.id, 1)}
                                    aria-label={`إضافة ${p.name}`}
                                    className="h-7 w-7 rounded-full border border-white/15 text-[#E8E2D8] hover:border-[#16A6A0]"
                                >
                                    +
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-[#C5A06A]/25 bg-[#C5A06A]/5 px-4 py-3">
                <span className="text-sm text-[#AAA9A3]">2. مجموع السلة</span>
                <span
                    className="font-display text-2xl text-[#E0BD86]"
                    dir="ltr"
                >
                    {fmt(total)}
                </span>
            </div>

            <div>
                <p className="mb-2 text-xs text-[#AAA9A3]">
                    3. اختر العملات التي ستدفعها (اضغط للإضافة)
                </p>
                <div className="flex flex-wrap gap-2">
                    {L.coins.map((c) => (
                        <button
                            key={c}
                            type="button"
                            disabled={total === 0}
                            onClick={() => {
                                setResult(null);
                                setPayment((p) => [...p, c]);
                            }}
                            className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C5A06A]/60 bg-gradient-to-br from-[#E0BD86] to-[#705337] text-xs font-semibold text-[#050707] transition hover:-translate-y-0.5 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]"
                        >
                            {fmt(c)}
                        </button>
                    ))}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                    <span className="text-[#E8E2D8]">
                        المدفوع: <span dir="ltr">{fmt(paid)}</span>
                    </span>
                    {payment.length > 0 && (
                        <button
                            type="button"
                            className="text-xs text-[#16A6A0] underline-offset-4 hover:underline"
                            onClick={() => setPayment([])}
                        >
                            مسح الدفع
                        </button>
                    )}
                    {payment.length > 0 && paid < total && (
                        <span className="text-xs text-[#D07A5E]">
                            المدفوع أقل من المجموع
                        </span>
                    )}
                </div>
            </div>

            <div>
                <label
                    htmlFor="change-input"
                    className="mb-2 block text-xs text-[#AAA9A3]"
                >
                    4. احسب الباقي
                </label>
                <div className="flex flex-wrap gap-2">
                    <input
                        id="change-input"
                        inputMode="decimal"
                        dir="ltr"
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        disabled={total === 0 || paid < total}
                        placeholder="0"
                        className="w-32 rounded-full border border-white/15 bg-[#050707] px-4 py-2 text-center text-[#E8E2D8] focus:border-[#16A6A0] focus:outline-none disabled:opacity-40"
                    />
                    <Btn
                        onClick={check}
                        disabled={total === 0 || paid < total || answer === ""}
                    >
                        تحقّق
                    </Btn>
                    <Btn variant="subtle" onClick={() => reset()}>
                        <RotateCcw className="h-4 w-4" /> جولة جديدة
                    </Btn>
                </div>
            </div>
            {result && <Feedback ok={result.ok}>{result.text}</Feedback>}
            <p className="text-[11px] text-[#AAA9A3]">
                الأسعار والعملات قيم محاكاة خيالية بوحدات تعليمية.
            </p>
        </div>
    );
}

/* ---------------------------------------------------------------- */
/* World 05 — Science                                                */
/* ---------------------------------------------------------------- */

const FEATURES = [
    {
        id: "color",
        name: "اللون",
        x: 70,
        y: 62,
        text: "يتأثر لون سطح العملة بنوع المعدن، لكنه يتغير أيضًا مع الزمن بسبب التفاعل مع الهواء والتربة والرطوبة. لذلك لا يكفي اللون وحده لتحديد المعدن.",
    },
    {
        id: "texture",
        name: "الملمس",
        x: 50,
        y: 9,
        text: "تكشف الحواف الملساء أو الخشنة عن آثار الاستخدام والتداول وطريقة السكّ. نلاحظ بالعين والعدسة ولا نلمس القطع الأصلية دون إشراف وقفازات.",
    },
    {
        id: "corrosion",
        name: "آثار التآكل",
        x: 24,
        y: 66,
        text: "البقع المخضرّة طبقة تتكوّن غالبًا على المعادن النحاسية تُسمّى «الزنجار» أو الباتينا. بعضها مستقر ويحمي السطح، وبعضها نشط يحتاج إلى معالجة متخصصة.",
    },
    {
        id: "relief",
        name: "النقوش البارزة",
        x: 52,
        y: 44,
        text: "الصور والنقوش البارزة تتآكل أعلى نقاطها أولًا. درجة وضوحها تساعد في فهم حالة القطعة، لكنها لا تكفي وحدها لتحديد عمرها أو أصالتها.",
    },
];

function ScienceActivity({ onDone }) {
    const [active, setActive] = useState(null);
    const [seen, setSeen] = useState([]);
    const pick = (id) => {
        setActive(id);
        if (!seen.includes(id)) {
            const n = [...seen, id];
            setSeen(n);
            if (n.length === FEATURES.length) onDone?.();
        }
    };
    const f = FEATURES.find((x) => x.id === active);
    return (
        <div className="space-y-4">
            <p className="text-sm text-[#AAA9A3]">
                اختر سمة لفحصها تحت العدسة المكبّرة.
            </p>
            <div className="grid items-center gap-5 sm:grid-cols-[1fr_1.1fr]">
                <div className="relative mx-auto aspect-square w-full max-w-[300px] overflow-hidden rounded-full border border-[#16A6A0]/30 bg-[#050707]">
                    <motion.div
                        className="absolute inset-0"
                        animate={{ scale: f ? 2.1 : 1 }}
                        style={{
                            transformOrigin: f ? `${f.x}% ${f.y}%` : "50% 50%",
                        }}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <Coin
                            spin={false}
                            className="h-full w-full"
                            alt="سطح عملة تحت الفحص"
                        />
                    </motion.div>
                    {!f &&
                        FEATURES.map((ft) => (
                            <span
                                key={ft.id}
                                className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#16A6A0] bg-[#16A6A0]/40"
                                style={{ left: `${ft.x}%`, top: `${ft.y}%` }}
                                aria-hidden="true"
                            />
                        ))}
                    <div
                        className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_40px_10px_rgba(5,7,7,0.9)]"
                        aria-hidden="true"
                    />
                    {f && (
                        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-[#050707]/85 px-3 py-1 text-[11px] text-[#16A6A0]">
                            {`تكبير ×2 — ${f.name}`}
                        </span>
                    )}
                </div>
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                        {FEATURES.map((ft) => (
                            <button
                                key={ft.id}
                                type="button"
                                onClick={() => pick(ft.id)}
                                aria-pressed={active === ft.id}
                                className={cx(
                                    "flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                                    active === ft.id
                                        ? "border-[#16A6A0] bg-[#16A6A0]/10 text-[#E8E2D8]"
                                        : "border-white/10 text-[#AAA9A3] hover:text-[#E8E2D8]",
                                )}
                            >
                                {ft.name}
                                {seen.includes(ft.id) && (
                                    <Check
                                        className="h-3.5 w-3.5 text-[#16A6A0]"
                                        aria-label="تم الفحص"
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                    <AnimatePresence mode="wait">
                        {f && (
                            <motion.p
                                key={f.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="rounded-xl border border-white/10 bg-[#101412] p-3 text-sm leading-relaxed text-[#E8E2D8]"
                            >
                                {f.text}
                            </motion.p>
                        )}
                    </AnimatePresence>
                    {active && (
                        <button
                            type="button"
                            className="text-xs text-[#16A6A0] hover:underline"
                            onClick={() => setActive(null)}
                        >
                            عرض العملة كاملة
                        </button>
                    )}
                </div>
            </div>
            {seen.length === FEATURES.length && (
                <Feedback ok>
                    فحصت السمات الأربع. تذكّر: المظهر يوجّه الملاحظة، لكن تحديد
                    التركيب الدقيق للمعدن أو إثبات الأصالة يحتاج إلى فحص علمي
                    متخصص في مختبرات الترميم.
                </Feedback>
            )}
            <Note tone="gold">
                لا تنظّف العملات التاريخية بالمواد الكيميائية أو الكشط أبدًا؛
                فذلك قد يزيل طبقات تحمل معلومات مهمة ويُتلف القطعة. الترميم مهمة
                المتخصصين فقط.
            </Note>
        </div>
    );
}

/* ---------------------------------------------------------------- */
/* World 06 — Geology matching                                       */
/* ---------------------------------------------------------------- */

const SAMPLES = [
    {
        id: "ore",
        name: "خام الملاكيت",
        kind: "خام معدني",
        swatch: "from-[#1f6b4f] via-[#2f8f6a] to-[#0f3b2c]",
    },
    {
        id: "copper",
        name: "النحاس",
        kind: "فلز",
        swatch: "from-[#f0a07a] via-[#b5603a] to-[#5a2a18]",
    },
    {
        id: "bronze",
        name: "البرونز",
        kind: "سبيكة",
        swatch: "from-[#e0a66a] via-[#9a6a3e] to-[#4a3220]",
    },
    {
        id: "gold",
        name: "الذهب",
        kind: "فلز نفيس",
        swatch: "from-[#f6e2a8] via-[#c5a06a] to-[#705337]",
    },
];
const PROPS = [
    {
        id: "gold",
        text: "قليل التفاعل مع الهواء والماء، فيحتفظ بلمعانه طويلًا.",
    },
    {
        id: "ore",
        text: "مادة طبيعية في الصخور تحتوي على فلز ضمن تركيبها، وتحتاج إلى معالجة لاستخلاصه.",
    },
    {
        id: "bronze",
        text: "خليط من فلزين أو أكثر (غالبًا نحاس وقصدير) يكون أصلب من مكوّناته منفردة.",
    },
    {
        id: "copper",
        text: "فلز محمرّ يقبل الطرق والتشكيل ويوصل الحرارة جيدًا.",
    },
];

function GeologyActivity({ onDone }) {
    const [sel, setSel] = useState(null);
    const [matches, setMatches] = useState({});
    const [msg, setMsg] = useState(null);

    const choose = (propId) => {
        if (!sel)
            return setMsg({
                ok: false,
                text: "اختر عينة أولًا، ثم اختر الخاصية المناسبة لها.",
            });
        if (propId === sel) {
            const n = { ...matches, [sel]: true };
            setMatches(n);
            setMsg({
                ok: true,
                text: `صحيح! ${SAMPLES.find((s) => s.id === sel).name}: ${SAMPLES.find((s) => s.id === sel).kind}.`,
            });
            setSel(null);
            if (Object.keys(n).length === SAMPLES.length) onDone?.();
        } else {
            setMsg({
                ok: false,
                text: "ليست هذه الخاصية المناسبة. فكّر: هل العينة مادة طبيعية، أم فلز مستخلص، أم خليط صنعه الإنسان؟",
            });
        }
    };
    const done = Object.keys(matches).length === SAMPLES.length;

    return (
        <div className="space-y-4">
            <p className="text-sm text-[#AAA9A3]">
                اختر عينة، ثم اختر الخاصية العامة التي تصفها.
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {SAMPLES.map((s) => (
                    <button
                        key={s.id}
                        type="button"
                        disabled={matches[s.id]}
                        onClick={() => {
                            setSel(s.id);
                            setMsg(null);
                        }}
                        aria-pressed={sel === s.id}
                        className={cx(
                            "group rounded-2xl border p-3 text-right transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                            matches[s.id]
                                ? "border-[#16A6A0]/60 opacity-70"
                                : sel === s.id
                                  ? "border-[#E0BD86] bg-[#C5A06A]/10"
                                  : "border-white/10 hover:border-[#C5A06A]/50",
                        )}
                    >
                        <span
                            className={cx(
                                "mb-3 block aspect-[4/3] rounded-xl bg-gradient-to-br shadow-inner",
                                s.swatch,
                            )}
                            aria-hidden="true"
                        >
                            <span className="block h-full w-full rounded-xl bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.45),transparent_45%)]" />
                        </span>
                        <span className="block text-sm text-[#E8E2D8]">
                            {s.name}
                        </span>
                        <span className="text-[11px] text-[#AAA9A3]">
                            {matches[s.id] ? s.kind : "عينة توضيحية"}
                        </span>
                    </button>
                ))}
            </div>
            <div className="space-y-2">
                {PROPS.map((p) => (
                    <button
                        key={p.id}
                        type="button"
                        disabled={matches[p.id]}
                        onClick={() => choose(p.id)}
                        className={cx(
                            "flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-right text-sm leading-relaxed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                            matches[p.id]
                                ? "border-[#16A6A0]/50 text-[#16A6A0]"
                                : "border-white/10 text-[#E8E2D8] hover:border-[#16A6A0]/50",
                        )}
                    >
                        {matches[p.id] ? (
                            <Check className="mt-0.5 h-4 w-4 shrink-0" />
                        ) : (
                            <span
                                className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#C5A06A]"
                                aria-hidden="true"
                            />
                        )}
                        {p.text}
                    </button>
                ))}
            </div>
            {msg && !done && <Feedback ok={msg.ok}>{msg.text}</Feedback>}
            {done && (
                <Feedback ok>
                    أحسنت! الخام مصدر طبيعي، والفلز يُستخلص منه، والسبيكة خليط
                    يصنعه الإنسان لتحسين الخصائص. يختار صانعو العملات المادة وفق
                    صلابتها وندرتها وسهولة سكّها.
                </Feedback>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-[#AAA9A3]">
                    العينات ألوان توضيحية عامة، ولا تمثّل التركيب الموثّق لأي
                    قطعة أثرية.
                </span>
                <Btn
                    variant="subtle"
                    onClick={() => {
                        setMatches({});
                        setSel(null);
                        setMsg(null);
                    }}
                >
                    <RotateCcw className="h-4 w-4" /> إعادة
                </Btn>
            </div>
        </div>
    );
}

/* ---------------------------------------------------------------- */
/* Coin designer (World 07 + Workshop 01)                            */
/* ---------------------------------------------------------------- */

const SHAPES = { circle: "دائري", octagon: "مثمّن", scalloped: "مسنّن" };
const BORDERS = {
    beaded: "حبيبات",
    rope: "حبل",
    double: "حلقتان",
    none: "بدون",
};
const PATTERNS = {
    none: "بدون",
    rays: "أشعة",
    petals: "بتلات",
    lattice: "شبكة",
    rings: "دوائر",
};
const SYMBOLS = {
    sun: { label: "شمس", Icon: Sun },
    star: { label: "نجمة", Icon: Star },
    wheat: { label: "سنبلة", Icon: Wheat },
    boat: { label: "مركب", Icon: Sailboat },
    bird: { label: "طائر", Icon: Bird },
    none: { label: "بدون", Icon: null },
};
const FINISHES = {
    gold: { label: "ذهبي", c: ["#F6E2A8", "#C5A06A", "#705337"] },
    silver: { label: "فضي", c: ["#F4F3EF", "#AAA9A3", "#4f504c"] },
    bronze: { label: "برونزي", c: ["#E0A66A", "#9A6A3E", "#3e2a1a"] },
    copper: { label: "نحاسي", c: ["#F0A07A", "#B5603A", "#4f2414"] },
};
const STAMPS = { dot: "نقطة", star: "نجمة", petal: "بتلة" };

const DEFAULT_DESIGN = {
    shape: "circle",
    border: "beaded",
    pattern: "rays",
    symbol: "sun",
    finish: "gold",
    text: "",
    stamps: [],
};

function shapePoints(shape) {
    const pts = [];
    const n = shape === "octagon" ? 8 : 240;
    for (let i = 0; i < n; i++) {
        const a =
            (i / n) * Math.PI * 2 + (shape === "octagon" ? Math.PI / 8 : 0);
        const r = shape === "scalloped" ? 86 + 4 * Math.cos(a * 24) : 90;
        pts.push(
            `${(100 + r * Math.cos(a)).toFixed(2)},${(100 + r * Math.sin(a)).toFixed(2)}`,
        );
    }
    return pts.join(" ");
}

function Relief({ d, color }) {
    const els = [];
    if (d.border === "beaded")
        for (let i = 0; i < 40; i++) {
            const a = (i / 40) * Math.PI * 2;
            els.push(
                <circle
                    key={`b${i}`}
                    cx={100 + 78 * Math.cos(a)}
                    cy={100 + 78 * Math.sin(a)}
                    r="2.2"
                    fill={color}
                />,
            );
        }
    if (d.border === "rope")
        els.push(
            <circle
                key="rope"
                cx="100"
                cy="100"
                r="78"
                fill="none"
                stroke={color}
                strokeWidth="4"
                strokeDasharray="3 2.5"
            />,
        );
    if (d.border === "double")
        els.push(
            <circle
                key="d1"
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke={color}
                strokeWidth="1.6"
            />,
            <circle
                key="d2"
                cx="100"
                cy="100"
                r="74"
                fill="none"
                stroke={color}
                strokeWidth="1"
            />,
        );
    if (d.pattern === "rays")
        for (let i = 0; i < 24; i++) {
            const a = (i / 24) * Math.PI * 2;
            els.push(
                <line
                    key={`r${i}`}
                    x1={100 + 34 * Math.cos(a)}
                    y1={100 + 34 * Math.sin(a)}
                    x2={100 + 58 * Math.cos(a)}
                    y2={100 + 58 * Math.sin(a)}
                    stroke={color}
                    strokeWidth="1.2"
                />,
            );
        }
    if (d.pattern === "petals")
        for (let i = 0; i < 8; i++)
            els.push(
                <ellipse
                    key={`p${i}`}
                    cx="100"
                    cy="54"
                    rx="7"
                    ry="16"
                    fill="none"
                    stroke={color}
                    strokeWidth="1.3"
                    transform={`rotate(${i * 45} 100 100)`}
                />,
            );
    if (d.pattern === "lattice")
        for (let i = -3; i <= 3; i++)
            els.push(
                <line
                    key={`l1${i}`}
                    x1={100 + i * 14 - 60}
                    y1="40"
                    x2={100 + i * 14 + 60}
                    y2="160"
                    stroke={color}
                    strokeWidth="0.9"
                    clipPath="url(#inner)"
                />,
                <line
                    key={`l2${i}`}
                    x1={100 + i * 14 + 60}
                    y1="40"
                    x2={100 + i * 14 - 60}
                    y2="160"
                    stroke={color}
                    strokeWidth="0.9"
                    clipPath="url(#inner)"
                />,
            );
    if (d.pattern === "rings")
        [36, 46, 56, 64].forEach((r) =>
            els.push(
                <circle
                    key={`c${r}`}
                    cx="100"
                    cy="100"
                    r={r}
                    fill="none"
                    stroke={color}
                    strokeWidth="1"
                />,
            ),
        );
    d.stamps.forEach((s, i) => {
        if (s.kind === "dot")
            els.push(
                <circle key={`s${i}`} cx={s.x} cy={s.y} r="3" fill={color} />,
            );
        if (s.kind === "petal")
            els.push(
                <ellipse
                    key={`s${i}`}
                    cx={s.x}
                    cy={s.y}
                    rx="2.5"
                    ry="6"
                    fill="none"
                    stroke={color}
                    strokeWidth="1.2"
                    transform={`rotate(${s.r} ${s.x} ${s.y})`}
                />,
            );
        if (s.kind === "star") {
            const pts = [];
            for (let k = 0; k < 10; k++) {
                const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
                const r = k % 2 ? 2.6 : 6;
                pts.push(`${s.x + r * Math.cos(a)},${s.y + r * Math.sin(a)}`);
            }
            els.push(
                <polygon key={`s${i}`} points={pts.join(" ")} fill={color} />,
            );
        }
    });
    const Sym = SYMBOLS[d.symbol].Icon;
    if (Sym)
        els.push(
            <Sym
                key="sym"
                x={72}
                y={72}
                width={56}
                height={56}
                color={color}
                strokeWidth={1.5}
            />,
        );
    if (d.text)
        els.push(
            <text
                key="txt"
                fill={color}
                fontSize="12"
                fontFamily="Arial, sans-serif"
                textAnchor="middle"
            >
                <textPath href="#arc" startOffset="50%">
                    {d.text}
                </textPath>
            </text>,
        );
    return <>{els}</>;
}

function OptionGroup({ label, options, value, onPick, render }) {
    return (
        <fieldset>
            <legend className="mb-2 text-xs text-[#AAA9A3]">{label}</legend>
            <div className="flex flex-wrap gap-1.5">
                {Object.entries(options).map(([k, v]) => (
                    <button
                        key={k}
                        type="button"
                        onClick={() => onPick(k)}
                        aria-pressed={value === k}
                        className={cx(
                            "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                            value === k
                                ? "border-[#16A6A0] bg-[#16A6A0]/15 text-[#E8E2D8]"
                                : "border-white/10 text-[#AAA9A3] hover:text-[#E8E2D8]",
                        )}
                    >
                        {render ? render(k, v) : v}
                    </button>
                ))}
            </div>
        </fieldset>
    );
}

function CoinDesigner({ onProgress }) {
    const [design, setDesign] = useState(DEFAULT_DESIGN);
    const [history, setHistory] = useState([]);
    const [changes, setChanges] = useState(0);
    const [stampMode, setStampMode] = useState("star");
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const svgRef = useRef(null);
    const reduce = useReducedMotion();
    const gid = useId().replace(/:/g, "");
    const fin = FINISHES[design.finish].c;

    const commit = (patch) => {
        setHistory((h) => [...h.slice(-30), design]);
        setDesign((d) => ({ ...d, ...patch }));
        const n = changes + 1;
        setChanges(n);
        onProgress?.(n);
    };
    const undo = () => {
        if (!history.length) return;
        setDesign(history[history.length - 1]);
        setHistory((h) => h.slice(0, -1));
    };
    const reset = () => {
        setHistory((h) => [...h, design]);
        setDesign(DEFAULT_DESIGN);
    };

    const placeStamp = (e) => {
        const svg = svgRef.current;
        if (!svg || design.stamps.length >= 30) return;
        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        if (Math.hypot(p.x - 100, p.y - 100) > 84) return;
        commit({
            stamps: [
                ...design.stamps,
                {
                    x: +p.x.toFixed(1),
                    y: +p.y.toFixed(1),
                    kind: stampMode,
                    r: Math.round(
                        Math.atan2(p.y - 100, p.x - 100) * (180 / Math.PI) + 90,
                    ),
                },
            ],
        });
    };

    const exportPng = () => {
        const svg = svgRef.current;
        if (!svg) return;
        const clone = svg.cloneNode(true);
        clone.setAttribute("width", "800");
        clone.setAttribute("height", "800");
        const url = URL.createObjectURL(
            new Blob([new XMLSerializer().serializeToString(clone)], {
                type: "image/svg+xml",
            }),
        );
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = 800;
            canvas.height = 800;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = C.black;
            ctx.fillRect(0, 0, 800, 800);
            ctx.drawImage(img, 0, 0, 800, 800);
            URL.revokeObjectURL(url);
            canvas.toBlob((blob) => {
                if (!blob) return;
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = "musemap-my-coin-design.png";
                a.click();
            });
        };
        img.src = url;
    };

    return (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr]">
            <div className="flex flex-col items-center gap-3">
                <div
                    className="relative w-full max-w-[340px]"
                    style={{ perspective: 1000 }}
                    onPointerMove={(e) => {
                        if (reduce) return;
                        const r = e.currentTarget.getBoundingClientRect();
                        setTilt({
                            x: ((e.clientY - r.top) / r.height - 0.5) * -22,
                            y: ((e.clientX - r.left) / r.width - 0.5) * 22,
                        });
                    }}
                    onPointerLeave={() => setTilt({ x: 0, y: 0 })}
                >
                    <div
                        className="absolute inset-x-8 -bottom-4 h-8 rounded-[50%] bg-black/80 blur-xl"
                        aria-hidden="true"
                    />
                    <div
                        className="transition-transform duration-200 ease-out"
                        style={{
                            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                            transformStyle: "preserve-3d",
                        }}
                    >
                        <svg
                            ref={svgRef}
                            viewBox="0 0 200 200"
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-full cursor-crosshair drop-shadow-[0_20px_40px_rgba(197,160,106,0.35)]"
                            onClick={placeStamp}
                            role="img"
                            aria-label={`معاينة تصميم عملة: ${SHAPES[design.shape]}، إطار ${BORDERS[design.border]}، زخرفة ${PATTERNS[design.pattern]}، رمز ${SYMBOLS[design.symbol].label}، لمسة ${FINISHES[design.finish].label}`}
                        >
                            <defs>
                                <radialGradient
                                    id={`face-${gid}`}
                                    cx="35%"
                                    cy="30%"
                                    r="80%"
                                >
                                    <stop offset="0" stopColor={fin[0]} />
                                    <stop offset="0.55" stopColor={fin[1]} />
                                    <stop offset="1" stopColor={fin[2]} />
                                </radialGradient>
                                <linearGradient
                                    id={`edge-${gid}`}
                                    x1="0"
                                    y1="0"
                                    x2="1"
                                    y2="1"
                                >
                                    <stop offset="0" stopColor={fin[1]} />
                                    <stop offset="1" stopColor={fin[2]} />
                                </linearGradient>
                                <clipPath id="inner">
                                    <circle cx="100" cy="100" r="66" />
                                </clipPath>
                                <path
                                    id="arc"
                                    d="M 33,100 A 67,67 0 0,1 167,100"
                                    fill="none"
                                />
                            </defs>
                            <polygon
                                points={shapePoints(design.shape)}
                                fill={`url(#edge-${gid})`}
                                transform="translate(2.5 3.5)"
                            />
                            <polygon
                                points={shapePoints(design.shape)}
                                fill={`url(#face-${gid})`}
                                stroke={fin[2]}
                                strokeWidth="1"
                            />
                            <g transform="translate(0.9 0.9)" opacity="0.75">
                                <Relief d={design} color={fin[2]} />
                            </g>
                            <g opacity="0.9">
                                <Relief d={design} color={fin[0]} />
                            </g>
                            <ellipse
                                cx="72"
                                cy="58"
                                rx="44"
                                ry="22"
                                fill="#fff"
                                opacity="0.12"
                                transform="rotate(-30 72 58)"
                            />
                        </svg>
                    </div>
                </div>
                <p className="rounded-full border border-[#C5A06A]/30 px-3 py-1 text-[11px] text-[#E0BD86]">
                    تصميم أصلي من إبداع الزائر — ليس قطعة أثرية تاريخية
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                    <Btn
                        variant="subtle"
                        onClick={undo}
                        disabled={!history.length}
                    >
                        <Undo2 className="h-4 w-4" /> تراجع
                    </Btn>
                    <Btn variant="subtle" onClick={reset}>
                        <RotateCcw className="h-4 w-4" /> إعادة ضبط
                    </Btn>
                    <Btn variant="ghost" onClick={exportPng}>
                        <Download className="h-4 w-4" /> حفظ صورة
                    </Btn>
                </div>
            </div>

            <div className="space-y-4">
                <OptionGroup
                    label="شكل العملة"
                    options={SHAPES}
                    value={design.shape}
                    onPick={(k) => commit({ shape: k })}
                />
                <OptionGroup
                    label="الإطار الزخرفي"
                    options={BORDERS}
                    value={design.border}
                    onPick={(k) => commit({ border: k })}
                />
                <OptionGroup
                    label="النمط الهندسي"
                    options={PATTERNS}
                    value={design.pattern}
                    onPick={(k) => commit({ pattern: k })}
                />
                <OptionGroup
                    label="الرمز المركزي"
                    options={SYMBOLS}
                    value={design.symbol}
                    onPick={(k) => commit({ symbol: k })}
                    render={(k, v) => (
                        <>
                            {v.Icon && (
                                <v.Icon
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                />
                            )}
                            {v.label}
                        </>
                    )}
                />
                <OptionGroup
                    label="اللمسة المعدنية"
                    options={FINISHES}
                    value={design.finish}
                    onPick={(k) => commit({ finish: k })}
                    render={(k, v) => (
                        <>
                            <span
                                className="h-3 w-3 rounded-full"
                                style={{
                                    background: `linear-gradient(135deg, ${v.c[0]}, ${v.c[2]})`,
                                }}
                                aria-hidden="true"
                            />
                            {v.label}
                        </>
                    )}
                />
                <fieldset>
                    <legend className="mb-2 text-xs text-[#AAA9A3]">
                        ارسم زخارفك: اختر نوعًا ثم اضغط على وجه العملة
                    </legend>
                    <div className="flex flex-wrap items-center gap-1.5">
                        {Object.entries(STAMPS).map(([k, v]) => (
                            <button
                                key={k}
                                type="button"
                                onClick={() => setStampMode(k)}
                                aria-pressed={stampMode === k}
                                className={cx(
                                    "rounded-full border px-3 py-1.5 text-xs transition",
                                    stampMode === k
                                        ? "border-[#E0BD86] bg-[#C5A06A]/15 text-[#E0BD86]"
                                        : "border-white/10 text-[#AAA9A3]",
                                )}
                            >
                                {v}
                            </button>
                        ))}
                        {design.stamps.length > 0 && (
                            <button
                                type="button"
                                className="text-xs text-[#16A6A0] hover:underline"
                                onClick={() => commit({ stamps: [] })}
                            >
                                {`مسح الزخارف (${design.stamps.length})`}
                            </button>
                        )}
                    </div>
                </fieldset>
                <div>
                    <label
                        htmlFor={`txt-${gid}`}
                        className="mb-2 block text-xs text-[#AAA9A3]"
                    >
                        نقش كتابي (اختياري) — الكتابة على العملات وس��لة تواصل
                    </label>
                    <input
                        id={`txt-${gid}`}
                        maxLength={18}
                        value={design.text}
                        onChange={(e) =>
                            setDesign((d) => ({ ...d, text: e.target.value }))
                        }
                        onBlur={(e) =>
                            e.target.value && commit({ text: e.target.value })
                        }
                        placeholder="مثال: متحفي"
                        className="w-full rounded-full border border-white/15 bg-[#050707] px-4 py-2 text-sm text-[#E8E2D8] placeholder:text-[#AAA9A3]/50 focus:border-[#16A6A0] focus:outline-none"
                    />
                </div>
            </div>
        </div>
    );
}

function ArtsActivity({ onDone }) {
    const [n, setN] = useState(0);
    return (
        <div className="space-y-4">
            <CoinDesigner
                onProgress={(c) => {
                    setN(c);
                    if (c === 3) onDone?.();
                }}
            />
            {n >= 3 ? (
                <Feedback ok>
                    رائع! لاحظ كيف يصنع الإطار التوازن، ويجذب الرمز المركزي
                    العين، وتمنح الأنماط إيقاعًا بصريًا. على العملات الحقيقية
                    تعكس هذه الاختيارات سياقها الثقافي والجهة المُصدِرة.
                </Feedback>
            ) : (
                <p className="text-xs text-[#AAA9A3]">{`أجرِ 3 تعديلات على التصميم على الأقل لإتمام النشاط (${n}/3).`}</p>
            )}
        </div>
    );
}

/* ---------------------------------------------------------------- */
/* Worlds data + radial diagram                                      */
/* ---------------------------------------------------------------- */

const WORLDS = [
    {
        id: "history",
        name: "التاريخ",
        en: "HISTORY",
        Icon: Landmark,
        image: "/world-history.png",
        tint: "rgba(197,160,106,0.25)",
        tagline: "العملة شاهد على زمنها",
        intro: "كل عملة وثيقة صغيرة: صورها ونقوشها قد تكشف عن السلطة التي أصدرتها، والرموز التي اختارتها، وطريقة تنظيم التبادل في عصرها.",
        points: [
            "من المقايضة إلى وسيط متفق عليه للتبادل.",
            "ظهور السكّ وتوحيد الشكل والوزن.",
            "صلة العملات بالحكّام والسلطة السياسية والفترات التاريخية.",
            "قراءة الصور والنقوش كدليل تاريخي ضمن سياق موثّق.",
        ],
        activity: "ابنِ خطًا زمنيًا",
        Activity: HistoryActivity,
    },
    {
        id: "geography",
        name: "الجغرافيا",
        en: "GEOGRAPHY",
        Icon: MapIcon,
        image: "/world-geography.png",
        tint: "rgba(22,166,160,0.25)",
        tagline: "المكان يصنع السوق",
        intro: "تحدد الأنهار والسواحل والصحاري والجبال ما يُنتَج وما يُستورَد، وأين تنشأ الأسواق والطرق التجارية.",
        points: [
            "العلاقة بين التجارة والموقع الجغرافي.",
            "أثر الموارد وسهولة الوصول في التبادل.",
            "كيف يساعد السياق الجغرافي على فهم التجارة التاريخية.",
        ],
        activity: "اربط المكان بالتجارة",
        Activity: GeographyActivity,
    },
    {
        id: "economy",
        name: "الاقتصاد والتجارة",
        en: "ECONOMY & TRADE",
        Icon: Scale,
        image: "/world-economy.png",
        tint: "rgba(112,83,55,0.35)",
        tagline: "من المقايضة إلى الشراء",
        intro: "النقود وسيط يسهّل البيع والشراء ويجعل مقارنة قيم السلع ممكنة، بدل البحث عن شخص يريد ما تملكه بالضبط.",
        points: [
            "المقايضة مقابل التبادل النقدي.",
            "وظيفة النقود في البيع والشراء.",
            "الفئات النقدية وقرارات الشراء.",
            "القيمة الاسمية والقوة الشرائية والأهمية التاريخية.",
        ],
        activity: "من المقايضة إلى الشراء",
        Activity: EconomyActivity,
    },
    {
        id: "math",
        name: "الرياضيات والحساب",
        en: "MATHEMATICS",
        Icon: Calculator,
        image: "/world-math.png",
        tint: "rgba(22,166,160,0.2)",
        tagline: "الحساب لغة السوق",
        intro: "مقارنة الفئات وجمع الأسعار وحساب الباقي مهارات رياضية يومية ترتبط مباشرة بالعملة.",
        points: [
            "مقارنة الفئات النقدية.",
            "الجمع والطرح والضرب والقسمة في مواقف شراء.",
            "حساب المجموع والباقي.",
            "مقارنة القيم النقدية.",
        ],
        activity: "تحدي السوق الصغير",
        Activity: MathActivity,
    },
    {
        id: "science",
        name: "العلوم والكيمياء",
        en: "SCIENCE & CHEMISTRY",
        Icon: FlaskConical,
        image: "/world-science.png",
        tint: "rgba(22,166,160,0.3)",
        tagline: "سطح يحكي قصة المعدن",
        intro: "في مختبر الترميم يدرس المتخصصون لون المعدن وملمسه وتآكله ليفهموا حالته ويحافظوا عليه.",
        points: [
            "الخصائص الظاهرة للمعادن.",
            "اللون والمظهر والملمس والتآكل.",
            "الصدأ والباتينا (الزنجار).",
            "أفكار عامة عن تركيب المعادن وحفظها.",
        ],
        activity: "افحص سطح العملة",
        Activity: ScienceActivity,
    },
    {
        id: "geology",
        name: "الجيولوجيا",
        en: "GEOLOGY",
        Icon: Gem,
        image: "/world-geology.png",
        tint: "rgba(197,160,106,0.2)",
        tagline: "من الصخر إلى العملة",
        intro: "قبل أن تصبح العملة قطعة في اليد، كان معدنها جزءًا من خام في باطن الأرض.",
        points: [
            "الخامات المعدنية مصدر للفلزات.",
            "الفرق بين الخام والفلز والسبيكة.",
            "الخصائص العامة للمواد.",
            "لماذا تُختار مواد مختلفة لاستخدامات مختلفة.",
        ],
        activity: "اكتشف المادة",
        Activity: GeologyActivity,
    },
    {
        id: "arts",
        name: "الفنون والتصميم",
        en: "ART & DESIGN",
        Icon: Palette,
        image: "/world-arts.png",
        tint: "rgba(224,189,134,0.25)",
        tagline: "مساحة صغيرة لفن كبير",
        intro: "على مساحة صغيرة يجمع المصمّم الصور والرموز والكتابة والإطارات في تكوين متوازن يعبّر عن سياقه الثقافي.",
        points: [
            "الأنماط الزخرفية على العملات.",
            "الصور الشخصية والرموز والنقوش والإطارات.",
            "التكوين الفني والتوازن البصري.",
            "صلة التصميم بالسياق الثقافي والتاريخي.",
        ],
        activity: "صمّم عملتك",
        Activity: ArtsActivity,
    },
];

function RadialDiagram({ active, onSelect, done }) {
    const [hover, setHover] = useState(null);
    const nodes = WORLDS.map((w, i) => {
        const a = ((-90 + (i * 360) / WORLDS.length) * Math.PI) / 180;
        return { ...w, x: 50 + 41 * Math.cos(a), y: 50 + 41 * Math.sin(a) };
    });
    const onKey = (e, i) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
            e.preventDefault();
            document.getElementById(`node-${WORLDS[(i + 1) % 7].id}`)?.focus();
        }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
            e.preventDefault();
            document.getElementById(`node-${WORLDS[(i + 6) % 7].id}`)?.focus();
        }
    };

    return (
        <>
            <div className="relative mx-auto hidden aspect-square w-full max-w-[640px] md:block">
                <div
                    className="absolute inset-[14%] rounded-full bg-[radial-gradient(circle,rgba(197,160,106,0.18),transparent_65%)]"
                    aria-hidden="true"
                />
                <div
                    className="absolute inset-[30%] top-[62%] h-[10%] rounded-[50%] bg-black/70 blur-2xl"
                    aria-hidden="true"
                />
                <svg
                    viewBox="0 0 100 100"
                    className="absolute inset-0 h-full w-full"
                    aria-hidden="true"
                >
                    <circle
                        cx="50"
                        cy="50"
                        r="41"
                        fill="none"
                        stroke="#C5A06A"
                        strokeOpacity="0.18"
                        strokeWidth="0.2"
                    />
                    <circle
                        cx="50"
                        cy="50"
                        r="47"
                        fill="none"
                        stroke="#C5A06A"
                        strokeOpacity="0.1"
                        strokeWidth="0.15"
                        strokeDasharray="0.5 1.5"
                        className="mm-orbit"
                    />
                    <circle
                        cx="50"
                        cy="50"
                        r="30"
                        fill="none"
                        stroke="#16A6A0"
                        strokeOpacity="0.15"
                        strokeWidth="0.15"
                    />
                    {nodes.map((n) => {
                        const on = n.id === active || n.id === hover;
                        return (
                            <line
                                key={n.id}
                                x1="50"
                                y1="50"
                                x2={n.x}
                                y2={n.y}
                                stroke={on ? "#16A6A0" : "#C5A06A"}
                                strokeOpacity={on ? 0.9 : 0.25}
                                strokeWidth={on ? 0.35 : 0.18}
                                strokeDasharray="1 0.8"
                                className="mm-dash transition-all duration-500"
                            />
                        );
                    })}
                </svg>
                <div className="absolute left-1/2 top-1/2 w-[34%] -translate-x-1/2 -translate-y-1/2">
                    <Coin />
                </div>
                <div
                    role="tablist"
                    aria-label="عوالم المعرفة السبعة"
                    className="absolute inset-0"
                >
                    {nodes.map((n, i) => {
                        const on = n.id === active;
                        return (
                            <div
                                key={n.id}
                                className="absolute -translate-x-1/2 -translate-y-1/2"
                                style={{ left: `${n.x}%`, top: `${n.y}%` }}
                            >
                                <motion.button
                                    id={`node-${n.id}`}
                                    role="tab"
                                    aria-selected={on}
                                    aria-controls="world-panel"
                                    tabIndex={on ? 0 : -1}
                                    onClick={() => onSelect(n.id)}
                                    onKeyDown={(e) => onKey(e, i)}
                                    onMouseEnter={() => setHover(n.id)}
                                    onMouseLeave={() => setHover(null)}
                                    onFocus={() => setHover(n.id)}
                                    onBlur={() => setHover(null)}
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="group relative flex flex-col items-center focus-visible:outline-none"
                                >
                                    <span
                                        className={cx(
                                            "relative flex h-16 w-16 items-center justify-center rounded-full border backdrop-blur transition-all duration-500 group-focus-visible:ring-2 group-focus-visible:ring-[#16A6A0] group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[#050707] lg:h-[72px] lg:w-[72px]",
                                            on
                                                ? "border-[#E0BD86] bg-gradient-to-br from-[#16A6A0]/40 to-[#C5A06A]/30 text-[#E8E2D8] shadow-[0_0_40px_rgba(22,166,160,0.55)]"
                                                : "border-[#C5A06A]/35 bg-[#101412]/90 text-[#C5A06A] hover:border-[#E0BD86]",
                                        )}
                                    >
                                        <n.Icon
                                            className="h-6 w-6"
                                            aria-hidden="true"
                                        />
                                        {done.includes(n.id) && (
                                            <span className="absolute -left-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#16A6A0] text-[#050707]">
                                                <Check
                                                    className="h-3 w-3"
                                                    aria-label="مكتمل"
                                                />
                                            </span>
                                        )}
                                    </span>
                                    <span
                                        className={cx(
                                            "mt-2 whitespace-nowrap rounded-full bg-[#050707]/80 px-2.5 py-0.5 text-sm font-medium transition-colors",
                                            on
                                                ? "text-[#E0BD86]"
                                                : "text-[#E8E2D8]/80",
                                        )}
                                    >
                                        {n.name}
                                    </span>
                                    <AnimatePresence>
                                        {hover === n.id && (
                                            <motion.span
                                                initial={{ opacity: 0, y: -4 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0 }}
                                                className="pointer-events-none absolute top-full mt-8 whitespace-nowrap rounded-full border border-[#16A6A0]/40 bg-[#050707]/95 px-3 py-1 text-[11px] text-[#16A6A0]"
                                            >
                                                {n.tagline}
                                            </motion.span>
                                        )}
                                    </AnimatePresence>
                                </motion.button>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="md:hidden">
                <div className="mx-auto w-44">
                    <Coin />
                </div>
                <div
                    role="tablist"
                    aria-label="عوالم المعرفة السبعة"
                    className="-mx-5 mt-8 flex snap-x gap-2.5 overflow-x-auto px-5 pb-3"
                >
                    {WORLDS.map((w) => {
                        const on = w.id === active;
                        return (
                            <button
                                key={w.id}
                                role="tab"
                                aria-selected={on}
                                aria-controls="world-panel"
                                type="button"
                                onClick={() => onSelect(w.id)}
                                className={cx(
                                    "flex shrink-0 snap-start items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                                    on
                                        ? "border-[#E0BD86] bg-[#16A6A0]/20 text-[#E8E2D8]"
                                        : "border-[#C5A06A]/30 bg-[#101412] text-[#AAA9A3]",
                                )}
                            >
                                <w.Icon
                                    className={cx(
                                        "h-4 w-4",
                                        on
                                            ? "text-[#E0BD86]"
                                            : "text-[#C5A06A]",
                                    )}
                                    aria-hidden="true"
                                />
                                {w.name}
                                {done.includes(w.id) && (
                                    <Check
                                        className="h-3.5 w-3.5 text-[#16A6A0]"
                                        aria-label="مكتمل"
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>
        </>
    );
}

function WorldStage({ worldId, onDone, done }) {
    const w = WORLDS.find((x) => x.id === worldId);
    const idx = WORLDS.findIndex((x) => x.id === worldId);
    return (
        <div
            id="world-panel"
            role="tabpanel"
            aria-label={w.name}
            className="scroll-mt-24"
        >
            <AnimatePresence mode="wait">
                <motion.article
                    key={w.id}
                    initial={{ opacity: 0, y: 30, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -20, filter: "blur(6px)" }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden rounded-[2rem] border border-[#C5A06A]/20 bg-[#0b0e0d]"
                >
                    <div className="relative h-64 overflow-hidden sm:h-80">
                        <motion.img
                            src={w.image}
                            alt={`أجواء عالم ${w.name}`}
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover"
                            initial={{ scale: 1.12 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 1.6, ease: "easeOut" }}
                        />
                        <div
                            className="absolute inset-0"
                            style={{
                                background: `linear-gradient(to top, #0b0e0d 5%, rgba(11,14,13,0.55) 55%, ${w.tint})`,
                            }}
                        />
                        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-6 sm:p-10">
                            <div>
                                <p
                                    className="text-[11px] tracking-[0.35em] text-[#16A6A0]"
                                    dir="ltr"
                                >
                                    {`WORLD 0${idx + 1} — ${w.en}`}
                                </p>
                                <h3 className="mt-2 font-display text-4xl text-[#E0BD86] sm:text-5xl">
                                    {w.name}
                                </h3>
                                <p className="mt-2 text-sm text-[#E8E2D8]/80">
                                    {w.tagline}
                                </p>
                            </div>
                            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E0BD86]/50 bg-[#050707]/60 text-[#E0BD86] backdrop-blur">
                                <w.Icon
                                    className="h-6 w-6"
                                    aria-hidden="true"
                                />
                            </span>
                        </div>
                    </div>
                    <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[0.85fr_1.4fr]">
                        <div>
                            <p className="text-base leading-loose text-[#E8E2D8]">
                                {w.intro}
                            </p>
                            <ul className="mt-6 space-y-3">
                                {w.points.map((p) => (
                                    <li
                                        key={p}
                                        className="flex items-start gap-3 text-sm leading-relaxed text-[#AAA9A3]"
                                    >
                                        <span
                                            className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#C5A06A]"
                                            aria-hidden="true"
                                        />
                                        {p}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="rounded-3xl border border-white/5 bg-[#050707]/60 p-5 sm:p-7">
                            <div className="mb-5 flex items-center justify-between gap-3">
                                <div>
                                    <p
                                        className="text-[11px] tracking-[0.3em] text-[#16A6A0]"
                                        dir="ltr"
                                    >
                                        MINI ACTIVITY
                                    </p>
                                    <h4 className="mt-1 font-display text-2xl text-[#E0BD86]">
                                        {w.activity}
                                    </h4>
                                </div>
                                {done.includes(w.id) && (
                                    <span className="flex items-center gap-1.5 rounded-full bg-[#16A6A0]/15 px-3 py-1 text-xs text-[#16A6A0]">
                                        <Check className="h-3.5 w-3.5" /> مكتمل
                                    </span>
                                )}
                            </div>
                            <w.Activity onDone={() => onDone(w.id)} />
                        </div>
                    </div>
                </motion.article>
            </AnimatePresence>
        </div>
    );
}

/* ---------------------------------------------------------------- */
/* Language section                                                  */
/* ---------------------------------------------------------------- */

const VOCAB = [
    {
        id: "coin",
        w: "العملة",
        d: "قطعة أو وسيلة تمثّل قيمة متفقًا عليها لتسهيل التبادل.",
    },
    { id: "barter", w: "المقايضة", d: "تبادل سلعة بسلعة مباشرة دون نقود." },
    {
        id: "value",
        w: "القيمة",
        d: "مقدار أهمية الشيء أو ما يمكن الحصول عليه مقابله.",
    },
    { id: "sell", w: "البيع", d: "إعطاء سلعة مقابل الحصول على ثمنها." },
    { id: "buy", w: "الشراء", d: "الحصول على سلعة مقابل دفع ثمنها." },
    {
        id: "metal",
        w: "المعدن",
        d: "مادة تُستخرج من الأرض وتُشكَّل منها العملات وغيرها.",
    },
    {
        id: "inscr",
        w: "النقش",
        d: "كتابة أو رسم محفور أو بارز على سطح القطعة.",
    },
];
const VOCAB_DEF_ORDER = [
    "metal",
    "buy",
    "inscr",
    "barter",
    "value",
    "coin",
    "sell",
];

function LanguageSection() {
    const [word, setWord] = useState(null);
    const [pairs, setPairs] = useState({});
    const [miss, setMiss] = useState(null);
    const pick = (id) => {
        if (!word) return;
        if (id === word) {
            setPairs((p) => ({ ...p, [id]: true }));
            setWord(null);
            setMiss(null);
        } else setMiss(id);
    };
    const n = Object.keys(pairs).length;
    return (
        <section
            id="language"
            className="relative scroll-mt-24 px-5 py-24 sm:px-8"
        >
            <div className="mx-auto max-w-6xl">
                <Reveal className="mb-12 flex flex-col items-center text-center">
                    <Eyebrow>LANGUAGE & COMMUNICATION</Eyebrow>
                    <h2 className="mt-4 font-display text-4xl text-[#E0BD86] sm:text-5xl">
                        لغة العملة
                    </h2>
                    <p className="mt-4 max-w-2xl leading-loose text-[#AAA9A3]">
                        الكتابة على العملات وسيلة تواصل ودليل تاريخي. حين تكون
                        الحروف أو الأرقام واضحة يمكن تمييزها وقراءتها، أما
                        النقوش غير المقروءة فلا نخمّن معناها ولا ندّعي فكّها؛ بل
                        نتركها لقراءة المتخصصين.
                    </p>
                </Reveal>
                <Reveal>
                    <div className="grid gap-6 rounded-[2rem] border border-[#C5A06A]/20 bg-[#0b0e0d] p-6 sm:p-10 lg:grid-cols-[0.8fr_1.2fr]">
                        <div>
                            <h3 className="font-display text-2xl text-[#E0BD86]">
                                صِل الكلمة بمعناها
                            </h3>
                            <p className="mt-2 text-sm text-[#AAA9A3]">
                                اختر كلمة، ثم اختر التعريف المناسب لها.
                            </p>
                            <div className="mt-5 flex flex-wrap gap-2">
                                {VOCAB.map((v) => (
                                    <button
                                        key={v.id}
                                        type="button"
                                        disabled={pairs[v.id]}
                                        onClick={() => {
                                            setWord(v.id);
                                            setMiss(null);
                                        }}
                                        aria-pressed={word === v.id}
                                        className={cx(
                                            "rounded-full border px-4 py-2 font-display text-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                                            pairs[v.id]
                                                ? "border-[#16A6A0]/50 text-[#16A6A0]"
                                                : word === v.id
                                                  ? "border-[#E0BD86] bg-[#C5A06A]/15 text-[#E0BD86]"
                                                  : "border-white/10 text-[#E8E2D8] hover:border-[#C5A06A]/60",
                                        )}
                                    >
                                        {v.w}
                                    </button>
                                ))}
                            </div>
                            <div className="mt-6 flex items-center gap-3 text-xs text-[#AAA9A3]">
                                <span>{`${n}/${VOCAB.length}`}</span>
                                <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                                    <motion.div
                                        className="h-full bg-[#16A6A0]"
                                        animate={{
                                            width: `${(n / VOCAB.length) * 100}%`,
                                        }}
                                    />
                                </div>
                                {n > 0 && (
                                    <button
                                        type="button"
                                        className="text-[#16A6A0] hover:underline"
                                        onClick={() => setPairs({})}
                                    >
                                        إعادة
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="space-y-2">
                            {VOCAB_DEF_ORDER.map((id) => {
                                const v = VOCAB.find((x) => x.id === id);
                                return (
                                    <button
                                        key={id}
                                        type="button"
                                        disabled={pairs[id]}
                                        onClick={() => pick(id)}
                                        className={cx(
                                            "flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-right text-sm leading-relaxed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                                            pairs[id]
                                                ? "border-[#16A6A0]/40 bg-[#16A6A0]/5 text-[#E8E2D8]"
                                                : miss === id
                                                  ? "border-[#D07A5E]/70 text-[#E8E2D8]"
                                                  : "border-white/10 text-[#AAA9A3] hover:border-[#16A6A0]/50 hover:text-[#E8E2D8]",
                                        )}
                                    >
                                        <span>{v.d}</span>
                                        {pairs[id] && (
                                            <span className="shrink-0 font-display text-[#16A6A0]">
                                                {v.w}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                            {n === VOCAB.length && (
                                <Feedback ok>
                                    أتقنت مفردات المال والتجارة! هذه الكلمات
                                    تساعدك على وصف أي قطعة نقدية ومناقشة دورها.
                                </Feedback>
                            )}
                            {miss && (
                                <p
                                    className="text-xs text-[#D07A5E]"
                                    role="status"
                                >
                                    ليس هذا التعريف المناسب، جرّب مرة أخرى.
                                </p>
                            )}
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

/* ---------------------------------------------------------------- */
/* Workshop — Learn by doing                                         */
/* ---------------------------------------------------------------- */

function DrawCoinActivity({ completed, onComplete }) {
    const [n, setN] = useState(0);
    const [key, setKey] = useState(0);
    return (
        <div className="space-y-5">
            <ol className="grid gap-2 text-xs text-[#AAA9A3] sm:grid-cols-4">
                {[
                    "اختر الشكل",
                    "أضف الإطار والأنماط",
                    "اضغط لرسم زخارفك",
                    "اختر اللمسة المعدنية",
                ].map((s, i) => (
                    <li
                        key={s}
                        className="rounded-xl border border-white/10 px-3 py-2"
                    >
                        <span className="text-[#E0BD86]">{`${i + 1}. `}</span>
                        {s}
                    </li>
                ))}
            </ol>
            <CoinDesigner key={key} onProgress={setN} />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-5">
                <span className="text-xs text-[#AAA9A3]">
                    {completed
                        ? "أتممت هذا النشاط."
                        : `تفاعلات ذات معنى: ${Math.min(n, 3)}/3`}
                </span>
                <div className="flex gap-2">
                    <Btn
                        variant="subtle"
                        onClick={() => {
                            setKey((k) => k + 1);
                            setN(0);
                        }}
                    >
                        <RotateCcw className="h-4 w-4" /> البدء من جديد
                    </Btn>
                    <Btn onClick={onComplete} disabled={n < 3 || completed}>
                        <Check className="h-4 w-4" />{" "}
                        {completed ? "مكتمل" : "إتمام النشاط"}
                    </Btn>
                </div>
            </div>
        </div>
    );
}

const COMPARE = [
    {
        id: "a",
        name: "المثال أ",
        img: "/coin-compare-a.png",
        shape: "بيضاوي قليلًا وغير منتظم الحافة",
        imagery: "صورة جانبية لوجه إنسان",
        inscr: "آثار علامات حول الحافة غير مقروءة",
        material: "مظهر رمادي فضي مع اسوداد",
    },
    {
        id: "b",
        name: "المثال ب",
        img: "/coin-compare-b.png",
        shape: "دائري وسميك",
        imagery: "خطوط هندسية وإطار منقّط، دون صورة شخص",
        inscr: "غير ظاهرة بسبب التآكل",
        material: "مظهر نحاسي مع زنجار أخضر كثيف",
    },
    {
        id: "c",
        name: "المثال ج",
        img: "/coin-compare-c.png",
        shape: "دائري رقيق بحافة حادة",
        imagery: "رمز مركزي يشبه النجمة",
        inscr: "حلقات من علامات صغيرة غير مقروءة",
        material: "مظهر ذهبي لامع",
    },
];
const ROWS = [
    ["shape", "الشكل"],
    ["imagery", "الصورة الظاهرة"],
    ["inscr", "النقوش والكتابة"],
    ["material", "مظهر المادة"],
];
const COMPARE_Q = [
    { id: 1, t: "يمكن تحديد تاريخ سكّ كل عملة ومكانها بدقة من شكلها وحده." },
    {
        id: 2,
        t: "يمكن وصف السمات الظاهرة ومقارنتها، أما التاريخ والمكان والمعدن فتحتاج إلى سياق موثّق وفحص متخصص.",
        ok: true,
    },
    { id: 3, t: "المظهر الذهبي اللامع يثبت أن العملة مصنوعة من الذهب الخالص." },
    { id: 4, t: "العملة الأكثر تآكلًا هي الأقدم دائمًا." },
];

function CompareActivity({ completed, onComplete }) {
    const [sel, setSel] = useState([]);
    const [revealed, setRevealed] = useState(false);
    const [answer, setAnswer] = useState(null);
    const toggle = (id) => {
        setRevealed(false);
        setAnswer(null);
        setSel((s) =>
            s.includes(id)
                ? s.filter((x) => x !== id)
                : s.length >= 2
                  ? [s[1], id]
                  : [...s, id],
        );
    };
    const chosen = COMPARE.filter((c) => sel.includes(c.id));
    const restart = () => {
        setSel([]);
        setRevealed(false);
        setAnswer(null);
    };
    return (
        <div className="space-y-5">
            <p className="text-sm text-[#AAA9A3]">
                1. اختر مثالين للمقارنة بينهما.
            </p>
            <div className="grid grid-cols-3 gap-3">
                {COMPARE.map((c) => (
                    <button
                        key={c.id}
                        type="button"
                        onClick={() => toggle(c.id)}
                        aria-pressed={sel.includes(c.id)}
                        className={cx(
                            "group overflow-hidden rounded-2xl border bg-[#050707] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                            sel.includes(c.id)
                                ? "border-[#16A6A0] shadow-[0_0_30px_-8px_rgba(22,166,160,0.6)]"
                                : "border-white/10 hover:border-[#C5A06A]/50",
                        )}
                    >
                        <img
                            src={c.img}
                            alt={`${c.name}: ${c.imagery}`}
                            loading="lazy"
                            className="aspect-square w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                        <span className="block py-2 text-sm text-[#E8E2D8]">
                            {c.name}
                        </span>
                    </button>
                ))}
            </div>
            <Btn onClick={() => setRevealed(true)} disabled={sel.length !== 2}>
                2. اعرض لوحة المقارنة
            </Btn>
            <AnimatePresence>
                {revealed && chosen.length === 2 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-5 overflow-hidden"
                    >
                        <div className="overflow-x-auto rounded-2xl border border-[#C5A06A]/25">
                            <table className="w-full text-right text-sm">
                                <thead>
                                    <tr className="bg-[#C5A06A]/10 text-[#E0BD86]">
                                        <th
                                            scope="col"
                                            className="px-4 py-3 font-display font-normal"
                                        >
                                            السمة
                                        </th>
                                        {chosen.map((c) => (
                                            <th
                                                key={c.id}
                                                scope="col"
                                                className="px-4 py-3 font-display font-normal"
                                            >
                                                {c.name}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {ROWS.map(([k, l]) => (
                                        <tr
                                            key={k}
                                            className="border-t border-white/5"
                                        >
                                            <th
                                                scope="row"
                                                className="px-4 py-3 font-normal text-[#16A6A0]"
                                            >
                                                {l}
                                            </th>
                                            {chosen.map((c) => (
                                                <td
                                                    key={c.id}
                                                    className="px-4 py-3 text-[#E8E2D8]"
                                                >
                                                    {c[k]}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <fieldset className="space-y-2">
                            <legend className="mb-3 text-sm text-[#E8E2D8]">
                                3. ما الذي يمكن استنتاجه من المظهر وحده؟
                            </legend>
                            {COMPARE_Q.map((q) => {
                                const picked = answer === q.id;
                                return (
                                    <button
                                        key={q.id}
                                        type="button"
                                        onClick={() => {
                                            setAnswer(q.id);
                                            if (q.ok) onComplete();
                                        }}
                                        className={cx(
                                            "w-full rounded-xl border px-4 py-3 text-right text-sm leading-relaxed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                                            picked &&
                                                q.ok &&
                                                "border-[#16A6A0] bg-[#16A6A0]/10 text-[#E8E2D8]",
                                            picked &&
                                                !q.ok &&
                                                "border-[#D07A5E] bg-[#D07A5E]/10 text-[#E8E2D8]",
                                            !picked &&
                                                "border-white/10 text-[#AAA9A3] hover:text-[#E8E2D8]",
                                        )}
                                    >
                                        {q.t}
                                    </button>
                                );
                            })}
                        </fieldset>
                        {answer &&
                            (COMPARE_Q.find((q) => q.id === answer).ok ? (
                                <Feedback ok>
                                    صحيح! الملاحظة الدقيقة تمنحنا وصفًا ومقارنة،
                                    لكن الهوية التاريخية تعتمد على السياق
                                    الموثّق: مكان الاكتشاف، والسجلات، والقراءة
                                    المتخصصة للنقوش، والفحص العلمي.
                                </Feedback>
                            ) : (
                                <Feedback ok={false}>
                                    ليس تمامًا. اللون والتآكل والشكل تتأثر
                                    بعوامل كثيرة، ولا تكفي وحدها لتحديد التاريخ
                                    أو المعدن أو الأقدمية. جرّب إجابة أخ��ى.
                                </Feedback>
                            ))}
                    </motion.div>
                )}
            </AnimatePresence>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-5">
                <span className="text-[11px] text-[#AAA9A3]">
                    الأمثلة نماذج توضيحية مصوّرة لأغراض تعليمية، وليست قطعًا
                    موثّقة من مجموعة المتحف؛ لذلك لا نذكر لها تواريخ أو هويات.
                </span>
                <Btn variant="subtle" onClick={restart}>
                    <RotateCcw className="h-4 w-4" /> البدء من جديد
                </Btn>
            </div>
            {completed && (
                <p className="text-xs text-[#16A6A0]">أتممت هذا النشاط.</p>
            )}
        </div>
    );
}

const EGYPT_STAGES = [
    {
        id: "e1",
        title: "مصر القديمة: التبادل والتقييم بالأوزان",
        desc: "قُيّمت السلع بوحدات وزن معدنية مثل «الدِّبن» دون عملات مسكوكة متداولة على نطاق واسع.",
        why: "التبادل سبق انتشار السكّ؛ وكانت الأوزان أداة لقياس القيمة.",
    },
    {
        id: "e2",
        title: "العصر البطلمي: انتشار سكّ العملات",
        desc: "أصبح سكّ العملات المعدنية واسع الانتشار في مصر، وكانت الإسكندرية مركزًا مهمًا له.",
        why: "مع الحكم البطلمي ترسّخ استخدام العملة المسكوكة في الحياة الاقتصادية.",
    },
    {
        id: "e3",
        title: "العصر الإسلامي: الدينار والدرهم",
        desc: "تداولت مصر الدنانير الذهبية والدراهم الفضية وسُكّت فيها عملات تحمل نقوشًا كتابية.",
        why: "استمر النقد المعدني مع تحوّل نقوشه إلى الكتابة العربية.",
    },
    {
        id: "e4",
        title: "أواخر القرن التاسع عشر: أول أوراق نقدية",
        desc: "أصدر البنك الأهلي المصري أولى الأوراق النقدية المصرية.",
        why: "ظهر النقد الورقي المصري بعد قرون طويلة من النقد المعدني.",
    },
    {
        id: "e5",
        title: "العصر الحالي: المدفوعات الرقمية",
        desc: "تنتشر وسائل الدفع الإلكتروني والتحويلات الفورية إلى جانب النقود الورقية والمعدنية.",
        why: "تتعايش النقود الملموسة اليوم مع التحويل الرقمي للقيمة.",
    },
];

function TimelineActivity({ completed, onComplete }) {
    return (
        <div className="space-y-5">
            <div className="relative overflow-hidden rounded-2xl">
                <img
                    src="/workshop-timeline.png"
                    alt="محطات تطوّر وسائل التبادل من الحبوب إلى البطاقة الرقمية"
                    loading="lazy"
                    className="h-40 w-full object-cover sm:h-52"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e0d] to-transparent" />
            </div>
            <SequenceBuilder
                items={EGYPT_STAGES}
                onSolved={onComplete}
                label="رتّب المحطات من الأقدم إلى الأحدث. اسحب البطاقات أو استخدم الأسهم، ثم اضغط «تحقّق»."
                successText="ممتاز! رتّبت محطات عامة موثّقة في تاريخ النقد في مصر: من التقييم بالأوزان، إلى العملات المسكوكة، فالدينار والدرهم، فالورق النقدي، وصولًا إلى الدفع الرقمي."
            />
            <Note>
                محطات عامة مختصرة لأغراض تعليمية؛ تجنّبنا ذكر تواريخ دقيقة هنا،
                ويُرجع إلى المصادر المتحفية المتخصصة للتفاصيل الزمنية.
            </Note>
            {completed && (
                <p className="text-xs text-[#16A6A0]">أتممت هذا النشاط.</p>
            )}
        </div>
    );
}

const WORKSHOP = [
    {
        id: "draw",
        n: "01",
        title: "ارسم العملة",
        en: "Draw the Coin",
        desc: "استكشف الأشكال والأنماط والنقوش بيديك.",
        img: "/workshop-draw.png",
        Comp: DrawCoinActivity,
    },
    {
        id: "compare",
        n: "02",
        title: "قارن بين العملات",
        en: "Compare Coins",
        desc: "قارن السمات الظاهرة وتعرّف إلى دور السياق الموثّق.",
        img: "/coin-compare-a.png",
        img2: "/coin-compare-b.png",
        Comp: CompareActivity,
    },
    {
        id: "timeline",
        n: "03",
        title: "ابنِ خطًا زمنيً��",
        en: "Build a Timeline",
        desc: "رتّب محطات موثّقة من تاريخ النقد في مصر.",
        img: "/workshop-timeline.png",
        Comp: TimelineActivity,
    },
];

function Workshop() {
    const [open, setOpen] = useState(null);
    const [done, setDone] = useState([]);
    const act = WORKSHOP.find((w) => w.id === open);
    const complete = (id) => setDone((d) => (d.includes(id) ? d : [...d, id]));

    return (
        <section
            id="workshop"
            className="relative scroll-mt-24 overflow-hidden px-5 py-28 sm:px-8"
        >
            <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(22,166,160,0.08),transparent_60%)]"
                aria-hidden="true"
            />
            <div className="relative mx-auto max-w-7xl">
                <Reveal className="flex flex-col items-center text-center">
                    <Eyebrow>LEARN BY DOING</Eyebrow>
                    <h2 className="mt-4 font-display text-5xl text-[#E0BD86] sm:text-6xl">
                        تعلّم بالتجربة
                    </h2>
                    <p className="mt-4 text-lg text-[#AAA9A3]">
                        ورشة مصغّرة مستوحاة من الأنشطة العملية في المتحف.
                    </p>
                    <div
                        className="mt-8 flex items-center gap-4 rounded-full border border-[#C5A06A]/30 bg-[#101412] px-6 py-3"
                        role="status"
                        aria-live="polite"
                    >
                        <span className="text-sm text-[#E8E2D8]">
                            {"أنشطة مكتملة: "}
                            <span
                                className="font-display text-lg text-[#E0BD86]"
                                dir="ltr"
                            >{`${done.length}/3`}</span>
                        </span>
                        <div className="flex gap-1.5" aria-hidden="true">
                            {WORKSHOP.map((w) => (
                                <motion.span
                                    key={w.id}
                                    className="h-2 w-8 rounded-full"
                                    animate={{
                                        backgroundColor: done.includes(w.id)
                                            ? C.turquoise
                                            : "rgba(255,255,255,0.12)",
                                    }}
                                    transition={{ duration: 0.5 }}
                                />
                            ))}
                        </div>
                    </div>
                </Reveal>

                <div className="mt-16 grid gap-6 md:grid-cols-3">
                    {WORKSHOP.map((w, i) => {
                        const isDone = done.includes(w.id);
                        return (
                            <Reveal key={w.id} delay={i * 0.12}>
                                <motion.button
                                    type="button"
                                    onClick={() => setOpen(w.id)}
                                    whileHover={{ y: -8 }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 260,
                                        damping: 22,
                                    }}
                                    className={cx(
                                        "group relative flex h-full w-full flex-col overflow-hidden rounded-[2rem] border bg-[#0b0e0d] text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0] focus-visible:ring-offset-4 focus-visible:ring-offset-[#050707]",
                                        isDone
                                            ? "border-[#16A6A0]/60"
                                            : "border-[#C5A06A]/20 hover:border-[#C5A06A]/60",
                                    )}
                                >
                                    <div className="relative aspect-[4/3] overflow-hidden">
                                        {w.img2 ? (
                                            <div className="grid h-full grid-cols-2 bg-[#050707]">
                                                <img
                                                    src={w.img}
                                                    alt=""
                                                    loading="lazy"
                                                    className="h-full w-full object-cover transition duration-1000 group-hover:scale-110"
                                                />
                                                <img
                                                    src={w.img2}
                                                    alt=""
                                                    loading="lazy"
                                                    className="h-full w-full object-cover transition duration-1000 group-hover:scale-110"
                                                />
                                            </div>
                                        ) : (
                                            <img
                                                src={w.img}
                                                alt=""
                                                loading="lazy"
                                                className="h-full w-full object-cover transition duration-1000 group-hover:scale-110"
                                            />
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e0d] via-[#0b0e0d]/20 to-transparent" />
                                        <span className="absolute right-5 top-5 font-display text-5xl text-[#E0BD86]/90 drop-shadow-lg">
                                            {w.n}
                                        </span>
                                        {isDone && (
                                            <span className="absolute left-5 top-5 flex items-center gap-1.5 rounded-full bg-[#16A6A0] px-3 py-1 text-xs font-medium text-[#050707]">
                                                <Check className="h-3.5 w-3.5" />{" "}
                                                مكتمل
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-1 flex-col p-6 pt-2">
                                        <p
                                            className="text-[11px] tracking-[0.3em] text-[#16A6A0]"
                                            dir="ltr"
                                        >
                                            {w.en.toUpperCase()}
                                        </p>
                                        <h3 className="mt-2 font-display text-3xl text-[#E8E2D8]">
                                            {w.title}
                                        </h3>
                                        <p className="mt-3 flex-1 leading-relaxed text-[#AAA9A3]">
                                            {w.desc}
                                        </p>
                                        <span className="mt-6 inline-flex items-center gap-2 text-sm text-[#E0BD86] transition-all group-hover:gap-3">
                                            {isDone
                                                ? "أعد التجربة"
                                                : "ابدأ النشاط"}
                                            <ArrowLeft className="h-4 w-4" />
                                        </span>
                                    </div>
                                </motion.button>
                            </Reveal>
                        );
                    })}
                </div>
            </div>

            <Modal
                open={!!act}
                onClose={() => setOpen(null)}
                title={act?.title}
                subtitle={
                    act ? `ACTIVITY ${act.n} — ${act.en.toUpperCase()}` : ""
                }
            >
                {act && (
                    <act.Comp
                        completed={done.includes(act.id)}
                        onComplete={() => complete(act.id)}
                    />
                )}
            </Modal>
        </section>
    );
}

/* ---------------------------------------------------------------- */
/* Quiz                                                              */
/* ---------------------------------------------------------------- */

const QUIZ = [
    {
        world: "التاريخ",
        q: "لماذا تُعدّ الصور والنقوش على العملات دليلًا تاريخيًا مهمًا؟",
        a: [
            "لأنها تحدد سعر العملة اليوم في السوق",
            "لأنها قد تكشف عن الجهة المُصدِرة والرموز السائدة إذا قُرئت ضمن سياق موثّق",
            "لأنها تثبت دائمًا مكان صناعة المعدن",
            "لأنها مجرد زخرفة بلا معنى",
        ],
        c: 1,
        e: "النقوش والصور مصدر معلومات، لكن تفسيرها يحتاج إلى قراءة متخصصة وسياق موثّق.",
    },
    {
        world: "الجغرافيا",
        q: "مدينة تقع عند التقاء نهر صالح للملاحة بساحل بحري. ما المتوقع غالبًا؟",
        a: [
            "أن تبتعد عنها التجارة لصعوبة الوصول",
            "أن تصبح مركزًا تجاريًا لسهولة وصول السلع إليها ومنها",
            "ألا يكون لموقعها أي أثر في التجارة",
            "أن تعتمد على المقايضة فقط",
        ],
        c: 1,
        e: "سهولة الوصول البري والنهري والبحري تجذب التجار وتنوّع السلع.",
    },
    {
        world: "الاقتصاد",
        q: "ما المشكلة الأساسية في المقايضة التي ساعدت النقود على حلّها؟",
        a: [
            "أن السلع كانت قليلة جدًا",
            "صعوبة إيجاد شخص يريد ما تملكه ويملك ما تريده في الوقت نفسه",
            "أن الناس لم يحتاجوا إلى التبادل",
            "أن المقايضة كانت ممنوعة",
        ],
        c: 1,
        e: "هذه مشكلة «توافق الرغبات»؛ النقود وسيط يقبله الجميع فيختصر سلسلة المبادلات.",
    },
    {
        world: "الرياضيات",
        q: "اشتريت سلعتين بسعر 7 و 8 وحدات، ودفعت ورقة بقيمة 20. كم الباقي؟",
        a: ["3", "15", "5", "13"],
        c: 2,
        e: "المجموع 7 + 8 = 15، والباقي 20 − 15 = 5.",
    },
    {
        world: "العلوم",
        q: "وجدت عملة ذات لون ذهبي لامع. ما الاستنتاج الأدق؟",
        a: [
            "أنها من الذهب الخالص بالتأكيد",
            "أنها مزيّفة",
            "أن اللون ملاحظة أولية، وتحديد المعدن يحتاج إلى فحص علمي متخصص",
            "أنها حديثة الصنع",
        ],
        c: 2,
        e: "المظهر وحده لا يحدد التركيب ولا يثبت الأصالة؛ فسبائك كثيرة قد تبدو ذهبية.",
    },
    {
        world: "الجيولوجيا",
        q: "ما الفرق بين الخام المعدني والسبيكة؟",
        a: [
            "لا فرق بينهما",
            "الخام مادة طبيعية تحتوي على فلز، والسبيكة خليط فلزات يصنعه الإنسان",
            "السبيكة مادة طبيعية والخام مصنوع",
            "الخام هو الذهب فقط",
        ],
        c: 1,
        e: "يُستخلص الفلز من الخام، ثم قد يُمزج مع فلز آخر لتكوين سبيكة بخصائص أفضل.",
    },
    {
        world: "الفنون",
        q: "لماذا يختار مصممو العملات رموزًا وصورًا معيّنة؟",
        a: [
            "لملء الفراغ فقط",
            "لأن الرموز تحمل معاني ثقافية وتعبّر عن الجهة المُصدِرة وقيمها",
            "لتقليل وزن العملة",
            "لأن كل العملات يجب أن تتشابه",
        ],
        c: 1,
        e: "التصميم رسالة بصرية مرتبطة بسياقها الثقافي والتاريخي.",
    },
];

function Quiz() {
    const [i, setI] = useState(0);
    const [picked, setPicked] = useState(null);
    const [score, setScore] = useState(0);
    const [finished, setFinished] = useState(false);
    const q = QUIZ[i];
    const choose = (k) => {
        if (picked !== null) return;
        setPicked(k);
        if (k === q.c) setScore((s) => s + 1);
    };
    const next = () => {
        if (i === QUIZ.length - 1) setFinished(true);
        else {
            setI(i + 1);
            setPicked(null);
        }
    };
    const restart = () => {
        setI(0);
        setPicked(null);
        setScore(0);
        setFinished(false);
    };
    return (
        <section id="quiz" className="scroll-mt-24 px-5 py-24 sm:px-8">
            <div className="mx-auto max-w-3xl">
                <Reveal className="mb-10 flex flex-col items-center text-center">
                    <Eyebrow>KNOWLEDGE CHECK</Eyebrow>
                    <h2 className="mt-4 font-display text-4xl text-[#E0BD86] sm:text-5xl">
                        اختبر ما اكتشفته
                    </h2>
                </Reveal>
                <Reveal>
                    <div className="rounded-[2rem] border border-[#C5A06A]/25 bg-[#0b0e0d] p-6 sm:p-10">
                        {!finished ? (
                            <>
                                <div className="mb-6 flex items-center justify-between text-xs text-[#AAA9A3]">
                                    <span className="rounded-full border border-[#16A6A0]/40 px-3 py-1 text-[#16A6A0]">
                                        {q.world}
                                    </span>
                                    <span>{`السؤال ${i + 1} من ${QUIZ.length}`}</span>
                                </div>
                                <div
                                    className="mb-8 h-1 overflow-hidden rounded-full bg-white/10"
                                    role="progressbar"
                                    aria-valuemin={0}
                                    aria-valuemax={QUIZ.length}
                                    aria-valuenow={i + 1}
                                    aria-label="تقدّم الاختبار"
                                >
                                    <motion.div
                                        className="h-full bg-gradient-to-l from-[#16A6A0] to-[#E0BD86]"
                                        animate={{
                                            width: `${((i + (picked !== null ? 1 : 0)) / QUIZ.length) * 100}%`,
                                        }}
                                    />
                                </div>
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: -30 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 30 }}
                                        transition={{ duration: 0.35 }}
                                    >
                                        <h3 className="font-display text-2xl leading-relaxed text-[#E8E2D8]">
                                            {q.q}
                                        </h3>
                                        <div className="mt-6 space-y-2.5">
                                            {q.a.map((a, k) => {
                                                const isC =
                                                    picked !== null &&
                                                    k === q.c;
                                                const isW =
                                                    picked === k && k !== q.c;
                                                return (
                                                    <button
                                                        key={k}
                                                        type="button"
                                                        onClick={() =>
                                                            choose(k)
                                                        }
                                                        disabled={
                                                            picked !== null
                                                        }
                                                        className={cx(
                                                            "flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-right leading-relaxed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                                                            isC &&
                                                                "border-[#16A6A0] bg-[#16A6A0]/10 text-[#E8E2D8]",
                                                            isW &&
                                                                "border-[#D07A5E] bg-[#D07A5E]/10 text-[#E8E2D8]",
                                                            !isC &&
                                                                !isW &&
                                                                "border-white/10 text-[#AAA9A3] enabled:hover:border-[#C5A06A]/60 enabled:hover:text-[#E8E2D8]",
                                                        )}
                                                    >
                                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current text-xs">
                                                            {
                                                                [
                                                                    "أ",
                                                                    "ب",
                                                                    "ج",
                                                                    "د",
                                                                ][k]
                                                            }
                                                        </span>
                                                        {a}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {picked !== null && (
                                            <div className="mt-5 space-y-4">
                                                <Feedback
                                                    ok={picked === q.c}
                                                >{`${picked === q.c ? "إجابة صحيحة." : "ليست الإجابة الأدق."} ${q.e}`}</Feedback>
                                                <Btn onClick={next}>
                                                    {i === QUIZ.length - 1
                                                        ? "اعرض النتيجة"
                                                        : "السؤال التالي"}{" "}
                                                    <ArrowLeft className="h-4 w-4" />
                                                </Btn>
                                            </div>
                                        )}
                                    </motion.div>
                                </AnimatePresence>
                            </>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex flex-col items-center text-center"
                            >
                                <div className="w-28">
                                    <Coin />
                                </div>
                                <p
                                    className="mt-6 font-display text-6xl text-[#E0BD86]"
                                    dir="ltr"
                                >{`${score}/${QUIZ.length}`}</p>
                                <p className="mt-3 max-w-md leading-relaxed text-[#E8E2D8]">
                                    {score === QUIZ.length
                                        ? "نتيجة كاملة! ربطت بين العوالم السبعة بفهم عميق."
                                        : score >= 5
                                          ? "نتيجة رائعة! لديك فهم جيد للصلات بين العملة والمعرفة."
                                          : "بداية جيدة. عُد إلى العوالم لتكتشف المزيد ثم أعد المحاولة."}
                                </p>
                                <Btn
                                    className="mt-6"
                                    variant="ghost"
                                    onClick={restart}
                                >
                                    <RotateCcw className="h-4 w-4" /> أعد
                                    الاختبار
                                </Btn>
                            </motion.div>
                        )}
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

/* ---------------------------------------------------------------- */
/* Header, hero, closing, footer                                     */
/* ---------------------------------------------------------------- */

const NAV = [
    { href: "#worlds", label: "عوالم المعرفة" },
    { href: "#workshop", label: "تعلّم بالتجربة" },
    { href: "#language", label: "لغة العملة" },
    { href: "#quiz", label: "الاختبار" },
];

function Logo() {
    return (
        <a
            href="/"
            className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0] rounded-full"
            aria-label="MUSEMAP EGYPT — الرئيسية"
        >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A06A]/60">
                <span className="absolute inset-1 rounded-full border border-[#C5A06A]/30" />
                <span className="h-2 w-2 rotate-45 bg-[#E0BD86]" />
            </span>
            <span className="leading-none" dir="ltr">
                <span className="block font-display text-base tracking-[0.25em] text-[#E0BD86]">
                    MUSEMAP
                </span>
                <span className="block text-[9px] tracking-[0.55em] text-[#AAA9A3]">
                    EGYPT
                </span>
            </span>
        </a>
    );
}

function SiteHeader() {
    const [open, setOpen] = useState(false);
    return (
        <header className="sticky top-0 z-40 border-b border-white/5 bg-[#050707]/80 backdrop-blur-xl">
            <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 py-4 sm:px-8">
                <Logo />
                <nav
                    aria-label="التنقل الرئيسي"
                    className="hidden items-center gap-8 lg:flex"
                >
                    {NAV.map((n) => (
                        <a
                            key={n.href}
                            href={n.href}
                            className="text-sm text-[#AAA9A3] transition hover:text-[#E0BD86]"
                        >
                            {n.label}
                        </a>
                    ))}
                </nav>
                <div className="flex items-center gap-3">
                    <a
                        href={PAGE_ONE_HREF}
                        className="hidden items-center gap-2 rounded-full border border-[#C5A06A]/40 px-4 py-2 text-sm text-[#E0BD86] transition hover:bg-[#C5A06A]/10 sm:inline-flex"
                    >
                        <ArrowRight className="h-4 w-4" /> العودة إلى رحلة
                        اكتشاف القطعة
                    </a>
                    <button
                        type="button"
                        className="rounded-full border border-white/10 p-2 text-[#E8E2D8] lg:hidden"
                        aria-expanded={open}
                        aria-controls="mobile-nav"
                        aria-label="القائمة"
                        onClick={() => setOpen((o) => !o)}
                    >
                        {open ? (
                            <X className="h-5 w-5" />
                        ) : (
                            <Menu className="h-5 w-5" />
                        )}
                    </button>
                </div>
            </div>
            <AnimatePresence>
                {open && (
                    <motion.nav
                        id="mobile-nav"
                        aria-label="التنقل في الجوال"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-t border-white/5 lg:hidden"
                    >
                        <div className="flex flex-col gap-1 px-5 py-4">
                            {NAV.map((n) => (
                                <a
                                    key={n.href}
                                    href={n.href}
                                    onClick={() => setOpen(false)}
                                    className="rounded-xl px-3 py-3 text-[#E8E2D8] hover:bg-white/5"
                                >
                                    {n.label}
                                </a>
                            ))}
                            <a
                                href={PAGE_ONE_HREF}
                                className="rounded-xl px-3 py-3 text-[#E0BD86] hover:bg-white/5"
                            >
                                العودة إلى رحلة اكتشاف القطعة
                            </a>
                        </div>
                    </motion.nav>
                )}
            </AnimatePresence>
        </header>
    );
}

function Hero({ active, onSelect, done }) {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start start", "end start"],
    });
    const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
    return (
        <section
            ref={ref}
            id="worlds"
            className="relative scroll-mt-20 overflow-hidden px-5 pb-16 pt-10 sm:px-8"
        >
            <motion.div
                style={{ y: bgY }}
                className="pointer-events-none absolute inset-0"
                aria-hidden="true"
            >
                <div className="absolute left-1/2 top-[45%] h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(197,160,106,0.12),rgba(22,166,160,0.05)_40%,transparent_70%)]" />
                <div className="mm-motif absolute inset-0 opacity-[0.07]" />
            </motion.div>
            <div className="relative mx-auto max-w-7xl">
                <nav aria-label="مسار التنقل" className="mb-10">
                    <ol className="flex flex-wrap items-center gap-2 text-xs text-[#AAA9A3]">
                        <li>التربية المتحفية</li>
                        <li aria-hidden="true">
                            <ChevronLeft className="h-3 w-3" />
                        </li>
                        <li>
                            <a
                                href={PAGE_ONE_HREF}
                                className="transition hover:text-[#E0BD86]"
                            >
                                رحلة اكتشاف القطعة
                            </a>
                        </li>
                        <li aria-hidden="true">
                            <ChevronLeft className="h-3 w-3" />
                        </li>
                        <li aria-current="page" className="text-[#E0BD86]">
                            عوالم المعرفة
                        </li>
                    </ol>
                </nav>
                <div className="flex flex-col items-center text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <Eyebrow>INTERDISCIPLINARY LEARNING</Eyebrow>
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 1,
                            delay: 0.1,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        className="mt-6 max-w-4xl text-balance font-display text-4xl leading-[1.35] text-transparent sm:text-5xl lg:text-6xl"
                        style={{
                            backgroundImage: `linear-gradient(180deg, ${C.champagne}, ${C.gold} 60%, ${C.bronze})`,
                            WebkitBackgroundClip: "text",
                            backgroundClip: "text",
                        }}
                    >
                        قطعة واحدة... وعوالم متعددة من المعرفة
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.9, delay: 0.25 }}
                        className="mt-6 max-w-2xl text-pretty text-lg leading-loose text-[#E8E2D8]/85"
                    >
                        اكتشف مجالات معرفية كثيرة يمكن أن تصبح العملة جسرًا
                        بينها: من التاريخ والجغرافيا إلى الرياضيات والعلوم
                        والفنون والاقتصاد واللغة.
                    </motion.p>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="mt-3 text-sm text-[#AAA9A3]"
                    >
                        اختر مجالًا معرفيًا لترى كيف يمكن أن تصبح العملة جسرًا
                        يربط بينه وبين مجالات أخرى.
                    </motion.p>
                </div>
                <motion.div
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 1.2,
                        delay: 0.3,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                    className="mt-10 md:mt-4"
                >
                    <RadialDiagram
                        active={active}
                        onSelect={onSelect}
                        done={done}
                    />
                </motion.div>
                <p className="mt-6 text-center text-xs text-[#AAA9A3]">
                    <span className="text-[#16A6A0]">{`${done.length}/7`}</span>{" "}
                    عوالم أكملت نشاطها
                </p>
            </div>
        </section>
    );
}

function Closing() {
    return (
        <section className="relative overflow-hidden px-5 py-28 sm:px-8">
            <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(197,160,106,0.14),transparent_60%)]"
                aria-hidden="true"
            />
            <Reveal className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
                <div className="w-32">
                    <Coin />
                </div>
                <h2 className="mt-10 text-balance font-display text-3xl leading-relaxed text-[#E0BD86] sm:text-5xl">
                    اكتشفت عوالم المعرفة... حان وقت اكتشاف قطعة جديدة.
                </h2>
                <div className="mt-10 flex flex-wrap justify-center gap-3">
                    <a
                        href={PAGE_ONE_HREF}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#E0BD86] to-[#C5A06A] px-7 py-3.5 font-medium text-[#050707] shadow-[0_10px_40px_-10px_rgba(197,160,106,0.7)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050707]"
                    >
                        <Sparkles className="h-4 w-4" /> ابدأ رحلة اكتشاف جديدة
                    </a>
                    <a
                        href={PAGE_ONE_HREF}
                        className="inline-flex items-center gap-2 rounded-full border border-[#C5A06A]/40 px-7 py-3.5 text-[#E0BD86] transition hover:bg-[#C5A06A]/10"
                    >
                        <ArrowRight className="h-4 w-4" /> العودة إلى رحلة
                        اكتشاف القطعة
                    </a>
                </div>
            </Reveal>
        </section>
    );
}

function SiteFooter() {
    return (
        <footer className="border-t border-white/5 px-5 py-12 sm:px-8">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
                <Logo />
                <nav
                    aria-label="روابط التذييل"
                    className="flex flex-wrap justify-center gap-6 text-sm text-[#AAA9A3]"
                >
                    <a href={PAGE_ONE_HREF} className="hover:text-[#E0BD86]">
                        رحلة اكتشاف القطعة
                    </a>
                    {NAV.map((n) => (
                        <a
                            key={n.href}
                            href={n.href}
                            className="hover:text-[#E0BD86]"
                        >
                            {n.label}
                        </a>
                    ))}
                </nav>
                <p className="flex items-center gap-2 text-xs text-[#AAA9A3]">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    {"التربية المتحفية — MUSEMAP EGYPT"}
                </p>
            </div>
            <p className="mx-auto mt-8 max-w-3xl text-center text-[11px] leading-relaxed text-[#AAA9A3]/70">
                المحتوى التعليمي مستند إلى نشاط «العملة: قيمتها وتأثيرها في
                حياتنا» من دليل التربية المتحفية. الصور المرافقة والأسعار
                والعينات نماذج توضيحية، ولا تمثّل قطعًا موثّقة من مجموعة المتحف.
            </p>
        </footer>
    );
}

/* ---------------------------------------------------------------- */
/* Page                                                              */
/* ---------------------------------------------------------------- */

export default function KnowledgeWorldsPage() {
    const [active, setActive] = useState("history");
    const [done, setDone] = useState([]);
    const select = (id) => {
        setActive(id);
        if (typeof window !== "undefined" && window.innerWidth < 768) {
            requestAnimationFrame(() =>
                document
                    .getElementById("world-panel")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" }),
            );
        }
    };
    const markDone = (id) => setDone((d) => (d.includes(id) ? d : [...d, id]));

    return (
        <MotionConfig reducedMotion="user">
            <div
                dir="rtl"
                lang="ar"
                className={cx(
                    display.variable,
                    body.variable,
                    "mm-root min-h-screen bg-[#050707] text-[#E8E2D8] antialiased",
                )}
            >
                <style>{`
          .mm-root { font-family: var(--font-body), system-ui, sans-serif; }
          .mm-root .font-display { font-family: var(--font-display), serif; }
          .mm-dash { animation: mm-dash 3s linear infinite; }
          @keyframes mm-dash { to { stroke-dashoffset: -9; } }
          .mm-orbit { transform-origin: 50px 50px; animation: mm-spin 80s linear infinite; }
          @keyframes mm-spin { to { transform: rotate(360deg); } }
          .mm-glint { background: linear-gradient(115deg, transparent 30%, rgba(255,236,200,0.22) 45%, transparent 60%); background-size: 250% 100%; animation: mm-glint 7s ease-in-out infinite; mix-blend-mode: screen; }
          @keyframes mm-glint { 0%, 100% { background-position: 120% 0; } 50% { background-position: -20% 0; } }
          .mm-motif { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cg fill='none' stroke='%23C5A06A' stroke-width='0.6'%3E%3Cpath d='M40 0L80 40L40 80L0 40Z'/%3E%3Cpath d='M40 14L66 40L40 66L14 40Z'/%3E%3Ccircle cx='40' cy='40' r='4'/%3E%3C/g%3E%3C/svg%3E"); mask-image: radial-gradient(circle at center, black, transparent 70%); }
          .mm-root ::selection { background: rgba(22,166,160,0.35); }
          @media (prefers-reduced-motion: reduce) {
            .mm-dash, .mm-orbit, .mm-glint { animation: none !important; }
            .mm-root .animate-ping { animation: none !important; }
          }
        `}</style>
                <a
                    href="#world-panel"
                    className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#16A6A0] focus:px-4 focus:py-2 focus:text-[#050707]"
                >
                    تخطَّ إلى محتوى العالم المختار
                </a>
                <SiteHeader />
                <main>
                    <Hero active={active} onSelect={select} done={done} />
                    <section
                        aria-label="العالم المعرفي المختار"
                        className="px-5 pb-12 sm:px-8"
                    >
                        <div className="mx-auto max-w-7xl">
                            <WorldStage
                                worldId={active}
                                onDone={markDone}
                                done={done}
                            />
                            <div className="mt-6 flex flex-wrap justify-center gap-2">
                                {WORLDS.map((w, i) => (
                                    <button
                                        key={w.id}
                                        type="button"
                                        onClick={() => setActive(w.id)}
                                        aria-label={`انتقل إلى عالم ${w.name}`}
                                        className={cx(
                                            "h-1.5 rounded-full transition-all duration-500",
                                            w.id === active
                                                ? "w-10 bg-[#E0BD86]"
                                                : done.includes(w.id)
                                                  ? "w-4 bg-[#16A6A0]"
                                                  : "w-4 bg-white/15 hover:bg-white/30",
                                        )}
                                    >
                                        <span className="sr-only">{i + 1}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </section>
                    <LanguageSection />
                    <Workshop />
                    <Quiz />
                    <Closing />
                </main>
                <SiteFooter />
            </div>
        </MotionConfig>
    );
}
