"use client";

import { cx } from "@/components/knowledge-worlds/utils/cx";

export function OptionGroup({ label, options, value, onPick, render }) {
    return (
        <fieldset>
            <legend className="mb-2 text-xs text-[#AAA9A3]">{label}</legend>
            <div className="flex flex-wrap gap-1.5">
                {Object.entries(options).map(([k, v]) => (
                    <button
                        key={k}
                        type="button"
                        onClick={() => onPick(k)}
                        aria-pressed={value === k}
                        className={cx(
                            "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                            value === k
                                ? "border-[#16A6A0] bg-[#16A6A0]/15 text-[#E8E2D8]"
                                : "border-white/10 text-[#AAA9A3] hover:text-[#E8E2D8]",
                        )}
                    >
                        {render ? render(k, v) : v}
                    </button>
                ))}
            </div>
        </fieldset>
    );
}
