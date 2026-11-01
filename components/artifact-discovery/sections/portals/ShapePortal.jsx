"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { C } from "@/lib/colors";

import { ASSETS } from "@/components/artifact-discovery/constants/assets";
import { DemoBadge } from "@/components/artifact-discovery/ui/DemoBadge";
import { CoinFace } from "@/components/artifact-discovery/coin/CoinFace";

export function ShapePortal() {
    const tabs = [
        {
            id: "front",
            label: "الوجه",
            image: ASSETS.front,
            text: "الوجه الأمامي يحمل عادة الصورة الأهم — هنا صورة جانبية بتاج مشع. اتجاه الصورة وطريقة قص الكتفين من سمات الطراز الفني.",
        },
        {
            id: "reverse",
            label: "الظهر",
            image: ASSETS.reverse,
            text: "الظهر يحمل الرسالة: شخص واقف يحمل ميزانًا وعصا. اختيار الرمز ليس عشوائيًا، بل يعكس قيمة أرادت الجهة المُصدرة إبرازها.",
        },
        {
            id: "edge",
            label: "الحواف",
            image: ASSETS.edge,
            text: "الحافة تكشف أثر الصنع والاستخدام: هل هي منتظمة؟ هل فيها تشققات من الضرب؟ هل تآكلت من كثرة التداول؟",
        },
        {
            id: "relief",
            label: "البروز",
            image: ASSETS.portrait,
            text: "البروز هو ارتفاع التصميم عن سطح العملة. الأجزاء الأعلى تتآكل أولًا، لذلك تبدو أفتح لونًا من التجاويف.",
        },
        {
            id: "text",
            label: "النقوش",
            image: ASSETS.inscription,
            text: "النقوش الكتابية تدور غالبًا مع الإطار. قراءتها تبدأ من نقطة محددة وتحتاج إلى معرفة باللغة والاختصارات المستخدمة.",
        },
    ];
    const [tab, setTab] = useState(tabs[0].id);
    const t = tabs.find((x) => x.id === tab);
    return (
        <div className="flex flex-col gap-5">
            <div
                role="tablist"
                aria-label="عناصر شكل العملة"
                className="flex flex-wrap gap-2"
            >
                {tabs.map((x) => (
                    <button
                        key={x.id}
                        type="button"
                        role="tab"
                        aria-selected={tab === x.id}
                        onClick={() => setTab(x.id)}
                        className="mm-seg rounded-full px-4 py-2 text-xs font-medium"
                    >
                        {x.label}
                    </button>
                ))}
            </div>
            <AnimatePresence mode="wait">
                <motion.div
                    key={t.id}
                    role="tabpanel"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="grid items-center gap-5 sm:grid-cols-[200px_1fr]"
                >
                    <div
                        className="relative mx-auto aspect-square w-48 overflow-hidden rounded-full"
                        style={{ boxShadow: `0 0 0 1px ${C.gold}44` }}
                    >
                        {t.id === "front" || t.id === "reverse" ? (
                            <CoinFace
                                src={t.image}
                                alt={`العملة التوضيحية — ${t.label}`}
                                sizes="200px"
                            />
                        ) : (
                            <Image
                                src={t.image}
                                alt={`لقطة مقرّبة — ${t.label}`}
                                fill
                                sizes="200px"
                                className="object-cover"
                            />
                        )}
                    </div>
                    <p className="leading-8" style={{ color: C.ivory }}>
                        {t.text}
                    </p>
                </motion.div>
            </AnimatePresence>
            <DemoBadge className="self-start" />
        </div>
    );
}
