"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";

import { Note } from "@/components/knowledge-worlds/ui/Note";
import { SequenceBuilder } from "@/components/knowledge-worlds/world-activities/SequenceBuilder";

const STAGE_IDS = ["barter", "early", "metal", "paper", "digital"];

export function HistoryActivity({ onDone }) {
    const t = useTranslations("KnowledgeWorlds.history");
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
        <div className="space-y-4">
            <SequenceBuilder
                items={stages}
                onSolved={onDone}
                label={t("label")}
                successText={t("successText")}
            />
            <Note>{t("note")}</Note>
        </div>
    );
}
