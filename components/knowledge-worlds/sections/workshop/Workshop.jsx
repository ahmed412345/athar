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
            <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(22,166,160,0.08),transparent_60%)]"
                aria-hidden="true"
            />
            <div className="relative mx-auto max-w-7xl">
                <Reveal className="flex flex-col items-center text-center">
                    <Eyebrow>{t("eyebrow")}</Eyebrow>
                    <h2 className="mt-4 font-display text-5xl text-[#E0BD86] sm:text-6xl">
                        {t("title")}
                    </h2>
                    <p className="mt-4 text-lg text-[#AAA9A3]">{t("lead")}</p>
                    <div
                        className="mt-8 flex items-center gap-4 rounded-full border border-[#C5A06A]/30 bg-[#101412] px-6 py-3"
                        role="status"
                        aria-live="polite"
                    >
                        <span className="text-sm text-[#E8E2D8]">
                            {t("completedCountLabel")}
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
                        const title = t(`items.${w.id}.title`);
                        const en = t(`items.${w.id}.en`);
                        const desc = t(`items.${w.id}.desc`);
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
                                        "group relative flex h-full w-full flex-col overflow-hidden rounded-[2rem] border bg-[#0b0e0d] text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0] focus-visible:ring-offset-4 focus-visible:ring-offset-[#050707]",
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
                                        <span className="absolute inset-s-5 top-5 font-display text-5xl text-[#E0BD86]/90 drop-shadow-lg">
                                            {w.n}
                                        </span>
                                        {isDone && (
                                            <span className="absolute inset-e-5 top-5 flex items-center gap-1.5 rounded-full bg-[#16A6A0] px-3 py-1 text-xs font-medium text-[#050707]">
                                                <Check className="h-3.5 w-3.5" />{" "}
                                                {t("completedBadge")}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-1 flex-col p-6 pt-2">
                                        <p
                                            className="text-[11px] tracking-[0.3em] text-[#16A6A0]"
                                            dir="ltr"
                                        >
                                            {en.toUpperCase()}
                                        </p>
                                        <h3 className="mt-2 font-display text-3xl text-[#E8E2D8]">
                                            {title}
                                        </h3>
                                        <p className="mt-3 flex-1 leading-relaxed text-[#AAA9A3]">
                                            {desc}
                                        </p>
                                        <span className="mt-6 inline-flex items-center gap-2 text-sm text-[#E0BD86] transition-all group-hover:gap-3">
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
                              en: t(`items.${act.id}.en`).toUpperCase(),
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
