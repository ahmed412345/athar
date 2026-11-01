"use client";

import { C } from "@/lib/colors";

export function Eyebrow({ children, color = C.turquoise }) {
    return (
        <p
            className="flex items-center gap-3 text-xs font-medium tracking-[0.2em]"
            style={{ color }}
        >
            <span
                aria-hidden="true"
                className="h-px w-8"
                style={{ background: color }}
            />
            {children}
        </p>
    );
}
