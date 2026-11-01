"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Note } from "@/components/knowledge-worlds/ui/Note";
import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";
import { Coin } from "@/components/knowledge-worlds/ui/Coin";

const FEATURES = [
    {
        id: "color",
        name: "اللون",
        x: 70,
        y: 62,
        text: "يتأثر لون سطح العملة بنوع المعدن، لكنه يتغير أيضًا مع الزمن بسبب التفاعل مع الهواء والتربة والرطوبة. لذلك لا يكفي اللون وحده لتحديد المعدن.",
    },
    {
        id: "texture",
        name: "الملمس",
        x: 50,
        y: 9,
        text: "تكشف الحواف الملساء أو الخشنة عن آثار الاستخدام والتداول وطريقة السكّ. نلاحظ بالعين والعدسة ولا نلمس القطع الأصلية دون إشراف وقفازات.",
    },
    {
        id: "corrosion",
        name: "آثار التآكل",
        x: 24,
        y: 66,
        text: "البقع المخضرّة طبقة تتكوّن غالبًا على المعادن النحاسية تُسمّى «الزنجار» أو الباتينا. بعضها مستقر ويحمي السطح، وبعضها نشط يحتاج إلى معالجة متخصصة.",
    },
    {
        id: "relief",
        name: "النقوش البارزة",
        x: 52,
        y: 44,
        text: "الصور والنقوش البارزة تتآكل أعلى نقاطها أولًا. درجة وضوحها تساعد في فهم حالة القطعة، لكنها لا تكفي وحدها لتحديد عمرها أو أصالتها.",
    },
];

export function ScienceActivity({ onDone }) {
    const [active, setActive] = useState(null);
    const [seen, setSeen] = useState([]);
    const pick = (id) => {
        setActive(id);
        if (!seen.includes(id)) {
            const n = [...seen, id];
            setSeen(n);
            if (n.length === FEATURES.length) onDone?.();
        }
    };
    const f = FEATURES.find((x) => x.id === active);
    return (
        <div className="space-y-4">
            <p className="text-sm text-[#AAA9A3]">
                اختر سمة لفحصها تحت العدسة المكبّرة.
            </p>
            <div className="grid items-center gap-5 sm:grid-cols-[1fr_1.1fr]">
                <div className="relative mx-auto aspect-square w-full max-w-[300px] overflow-hidden rounded-full border border-[#16A6A0]/30 bg-[#050707]">
                    <motion.div
                        className="absolute inset-0"
                        animate={{ scale: f ? 2.1 : 1 }}
                        style={{
                            transformOrigin: f ? `${f.x}% ${f.y}%` : "50% 50%",
                        }}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <Coin
                            spin={false}
                            className="h-full w-full"
                            alt="سطح عملة تحت الفحص"
                        />
                    </motion.div>
                    {!f &&
                        FEATURES.map((ft) => (
                            <span
                                key={ft.id}
                                className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#16A6A0] bg-[#16A6A0]/40"
                                style={{ left: `${ft.x}%`, top: `${ft.y}%` }}
                                aria-hidden="true"
                            />
                        ))}
                    <div
                        className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_40px_10px_rgba(5,7,7,0.9)]"
                        aria-hidden="true"
                    />
                    {f && (
                        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-[#050707]/85 px-3 py-1 text-[11px] text-[#16A6A0]">
                            {`تكبير ×2 — ${f.name}`}
                        </span>
                    )}
                </div>
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                        {FEATURES.map((ft) => (
                            <button
                                key={ft.id}
                                type="button"
                                onClick={() => pick(ft.id)}
                                aria-pressed={active === ft.id}
                                className={cx(
                                    "flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                                    active === ft.id
                                        ? "border-[#16A6A0] bg-[#16A6A0]/10 text-[#E8E2D8]"
                                        : "border-white/10 text-[#AAA9A3] hover:text-[#E8E2D8]",
                                )}
                            >
                                {ft.name}
                                {seen.includes(ft.id) && (
                                    <Check
                                        className="h-3.5 w-3.5 text-[#16A6A0]"
                                        aria-label="تم الفحص"
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                    <AnimatePresence mode="wait">
                        {f && (
                            <motion.p
                                key={f.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="rounded-xl border border-white/10 bg-[#101412] p-3 text-sm leading-relaxed text-[#E8E2D8]"
                            >
                                {f.text}
                            </motion.p>
                        )}
                    </AnimatePresence>
                    {active && (
                        <button
                            type="button"
                            className="text-xs text-[#16A6A0] hover:underline"
                            onClick={() => setActive(null)}
                        >
                            عرض العملة كاملة
                        </button>
                    )}
                </div>
            </div>
            {seen.length === FEATURES.length && (
                <Feedback ok>
                    فحصت السمات الأربع. تذكّر: المظهر يوجّه الملاحظة، لكن تحديد
                    التركيب الدقيق للمعدن أو إثبات الأصالة يحتاج إلى فحص علمي
                    متخصص في مختبرات الترميم.
                </Feedback>
            )}
            <Note tone="gold">
                لا تنظّف العملات التاريخية بالمواد الكيميائية أو الكشط أبدًا؛
                فذلك قد يزيل طبقات تحمل معلومات مهمة ويُتلف القطعة. الترميم مهمة
                المتخصصين فقط.
            </Note>
        </div>
    );
}
