"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import {
    BookOpen,
    ChevronLeft,
    ChevronRight,
    Coins,
    Hand,
    Sparkles,
} from "lucide-react";
import { C } from "@/lib/colors";

import { GhostButton } from "@/components/artifact-discovery/ui/GhostButton";

const STEP_ICONS = [Hand, Coins, BookOpen, Sparkles];

export function TimePortal() {
    const t = useTranslations("ArtifactDiscovery.portals.time");
    const isAr = useLocale() === "ar";
    const PrevIcon = isAr ? ChevronRight : ChevronLeft;
    const NextIcon = isAr ? ChevronLeft : ChevronRight;
    const stepsData = t.raw("steps");
    const steps = STEP_ICONS.map((icon, idx) => ({
        ...stepsData[idx],
        icon,
    }));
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
                        {t("whatChanged")} {s.shift}
                    </p>
                </motion.div>
            </AnimatePresence>
            <div className="flex items-center justify-between">
                <GhostButton
                    icon={PrevIcon}
                    onClick={() => setI((v) => Math.max(0, v - 1))}
                >
                    {t("prev")}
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
                    {t("next")}
                    <NextIcon aria-hidden="true" className="size-4" />
                </button>
            </div>
            <p className="text-xs" style={{ color: C.gray }}>
                {t("footnote")}
            </p>
        </div>
    );
}
