"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";
import { CoinDesigner } from "@/components/knowledge-worlds/coin-designer/CoinDesigner";

export function ArtsActivity({ onDone }) {
    const t = useTranslations("KnowledgeWorlds.arts");
    const [n, setN] = useState(0);
    return (
        <div className="space-y-4">
            <CoinDesigner
                onProgress={(c) => {
                    setN(c);
                    if (c === 3) onDone?.();
                }}
            />
            {n >= 3 ? (
                <Feedback ok>{t("completedFeedback")}</Feedback>
            ) : (
                <p className="text-xs text-[#AAA9A3]">
                    {t("progressHint", { count: n })}
                </p>
            )}
        </div>
    );
}
