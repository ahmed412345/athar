"use client";

import { useCallback, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Info } from "lucide-react";
import { C } from "@/lib/colors";

import { EASE } from "@/components/artifact-discovery/constants/ease";
import { STAGES } from "@/components/artifact-discovery/constants/stages";
import { INTERPRETATIONS } from "@/components/artifact-discovery/constants/interpretations";
import { scrollToId } from "@/components/artifact-discovery/utils/scrollToId";
import { Reveal } from "@/components/artifact-discovery/ui/Reveal";
import { Eyebrow } from "@/components/artifact-discovery/ui/Eyebrow";
import { StageObserve } from "@/components/artifact-discovery/sections/journey/StageObserve";
import { StageExplore } from "@/components/artifact-discovery/sections/journey/StageExplore";
import { StageAnalyze } from "@/components/artifact-discovery/sections/journey/StageAnalyze";
import { StageDiscover } from "@/components/artifact-discovery/sections/journey/StageDiscover";

export function Journey({ nextPageHref }) {
    const t = useTranslations("ArtifactDiscovery");
    const isAr = useLocale() === "ar";
    const [stage, setStage] = useState(0);
    const [completed, setCompleted] = useState(() => new Set());
    const [notice, setNotice] = useState(false);
    const [explored, setExplored] = useState(() => new Set());
    const [observations, setObservations] = useState(() => new Set());
    const [observationsChecked, setObservationsChecked] = useState(false);
    const [openedEvidence, setOpenedEvidence] = useState(() => new Set());
    const [interpretation, setInterpretation] = useState(null);
    const [finished, setFinished] = useState(false);

    const complete = useCallback((i) => {
        setCompleted((prev) => {
            if (prev.has(i)) return prev;
            const next = new Set(prev);
            next.add(i);
            return next;
        });
    }, []);

    const goTo = (i, scroll = true) => {
        setStage(i);
        setNotice(i > 0 && !completed.has(i - 1));
        if (scroll) scrollToId("journey-stage");
    };

    const advance = (from) => {
        complete(from);
        setStage(from + 1);
        setNotice(false);
        scrollToId("journey-stage");
    };

    const restart = () => {
        setCompleted(new Set());
        setExplored(new Set());
        setObservations(new Set());
        setObservationsChecked(false);
        setOpenedEvidence(new Set());
        setInterpretation(null);
        setFinished(false);
        setNotice(false);
        setStage(0);
        scrollToId("journey");
    };

    const progress = completed.size / STAGES.length;

    return (
        <section
            id="journey"
            aria-labelledby="journey-title"
            className="relative scroll-mt-16 border-y py-20 lg:py-28"
            style={{
                borderColor: `${C.gold}1a`,
                background: `linear-gradient(180deg, ${C.black}, ${C.charcoal} 30%, ${C.charcoal} 70%, ${C.black})`,
            }}
        >
            <div
                aria-hidden="true"
                className="mm-grid pointer-events-none absolute inset-0 opacity-50"
            />
            <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
                <Reveal className="flex flex-col items-center gap-4 text-center">
                    <Eyebrow>{t("journey.eyebrow")}</Eyebrow>
                    <h2
                        id="journey-title"
                        className="mm-display text-balance text-3xl sm:text-4xl lg:text-5xl"
                        style={{ color: C.champagne }}
                    >
                        {t("journey.title")}
                    </h2>
                    <p
                        className="max-w-xl text-pretty leading-8"
                        style={{ color: C.gray }}
                    >
                        {t("journey.lead")}
                    </p>
                </Reveal>

                <div
                    id="journey-stage"
                    className="relative z-30 mt-12 scroll-mt-20 rounded-2xl border px-4 py-4 backdrop-blur-xl sm:px-6 lg:sticky lg:top-16"
                    style={{
                        borderColor: `${C.gold}26`,
                        background: `${C.black}d9`,
                    }}
                >
                    <div
                        className="mb-3 flex items-center justify-between text-xs"
                        style={{ color: C.gray }}
                    >
                        <span>
                            {t("journey.stageLabel")}{" "}
                            <span style={{ color: C.champagne }}>
                                {STAGES[stage].num}
                            </span>{" "}
                            {t("journey.ofFour")}
                        </span>
                        <span>
                            {t("journey.completedPrefix")}{" "}
                            <span style={{ color: C.turquoise }}>
                                {Math.round(progress * 100)}%
                            </span>
                        </span>
                    </div>
                    <div
                        className="relative mb-4 h-[3px] overflow-hidden rounded-full"
                        style={{ background: `${C.gold}1f` }}
                        role="progressbar"
                        aria-label={t("journey.progressAria")}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(progress * 100)}
                    >
                        <motion.div
                            className="absolute inset-y-0 inset-s-0 rounded-full"
                            style={{
                                background: `linear-gradient(to ${isAr ? "left" : "right"}, ${C.gold}, ${C.turquoise})`,
                            }}
                            animate={{ width: `${progress * 100}%` }}
                            transition={{ duration: 0.9, ease: EASE }}
                        />
                    </div>
                    <ol className="grid grid-cols-4 gap-2">
                        {STAGES.map((s, i) => {
                            const done = completed.has(i);
                            const active = stage === i;
                            return (
                                <li key={s.num}>
                                    <button
                                        type="button"
                                        onClick={() => goTo(i)}
                                        aria-current={
                                            active ? "step" : undefined
                                        }
                                        className="mm-step flex w-full flex-col items-center gap-1.5 rounded-xl px-1 py-2 transition-all sm:flex-row sm:gap-3 sm:px-3"
                                        data-active={active}
                                    >
                                        <span
                                            className="grid size-8 shrink-0 place-items-center rounded-full border text-xs font-semibold transition-colors"
                                            style={{
                                                borderColor: done
                                                    ? C.turquoise
                                                    : active
                                                      ? C.champagne
                                                      : `${C.gold}40`,
                                                background: done
                                                    ? C.turquoise
                                                    : "transparent",
                                                color: done
                                                    ? C.black
                                                    : active
                                                      ? C.champagne
                                                      : C.gray,
                                            }}
                                        >
                                            {done ? (
                                                <Check
                                                    aria-hidden="true"
                                                    className="size-4"
                                                />
                                            ) : (
                                                s.num
                                            )}
                                        </span>
                                        <span
                                            className="text-xs sm:text-sm"
                                            style={{
                                                color: active
                                                    ? C.ivory
                                                    : C.gray,
                                            }}
                                        >
                                            <span className="sm:hidden">
                                                {t(`stages.${s.key}.title`)}
                                            </span>
                                            <span className="hidden sm:inline">
                                                {t(`stages.${s.key}.full`)}
                                            </span>
                                            {done && (
                                                <span className="sr-only">
                                                    {" "}
                                                    {t("journey.completedSr")}
                                                </span>
                                            )}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                </div>

                <AnimatePresence>
                    {notice && (
                        <motion.p
                            role="status"
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="mt-4 flex flex-wrap items-center justify-center gap-2 text-center text-sm"
                            style={{ color: C.champagne }}
                        >
                            <Info aria-hidden="true" className="size-4" />
                            {t("journey.skipNotice")}
                            <button
                                type="button"
                                onClick={() => goTo(Math.max(0, stage - 1))}
                                className="underline underline-offset-4"
                                style={{ color: C.turquoise }}
                            >
                                {t("journey.backToPrev")}
                            </button>
                        </motion.p>
                    )}
                </AnimatePresence>

                <div className="relative mt-10 min-h-[560px]">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={stage}
                            initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
                            transition={{ duration: 0.6, ease: EASE }}
                        >
                            {stage === 0 && (
                                <StageObserve
                                    explored={explored}
                                    setExplored={setExplored}
                                    observations={observations}
                                    setObservations={setObservations}
                                    checked={observationsChecked}
                                    setChecked={(v) => {
                                        setObservationsChecked(v);
                                        if (v) complete(0);
                                    }}
                                    onNext={() => advance(0)}
                                />
                            )}
                            {stage === 1 && (
                                <StageExplore
                                    opened={openedEvidence}
                                    setOpened={setOpenedEvidence}
                                    onNext={() => advance(1)}
                                />
                            )}
                            {stage === 2 && (
                                <StageAnalyze
                                    selected={interpretation}
                                    setSelected={(id) => {
                                        setInterpretation(id);
                                        complete(2);
                                    }}
                                    onNext={() => advance(2)}
                                />
                            )}
                            {stage === 3 && (
                                <StageDiscover
                                    finished={finished}
                                    onFinish={() => {
                                        setFinished(true);
                                        complete(3);
                                    }}
                                    completedCount={completed.size}
                                    exploredCount={explored.size}
                                    evidenceCount={openedEvidence.size}
                                    interpretation={INTERPRETATIONS.find(
                                        (x) => x.id === interpretation,
                                    )}
                                    onRestart={restart}
                                    nextPageHref={nextPageHref}
                                />
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </section>
    );
}
