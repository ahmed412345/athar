"use client";

import { useTranslations } from "next-intl";

export function Logo() {
    const t = useTranslations("KnowledgeWorlds.ui");
    return (
        <a
            href="/"
            className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0] rounded-full"
            aria-label={t("logoAria")}
        >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A06A]/60">
                <span className="absolute inset-1 rounded-full border border-[#C5A06A]/30" />
                <span className="h-2 w-2 rotate-45 bg-[#E0BD86]" />
            </span>
            <span className="leading-none" dir="ltr">
                <span className="block font-display text-base tracking-[0.25em] text-[#E0BD86]">
                    MUSEMAP
                </span>
                <span className="block text-[9px] tracking-[0.55em] text-[#AAA9A3]">
                    EGYPT
                </span>
            </span>
        </a>
    );
}
