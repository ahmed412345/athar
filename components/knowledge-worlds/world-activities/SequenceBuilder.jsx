"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
    ArrowDown,
    ArrowUp,
    Check,
    GripVertical,
    RotateCcw,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Btn } from "@/components/knowledge-worlds/ui/Btn";
import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";

const PERMS = [
    [2, 4, 0, 3, 1],
    [3, 0, 4, 1, 2],
    [1, 3, 2, 4, 0],
];

export function SequenceBuilder({ items, onSolved, successText, label }) {
    const t = useTranslations("KnowledgeWorlds.sequence");
    const [round, setRound] = useState(0);
    const [order, setOrder] = useState(() => PERMS[0].map((i) => items[i].id));
    const [checked, setChecked] = useState(false);
    const [dragId, setDragId] = useState(null);

    const byId = useMemo(
        () => Object.fromEntries(items.map((it) => [it.id, it])),
        [items],
    );
    const results = order.map((id, i) => id === items[i].id);
    const allOk = results.every(Boolean);

    const move = (idx, dir) => {
        const to = idx + dir;
        if (to < 0 || to >= order.length) return;
        const next = [...order];
        [next[idx], next[to]] = [next[to], next[idx]];
        setOrder(next);
        setChecked(false);
    };

    const dropOn = (targetId) => {
        if (!dragId || dragId === targetId) return;
        const next = order.filter((id) => id !== dragId);
        next.splice(
            next.indexOf(targetId) +
                (order.indexOf(dragId) < order.indexOf(targetId) ? 1 : 0),
            0,
            dragId,
        );
        setOrder(next);
        setChecked(false);
    };

    const submit = () => {
        setChecked(true);
        if (allOk) onSolved?.();
    };

    const restart = () => {
        const r = (round + 1) % PERMS.length;
        setRound(r);
        setOrder(PERMS[r].map((i) => items[i].id));
        setChecked(false);
    };

    return (
        <div className="space-y-4">
            <p className="text-sm text-[#AAA9A3]">{label}</p>
            <ol className="space-y-2.5" aria-label={t("listAria")}>
                {order.map((id, idx) => {
                    const it = byId[id];
                    const state = checked
                        ? results[idx]
                            ? "ok"
                            : "bad"
                        : "idle";
                    return (
                        <motion.li
                            layout
                            key={id}
                            draggable
                            onDragStart={() => setDragId(id)}
                            onDragEnd={() => setDragId(null)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={() => dropOn(id)}
                            className={cx(
                                "group flex items-center gap-3 rounded-2xl border bg-[#101412] p-3 transition-colors",
                                state === "ok" && "border-[#16A6A0]/70",
                                state === "bad" && "border-[#D07A5E]/70",
                                state === "idle" &&
                                    "border-white/10 hover:border-[#C5A06A]/50",
                                dragId === id && "opacity-50",
                            )}
                        >
                            <GripVertical
                                className="hidden h-4 w-4 shrink-0 cursor-grab text-[#AAA9A3] sm:block"
                                aria-hidden="true"
                            />
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C5A06A]/40 font-display text-[#E0BD86]">
                                {idx + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="font-medium text-[#E8E2D8]">
                                    {it.title}
                                </p>
                                {it.desc && (
                                    <p className="mt-0.5 text-xs leading-relaxed text-[#AAA9A3]">
                                        {it.desc}
                                    </p>
                                )}
                                {checked && results[idx] && it.why && (
                                    <p className="mt-1.5 text-xs leading-relaxed text-[#16A6A0]">
                                        {it.why}
                                    </p>
                                )}
                            </div>
                            <div className="flex shrink-0 flex-col gap-1">
                                <button
                                    type="button"
                                    onClick={() => move(idx, -1)}
                                    disabled={idx === 0}
                                    aria-label={t("moveUpAria", {
                                        title: it.title,
                                    })}
                                    className="rounded-md border border-white/10 p-1 text-[#E8E2D8] transition hover:border-[#16A6A0] disabled:opacity-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]"
                                >
                                    <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => move(idx, 1)}
                                    disabled={idx === order.length - 1}
                                    aria-label={t("moveDownAria", {
                                        title: it.title,
                                    })}
                                    className="rounded-md border border-white/10 p-1 text-[#E8E2D8] transition hover:border-[#16A6A0] disabled:opacity-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]"
                                >
                                    <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </motion.li>
                    );
                })}
            </ol>
            <div className="flex flex-wrap gap-3">
                <Btn onClick={submit}>
                    <Check className="h-4 w-4" /> {t("checkBtn")}
                </Btn>
                <Btn variant="subtle" onClick={restart}>
                    <RotateCcw className="h-4 w-4" /> {t("restartBtn")}
                </Btn>
            </div>
            {checked &&
                (allOk ? (
                    <Feedback ok>{successText}</Feedback>
                ) : (
                    <Feedback ok={false}>
                        {t("partialFeedback", {
                            correct: results.filter(Boolean).length,
                            total: results.length,
                        })}
                    </Feedback>
                ))}
        </div>
    );
}
