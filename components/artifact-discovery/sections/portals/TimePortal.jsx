"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    BookOpen,
    ChevronLeft,
    ChevronRight,
    Coins,
    Hand,
    Sparkles,
} from "lucide-react";
import { C } from "@/lib/colors";

import { GhostButton } from "@/components/artifact-discovery/ui/GhostButton";

export function TimePortal() {
    const steps = [
        {
            title: "المقايضة",
            icon: Hand,
            text: "تبادل سلعة بسلعة مباشرة. المشكلة: يجب أن يريد كل طرف ما يملكه الآخر في الوقت نفسه.",
            shift: "القيمة مرتبطة بالسلعة ذاتها.",
        },
        {
            title: "العملات المعدنية",
            icon: Coins,
            text: "قطع معدنية بقيمة متفق عليها وتصميم يدل على الجهة الضامنة. يسهل عدّها وحملها وادخارها.",
            shift: "القيمة مضمونة بالمعدن والسلطة المُصدرة.",
        },
        {
            title: "النقود الورقية",
            icon: BookOpen,
            text: "ورقة خفيفة تمثل قيمة أكبر من قيمة مادتها، وتعتمد على ثقة الناس في الجهة التي أصدرتها.",
            shift: "القيمة قائمة على الثقة لا على المادة.",
        },
        {
            title: "المدفوعات الرقمية",
            icon: Sparkles,
            text: "انتقال القيمة عبر بطاقات وتطبيقات وشبكات، دون أن يلمس أحد أي نقود.",
            shift: "القيمة أصبحت معلومة تنتقل عبر الشبكة.",
        },
    ];
    const [i, setI] = useState(1);
    const s = steps[i];
    return (
        <div className="flex flex-col gap-6">
            <ol className="relative grid grid-cols-4 gap-2">
                <span
                    aria-hidden="true"
                    className="absolute inset-x-[12%] top-5 h-px"
                    style={{ background: `${C.gold}33` }}
                />
                {steps.map((st, idx) => (
                    <li key={st.title} className="relative flex justify-center">
                        <button
                            type="button"
                            onClick={() => setI(idx)}
                            aria-current={i === idx ? "step" : undefined}
                            className="flex flex-col items-center gap-2"
                        >
                            <span
                                className="grid size-10 place-items-center rounded-full border transition-colors"
                                style={{
                                    borderColor:
                                        i === idx ? C.turquoise : `${C.gold}44`,
                                    background:
                                        i === idx ? C.turquoise : C.charcoal,
                                }}
                            >
                                <st.icon
                                    aria-hidden="true"
                                    className="size-4"
                                    style={{
                                        color:
                                            i === idx ? C.black : C.champagne,
                                    }}
                                />
                            </span>
                            <span
                                className="text-center text-[11px] sm:text-xs"
                                style={{ color: i === idx ? C.ivory : C.gray }}
                            >
                                {st.title}
                            </span>
                        </button>
                    </li>
                ))}
            </ol>
            <AnimatePresence mode="wait">
                <motion.div
                    key={s.title}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 14 }}
                    className="flex flex-col gap-3 rounded-2xl border p-5"
                    style={{ borderColor: `${C.gold}22` }}
                >
                    <p
                        className="mm-display text-2xl"
                        style={{ color: C.champagne }}
                    >
                        {s.title}
                    </p>
                    <p className="leading-8" style={{ color: C.ivory }}>
                        {s.text}
                    </p>
                    <p className="text-sm" style={{ color: C.turquoise }}>
                        ما الذي تغيّر؟ {s.shift}
                    </p>
                </motion.div>
            </AnimatePresence>
            <div className="flex items-center justify-between">
                <GhostButton
                    icon={ChevronRight}
                    onClick={() => setI((v) => Math.max(0, v - 1))}
                >
                    السابق
                </GhostButton>
                <span className="text-xs" style={{ color: C.gray }}>
                    {i + 1} / {steps.length}
                </span>
                <button
                    type="button"
                    onClick={() =>
                        setI((v) => Math.min(steps.length - 1, v + 1))
                    }
                    className="mm-btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm"
                >
                    التالي
                    <ChevronLeft aria-hidden="true" className="size-4" />
                </button>
            </div>
            <p className="text-xs" style={{ color: C.gray }}>
                تسلسل مفاهيمي مبسّط؛ في الواقع تعايشت هذه الوسائل وتداخلت عبر
                مجتمعات وعصور مختلفة.
            </p>
        </div>
    );
}
