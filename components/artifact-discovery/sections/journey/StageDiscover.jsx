"use client";

import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { Award, Check, RefreshCw } from "lucide-react";
import { C } from "@/lib/colors";

import { EASE } from "@/components/artifact-discovery/constants/ease";
import { HOTSPOTS } from "@/components/artifact-discovery/constants/hotspots";
import { EVIDENCE } from "@/components/artifact-discovery/constants/evidence";
import { PrimaryButton } from "@/components/artifact-discovery/ui/PrimaryButton";
import { GhostButton } from "@/components/artifact-discovery/ui/GhostButton";
import { DemoBadge } from "@/components/artifact-discovery/ui/DemoBadge";
import { Coin3D } from "@/components/artifact-discovery/coin/Coin3D";
import { StageHeading } from "@/components/artifact-discovery/sections/journey/StageHeading";

export function StageDiscover({
    finished,
    onFinish,
    completedCount,
    exploredCount,
    evidenceCount,
    interpretation,
    onRestart,
    nextPageHref,
}) {
    const t = useTranslations("ArtifactDiscovery");
    const learned = t.raw("discover.learned");
    return (
        <AnimatePresence mode="wait">
            {!finished ? (
                <motion.div
                    key="learn"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14"
                >
                    <div className="flex flex-col gap-6">
                        <StageHeading num="04" title={t("discover.title")} />
                        <div className="mm-panel flex flex-col gap-4 rounded-3xl p-6">
                            <DemoBadge className="self-start" />
                            <p
                                className="text-xs font-semibold tracking-[0.15em]"
                                style={{ color: C.turquoise }}
                            >
                                {t("discover.sampleTag")}
                            </p>
                            <p
                                className="mm-display text-2xl leading-[1.7]"
                                style={{ color: C.ivory }}
                            >
                                {t("discover.sampleHeading")}
                            </p>
                            <p
                                className="text-sm leading-8"
                                style={{ color: C.gray }}
                            >
                                {t("discover.sampleBody")}
                            </p>
                            {interpretation && (
                                <p
                                    className="rounded-xl p-3 text-sm leading-7"
                                    style={{
                                        background: `${C.turquoise}14`,
                                        color: C.ivory,
                                    }}
                                >
                                    {t("discover.yourChoicePrefix")}{" "}
                                    <span style={{ color: C.champagne }}>
                                        {t(
                                            `analyze.items.${interpretation.id}.title`,
                                        )}
                                    </span>{" "}
                                    —{" "}
                                    {t(
                                        `analyze.items.${interpretation.id}.strengthLabel`,
                                    )}
                                    .
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-6">
                        <div className="mm-panel rounded-3xl p-6">
                            <p
                                className="mm-display mb-4 text-2xl"
                                style={{ color: C.champagne }}
                            >
                                {t("discover.learnedTitle")}
                            </p>
                            <ul className="flex flex-col gap-3">
                                {Array.isArray(learned) &&
                                    learned.map((l, i) => (
                                        <motion.li
                                            key={l}
                                            initial={{ opacity: 0, x: -14 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{
                                                delay: 0.2 + i * 0.12,
                                                ease: EASE,
                                            }}
                                            className="flex items-center gap-3 rounded-xl border p-3 text-sm"
                                            style={{
                                                borderColor: `${C.gold}22`,
                                                color: C.ivory,
                                            }}
                                        >
                                            <span
                                                className="grid size-6 shrink-0 place-items-center rounded-full"
                                                style={{
                                                    background: C.turquoise,
                                                }}
                                            >
                                                <Check
                                                    aria-hidden="true"
                                                    className="size-3.5"
                                                    style={{ color: C.black }}
                                                />
                                            </span>
                                            {l}
                                        </motion.li>
                                    ))}
                            </ul>
                        </div>
                        <PrimaryButton
                            onClick={onFinish}
                            icon={Award}
                            className="self-start"
                        >
                            {t("discover.finishBtn")}
                        </PrimaryButton>
                    </div>
                </motion.div>
            ) : (
                <motion.div
                    key="done"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, ease: EASE }}
                    className="mm-panel relative overflow-hidden rounded-[2rem] px-6 py-14 text-center sm:px-12"
                >
                    <div
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                            background: `radial-gradient(circle at 50% 30%, ${C.gold}22, transparent 60%)`,
                        }}
                    />
                    <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-6">
                        <div className="relative size-40">
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 100 100"
                                className="absolute -inset-4 size-[calc(100%+2rem)] -rotate-90"
                            >
                                <circle
                                    cx="50"
                                    cy="50"
                                    r="47"
                                    fill="none"
                                    stroke={`${C.gold}2a`}
                                    strokeWidth="1.2"
                                />
                                <motion.circle
                                    cx="50"
                                    cy="50"
                                    r="47"
                                    fill="none"
                                    stroke={C.turquoise}
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: completedCount / 4 }}
                                    transition={{ duration: 1.6, ease: EASE }}
                                />
                            </svg>
                            <Coin3D
                                autoRotate
                                interactive={false}
                                thickness={8}
                                ariaLabel={t("coin.badgeAlt")}
                            />
                        </div>
                        <p
                            className="text-xs tracking-[0.22em]"
                            style={{ color: C.turquoise }}
                        >
                            {t("discover.completedTag", {
                                count: completedCount,
                            })}
                        </p>
                        <h3
                            className="mm-display text-balance text-4xl sm:text-5xl"
                            style={{ color: C.champagne }}
                        >
                            {t("discover.congratsTitle")}
                        </h3>
                        <dl className="grid w-full grid-cols-3 gap-3">
                            {[
                                {
                                    k: t("discover.stats.points"),
                                    v: `${exploredCount}/${HOTSPOTS.length}`,
                                },
                                {
                                    k: t("discover.stats.evidence"),
                                    v: `${evidenceCount}/${EVIDENCE.length}`,
                                },
                                {
                                    k: t("discover.stats.stages"),
                                    v: `${completedCount}/4`,
                                },
                            ].map((s) => (
                                <div
                                    key={s.k}
                                    className="rounded-2xl border p-3"
                                    style={{
                                        borderColor: `${C.gold}22`,
                                        background: `${C.black}66`,
                                    }}
                                >
                                    <dt
                                        className="text-[11px]"
                                        style={{ color: C.gray }}
                                    >
                                        {s.k}
                                    </dt>
                                    <dd
                                        className="mm-display text-2xl"
                                        style={{ color: C.ivory }}
                                    >
                                        {s.v}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        <p
                            className="max-w-lg text-sm leading-8"
                            style={{ color: C.gray }}
                        >
                            {t("discover.summaryText")}
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-3">
                            <GhostButton icon={RefreshCw} onClick={onRestart}>
                                {t("discover.restartBtn")}
                            </GhostButton>
                            <PrimaryButton href={nextPageHref}>
                                {t("discover.nextWorldsBtn")}
                            </PrimaryButton>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
