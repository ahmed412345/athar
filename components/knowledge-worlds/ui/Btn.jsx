"use client";

import { cx } from "@/components/knowledge-worlds/utils/cx";

export function Btn({ children, variant = "gold", className, ...props }) {
    const styles = {
        gold: "bg-[#D9BC8E] text-[#080A09] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] hover:bg-[#E4CCA4]",
        turquoise: "bg-[#2D8F8A] text-[#080A09] hover:bg-[#37A29C]",
        ghost: "border border-[rgba(234,228,218,0.16)] text-[#D9BC8E] hover:border-[#C29E68]/50 hover:bg-[#D9BC8E]/10",
        subtle: "border border-[rgba(234,228,218,0.12)] text-[#EAE4DA] hover:border-[#2D8F8A]/60 hover:bg-[#181C1A]",
    };
    return (
        <button
            type="button"
            className={cx(
                "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D8F8A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080A09] disabled:cursor-not-allowed disabled:opacity-40",
                styles[variant],
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}
