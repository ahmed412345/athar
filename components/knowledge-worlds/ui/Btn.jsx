"use client";

import { cx } from "@/components/knowledge-worlds/utils/cx";

export function Btn({ children, variant = "gold", className, ...props }) {
    const styles = {
        gold: "bg-gradient-to-b from-[#E0BD86] to-[#C5A06A] text-[#050707] hover:brightness-110 shadow-[0_8px_30px_-10px_rgba(197,160,106,0.6)]",
        turquoise: "bg-[#16A6A0] text-[#050707] hover:brightness-110",
        ghost: "border border-[#C5A06A]/40 text-[#E0BD86] hover:bg-[#C5A06A]/10",
        subtle: "border border-white/10 text-[#E8E2D8] hover:border-[#16A6A0]/60 hover:text-white",
    };
    return (
        <button
            type="button"
            className={cx(
                "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050707] disabled:cursor-not-allowed disabled:opacity-40",
                styles[variant],
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}
