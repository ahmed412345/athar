"use client";

import { useState } from "react";
import { Check, RotateCcw } from "lucide-react";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Btn } from "@/components/knowledge-worlds/ui/Btn";
import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";

const SAMPLES = [
    {
        id: "ore",
        name: "خام الملاكيت",
        kind: "خام معدني",
        swatch: "from-[#1f6b4f] via-[#2f8f6a] to-[#0f3b2c]",
    },
    {
        id: "copper",
        name: "النحاس",
        kind: "فلز",
        swatch: "from-[#f0a07a] via-[#b5603a] to-[#5a2a18]",
    },
    {
        id: "bronze",
        name: "البرونز",
        kind: "سبيكة",
        swatch: "from-[#e0a66a] via-[#9a6a3e] to-[#4a3220]",
    },
    {
        id: "gold",
        name: "الذهب",
        kind: "فلز نفيس",
        swatch: "from-[#f6e2a8] via-[#c5a06a] to-[#705337]",
    },
];

const PROPS = [
    {
        id: "gold",
        text: "قليل التفاعل مع الهواء والماء، فيحتفظ بلمعانه طويلًا.",
    },
    {
        id: "ore",
        text: "مادة طبيعية في الصخور تحتوي على فلز ضمن تركيبها، وتحتاج إلى معالجة لاستخلاصه.",
    },
    {
        id: "bronze",
        text: "خليط من فلزين أو أكثر (غالبًا نحاس وقصدير) يكون أصلب من مكوّناته منفردة.",
    },
    {
        id: "copper",
        text: "فلز محمرّ يقبل الطرق والتشكيل ويوصل الحرارة جيدًا.",
    },
];

export function GeologyActivity({ onDone }) {
    const [sel, setSel] = useState(null);
    const [matches, setMatches] = useState({});
    const [msg, setMsg] = useState(null);

    const choose = (propId) => {
        if (!sel)
            return setMsg({
                ok: false,
                text: "اختر عينة أولًا، ثم اختر الخاصية المناسبة لها.",
            });
        if (propId === sel) {
            const n = { ...matches, [sel]: true };
            setMatches(n);
            setMsg({
                ok: true,
                text: `صحيح! ${SAMPLES.find((s) => s.id === sel).name}: ${SAMPLES.find((s) => s.id === sel).kind}.`,
            });
            setSel(null);
            if (Object.keys(n).length === SAMPLES.length) onDone?.();
        } else {
            setMsg({
                ok: false,
                text: "ليست هذه الخاصية المناسبة. فكّر: هل العينة مادة طبيعية، أم فلز مستخلص، أم خليط صنعه الإنسان؟",
            });
        }
    };
    const done = Object.keys(matches).length === SAMPLES.length;

    return (
        <div className="space-y-4">
            <p className="text-sm text-[#AAA9A3]">
                اختر عينة، ثم اختر الخاصية العامة التي تصفها.
            </p>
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
                            "group rounded-2xl border p-3 text-right transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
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
                            {s.name}
                        </span>
                        <span className="text-[11px] text-[#AAA9A3]">
                            {matches[s.id] ? s.kind : "عينة توضيحية"}
                        </span>
                    </button>
                ))}
            </div>
            <div className="space-y-2">
                {PROPS.map((p) => (
                    <button
                        key={p.id}
                        type="button"
                        disabled={matches[p.id]}
                        onClick={() => choose(p.id)}
                        className={cx(
                            "flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-right text-sm leading-relaxed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                            matches[p.id]
                                ? "border-[#16A6A0]/50 text-[#16A6A0]"
                                : "border-white/10 text-[#E8E2D8] hover:border-[#16A6A0]/50",
                        )}
                    >
                        {matches[p.id] ? (
                            <Check className="mt-0.5 h-4 w-4 shrink-0" />
                        ) : (
                            <span
                                className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#C5A06A]"
                                aria-hidden="true"
                            />
                        )}
                        {p.text}
                    </button>
                ))}
            </div>
            {msg && !done && <Feedback ok={msg.ok}>{msg.text}</Feedback>}
            {done && (
                <Feedback ok>
                    أحسنت! الخام مصدر طبيعي، والفلز يُستخلص منه، والسبيكة خليط
                    يصنعه الإنسان لتحسين الخصائص. يختار صانعو العملات المادة وفق
                    صلابتها وندرتها وسهولة سكّها.
                </Feedback>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-[#AAA9A3]">
                    العينات ألوان توضيحية عامة، ولا تمثّل التركيب الموثّق لأي
                    قطعة أثرية.
                </span>
                <Btn
                    variant="subtle"
                    onClick={() => {
                        setMatches({});
                        setSel(null);
                        setMsg(null);
                    }}
                >
                    <RotateCcw className="h-4 w-4" /> إعادة
                </Btn>
            </div>
        </div>
    );
}
