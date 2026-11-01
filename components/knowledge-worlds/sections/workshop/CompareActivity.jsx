"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw } from "lucide-react";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Btn } from "@/components/knowledge-worlds/ui/Btn";
import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";

const COMPARE = [
    {
        id: "a",
        name: "المثال أ",
        img: "/coin-compare-a.png",
        shape: "بيضاوي قليلًا وغير منتظم الحافة",
        imagery: "صورة جانبية لوجه إنسان",
        inscr: "آثار علامات حول الحافة غير مقروءة",
        material: "مظهر رمادي فضي مع اسوداد",
    },
    {
        id: "b",
        name: "المثال ب",
        img: "/coin-compare-b.png",
        shape: "دائري وسميك",
        imagery: "خطوط هندسية وإطار منقّط، دون صورة شخص",
        inscr: "غير ظاهرة بسبب التآكل",
        material: "مظهر نحاسي مع زنجار أخضر كثيف",
    },
    {
        id: "c",
        name: "المثال ج",
        img: "/coin-compare-c.png",
        shape: "دائري رقيق بحافة حادة",
        imagery: "رمز مركزي يشبه النجمة",
        inscr: "حلقات من علامات صغيرة غير مقروءة",
        material: "مظهر ذهبي لامع",
    },
];

const ROWS = [
    ["shape", "الشكل"],
    ["imagery", "الصورة الظاهرة"],
    ["inscr", "النقوش والكتابة"],
    ["material", "مظهر المادة"],
];

const COMPARE_Q = [
    { id: 1, t: "يمكن تحديد تاريخ سكّ كل عملة ومكانها بدقة من شكلها وحده." },
    {
        id: 2,
        t: "يمكن وصف السمات الظاهرة ومقارنتها، أما التاريخ والمكان والمعدن فتحتاج إلى سياق موثّق وفحص متخصص.",
        ok: true,
    },
    { id: 3, t: "المظهر الذهبي اللامع يثبت أن العملة مصنوعة من الذهب الخالص." },
    { id: 4, t: "العملة الأكثر تآكلًا هي الأقدم دائمًا." },
];

export function CompareActivity({ completed, onComplete }) {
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
            <p className="text-sm text-[#AAA9A3]">
                1. اختر مثالين للمقارنة بينهما.
            </p>
            <div className="grid grid-cols-3 gap-3">
                {COMPARE.map((c) => (
                    <button
                        key={c.id}
                        type="button"
                        onClick={() => toggle(c.id)}
                        aria-pressed={sel.includes(c.id)}
                        className={cx(
                            "group overflow-hidden rounded-2xl border bg-[#050707] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                            sel.includes(c.id)
                                ? "border-[#16A6A0] shadow-[0_0_30px_-8px_rgba(22,166,160,0.6)]"
                                : "border-white/10 hover:border-[#C5A06A]/50",
                        )}
                    >
                        <img
                            src={c.img}
                            alt={`${c.name}: ${c.imagery}`}
                            loading="lazy"
                            className="aspect-square w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                        <span className="block py-2 text-sm text-[#E8E2D8]">
                            {c.name}
                        </span>
                    </button>
                ))}
            </div>
            <Btn onClick={() => setRevealed(true)} disabled={sel.length !== 2}>
                2. اعرض لوحة المقارنة
            </Btn>
            <AnimatePresence>
                {revealed && chosen.length === 2 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-5 overflow-hidden"
                    >
                        <div className="overflow-x-auto rounded-2xl border border-[#C5A06A]/25">
                            <table className="w-full text-right text-sm">
                                <thead>
                                    <tr className="bg-[#C5A06A]/10 text-[#E0BD86]">
                                        <th
                                            scope="col"
                                            className="px-4 py-3 font-display font-normal"
                                        >
                                            السمة
                                        </th>
                                        {chosen.map((c) => (
                                            <th
                                                key={c.id}
                                                scope="col"
                                                className="px-4 py-3 font-display font-normal"
                                            >
                                                {c.name}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {ROWS.map(([k, l]) => (
                                        <tr
                                            key={k}
                                            className="border-t border-white/5"
                                        >
                                            <th
                                                scope="row"
                                                className="px-4 py-3 font-normal text-[#16A6A0]"
                                            >
                                                {l}
                                            </th>
                                            {chosen.map((c) => (
                                                <td
                                                    key={c.id}
                                                    className="px-4 py-3 text-[#E8E2D8]"
                                                >
                                                    {c[k]}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <fieldset className="space-y-2">
                            <legend className="mb-3 text-sm text-[#E8E2D8]">
                                3. ما الذي يمكن استنتاجه من المظهر وحده؟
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
                                            "w-full rounded-xl border px-4 py-3 text-right text-sm leading-relaxed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                                            picked &&
                                                q.ok &&
                                                "border-[#16A6A0] bg-[#16A6A0]/10 text-[#E8E2D8]",
                                            picked &&
                                                !q.ok &&
                                                "border-[#D07A5E] bg-[#D07A5E]/10 text-[#E8E2D8]",
                                            !picked &&
                                                "border-white/10 text-[#AAA9A3] hover:text-[#E8E2D8]",
                                        )}
                                    >
                                        {q.t}
                                    </button>
                                );
                            })}
                        </fieldset>
                        {answer &&
                            (COMPARE_Q.find((q) => q.id === answer).ok ? (
                                <Feedback ok>
                                    صحيح! الملاحظة الدقيقة تمنحنا وصفًا ومقارنة،
                                    لكن الهوية التاريخية تعتمد على السياق
                                    الموثّق: مكان الاكتشاف، والسجلات، والقراءة
                                    المتخصصة للنقوش، والفحص العلمي.
                                </Feedback>
                            ) : (
                                <Feedback ok={false}>
                                    ليس تمامًا. اللون والتآكل والشكل تتأثر
                                    بعوامل كثيرة، ولا تكفي وحدها لتحديد التاريخ
                                    أو المعدن أو الأقدمية. جرّب إجابة أخ��ى.
                                </Feedback>
                            ))}
                    </motion.div>
                )}
            </AnimatePresence>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-5">
                <span className="text-[11px] text-[#AAA9A3]">
                    الأمثلة نماذج توضيحية مصوّرة لأغراض تعليمية، وليست قطعًا
                    موثّقة من مجموعة المتحف؛ لذلك لا نذكر لها تواريخ أو هويات.
                </span>
                <Btn variant="subtle" onClick={restart}>
                    <RotateCcw className="h-4 w-4" /> البدء من جديد
                </Btn>
            </div>
            {completed && (
                <p className="text-xs text-[#16A6A0]">أتممت هذا النشاط.</p>
            )}
        </div>
    );
}
