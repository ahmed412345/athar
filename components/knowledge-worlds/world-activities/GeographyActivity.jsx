"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";

const PLACES = [
    { id: "coast", x: 22, y: 16 },
    { id: "river", x: 50, y: 50 },
    { id: "oasis", x: 20, y: 72 },
    { id: "mountain", x: 80, y: 60 },
];

export function GeographyActivity({ onDone }) {
    const t = useTranslations("KnowledgeWorlds.geography");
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
            <p className="text-sm text-[#AAA9A3]">{t("prompt")}</p>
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
                            {t(`places.${p.id}.name`)}
                        </span>
                    </button>
                ))}
                <span className="absolute bottom-2 inset-s-2 rounded-full bg-[#050707]/80 px-3 py-1 text-[10px] text-[#AAA9A3]">
                    {t("mapDisclaimer")}
                </span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#AAA9A3]">
                <span>
                    {t("exploredCount", {
                        seen: seen.length,
                        total: PLACES.length,
                    })}
                </span>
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
                            {t(`places.${place.id}.name`)}
                        </p>
                        <p className="mt-1 text-xs text-[#16A6A0]">
                            {t("keyResource", {
                                resource: t(`places.${place.id}.resource`),
                            })}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#E8E2D8]">
                            {t(`places.${place.id}.text`)}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
            {seen.length === PLACES.length && (
                <Feedback ok>{t("completedFeedback")}</Feedback>
            )}
        </div>
    );
}
