"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Info, ScanSearch } from "lucide-react";
import { C } from "@/lib/colors";

import { EASE } from "@/components/artifact-discovery/constants/ease";
import { ASSETS } from "@/components/artifact-discovery/constants/assets";
import { EVIDENCE } from "@/components/artifact-discovery/constants/evidence";
import { PrimaryButton } from "@/components/artifact-discovery/ui/PrimaryButton";
import { CoinFace } from "@/components/artifact-discovery/coin/CoinFace";
import { StageHeading } from "@/components/artifact-discovery/sections/journey/StageHeading";
import { EvidenceColumn } from "@/components/artifact-discovery/sections/journey/EvidenceColumn";

export function StageExplore({ opened, setOpened, onNext }) {
    const t = useTranslations("ArtifactDiscovery");
    const [active, setActive] = useState(null);
    const item = EVIDENCE.find((e) => e.id === active);
    const itemTr = item ? t.raw(`evidence.items.${item.id}`) : null;
    const topics = t.raw("evidence.topics");
    const positions = [
        { x: 16, y: 16 },
        { x: 84, y: 16 },
        { x: 16, y: 84 },
        { x: 84, y: 84 },
    ];

    const open = (id) => {
        setActive(id);
        setOpened((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
    };

    const allOpened = opened.size === EVIDENCE.length;

    return (
        <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
            <div className="flex flex-col gap-6">
                <StageHeading
                    num="02"
                    title={t("evidence.title")}
                    prompt={t("evidence.prompt")}
                >
                    <div className="flex flex-wrap gap-2 pt-1">
                        {Array.isArray(topics) &&
                            topics.map((topic) => (
                                <span
                                    key={topic}
                                    className="rounded-full border px-3 py-1 text-[11px]"
                                    style={{
                                        borderColor: `${C.turquoise}55`,
                                        color: C.turquoise,
                                    }}
                                >
                                    {topic}
                                </span>
                            ))}
                    </div>
                    <p className="text-sm leading-7" style={{ color: C.gray }}>
                        {t("evidence.disclaimer")}
                    </p>
                </StageHeading>

                <div
                    className="relative mx-auto aspect-square w-full max-w-[460px] rounded-3xl border"
                    style={{
                        borderColor: `${C.gold}22`,
                        background: `radial-gradient(circle at center, ${C.bronze}33, transparent 65%)`,
                    }}
                >
                    <div
                        aria-hidden="true"
                        className="mm-grid absolute inset-0 rounded-3xl opacity-70"
                    />
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 100 100"
                        className="absolute inset-0 size-full"
                    >
                        {positions.map((p, i) => {
                            const on = opened.has(EVIDENCE[i].id);
                            return (
                                <motion.line
                                    key={i}
                                    x1={p.x}
                                    y1={p.y}
                                    x2="50"
                                    y2="50"
                                    stroke={on ? C.turquoise : C.gold}
                                    strokeOpacity={on ? 0.9 : 0.35}
                                    strokeWidth="0.35"
                                    strokeDasharray="1.2 1.2"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{
                                        duration: 1.2,
                                        delay: i * 0.15,
                                        ease: EASE,
                                    }}
                                />
                            );
                        })}
                    </svg>
                    <div className="absolute left-1/2 top-1/2 w-[36%] -translate-x-1/2 -translate-y-1/2">
                        <div
                            className="relative aspect-square overflow-hidden rounded-full"
                            style={{
                                boxShadow: `0 0 0 1px ${C.gold}44, 0 30px 60px -20px #000`,
                            }}
                        >
                            <CoinFace
                                src={ASSETS.front}
                                alt={t("coin.centerAlt")}
                                sizes="180px"
                            />
                        </div>
                    </div>
                    {EVIDENCE.map((e, i) => {
                        const p = positions[i];
                        const on = opened.has(e.id);
                        const isActive = active === e.id;
                        return (
                            <button
                                key={e.id}
                                type="button"
                                onClick={() => open(e.id)}
                                aria-pressed={isActive}
                                className="mm-evidence absolute flex w-[30%] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 rounded-2xl p-2.5 text-center"
                                data-active={isActive}
                                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                            >
                                <span
                                    className="relative grid size-9 place-items-center rounded-full"
                                    style={{
                                        background: on
                                            ? `${C.turquoise}26`
                                            : `${C.gold}1a`,
                                    }}
                                >
                                    {!on && (
                                        <span
                                            aria-hidden="true"
                                            className="mm-ping absolute inset-0 rounded-full"
                                            style={{
                                                border: `1px solid ${C.gold}`,
                                            }}
                                        />
                                    )}
                                    <e.icon
                                        aria-hidden="true"
                                        className="size-4"
                                        style={{
                                            color: on
                                                ? C.turquoise
                                                : C.champagne,
                                        }}
                                    />
                                </span>
                                <span
                                    className="text-[11px] leading-5 sm:text-xs"
                                    style={{ color: C.ivory }}
                                >
                                    {t(`evidence.items.${e.id}.title`)}
                                </span>
                                {on && (
                                    <span className="sr-only">
                                        {t("evidence.reviewedSr")}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="flex flex-col gap-5">
                <AnimatePresence mode="wait">
                    {item && itemTr ? (
                        <motion.article
                            key={item.id}
                            aria-live="polite"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ duration: 0.5, ease: EASE }}
                            className="mm-panel overflow-hidden rounded-3xl"
                        >
                            <div className="relative aspect-[16/8] w-full">
                                <Image
                                    src={item.image}
                                    alt={t("observe.closeupAlt", {
                                        label: itemTr.title,
                                    })}
                                    fill
                                    sizes="(max-width: 1024px) 100vw, 600px"
                                    className="object-cover"
                                />
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        background: `linear-gradient(to top, ${C.charcoal}, transparent 60%)`,
                                    }}
                                />
                                <div className="absolute bottom-4 inset-s-5 flex flex-col gap-2">
                                    <div className="flex gap-2">
                                        {itemTr.tags.map((tag) => (
                                            <span
                                                key={tag}
                                                className="rounded-full px-2.5 py-0.5 text-[10px]"
                                                style={{
                                                    background: `${C.black}cc`,
                                                    color: C.turquoise,
                                                }}
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                    <h4
                                        className="mm-display text-2xl"
                                        style={{ color: C.champagne }}
                                    >
                                        {itemTr.title}
                                    </h4>
                                </div>
                            </div>
                            <div className="grid gap-4 p-5 sm:grid-cols-2">
                                <EvidenceColumn
                                    title={t("evidence.whatWeObserve")}
                                    tone="observe"
                                    items={itemTr.observe}
                                />
                                <EvidenceColumn
                                    title={t("evidence.whatWeInterpret")}
                                    tone="interpret"
                                    items={itemTr.interpret}
                                />
                            </div>
                            <p
                                className="mx-5 mb-5 flex gap-2 rounded-xl p-3 text-sm leading-7"
                                style={{
                                    background: `${C.bronze}33`,
                                    color: C.champagne,
                                }}
                            >
                                <Info
                                    aria-hidden="true"
                                    className="mt-1.5 size-4 shrink-0"
                                />
                                {itemTr.caution}
                            </p>
                        </motion.article>
                    ) : (
                        <motion.div
                            key="empty"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="mm-panel flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-3xl p-8 text-center"
                        >
                            <ScanSearch
                                aria-hidden="true"
                                className="size-10"
                                style={{ color: C.gold }}
                            />
                            <p
                                className="mm-display text-2xl"
                                style={{ color: C.ivory }}
                            >
                                {t("evidence.emptyTitle")}
                            </p>
                            <p
                                className="max-w-sm text-sm leading-7"
                                style={{ color: C.gray }}
                            >
                                {t("evidence.emptyDesc")}
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div
                        className="flex items-center gap-2"
                        aria-label={t("evidence.reviewedAria", {
                            count: opened.size,
                            total: EVIDENCE.length,
                        })}
                    >
                        {EVIDENCE.map((e) => (
                            <span
                                key={e.id}
                                aria-hidden="true"
                                className="h-1.5 w-8 rounded-full transition-colors"
                                style={{
                                    background: opened.has(e.id)
                                        ? C.turquoise
                                        : `${C.gold}2a`,
                                }}
                            />
                        ))}
                        <span
                            className="ms-2 text-xs"
                            style={{ color: C.gray }}
                        >
                            {opened.size} / {EVIDENCE.length}
                        </span>
                    </div>
                    <PrimaryButton onClick={onNext} disabled={!allOpened}>
                        {t("evidence.nextBtn")}
                    </PrimaryButton>
                </div>
                {!allOpened && (
                    <p className="text-xs" style={{ color: C.gray }}>
                        {t("evidence.unlockHint")}
                    </p>
                )}
            </div>
        </div>
    );
}
