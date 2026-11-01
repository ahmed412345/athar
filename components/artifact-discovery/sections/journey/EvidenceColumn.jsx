"use client";

import { motion } from "framer-motion";
import { Eye, Lightbulb } from "lucide-react";
import { C } from "@/lib/colors";

export function EvidenceColumn({ title, tone, items }) {
    const color = tone === "observe" ? C.turquoise : C.champagne;
    return (
        <div
            className="flex flex-col gap-2 rounded-xl border p-4"
            style={{ borderColor: `${color}33` }}
        >
            <p
                className="flex items-center gap-2 text-xs font-semibold"
                style={{ color }}
            >
                {tone === "observe" ? (
                    <Eye aria-hidden="true" className="size-3.5" />
                ) : (
                    <Lightbulb aria-hidden="true" className="size-3.5" />
                )}
                {title}
            </p>
            <ul className="flex flex-col gap-2">
                {items.map((t, i) => (
                    <motion.li
                        key={t}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 + i * 0.1 }}
                        className="text-sm leading-7"
                        style={{ color: C.ivory }}
                    >
                        {t}
                    </motion.li>
                ))}
            </ul>
        </div>
    );
}
