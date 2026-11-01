"use client";

import { motion } from "framer-motion";
import { Check, X } from "lucide-react";

import { cx } from "@/components/knowledge-worlds/utils/cx";

export function Feedback({ ok, children }) {
    return (
        <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={cx(
                "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed",
                ok
                    ? "border-[#16A6A0]/50 bg-[#16A6A0]/10 text-[#E8E2D8]"
                    : "border-[#D07A5E]/50 bg-[#D07A5E]/10 text-[#E8E2D8]",
            )}
        >
            <span
                className={cx(
                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                    ok
                        ? "bg-[#16A6A0] text-[#050707]"
                        : "bg-[#D07A5E] text-[#050707]",
                )}
                aria-hidden="true"
            >
                {ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
            </span>
            <div>{children}</div>
        </motion.div>
    );
}
