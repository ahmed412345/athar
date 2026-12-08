"use client";

import dynamic from "next/dynamic";
import { Compass } from "lucide-react";

const AthariExperience = dynamic(() => import("./AthariExperience"), {
    ssr: false,
    loading: () => (
        <div
            dir="rtl"
            className="flex h-dvh w-full flex-col items-center justify-center gap-4 bg-[#050707] pt-16 text-[#E8E2D8] md:pt-20"
            role="status"
            aria-live="polite"
        >
            <div className="flex size-14 items-center justify-center rounded-full border border-[#C5A06A]/35 bg-[#C5A06A]/10">
                <Compass
                    className="size-7 animate-spin text-[#E0BD86] [animation-duration:3s]"
                    strokeWidth={1.5}
                />
            </div>
            <p className="font-serif text-2xl text-[#E0BD86]">أثري 3D</p>
            <p className="text-xs text-[#AAA9A3]">
                جاري تحميل الجولة ثلاثية الأبعاد…
            </p>
        </div>
    ),
});

export default function AthariLoader({ locale }: { locale: string }) {
    return <AthariExperience locale={locale} />;
}
