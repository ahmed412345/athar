"use client";

export function Eyebrow({ children }) {
    return (
        <p
            className="flex items-center gap-3 font-sans text-[11px] tracking-[0.35em] text-[#16A6A0]"
            dir="ltr"
        >
            <span className="h-px w-8 bg-[#16A6A0]/60" aria-hidden="true" />
            {children}
            <span className="h-px w-8 bg-[#16A6A0]/60" aria-hidden="true" />
        </p>
    );
}
