"use client";

import { cx } from "@/components/knowledge-worlds/utils/cx";

export function Note({ children, tone = "info" }) {
    return (
        <p
            className={cx(
                "rounded-xl border px-4 py-3 text-xs leading-relaxed",
                tone === "info"
                    ? "border-[#16A6A0]/25 bg-[#16A6A0]/5 text-[#AAA9A3]"
                    : "border-[#C5A06A]/30 bg-[#C5A06A]/5 text-[#E0BD86]",
            )}
        >
            {children}
        </p>
    );
}
