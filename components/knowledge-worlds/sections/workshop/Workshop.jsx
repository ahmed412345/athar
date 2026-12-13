"use client";

import { useState } from "react";
import { C } from "@/lib/colors";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Reveal } from "@/components/knowledge-worlds/ui/Reveal";
import { Eyebrow } from "@/components/knowledge-worlds/ui/Eyebrow";
import { Modal } from "@/components/knowledge-worlds/ui/Modal";
import { DrawCoinActivity } from "@/components/knowledge-worlds/sections/workshop/DrawCoinActivity";
import { CompareActivity } from "@/components/knowledge-worlds/sections/workshop/CompareActivity";
import { TimelineActivity } from "@/components/knowledge-worlds/sections/workshop/TimelineActivity";

const WORKSHOP = [
    {
        id: "draw",
        n: "01",
        img: "/workshop-draw.png",
        Comp: DrawCoinActivity,
    },
    {
        id: "compare",
        n: "02",
        img: "/coin-compare-a.png",
        img2: "/coin-compare-b.png",
        Comp: CompareActivity,
    },
    {
        id: "timeline",
        n: "03",
        img: "/workshop-timeline.png",
        Comp: TimelineActivity,
    },
];

export function Workshop() {
    const locale = useLocale();
    const isAr = locale === "ar";
    const ArrowIcon = isAr ? ArrowLeft : ArrowRight;
    const t = useTranslations("KnowledgeWorlds.workshop");
    const [open, setOpen] = useState(null);
    const [done, setDone] = useState([]);
    const act = WORKSHOP.find((w) => w.id === open);
    const complete = (id) => setDone((d) => (d.includes(id) ? d : [...d, id]));

    return (
        <section
            id="workshop"
            className="relative scroll-mt-24 overflow-hidden px-5 py-28 sm:px-8"
        >
            <div className="relative mx-auto max-w-7xl">
                <Reveal className="flex flex-col items-center text-center">
                    <Eyebrow>{t("eyebrow")}</Eyebrow>
                    <h2 className="mt-4 font-display text-5xl font-semibold text-[#D9BC8E] sm:text-6xl">
                        {t("title")}
                    </h2>
                    <p className="mt-4 text-lg text-[#9E9B94]">{t("lead")}</p>
                    <div
                        className="mt-8 flex items-center gap-4 rounded-full border border-[rgba(234,228,218,0.09)] bg-[#111412] px-6 py-3"
                        role="status"
                        aria-live="polite"
                    >
                        <span className="text-sm text-[#EAE4DA]">
                            {t("completedCountLabel")}
                            <span
                                className="font-display text-lg text-[#D9BC8E]"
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
                        const title = t(`items.${w.id}.title`);
                        const en = t(`items.${w.id}.en`);
                        const desc = t(`items.${w.id}.desc`);
                        return (
                            <Reveal key={w.id} delay={i * 0.12}>
                                <motion.button
                                    type="button"
                                    onClick={() => setOpen(w.id)}
                                    whileHover={{ y: -2 }}
                                    transition={{
                                        duration: 0.2,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                    className={cx(
                                        "group relative flex h-full w-full flex-col overflow-hidden rounded-[1.5rem] border bg-[#111412] text-start transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D8F8A] focus-visible:ring-offset-4 focus-visible:ring-offset-[#080A09]",
                                        isDone
                                            ? "border-[#2D8F8A]/60"
                                            : "border-[rgba(234,228,218,0.09)] hover:border-[#C29E68]/45",
                                    )}
                                >
                                    <div className="relative aspect-[4/3] overflow-hidden">
                                        {w.img2 ? (
                                            <div className="grid h-full grid-cols-2 bg-[#080A09]">
                                                <img
                                                    src={w.img}
                                                    alt=""
                                                    loading="lazy"
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                                />
                                                <img
                                                    src={w.img2}
                                                    alt=""
                                                    loading="lazy"
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                                />
                                            </div>
                                        ) : (
                                            <img
                                                src={w.img}
                                                alt=""
                                                loading="lazy"
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                            />
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#111412] via-[#111412]/20 to-transparent" />
                                        <span className="absolute inset-s-5 top-5 font-display text-5xl font-semibold text-[#D9BC8E]/90">
                                            {w.n}
                                        </span>
                                        {isDone && (
                                            <span className="absolute inset-e-5 top-5 flex items-center gap-1.5 rounded-full bg-[#2D8F8A] px-3 py-1 text-xs font-medium text-[#080A09]">
                                                <Check className="h-3.5 w-3.5" />{" "}
                                                {t("completedBadge")}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-1 flex-col p-6 pt-2">
                                        <p
                                            className="text-xs tracking-[0.12em] text-[#2D8F8A]"
                                            dir="ltr"
                                        >
                                            {en}
                                        </p>
                                        <h3 className="mt-2 font-display text-3xl font-semibold text-[#EAE4DA]">
                                            {title}
                                        </h3>
                                        <p className="mt-3 flex-1 leading-relaxed text-[#9E9B94]">
                                            {desc}
                                        </p>
                                        <span className="mt-6 inline-flex items-center gap-2 text-sm text-[#D9BC8E] transition-colors duration-200 group-hover:text-[#EAE4DA]">
                                            {isDone
                                                ? t("retryBtn")
                                                : t("startBtn")}
                                            <ArrowIcon className="h-4 w-4" />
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
                title={act ? t(`items.${act.id}.title`) : ""}
                subtitle={
                    act
                        ? t("activitySubtitle", {
                              n: act.n,
                              en: t(`items.${act.id}.en`),
                          })
                        : ""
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
