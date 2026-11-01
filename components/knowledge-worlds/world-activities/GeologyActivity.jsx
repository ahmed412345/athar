"use client";

import { useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Btn } from "@/components/knowledge-worlds/ui/Btn";
import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";

const SAMPLES = [
    {
        id: "ore",
        swatch: "from-[#1f6b4f] via-[#2f8f6a] to-[#0f3b2c]",
    },
    {
        id: "copper",
        swatch: "from-[#f0a07a] via-[#b5603a] to-[#5a2a18]",
    },
    {
        id: "bronze",
        swatch: "from-[#e0a66a] via-[#9a6a3e] to-[#4a3220]",
    },
    {
        id: "gold",
        swatch: "from-[#f6e2a8] via-[#c5a06a] to-[#705337]",
    },
];

const PROP_ORDER = ["gold", "ore", "bronze", "copper"];

export function GeologyActivity({ onDone }) {
    const t = useTranslations("KnowledgeWorlds.geology");
    const [sel, setSel] = useState(null);
    const [matches, setMatches] = useState({});
    const [msg, setMsg] = useState(null);

    const choose = (propId) => {
        if (!sel)
            return setMsg({
                ok: false,
                type: "selectFirst",
            });
        if (propId === sel) {
            const n = { ...matches, [sel]: true };
            setMatches(n);
            setMsg({
                ok: true,
                type: "correct",
                sampleId: sel,
            });
            setSel(null);
            if (Object.keys(n).length === SAMPLES.length) onDone?.();
        } else {
            setMsg({
                ok: false,
                type: "wrong",
            });
        }
    };
    const done = Object.keys(matches).length === SAMPLES.length;

    const renderMsg = () => {
        if (!msg) return null;
        if (msg.type === "selectFirst") return t("selectFirstError");
        if (msg.type === "correct")
            return t("correctMsg", {
                name: t(`samples.${msg.sampleId}.name`),
                kind: t(`samples.${msg.sampleId}.kind`),
            });
        return t("wrongMsg");
    };

    return (
        <div className="space-y-4">
            <p className="text-sm text-[#AAA9A3]">{t("prompt")}</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {SAMPLES.map((s) => (
                    <button
                        key={s.id}
                        type="button"
                        disabled={matches[s.id]}
                        onClick={() => {
                            setSel(s.id);
                            setMsg(null);
                        }}
                        aria-pressed={sel === s.id}
                        className={cx(
                            "group rounded-2xl border p-3 text-start transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                            matches[s.id]
                                ? "border-[#16A6A0]/60 opacity-70"
                                : sel === s.id
                                  ? "border-[#E0BD86] bg-[#C5A06A]/10"
                                  : "border-white/10 hover:border-[#C5A06A]/50",
                        )}
                    >
                        <span
                            className={cx(
                                "mb-3 block aspect-[4/3] rounded-xl bg-gradient-to-br shadow-inner",
                                s.swatch,
                            )}
                            aria-hidden="true"
                        >
                            <span className="block h-full w-full rounded-xl bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.45),transparent_45%)]" />
                        </span>
                        <span className="block text-sm text-[#E8E2D8]">
                            {t(`samples.${s.id}.name`)}
                        </span>
                        <span className="text-[11px] text-[#AAA9A3]">
                            {matches[s.id]
                                ? t(`samples.${s.id}.kind`)
                                : t("samplePlaceholderKind")}
                        </span>
                    </button>
                ))}
            </div>
            <div className="space-y-2">
                {PROP_ORDER.map((id) => (
                    <button
                        key={id}
                        type="button"
                        disabled={matches[id]}
                        onClick={() => choose(id)}
                        className={cx(
                            "flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-start text-sm leading-relaxed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                            matches[id]
                                ? "border-[#16A6A0]/50 text-[#16A6A0]"
                                : "border-white/10 text-[#E8E2D8] hover:border-[#16A6A0]/50",
                        )}
                    >
                        {matches[id] ? (
                            <Check className="mt-0.5 h-4 w-4 shrink-0" />
                        ) : (
                            <span
                                className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#C5A06A]"
                                aria-hidden="true"
                            />
                        )}
                        {t(`samples.${id}.prop`)}
                    </button>
                ))}
            </div>
            {msg && !done && <Feedback ok={msg.ok}>{renderMsg()}</Feedback>}
            {done && <Feedback ok>{t("completedFeedback")}</Feedback>}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-[#AAA9A3]">
                    {t("disclaimer")}
                </span>
                <Btn
                    variant="subtle"
                    onClick={() => {
                        setMatches({});
                        setSel(null);
                        setMsg(null);
                    }}
                >
                    <RotateCcw className="h-4 w-4" /> {t("resetBtn")}
                </Btn>
            </div>
        </div>
    );
}
