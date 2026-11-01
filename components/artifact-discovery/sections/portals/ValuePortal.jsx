"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { C } from "@/lib/colors";

export function ValuePortal() {
    const items = [
        { name: "رغيف خبز", price: 3 },
        { name: "جرة زيت", price: 12 },
        { name: "قطعة قماش", price: 27 },
    ];
    const denominations = [1, 5, 10];
    const [itemIdx, setItemIdx] = useState(0);
    const [counts, setCounts] = useState({ 1: 0, 5: 0, 10: 0 });
    const total = denominations.reduce((s, d) => s + d * counts[d], 0);
    const price = items[itemIdx].price;
    const diff = total - price;

    const change = (d, delta) =>
        setCounts((c) => ({
            ...c,
            [d]: Math.max(0, Math.min(9, c[d] + delta)),
        }));

    let status;
    if (total === 0)
        status = { tone: C.gray, text: "أضف قطعًا نقدية لتدفع ثمن السلعة." };
    else if (diff < 0)
        status = {
            tone: C.champagne,
            text: `ينقصك ${-diff} وحدة. فكّر: أي فئة تكمل المبلغ بأقل عدد من القطع؟`,
        };
    else if (diff === 0)
        status = {
            tone: C.turquoise,
            text: "دفعت المبلغ بدقة! هكذا تسهّل الفئات المختلفة التبادل دون حاجة إلى باقٍ.",
        };
    else
        status = {
            tone: C.champagne,
            text: `دفعت أكثر بـ ${diff} وحدة. سيحتاج البائع إلى «فكّة» من فئات أصغر — ولهذا وُجدت الفئات الصغيرة.`,
        };

    return (
        <div className="flex flex-col gap-6">
            <p className="leading-8" style={{ color: C.gray }}>
                القيمة اتفاق بين الناس. حين تحمل العملة قيمة متفقًا عليها، يصبح
                التبادل أسرع من المقايضة. جرّب أن تدفع ثمن سلعة في سوق افتراضي.
            </p>
            <div
                role="radiogroup"
                aria-label="اختر سلعة"
                className="grid grid-cols-3 gap-2"
            >
                {items.map((it, i) => (
                    <button
                        key={it.name}
                        type="button"
                        role="radio"
                        aria-checked={itemIdx === i}
                        onClick={() => {
                            setItemIdx(i);
                            setCounts({ 1: 0, 5: 0, 10: 0 });
                        }}
                        className="mm-option flex flex-col items-center gap-1 rounded-xl p-3"
                        data-on={itemIdx === i}
                    >
                        <span className="text-sm" style={{ color: C.ivory }}>
                            {it.name}
                        </span>
                        <span
                            className="text-xs"
                            style={{ color: C.turquoise }}
                        >
                            {it.price} وحدة
                        </span>
                    </button>
                ))}
            </div>
            <div className="grid grid-cols-3 gap-3">
                {denominations.map((d) => (
                    <div
                        key={d}
                        className="flex flex-col items-center gap-3 rounded-2xl border p-4"
                        style={{ borderColor: `${C.gold}22` }}
                    >
                        <span
                            className="mm-display grid size-14 place-items-center rounded-full text-xl"
                            style={{
                                background: `radial-gradient(circle at 35% 30%, ${C.champagne}, ${C.bronze})`,
                                color: C.black,
                            }}
                        >
                            {d}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                aria-label={`إزالة قطعة من فئة ${d}`}
                                onClick={() => change(d, -1)}
                                className="mm-icon-btn grid size-8 place-items-center rounded-full"
                            >
                                <Minus
                                    aria-hidden="true"
                                    className="size-3.5"
                                />
                            </button>
                            <span
                                className="w-5 text-center text-sm"
                                aria-live="polite"
                                style={{ color: C.ivory }}
                            >
                                {counts[d]}
                            </span>
                            <button
                                type="button"
                                aria-label={`إضافة قطعة من فئة ${d}`}
                                onClick={() => change(d, 1)}
                                className="mm-icon-btn grid size-8 place-items-center rounded-full"
                            >
                                <Plus aria-hidden="true" className="size-3.5" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            <div
                className="flex flex-col gap-2 rounded-2xl p-4"
                style={{ background: `${C.black}88` }}
                aria-live="polite"
            >
                <p className="text-sm" style={{ color: C.gray }}>
                    المجموع:{" "}
                    <span
                        className="mm-display text-xl"
                        style={{ color: C.ivory }}
                    >
                        {total}
                    </span>{" "}
                    / {price} وحدة
                </p>
                <p className="text-sm leading-7" style={{ color: status.tone }}>
                    {status.text}
                </p>
            </div>
            <p className="text-xs" style={{ color: C.gray }}>
                الأسعار والفئات افتراضية لأغراض التعلم، ولا تمثل نظامًا نقديًا
                تاريخيًا بعينه.
            </p>
        </div>
    );
}
