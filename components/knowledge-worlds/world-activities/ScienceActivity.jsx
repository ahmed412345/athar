"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Note } from "@/components/knowledge-worlds/ui/Note";
import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";
import { Coin } from "@/components/knowledge-worlds/ui/Coin";

const FEATURES = [
    { id: "color", x: 70, y: 62 },
    { id: "texture", x: 50, y: 9 },
    { id: "corrosion", x: 24, y: 66 },
    { id: "relief", x: 52, y: 44 },
];

export function ScienceActivity({ onDone }) {
    const t = useTranslations("KnowledgeWorlds.science");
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
            <p className="text-sm text-[#9E9B94]">{t("prompt")}</p>
            <div className="grid items-center gap-5 sm:grid-cols-[1fr_1.1fr]">
                <div className="relative mx-auto aspect-square w-full max-w-[300px] overflow-hidden rounded-full border border-[#2D8F8A]/35 bg-[#080A09]">
                    <motion.div
                        className="absolute inset-0"
                        animate={{ scale: f ? 2.1 : 1 }}
                        style={{
                            transformOrigin: f ? `${f.x}% ${f.y}%` : "50% 50%",
                        }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <Coin
                            spin={false}
                            className="h-full w-full"
                            alt={t("coinAlt")}
                        />
                    </motion.div>
                    {!f &&
                        FEATURES.map((ft) => (
                            <span
                                key={ft.id}
                                className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#2D8F8A] bg-[#2D8F8A]/40"
                                style={{ left: `${ft.x}%`, top: `${ft.y}%` }}
                                aria-hidden="true"
                            />
                        ))}
                    <div
                        className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_40px_10px_rgba(8,10,9,0.9)]"
                        aria-hidden="true"
                    />
                    {f && (
                        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#080A09]/85 px-3 py-1 text-[11px] text-[#2D8F8A]">
                            {t("zoomBadge", {
                                name: t(`features.${f.id}.name`),
                            })}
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
                                    "flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D8F8A]",
                                    active === ft.id
                                        ? "border-[#2D8F8A] bg-[#2D8F8A]/10 text-[#EAE4DA]"
                                        : "border-[rgba(234,228,218,0.09)] text-[#9E9B94] hover:text-[#EAE4DA]",
                                )}
                            >
                                {t(`features.${ft.id}.name`)}
                                {seen.includes(ft.id) && (
                                    <Check
                                        className="h-3.5 w-3.5 text-[#2D8F8A]"
                                        aria-label={t("inspectedAria")}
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
                                className="rounded-xl border border-[rgba(234,228,218,0.09)] bg-[#111412] p-3 text-sm leading-relaxed text-[#EAE4DA]"
                            >
                                {t(`features.${f.id}.text`)}
                            </motion.p>
                        )}
                    </AnimatePresence>
                    {active && (
                        <button
                            type="button"
                            className="text-xs text-[#2D8F8A] hover:underline"
                            onClick={() => setActive(null)}
                        >
                            {t("showFullCoin")}
                        </button>
                    )}
                </div>
            </div>
            {seen.length === FEATURES.length && (
                <Feedback ok>{t("completedFeedback")}</Feedback>
            )}
            <Note tone="gold">{t("note")}</Note>
        </div>
    );
}
