"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Reveal } from "@/components/knowledge-worlds/ui/Reveal";
import { Eyebrow } from "@/components/knowledge-worlds/ui/Eyebrow";
import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";

const VOCAB_IDS = ["coin", "barter", "value", "sell", "buy", "metal", "inscr"];

const VOCAB_DEF_ORDER = [
    "metal",
    "buy",
    "inscr",
    "barter",
    "value",
    "coin",
    "sell",
];

export function LanguageSection() {
    const t = useTranslations("KnowledgeWorlds.language");
    const [word, setWord] = useState(null);
    const [pairs, setPairs] = useState({});
    const [miss, setMiss] = useState(null);
    const pick = (id) => {
        if (!word) return;
        if (id === word) {
            setPairs((p) => ({ ...p, [id]: true }));
            setWord(null);
            setMiss(null);
        } else setMiss(id);
    };
    const n = Object.keys(pairs).length;
    return (
        <section
            id="language"
            className="relative scroll-mt-24 px-5 py-24 sm:px-8"
        >
            <div className="mx-auto max-w-6xl">
                <Reveal className="mb-12 flex flex-col items-center text-center">
                    <Eyebrow>{t("eyebrow")}</Eyebrow>
                    <h2 className="mt-4 font-display text-4xl text-[#E0BD86] sm:text-5xl">
                        {t("title")}
                    </h2>
                    <p className="mt-4 max-w-2xl leading-loose text-[#AAA9A3]">
                        {t("lead")}
                    </p>
                </Reveal>
                <Reveal>
                    <div className="grid gap-6 rounded-[2rem] border border-[#C5A06A]/20 bg-[#0b0e0d] p-6 sm:p-10 lg:grid-cols-[0.8fr_1.2fr]">
                        <div>
                            <h3 className="font-display text-2xl text-[#E0BD86]">
                                {t("matchTitle")}
                            </h3>
                            <p className="mt-2 text-sm text-[#AAA9A3]">
                                {t("matchPrompt")}
                            </p>
                            <div className="mt-5 flex flex-wrap gap-2">
                                {VOCAB_IDS.map((id) => (
                                    <button
                                        key={id}
                                        type="button"
                                        disabled={pairs[id]}
                                        onClick={() => {
                                            setWord(id);
                                            setMiss(null);
                                        }}
                                        aria-pressed={word === id}
                                        className={cx(
                                            "rounded-full border px-4 py-2 font-display text-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                                            pairs[id]
                                                ? "border-[#16A6A0]/50 text-[#16A6A0]"
                                                : word === id
                                                  ? "border-[#E0BD86] bg-[#C5A06A]/15 text-[#E0BD86]"
                                                  : "border-white/10 text-[#E8E2D8] hover:border-[#C5A06A]/60",
                                        )}
                                    >
                                        {t(`vocab.${id}.w`)}
                                    </button>
                                ))}
                            </div>
                            <div className="mt-6 flex items-center gap-3 text-xs text-[#AAA9A3]">
                                <span>{`${n}/${VOCAB_IDS.length}`}</span>
                                <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                                    <motion.div
                                        className="h-full bg-[#16A6A0]"
                                        animate={{
                                            width: `${(n / VOCAB_IDS.length) * 100}%`,
                                        }}
                                    />
                                </div>
                                {n > 0 && (
                                    <button
                                        type="button"
                                        className="text-[#16A6A0] hover:underline"
                                        onClick={() => setPairs({})}
                                    >
                                        {t("resetBtn")}
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="space-y-2">
                            {VOCAB_DEF_ORDER.map((id) => (
                                <button
                                    key={id}
                                    type="button"
                                    disabled={pairs[id]}
                                    onClick={() => pick(id)}
                                    className={cx(
                                        "flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-start text-sm leading-relaxed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                                        pairs[id]
                                            ? "border-[#16A6A0]/40 bg-[#16A6A0]/5 text-[#E8E2D8]"
                                            : miss === id
                                              ? "border-[#D07A5E]/70 text-[#E8E2D8]"
                                              : "border-white/10 text-[#AAA9A3] hover:border-[#16A6A0]/50 hover:text-[#E8E2D8]",
                                    )}
                                >
                                    <span>{t(`vocab.${id}.d`)}</span>
                                    {pairs[id] && (
                                        <span className="shrink-0 font-display text-[#16A6A0]">
                                            {t(`vocab.${id}.w`)}
                                        </span>
                                    )}
                                </button>
                            ))}
                            {n === VOCAB_IDS.length && (
                                <Feedback ok>{t("completedFeedback")}</Feedback>
                            )}
                            {miss && (
                                <p
                                    className="text-xs text-[#D07A5E]"
                                    role="status"
                                >
                                    {t("wrongMsg")}
                                </p>
                            )}
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
