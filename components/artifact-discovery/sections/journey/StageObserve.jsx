"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
    Check,
    FlipHorizontal,
    RotateCcw,
    Search,
    Sparkles,
    X,
    ZoomIn,
    ZoomOut,
} from "lucide-react";
import { C } from "@/lib/colors";

import { EASE } from "@/components/artifact-discovery/constants/ease";
import { ASSETS } from "@/components/artifact-discovery/constants/assets";
import { HOTSPOTS } from "@/components/artifact-discovery/constants/hotspots";
import { PrimaryButton } from "@/components/artifact-discovery/ui/PrimaryButton";
import { GhostButton } from "@/components/artifact-discovery/ui/GhostButton";
import { IconButton } from "@/components/artifact-discovery/ui/IconButton";
import { DemoBadge } from "@/components/artifact-discovery/ui/DemoBadge";
import { CoinFace } from "@/components/artifact-discovery/coin/CoinFace";
import { StageHeading } from "@/components/artifact-discovery/sections/journey/StageHeading";
import { HotspotDot } from "@/components/artifact-discovery/sections/journey/HotspotDot";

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

/* ---------- Stage 01 ---------- */
export function StageObserve({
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
