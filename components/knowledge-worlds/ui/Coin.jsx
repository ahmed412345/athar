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
        <motion.div
            className={cx("relative aspect-square", className)}
            style={{ perspective: 900 }}
            animate={spin && !reduce ? { y: [0, -8, 0] } : undefined}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
            <motion.div
                className="relative h-full w-full overflow-hidden rounded-full shadow-[0_30px_80px_-20px_rgba(197,160,106,0.55),inset_0_0_0_2px_rgba(224,189,134,0.25)]"
                animate={
                    spin && !reduce ? { rotateY: [-14, 14, -14] } : undefined
                }
                transition={{
                    duration: 10,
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
                <div
                    className="mm-glint pointer-events-none absolute inset-0 rounded-full"
                    aria-hidden="true"
                />
            </motion.div>
        </motion.div>
    );
}
