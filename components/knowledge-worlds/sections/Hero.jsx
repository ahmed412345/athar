"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

import { Eyebrow } from "@/components/knowledge-worlds/ui/Eyebrow";
import { RadialDiagram } from "@/components/knowledge-worlds/worlds/RadialDiagram";

export function Hero({ active, onSelect, done }) {
    const t = useTranslations("KnowledgeWorlds.hero");
    return (
        <section
            id="worlds"
            className="relative scroll-mt-20 overflow-hidden px-5 pb-16 pt-10 sm:px-8"
        >
            <div className=" h-30"></div>
            <div
                className="pointer-events-none absolute inset-0"
                aria-hidden="true"
            >
                <div className="mm-motif absolute inset-0 opacity-[0.04]" />
            </div>
            <div className="relative mx-auto max-w-7xl">
                <div className="flex flex-col items-center text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <Eyebrow>{t("eyebrow")}</Eyebrow>
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 0.8,
                            delay: 0.1,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        className="mt-6 max-w-4xl text-balance font-display text-4xl font-semibold leading-[1.35] text-[#EAE4DA] sm:text-5xl lg:text-6xl"
                    >
                        {t("title")}
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.2 }}
                        className="mt-6 max-w-2xl text-pretty text-lg leading-loose text-[#EAE4DA]/80"
                    >
                        {t("lead")}
                    </motion.p>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="mt-3 text-sm text-[#9E9B94]"
                    >
                        {t("prompt")}
                    </motion.p>
                </div>
                <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.9,
                        delay: 0.25,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                    className="mt-10 md:mt-4"
                >
                    <RadialDiagram
                        active={active}
                        onSelect={onSelect}
                        done={done}
                    />
                </motion.div>
                <p className="mt-6 text-center text-xs text-[#9E9B94]">
                    <span className="text-[#2D8F8A]">{`${done.length}/7`}</span>{" "}
                    {t("completedWorlds")}
                </p>
            </div>
        </section>
    );
}
