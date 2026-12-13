"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { roundCoord } from "@/lib/roundCoord";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Coin } from "@/components/knowledge-worlds/ui/Coin";
import { WORLDS } from "@/components/knowledge-worlds/constants/worlds";

export function RadialDiagram({ active, onSelect, done }) {
    const t = useTranslations("KnowledgeWorlds");
    const [hover, setHover] = useState(null);
    const nodes = WORLDS.map((w, i) => {
        const a = ((-90 + (i * 360) / WORLDS.length) * Math.PI) / 180;
        return {
            ...w,
            name: t(`worlds.${w.id}.name`),
            tagline: t(`worlds.${w.id}.tagline`),
            x: roundCoord(50 + 41 * Math.cos(a)),
            y: roundCoord(50 + 41 * Math.sin(a)),
        };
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
                        stroke="#C29E68"
                        strokeOpacity="0.18"
                        strokeWidth="0.2"
                    />
                    <circle
                        cx="50"
                        cy="50"
                        r="47"
                        fill="none"
                        stroke="#C29E68"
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
                        stroke="#2D8F8A"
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
                                stroke={on ? "#2D8F8A" : "#C29E68"}
                                strokeOpacity={on ? 0.9 : 0.25}
                                strokeWidth={on ? 0.35 : 0.18}
                                strokeDasharray="1 0.8"
                                className="mm-dash transition-[stroke,stroke-opacity] duration-300"
                            />
                        );
                    })}
                </svg>
                <div className="absolute left-1/2 top-1/2 w-[34%] -translate-x-1/2 -translate-y-1/2">
                    <Coin />
                </div>
                <div
                    role="tablist"
                    aria-label={t("radial.tablistAria")}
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
                                    whileHover={{ scale: 1.04 }}
                                    whileTap={{ scale: 0.97 }}
                                    className="group relative flex flex-col items-center focus-visible:outline-none"
                                >
                                    <span
                                        className={cx(
                                            "relative flex h-16 w-16 items-center justify-center rounded-full border transition-[border-color,background-color,color] duration-200 group-focus-visible:ring-2 group-focus-visible:ring-[#2D8F8A] group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[#080A09] lg:h-[72px] lg:w-[72px]",
                                            on
                                                ? "border-[#D9BC8E] bg-[#181C1A] text-[#EAE4DA]"
                                                : "border-[rgba(234,228,218,0.14)] bg-[#111412] text-[#C29E68] hover:border-[#D9BC8E]/60",
                                        )}
                                    >
                                        <n.Icon
                                            className="h-6 w-6"
                                            aria-hidden="true"
                                        />
                                        {done.includes(n.id) && (
                                            <span className="absolute -inset-s-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#2D8F8A] text-[#080A09]">
                                                <Check
                                                    className="h-3 w-3"
                                                    aria-label={t("radial.completedAria")}
                                                />
                                            </span>
                                        )}
                                    </span>
                                    <span
                                        className={cx(
                                            "mt-2 whitespace-nowrap rounded-full bg-[#080A09]/90 px-2.5 py-0.5 text-sm font-medium transition-colors",
                                            on
                                                ? "text-[#D9BC8E]"
                                                : "text-[#EAE4DA]/80",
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
                                                className="pointer-events-none absolute top-full mt-8 whitespace-nowrap rounded-full border border-[#2D8F8A]/40 bg-[#080A09]/95 px-3 py-1 text-[11px] text-[#2D8F8A]"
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
                    aria-label={t("radial.tablistAria")}
                    className="-mx-5 mt-8 flex snap-x gap-2.5 overflow-x-auto px-5 pb-3"
                >
                    {WORLDS.map((w) => {
                        const on = w.id === active;
                        const name = t(`worlds.${w.id}.name`);
                        return (
                            <button
                                key={w.id}
                                role="tab"
                                aria-selected={on}
                                aria-controls="world-panel"
                                type="button"
                                onClick={() => onSelect(w.id)}
                                className={cx(
                                    "flex shrink-0 snap-start items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D8F8A]",
                                    on
                                        ? "border-[#D9BC8E] bg-[#181C1A] text-[#EAE4DA]"
                                        : "border-[rgba(234,228,218,0.09)] bg-[#111412] text-[#9E9B94]",
                                )}
                            >
                                <w.Icon
                                    className={cx(
                                        "h-4 w-4",
                                        on
                                            ? "text-[#D9BC8E]"
                                            : "text-[#C29E68]",
                                    )}
                                    aria-hidden="true"
                                />
                                {name}
                                {done.includes(w.id) && (
                                    <Check
                                        className="h-3.5 w-3.5 text-[#2D8F8A]"
                                        aria-label={t("radial.completedAria")}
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
