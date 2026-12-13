"use client";

export function Eyebrow({ children }) {
    return (
        <p
            className="flex items-center gap-3 font-sans text-xs tracking-[0.12em] text-[#2D8F8A]"
            dir="ltr"
        >
            <span className="h-px w-8 bg-[#2D8F8A]/50" aria-hidden="true" />
            {children}
            <span className="h-px w-8 bg-[#2D8F8A]/50" aria-hidden="true" />
        </p>
    );
}
