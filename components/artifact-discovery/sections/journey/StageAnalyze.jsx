"use client";

import { useId } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { CircleHelp, Eye, Lightbulb } from "lucide-react";
import { C } from "@/lib/colors";

import { EASE } from "@/components/artifact-discovery/constants/ease";
import { INTERPRETATIONS } from "@/components/artifact-discovery/constants/interpretations";
import { PrimaryButton } from "@/components/artifact-discovery/ui/PrimaryButton";
import { StageHeading } from "@/components/artifact-discovery/sections/journey/StageHeading";

export function StageAnalyze({ selected, setSelected, onNext }) {
    const t = useTranslations("ArtifactDiscovery.analyze");
    const isAr = useLocale() === "ar";
    const item = INTERPRETATIONS.find((i) => i.id === selected);
    const itemTr = item ? t.raw(`items.${item.id}`) : null;
    const groupId = useId();
    return (
        <div className="flex flex-col gap-10">
            <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:items-end">
                <StageHeading
                    num="03"
                    title={t("title")}
                    prompt={t("prompt")}
                />
                <div
                    role="radiogroup"
                    aria-labelledby={groupId}
                    className="grid gap-3 sm:grid-cols-3"
                >
                    <span id={groupId} className="sr-only">
                        {t("groupSr")}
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
                                    className="text-[11px] tracking-[0.12em]"
                                    style={{ color: on ? C.turquoise : C.gold }}
                                >
                                    {t("optionLabel", { num: i + 1 })}
                                </span>
                                <span
                                    className="mm-display text-lg leading-8"
                                    style={{ color: C.ivory }}
                                >
                                    {t(`items.${it.id}.title`)}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {item && itemTr ? (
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
                                {itemTr.title}
                            </p>
                            <div
                                className="flex items-center gap-3 text-xs"
                                style={{ color: C.gray }}
                            >
                                {t("strengthLabel")}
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
                                    {itemTr.strengthLabel}
                                </span>
                            </div>
                        </div>

                        <div className="hidden grid-cols-[1fr_120px_1fr] gap-4 text-xs font-semibold md:grid">
                            <p
                                className="flex items-center gap-2"
                                style={{ color: C.turquoise }}
                            >
                                <Eye aria-hidden="true" className="size-4" />
                                {t("whatWeSee")}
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
                                {t("whatWeInfer")}
                            </p>
                        </div>

                        <ul className="flex flex-col gap-3">
                            {itemTr.rows.map((r, i) => {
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
                                                {t("seeSr")}
                                            </span>
                                            {r.see}
                                        </motion.div>
                                        <div className="relative flex h-8 items-center md:h-auto">
                                            <motion.span
                                                aria-hidden="true"
                                                className={`absolute inset-x-0 top-1/2 h-px ${
                                                    isAr
                                                        ? "origin-right"
                                                        : "origin-left"
                                                }`}
                                                style={{
                                                    background: `linear-gradient(to ${isAr ? "left" : "right"}, ${C.turquoise}, ${lineColor})`,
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
                                                {support
                                                    ? t("supports")
                                                    : t("weakens")}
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
                                                {t("inferSr")}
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
                                {t("needsVerification")}
                            </p>
                            <ul className="flex flex-wrap gap-2">
                                {itemTr.needed.map((n) => (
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
                                {t("tryAnotherHint")}
                            </p>
                            <PrimaryButton onClick={onNext}>
                                {t("nextBtn")}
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
                            {
                                icon: Eye,
                                t: t("whatWeSee"),
                                c: C.turquoise,
                            },
                            {
                                icon: Lightbulb,
                                t: t("whatWeInfer"),
                                c: C.champagne,
                            },
                            {
                                icon: CircleHelp,
                                t: t("needsVerification"),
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
                            {t("emptyPrompt")}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
