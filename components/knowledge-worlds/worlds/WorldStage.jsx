"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { WORLDS } from "@/components/knowledge-worlds/constants/worlds";

export function WorldStage({ worldId, onDone, done }) {
    const t = useTranslations("KnowledgeWorlds");
    const w = WORLDS.find((x) => x.id === worldId);
    const idx = WORLDS.findIndex((x) => x.id === worldId);
    const name = t(`worlds.${w.id}.name`);
    const en = t(`worlds.${w.id}.en`);
    const tagline = t(`worlds.${w.id}.tagline`);
    const intro = t(`worlds.${w.id}.intro`);
    const points = t.raw(`worlds.${w.id}.points`);
    const activity = t(`worlds.${w.id}.activity`);

    return (
        <div
            id="world-panel"
            role="tabpanel"
            aria-label={name}
            className="scroll-mt-24"
        >
            <AnimatePresence mode="wait">
                <motion.article
                    key={w.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden rounded-[1.5rem] border border-[rgba(234,228,218,0.09)] bg-[#111412]"
                >
                    <div className="relative h-64 overflow-hidden sm:h-80">
                        <motion.img
                            src={w.image}
                            alt={t("worldStage.imgAlt", { name })}
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover"
                            initial={{ scale: 1.05 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 0.9, ease: "easeOut" }}
                        />
                        <div
                            className="absolute inset-0"
                            style={{
                                background:
                                    "linear-gradient(to top, #111412 8%, rgba(17,20,18,0.55) 55%, rgba(8,10,9,0.2))",
                            }}
                        />
                        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-6 sm:p-10">
                            <div>
                                <p
                                    className="text-xs tracking-[0.12em] text-[#2D8F8A]"
                                    dir="ltr"
                                >
                                    {t("worldStage.worldEyebrow", {
                                        num: idx + 1,
                                        en,
                                    })}
                                </p>
                                <h3 className="mt-2 font-display text-4xl font-semibold text-[#D9BC8E] sm:text-5xl">
                                    {name}
                                </h3>
                                <p className="mt-2 text-sm text-[#EAE4DA]/80">
                                    {tagline}
                                </p>
                            </div>
                            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[rgba(234,228,218,0.16)] bg-[#080A09]/80 text-[#D9BC8E]">
                                <w.Icon
                                    className="h-6 w-6"
                                    aria-hidden="true"
                                />
                            </span>
                        </div>
                    </div>
                    <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[0.85fr_1.4fr]">
                        <div>
                            <p className="text-base leading-loose text-[#EAE4DA]">
                                {intro}
                            </p>
                            <ul className="mt-6 space-y-3">
                                {points.map((p) => (
                                    <li
                                        key={p}
                                        className="flex items-start gap-3 text-sm leading-relaxed text-[#9E9B94]"
                                    >
                                        <span
                                            className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#C29E68]"
                                            aria-hidden="true"
                                        />
                                        {p}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="rounded-2xl border border-[rgba(234,228,218,0.09)] bg-[#080A09]/70 p-5 sm:p-7">
                            <div className="mb-5 flex items-center justify-between gap-3">
                                <div>
                                    <p
                                        className="text-xs tracking-[0.12em] text-[#2D8F8A]"
                                        dir="ltr"
                                    >
                                        {t("worldStage.miniActivityEyebrow")}
                                    </p>
                                    <h4 className="mt-1 font-display text-2xl font-semibold text-[#D9BC8E]">
                                        {activity}
                                    </h4>
                                </div>
                                {done.includes(w.id) && (
                                    <span className="flex items-center gap-1.5 rounded-full bg-[#2D8F8A]/15 px-3 py-1 text-xs text-[#2D8F8A]">
                                        <Check className="h-3.5 w-3.5" />{" "}
                                        {t("worldStage.completed")}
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
