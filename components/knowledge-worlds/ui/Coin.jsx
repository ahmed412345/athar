"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { useSafeReducedMotion } from "@/components/knowledge-worlds/hooks/useSafeReducedMotion";

const COIN_SRC = "/musemap-coin.png";

export function Coin({ className, spin = true, alt }) {
    const t = useTranslations("KnowledgeWorlds.ui");
    const reduce = useSafeReducedMotion();
    return (
        <div
            className={cx("relative aspect-square", className)}
            style={{ perspective: 900 }}
        >
            <motion.div
                className="relative h-full w-full overflow-hidden rounded-full shadow-[0_20px_48px_-16px_rgba(0,0,0,0.75),inset_0_0_0_1px_rgba(217,188,142,0.2)]"
                animate={
                    spin && !reduce ? { rotateY: [-10, 10, -10] } : undefined
                }
                transition={{
                    duration: 12,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            >
                <img
                    src={COIN_SRC}
                    alt={alt ?? t("coinAlt")}
                    className="absolute left-1/2 top-1/2 h-auto w-[250%] max-w-none -translate-x-1/2 -translate-y-1/2 select-none"
                    draggable={false}
                />
            </motion.div>
        </div>
    );
}
