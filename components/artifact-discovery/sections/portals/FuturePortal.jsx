"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { C } from "@/lib/colors";

export function FuturePortal() {
    const criteria = [
        { k: "يمكن لمسها", v: ["نعم", "نعم", "لا"] },
        { k: "تعمل دون شبكة", v: ["نعم", "نعم", "غالبًا لا"] },
        { k: "سهولة الحمل بكميات كبيرة", v: ["صعبة", "متوسطة", "سهلة جدًا"] },
        { k: "تترك أثرًا ماديًا للمتاحف", v: ["نعم", "نعم", "أثر رقمي"] },
        { k: "سرعة الدفع عن بُعد", v: ["غير ممكنة", "غير ممكنة", "فورية"] },
    ];
    const options = [
        {
            id: "digital",
            t: "رقميًا بالكامل",
            r: "ربما. لكن فكّر: كيف سيدرس مؤرخو المستقبل عصرنا إن لم تبقَ عملات يمكن لمسها؟",
        },
        {
            id: "mixed",
            t: "مزيج من الوسائل",
            r: "هذا ما حدث كثيرًا عبر التاريخ: الوسائل الجديدة لا تلغي القديمة فورًا، بل تتعايش معها.",
        },
        {
            id: "new",
            t: "بطريقة لم تُخترع بعد",
            r: "خيال المستكشف! كل وسيلة دفع كانت يومًا فكرة جديدة لم يتخيلها من سبقوها.",
        },
    ];
    const [choice, setChoice] = useState(null);
    const heads = ["العملة المعدنية", "النقود الورقية", "الدفع الرقمي"];
    return (
        <div className="flex flex-col gap-6">
            <div
                className="overflow-x-auto rounded-2xl border"
                style={{ borderColor: `${C.gold}22` }}
            >
                <table className="w-full min-w-[480px] text-sm">
                    <caption className="sr-only">
                        مقارنة بين وسائل الدفع
                    </caption>
                    <thead>
                        <tr style={{ background: `${C.black}88` }}>
                            <th
                                scope="col"
                                className="p-3 text-start font-medium"
                                style={{ color: C.gray }}
                            >
                                المعيار
                            </th>
                            {heads.map((h) => (
                                <th
                                    key={h}
                                    scope="col"
                                    className="p-3 text-start font-semibold"
                                    style={{ color: C.champagne }}
                                >
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {criteria.map((c) => (
                            <tr
                                key={c.k}
                                className="border-t"
                                style={{ borderColor: `${C.gold}1a` }}
                            >
                                <th
                                    scope="row"
                                    className="p-3 text-start font-normal"
                                    style={{ color: C.gray }}
                                >
                                    {c.k}
                                </th>
                                {c.v.map((v, i) => (
                                    <td
                                        key={i}
                                        className="p-3"
                                        style={{ color: C.ivory }}
                                    >
                                        {v}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="flex flex-col gap-3">
                <p className="mm-display text-xl" style={{ color: C.ivory }}>
                    كيف تتوقع أن يدفع الناس بعد عشرين عامًا؟
                </p>
                <div
                    role="radiogroup"
                    aria-label="توقعك لمستقبل الدفع"
                    className="grid gap-2 sm:grid-cols-3"
                >
                    {options.map((o) => (
                        <button
                            key={o.id}
                            type="button"
                            role="radio"
                            aria-checked={choice === o.id}
                            onClick={() => setChoice(o.id)}
                            className="mm-option rounded-xl p-3 text-sm"
                            data-on={choice === o.id}
                            style={{ color: C.ivory }}
                        >
                            {o.t}
                        </button>
                    ))}
                </div>
                <AnimatePresence mode="wait">
                    {choice && (
                        <motion.p
                            key={choice}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="rounded-xl p-3 text-sm leading-7"
                            style={{
                                background: `${C.turquoise}14`,
                                color: C.ivory,
                            }}
                            aria-live="polite"
                        >
                            {options.find((o) => o.id === choice).r}
                        </motion.p>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
