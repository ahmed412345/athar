"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { fmt } from "@/components/knowledge-worlds/utils/fmt";
import { Btn } from "@/components/knowledge-worlds/ui/Btn";
import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";

const LEVELS = {
    easy: {
        label: "سهل",
        coins: [100, 500, 1000],
        products: [
            { id: "bread", name: "خبز", price: 200 },
            { id: "dates", name: "تمر", price: 300 },
            { id: "water", name: "ماء", price: 100 },
            { id: "cheese", name: "جبن", price: 400 },
        ],
    },
    medium: {
        label: "متوسط",
        coins: [100, 500, 1000, 2000, 5000],
        products: [
            { id: "bread", name: "خبز", price: 700 },
            { id: "dates", name: "تمر", price: 1200 },
            { id: "cheese", name: "جبن", price: 1500 },
            { id: "oil", name: "زيت", price: 2300 },
        ],
    },
    hard: {
        label: "متقدم",
        coins: [25, 50, 100, 500, 1000, 2000],
        products: [
            { id: "bread", name: "خبز", price: 350 },
            { id: "dates", name: "تمر", price: 725 },
            { id: "cheese", name: "جبن", price: 1275 },
            { id: "oil", name: "زيت", price: 1850 },
        ],
    },
};

export function MathActivity({ onDone }) {
    const [level, setLevel] = useState("easy");
    const [basket, setBasket] = useState({});
    const [payment, setPayment] = useState([]);
    const [answer, setAnswer] = useState("");
    const [result, setResult] = useState(null);
    const L = LEVELS[level];

    const total = L.products.reduce(
        (s, p) => s + (basket[p.id] || 0) * p.price,
        0,
    );
    const paid = payment.reduce((s, v) => s + v, 0);
    const change = paid - total;

    const reset = (lv = level) => {
        setLevel(lv);
        setBasket({});
        setPayment([]);
        setAnswer("");
        setResult(null);
    };
    const qty = (id, d) => {
        setResult(null);
        setBasket((b) => ({
            ...b,
            [id]: Math.max(0, Math.min(9, (b[id] || 0) + d)),
        }));
    };
    const check = () => {
        const val = Math.round(parseFloat(answer.replace(",", ".")) * 100);
        if (Number.isNaN(val))
            return setResult({ ok: false, text: "اكتب رقمًا صحيحًا للباقي." });
        if (val === change) {
            setResult({
                ok: true,
                text: `صحيح! ${fmt(paid)} − ${fmt(total)} = ${fmt(change)}. الباقي هو الفرق بين المدفوع والمجموع.`,
            });
            onDone?.();
        } else {
            setResult({
                ok: false,
                text: `إجابتك ${fmt(val)} ${val > change ? "أكبر" : "أصغر"} من الباقي الصحيح. اطرح المجموع (${fmt(total)}) من المبلغ المدفوع (${fmt(paid)}) وحاول مرة أخرى.`,
            });
        }
    };

    return (
        <div className="space-y-4">
            <div
                className="flex flex-wrap gap-2"
                role="radiogroup"
                aria-label="مستوى الصعوبة"
            >
                {Object.entries(LEVELS).map(([k, v]) => (
                    <button
                        key={k}
                        type="button"
                        role="radio"
                        aria-checked={level === k}
                        onClick={() => reset(k)}
                        className={cx(
                            "rounded-full border px-4 py-1.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                            level === k
                                ? "border-[#16A6A0] bg-[#16A6A0]/15 text-[#16A6A0]"
                                : "border-white/10 text-[#AAA9A3] hover:text-[#E8E2D8]",
                        )}
                    >
                        {v.label}
                    </button>
                ))}
            </div>

            <div>
                <p className="mb-2 text-xs text-[#AAA9A3]">
                    1. اختر المنتجات وأضفها إلى السلة
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {L.products.map((p) => (
                        <div
                            key={p.id}
                            className="rounded-2xl border border-white/10 bg-[#101412] p-3"
                        >
                            <p className="text-sm text-[#E8E2D8]">{p.name}</p>
                            <p
                                className="font-display text-lg text-[#E0BD86]"
                                dir="ltr"
                            >
                                {fmt(p.price)}
                            </p>
                            <div className="mt-2 flex items-center justify-between">
                                <button
                                    type="button"
                                    onClick={() => qty(p.id, -1)}
                                    aria-label={`إزالة ${p.name}`}
                                    className="h-7 w-7 rounded-full border border-white/15 text-[#E8E2D8] hover:border-[#16A6A0]"
                                >
                                    −
                                </button>
                                <span
                                    className="text-sm text-[#E8E2D8]"
                                    aria-live="polite"
                                >
                                    {basket[p.id] || 0}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => qty(p.id, 1)}
                                    aria-label={`إضافة ${p.name}`}
                                    className="h-7 w-7 rounded-full border border-white/15 text-[#E8E2D8] hover:border-[#16A6A0]"
                                >
                                    +
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-[#C5A06A]/25 bg-[#C5A06A]/5 px-4 py-3">
                <span className="text-sm text-[#AAA9A3]">2. مجموع السلة</span>
                <span
                    className="font-display text-2xl text-[#E0BD86]"
                    dir="ltr"
                >
                    {fmt(total)}
                </span>
            </div>

            <div>
                <p className="mb-2 text-xs text-[#AAA9A3]">
                    3. اختر العملات التي ستدفعها (اضغط للإضافة)
                </p>
                <div className="flex flex-wrap gap-2">
                    {L.coins.map((c) => (
                        <button
                            key={c}
                            type="button"
                            disabled={total === 0}
                            onClick={() => {
                                setResult(null);
                                setPayment((p) => [...p, c]);
                            }}
                            className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C5A06A]/60 bg-gradient-to-br from-[#E0BD86] to-[#705337] text-xs font-semibold text-[#050707] transition hover:-translate-y-0.5 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]"
                        >
                            {fmt(c)}
                        </button>
                    ))}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                    <span className="text-[#E8E2D8]">
                        المدفوع: <span dir="ltr">{fmt(paid)}</span>
                    </span>
                    {payment.length > 0 && (
                        <button
                            type="button"
                            className="text-xs text-[#16A6A0] underline-offset-4 hover:underline"
                            onClick={() => setPayment([])}
                        >
                            مسح الدفع
                        </button>
                    )}
                    {payment.length > 0 && paid < total && (
                        <span className="text-xs text-[#D07A5E]">
                            المدفوع أقل من المجموع
                        </span>
                    )}
                </div>
            </div>

            <div>
                <label
                    htmlFor="change-input"
                    className="mb-2 block text-xs text-[#AAA9A3]"
                >
                    4. احسب الباقي
                </label>
                <div className="flex flex-wrap gap-2">
                    <input
                        id="change-input"
                        inputMode="decimal"
                        dir="ltr"
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        disabled={total === 0 || paid < total}
                        placeholder="0"
                        className="w-32 rounded-full border border-white/15 bg-[#050707] px-4 py-2 text-center text-[#E8E2D8] focus:border-[#16A6A0] focus:outline-none disabled:opacity-40"
                    />
                    <Btn
                        onClick={check}
                        disabled={total === 0 || paid < total || answer === ""}
                    >
                        تحقّق
                    </Btn>
                    <Btn variant="subtle" onClick={() => reset()}>
                        <RotateCcw className="h-4 w-4" /> جولة جديدة
                    </Btn>
                </div>
            </div>
            {result && <Feedback ok={result.ok}>{result.text}</Feedback>}
            <p className="text-[11px] text-[#AAA9A3]">
                الأسعار والعملات قيم محاكاة خيالية بوحدات تعليمية.
            </p>
        </div>
    );
}
