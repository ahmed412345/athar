"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Btn } from "@/components/knowledge-worlds/ui/Btn";
import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";

const COMPARE = [
    { id: "a", img: "/coin-compare-a.png" },
    { id: "b", img: "/coin-compare-b.png" },
    { id: "c", img: "/coin-compare-c.png" },
];

const ROW_KEYS = ["shape", "imagery", "inscr", "material"];

const COMPARE_Q = [
    { id: 1, key: "q1" },
    { id: 2, key: "q2", ok: true },
    { id: 3, key: "q3" },
    { id: 4, key: "q4" },
];

export function CompareActivity({ completed, onComplete }) {
    const t = useTranslations("KnowledgeWorlds.workshop.compare");
    const [sel, setSel] = useState([]);
    const [revealed, setRevealed] = useState(false);
    const [answer, setAnswer] = useState(null);
    const toggle = (id) => {
        setRevealed(false);
        setAnswer(null);
        setSel((s) =>
            s.includes(id)
                ? s.filter((x) => x !== id)
                : s.length >= 2
                  ? [s[1], id]
                  : [...s, id],
        );
    };
    const chosen = COMPARE.filter((c) => sel.includes(c.id));
    const restart = () => {
        setSel([]);
        setRevealed(false);
        setAnswer(null);
    };
    return (
        <div className="space-y-5">
            <p className="text-sm text-[#9E9B94]">{t("step1")}</p>
            <div className="grid grid-cols-3 gap-3">
                {COMPARE.map((c) => {
                    const name = t(`examples.${c.id}.name`);
                    const imagery = t(`examples.${c.id}.imagery`);
                    return (
                        <button
                            key={c.id}
                            type="button"
                            onClick={() => toggle(c.id)}
                            aria-pressed={sel.includes(c.id)}
                            className={cx(
                                "group overflow-hidden rounded-2xl border bg-[#080A09] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D8F8A]",
                                sel.includes(c.id)
                                    ? "border-[#2D8F8A] bg-[#181C1A]"
                                    : "border-[rgba(234,228,218,0.09)] hover:border-[#C29E68]/50",
                            )}
                        >
                            <img
                                src={c.img}
                                alt={`${name}: ${imagery}`}
                                loading="lazy"
                                className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                            <span className="block py-2 text-sm text-[#EAE4DA]">
                                {name}
                            </span>
                        </button>
                    );
                })}
            </div>
            <Btn onClick={() => setRevealed(true)} disabled={sel.length !== 2}>
                {t("step2Btn")}
            </Btn>
            <AnimatePresence>
                {revealed && chosen.length === 2 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-5 overflow-hidden"
                    >
                        <div className="overflow-x-auto rounded-2xl border border-[rgba(234,228,218,0.09)]">
                            <table className="w-full text-start text-sm">
                                <thead>
                                    <tr className="bg-[#181C1A] text-[#D9BC8E]">
                                        <th
                                            scope="col"
                                            className="px-4 py-3 font-display font-normal"
                                        >
                                            {t("featureHeader")}
                                        </th>
                                        {chosen.map((c) => (
                                            <th
                                                key={c.id}
                                                scope="col"
                                                className="px-4 py-3 font-display font-normal"
                                            >
                                                {t(`examples.${c.id}.name`)}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {ROW_KEYS.map((k) => (
                                        <tr
                                            key={k}
                                            className="border-t border-[rgba(234,228,218,0.09)]"
                                        >
                                            <th
                                                scope="row"
                                                className="px-4 py-3 font-normal text-[#2D8F8A]"
                                            >
                                                {t(`rows.${k}`)}
                                            </th>
                                            {chosen.map((c) => (
                                                <td
                                                    key={c.id}
                                                    className="px-4 py-3 text-[#EAE4DA]"
                                                >
                                                    {t(`examples.${c.id}.${k}`)}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <fieldset className="space-y-2">
                            <legend className="mb-3 text-sm text-[#EAE4DA]">
                                {t("step3Legend")}
                            </legend>
                            {COMPARE_Q.map((q) => {
                                const picked = answer === q.id;
                                return (
                                    <button
                                        key={q.id}
                                        type="button"
                                        onClick={() => {
                                            setAnswer(q.id);
                                            if (q.ok) onComplete();
                                        }}
                                        className={cx(
                                            "w-full rounded-xl border px-4 py-3 text-start text-sm leading-relaxed transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D8F8A]",
                                            picked &&
                                                q.ok &&
                                                "border-[#2D8F8A] bg-[#2D8F8A]/10 text-[#EAE4DA]",
                                            picked &&
                                                !q.ok &&
                                                "border-[#D07A5E] bg-[#D07A5E]/10 text-[#EAE4DA]",
                                            !picked &&
                                                "border-[rgba(234,228,218,0.09)] text-[#9E9B94] hover:text-[#EAE4DA]",
                                        )}
                                    >
                                        {t(`questions.${q.key}`)}
                                    </button>
                                );
                            })}
                        </fieldset>
                        {answer &&
                            (COMPARE_Q.find((q) => q.id === answer).ok ? (
                                <Feedback ok>{t("correctFeedback")}</Feedback>
                            ) : (
                                <Feedback ok={false}>
                                    {t("wrongFeedback")}
                                </Feedback>
                            ))}
                    </motion.div>
                )}
            </AnimatePresence>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(234,228,218,0.09)] pt-5">
                <span className="text-[11px] text-[#9E9B94]">
                    {t("disclaimer")}
                </span>
                <Btn variant="subtle" onClick={restart}>
                    <RotateCcw className="h-4 w-4" /> {t("restartBtn")}
                </Btn>
            </div>
            {completed && (
                <p className="text-xs text-[#2D8F8A]">{t("completedMsg")}</p>
            )}
        </div>
    );
}
