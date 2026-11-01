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
                    initial={{ opacity: 0, y: 30, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -20, filter: "blur(6px)" }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden rounded-[2rem] border border-[#C5A06A]/20 bg-[#0b0e0d]"
                >
                    <div className="relative h-64 overflow-hidden sm:h-80">
                        <motion.img
                            src={w.image}
                            alt={t("worldStage.imgAlt", { name })}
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
                                    {t("worldStage.worldEyebrow", {
                                        num: idx + 1,
                                        en,
                                    })}
                                </p>
                                <h3 className="mt-2 font-display text-4xl text-[#E0BD86] sm:text-5xl">
                                    {name}
                                </h3>
                                <p className="mt-2 text-sm text-[#E8E2D8]/80">
                                    {tagline}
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
                                {intro}
                            </p>
                            <ul className="mt-6 space-y-3">
                                {points.map((p) => (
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
                                        {t("worldStage.miniActivityEyebrow")}
                                    </p>
                                    <h4 className="mt-1 font-display text-2xl text-[#E0BD86]">
                                        {activity}
                                    </h4>
                                </div>
                                {done.includes(w.id) && (
                                    <span className="flex items-center gap-1.5 rounded-full bg-[#16A6A0]/15 px-3 py-1 text-xs text-[#16A6A0]">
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
