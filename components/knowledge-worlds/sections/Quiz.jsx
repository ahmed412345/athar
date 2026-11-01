"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Reveal } from "@/components/knowledge-worlds/ui/Reveal";
import { Eyebrow } from "@/components/knowledge-worlds/ui/Eyebrow";
import { Btn } from "@/components/knowledge-worlds/ui/Btn";
import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";
import { Coin } from "@/components/knowledge-worlds/ui/Coin";

export function Quiz() {
    const locale = useLocale();
    const isAr = locale === "ar";
    const ArrowIcon = isAr ? ArrowLeft : ArrowRight;
    const t = useTranslations("KnowledgeWorlds.quiz");
    const questions = t.raw("questions");
    const letters = t.raw("letters");

    const [i, setI] = useState(0);
    const [picked, setPicked] = useState(null);
    const [score, setScore] = useState(0);
    const [finished, setFinished] = useState(false);
    const q = questions[i];
    const choose = (k) => {
        if (picked !== null) return;
        setPicked(k);
        if (k === q.c) setScore((s) => s + 1);
    };
    const next = () => {
        if (i === questions.length - 1) setFinished(true);
        else {
            setI(i + 1);
            setPicked(null);
        }
    };
    const restart = () => {
        setI(0);
        setPicked(null);
        setScore(0);
        setFinished(false);
    };
    return (
        <section id="quiz" className="scroll-mt-24 px-5 py-24 sm:px-8">
            <div className="mx-auto max-w-3xl">
                <Reveal className="mb-10 flex flex-col items-center text-center">
                    <Eyebrow>{t("eyebrow")}</Eyebrow>
                    <h2 className="mt-4 font-display text-4xl text-[#E0BD86] sm:text-5xl">
                        {t("title")}
                    </h2>
                </Reveal>
                <Reveal>
                    <div className="rounded-[2rem] border border-[#C5A06A]/25 bg-[#0b0e0d] p-6 sm:p-10">
                        {!finished ? (
                            <>
                                <div className="mb-6 flex items-center justify-between text-xs text-[#AAA9A3]">
                                    <span className="rounded-full border border-[#16A6A0]/40 px-3 py-1 text-[#16A6A0]">
                                        {q.world}
                                    </span>
                                    <span>
                                        {t("questionCount", {
                                            current: i + 1,
                                            total: questions.length,
                                        })}
                                    </span>
                                </div>
                                <div
                                    className="mb-8 h-1 overflow-hidden rounded-full bg-white/10"
                                    role="progressbar"
                                    aria-valuemin={0}
                                    aria-valuemax={questions.length}
                                    aria-valuenow={i + 1}
                                    aria-label={t("progressAria")}
                                >
                                    <motion.div
                                        className={cx(
                                            "h-full from-[#16A6A0] to-[#E0BD86]",
                                            isAr
                                                ? "bg-gradient-to-l"
                                                : "bg-gradient-to-r",
                                        )}
                                        animate={{
                                            width: `${((i + (picked !== null ? 1 : 0)) / questions.length) * 100}%`,
                                        }}
                                    />
                                </div>
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: -30 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 30 }}
                                        transition={{ duration: 0.35 }}
                                    >
                                        <h3 className="font-display text-2xl leading-relaxed text-[#E8E2D8]">
                                            {q.q}
                                        </h3>
                                        <div className="mt-6 space-y-2.5">
                                            {q.a.map((a, k) => {
                                                const isC =
                                                    picked !== null &&
                                                    k === q.c;
                                                const isW =
                                                    picked === k && k !== q.c;
                                                return (
                                                    <button
                                                        key={k}
                                                        type="button"
                                                        onClick={() =>
                                                            choose(k)
                                                        }
                                                        disabled={
                                                            picked !== null
                                                        }
                                                        className={cx(
                                                            "flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-start leading-relaxed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                                                            isC &&
                                                                "border-[#16A6A0] bg-[#16A6A0]/10 text-[#E8E2D8]",
                                                            isW &&
                                                                "border-[#D07A5E] bg-[#D07A5E]/10 text-[#E8E2D8]",
                                                            !isC &&
                                                                !isW &&
                                                                "border-white/10 text-[#AAA9A3] enabled:hover:border-[#C5A06A]/60 enabled:hover:text-[#E8E2D8]",
                                                        )}
                                                    >
                                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current text-xs">
                                                            {letters[k]}
                                                        </span>
                                                        {a}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {picked !== null && (
                                            <div className="mt-5 space-y-4">
                                                <Feedback
                                                    ok={picked === q.c}
                                                >{`${picked === q.c ? t("correctPrefix") : t("wrongPrefix")} ${q.e}`}</Feedback>
                                                <Btn onClick={next}>
                                                    {i === questions.length - 1
                                                        ? t("showResultBtn")
                                                        : t("nextQuestionBtn")}{" "}
                                                    <ArrowIcon className="h-4 w-4" />
                                                </Btn>
                                            </div>
                                        )}
                                    </motion.div>
                                </AnimatePresence>
                            </>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex flex-col items-center text-center"
                            >
                                <div className="w-28">
                                    <Coin />
                                </div>
                                <p
                                    className="mt-6 font-display text-6xl text-[#E0BD86]"
                                    dir="ltr"
                                >{`${score}/${questions.length}`}</p>
                                <p className="mt-3 max-w-md leading-relaxed text-[#E8E2D8]">
                                    {score === questions.length
                                        ? t("scorePerfect")
                                        : score >= 5
                                          ? t("scoreGreat")
                                          : t("scoreGood")}
                                </p>
                                <Btn
                                    className="mt-6"
                                    variant="ghost"
                                    onClick={restart}
                                >
                                    <RotateCcw className="h-4 w-4" />{" "}
                                    {t("retryBtn")}
                                </Btn>
                            </motion.div>
                        )}
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
