"use client";

import { useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";

import { Btn } from "@/components/knowledge-worlds/ui/Btn";
import { CoinDesigner } from "@/components/knowledge-worlds/coin-designer/CoinDesigner";

export function DrawCoinActivity({ completed, onComplete }) {
    const t = useTranslations("KnowledgeWorlds.workshop.draw");
    const steps = t.raw("steps");
    const [n, setN] = useState(0);
    const [key, setKey] = useState(0);
    return (
        <div className="space-y-5">
            <ol className="grid gap-2 text-xs text-[#AAA9A3] sm:grid-cols-4">
                {steps.map((s, i) => (
                    <li
                        key={s}
                        className="rounded-xl border border-white/10 px-3 py-2"
                    >
                        <span className="text-[#E0BD86]">{`${i + 1}. `}</span>
                        {s}
                    </li>
                ))}
            </ol>
            <CoinDesigner key={key} onProgress={setN} />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-5">
                <span className="text-xs text-[#AAA9A3]">
                    {completed
                        ? t("completedMsg")
                        : t("progressMsg", { count: Math.min(n, 3) })}
                </span>
                <div className="flex gap-2">
                    <Btn
                        variant="subtle"
                        onClick={() => {
                            setKey((k) => k + 1);
                            setN(0);
                        }}
                    >
                        <RotateCcw className="h-4 w-4" /> {t("restartBtn")}
                    </Btn>
                    <Btn onClick={onComplete} disabled={n < 3 || completed}>
                        <Check className="h-4 w-4" />{" "}
                        {completed ? t("completedBtn") : t("completeBtn")}
                    </Btn>
                </div>
            </div>
        </div>
    );
}
