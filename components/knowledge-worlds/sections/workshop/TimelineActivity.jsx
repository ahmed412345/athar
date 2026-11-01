"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";

import { Note } from "@/components/knowledge-worlds/ui/Note";
import { SequenceBuilder } from "@/components/knowledge-worlds/world-activities/SequenceBuilder";

const STAGE_IDS = ["e1", "e2", "e3", "e4", "e5"];

export function TimelineActivity({ completed, onComplete }) {
    const t = useTranslations("KnowledgeWorlds.workshop.timeline");
    const stages = useMemo(
        () =>
            STAGE_IDS.map((id) => ({
                id,
                title: t(`stages.${id}.title`),
                desc: t(`stages.${id}.desc`),
                why: t(`stages.${id}.why`),
            })),
        [t],
    );

    return (
        <div className="space-y-5">
            <div className="relative overflow-hidden rounded-2xl">
                <img
                    src="/workshop-timeline.png"
                    alt={t("imgAlt")}
                    loading="lazy"
                    className="h-40 w-full object-cover sm:h-52"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e0d] to-transparent" />
            </div>
            <SequenceBuilder
                items={stages}
                onSolved={onComplete}
                label={t("label")}
                successText={t("successText")}
            />
            <Note>{t("note")}</Note>
            {completed && (
                <p className="text-xs text-[#16A6A0]">{t("completedMsg")}</p>
            )}
        </div>
    );
}
