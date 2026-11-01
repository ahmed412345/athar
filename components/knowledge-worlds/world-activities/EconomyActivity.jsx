"use client";

import { useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Btn } from "@/components/knowledge-worlds/ui/Btn";
import { Note } from "@/components/knowledge-worlds/ui/Note";
import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";

const TRADERS = [
    { id: "potter", name: "صانع الفخار", has: "جرة فخار", wants: "سمك" },
    { id: "fisher", name: "الصياد", has: "سمك", wants: "قمح" },
    { id: "weaver", name: "النسّاج", has: "قماش كتان", wants: "تمر" },
];

const WALLET = [
    { id: "w1", v: 10 },
    { id: "w2", v: 5 },
    { id: "w3", v: 5 },
    { id: "w4", v: 1 },
    { id: "w5", v: 1 },
];

const JAR_PRICE = 12;

export function EconomyActivity({ onDone }) {
    const [phase, setPhase] = useState("barter");
    const [holding, setHolding] = useState("قمح");
    const [log, setLog] = useState([]);
    const [attempts, setAttempts] = useState(0);
    const [picked, setPicked] = useState([]);
    const [payResult, setPayResult] = useState(null);

    const offer = (t) => {
        const a = attempts + 1;
        setAttempts(a);
        if (t.wants === holding) {
            const got = t.has;
            setLog((l) => [
                ...l,
                { ok: true, text: `${t.name} قبل ${holding} مقابل ${got}.` },
            ]);
            setHolding(got);
            if (got === "جرة فخار") setPhase("barter-done");
        } else {
            setLog((l) => [
                ...l,
                {
                    ok: false,
                    text: `${t.name} رفض: يريد ${t.wants} وليس ${holding}.`,
                },
            ]);
        }
    };

    const sum = picked.reduce(
        (s, id) => s + WALLET.find((w) => w.id === id).v,
        0,
    );
    const toggle = (id) => {
        setPayResult(null);
        setPicked((p) =>
            p.includes(id) ? p.filter((x) => x !== id) : [...p, id],
        );
    };
    const pay = () => {
        if (sum < JAR_PRICE)
            setPayResult({
                ok: false,
                text: `المبلغ ${sum} أقل من السعر ${JAR_PRICE}. ينقصك ${JAR_PRICE - sum} وحدة.`,
            });
        else {
            const change = sum - JAR_PRICE;
            setPayResult({
                ok: true,
                text:
                    change === 0
                        ? "دفعت المبلغ تمامًا! عملية واحدة فقط، ولم تحتج إلى البحث عن شخص يريد ما تملكه."
                        : `تمّ الشراء! دفعت ${sum} والسعر ${JAR_PRICE}، فيعيد لك البائع ${change} وحدة باقيًا. عملية واحدة بدل سلسلة مقايضات.`,
            });
            onDone?.();
        }
    };
    const restart = () => {
        setPhase("barter");
        setHolding("قمح");
        setLog([]);
        setAttempts(0);
        setPicked([]);
        setPayResult(null);
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
                {["المقايضة", "الشراء بالنقود"].map((s, i) => {
                    const on =
                        i === 0
                            ? phase.startsWith("barter")
                            : phase === "money";
                    return (
                        <span
                            key={s}
                            className={cx(
                                "rounded-full border px-3 py-1",
                                on
                                    ? "border-[#16A6A0] text-[#16A6A0]"
                                    : "border-white/10 text-[#AAA9A3]",
                            )}
                        >
                            {`${i + 1}. ${s}`}
                        </span>
                    );
                })}
            </div>

            {phase !== "money" ? (
                <div className="space-y-3">
                    <p className="text-sm leading-relaxed text-[#AAA9A3]">
                        تملك{" "}
                        <strong className="text-[#E0BD86]">{holding}</strong>{" "}
                        وتحتاج إلى{" "}
                        <strong className="text-[#E0BD86]">جرة فخار</strong>.
                        اعرض ما تملكه على التجار.
                    </p>
                    <div className="grid gap-2 sm:grid-cols-3">
                        {TRADERS.map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                disabled={phase === "barter-done"}
                                onClick={() => offer(t)}
                                className="rounded-2xl border border-white/10 bg-[#101412] p-3 text-right transition hover:border-[#C5A06A]/60 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]"
                            >
                                <p className="font-medium text-[#E8E2D8]">
                                    {t.name}
                                </p>
                                <p className="mt-1 text-xs text-[#AAA9A3]">{`يملك: ${t.has}`}</p>
                                <p className="mt-2 text-xs text-[#16A6A0]">{`اعرض ${holding}`}</p>
                            </button>
                        ))}
                    </div>
                    <ul className="space-y-1.5" aria-live="polite">
                        {log.map((l, i) => (
                            <li
                                key={i}
                                className={cx(
                                    "text-xs",
                                    l.ok ? "text-[#16A6A0]" : "text-[#D07A5E]",
                                )}
                            >
                                {`${l.ok ? "✓" : "✕"} ${l.text}`}
                            </li>
                        ))}
                    </ul>
                    {phase === "barter-done" && (
                        <>
                            <Feedback ok>
                                {`حصلت على الجرة بعد ${attempts} محاولات! هذه هي مشكلة «توافق الرغبات»: يجب أن تجد من يريد ما تملكه ويملك ما تريده في الوقت نفسه.`}
                            </Feedback>
                            <Btn onClick={() => setPhase("money")}>
                                جرّب الشراء بالنقود{" "}
                                <ArrowLeft className="h-4 w-4" />
                            </Btn>
                        </>
                    )}
                </div>
            ) : (
                <div className="space-y-3">
                    <p className="text-sm text-[#AAA9A3]">
                        {`سعر جرة الفخار ${JAR_PRICE} وحدة. اختر من محفظتك العملات التي ستدفعها.`}
                    </p>
                    <div className="flex flex-wrap gap-3">
                        {WALLET.map((w) => (
                            <button
                                key={w.id}
                                type="button"
                                onClick={() => toggle(w.id)}
                                aria-pressed={picked.includes(w.id)}
                                className={cx(
                                    "flex h-14 w-14 items-center justify-center rounded-full border-2 font-display text-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                                    picked.includes(w.id)
                                        ? "-translate-y-1 border-[#16A6A0] bg-gradient-to-br from-[#E0BD86] to-[#705337] text-[#050707]"
                                        : "border-[#C5A06A]/50 bg-gradient-to-br from-[#2a241b] to-[#101412] text-[#E0BD86]",
                                )}
                            >
                                {w.v}
                                <span className="sr-only">وحدة</span>
                            </button>
                        ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm text-[#E8E2D8]">{`المبلغ المختار: ${sum}`}</span>
                        <Btn onClick={pay} disabled={picked.length === 0}>
                            ادفع
                        </Btn>
                    </div>
                    {payResult && (
                        <Feedback ok={payResult.ok}>{payResult.text}</Feedback>
                    )}
                    {payResult?.ok && (
                        <Note tone="gold">
                            انتبه للفرق بين: <strong>القيمة الاسمية</strong>{" "}
                            (الرقم المكتوب على العملة)، و
                            <strong>القوة الشرائية</strong> (ما يمكن شراؤه بها
                            فعلًا في زمن ما)، و
                            <strong>القيمة التاريخية أو الاقتنائية</strong>{" "}
                            (أهمية القطعة اليوم كأثر أو مقتنى).
                        </Note>
                    )}
                </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-[#AAA9A3]">
                    الأسعار قيم محاكاة خيالية لأغراض تعليمية.
                </span>
                <Btn variant="subtle" onClick={restart}>
                    <RotateCcw className="h-4 w-4" /> إعادة المحاكاة
                </Btn>
            </div>
        </div>
    );
}
