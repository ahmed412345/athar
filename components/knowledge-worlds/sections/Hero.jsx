"use client";

import { useRef } from "react";
import { C } from "@/lib/colors";
import { motion, useScroll, useTransform } from "framer-motion";
import { ChevronLeft } from "lucide-react";

import { PAGE_ONE_HREF } from "@/components/knowledge-worlds/constants/pageOneHref";
import { Eyebrow } from "@/components/knowledge-worlds/ui/Eyebrow";
import { RadialDiagram } from "@/components/knowledge-worlds/worlds/RadialDiagram";

export function Hero({ active, onSelect, done }) {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start start", "end start"],
    });
    const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
    return (
        <section
            ref={ref}
            id="worlds"
            className="relative scroll-mt-20 overflow-hidden px-5 pb-16 pt-10 sm:px-8"
        >
            <motion.div
                style={{ y: bgY }}
                className="pointer-events-none absolute inset-0"
                aria-hidden="true"
            >
                <div className="absolute left-1/2 top-[45%] h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(197,160,106,0.12),rgba(22,166,160,0.05)_40%,transparent_70%)]" />
                <div className="mm-motif absolute inset-0 opacity-[0.07]" />
            </motion.div>
            <div className="relative mx-auto max-w-7xl">
                <nav aria-label="مسار التنقل" className="mb-10">
                    <ol className="flex flex-wrap items-center gap-2 text-xs text-[#AAA9A3]">
                        <li>التربية المتحفية</li>
                        <li aria-hidden="true">
                            <ChevronLeft className="h-3 w-3" />
                        </li>
                        <li>
                            <a
                                href={PAGE_ONE_HREF}
                                className="transition hover:text-[#E0BD86]"
                            >
                                رحلة اكتشاف القطعة
                            </a>
                        </li>
                        <li aria-hidden="true">
                            <ChevronLeft className="h-3 w-3" />
                        </li>
                        <li aria-current="page" className="text-[#E0BD86]">
                            عوالم المعرفة
                        </li>
                    </ol>
                </nav>
                <div className="flex flex-col items-center text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <Eyebrow>INTERDISCIPLINARY LEARNING</Eyebrow>
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 1,
                            delay: 0.1,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        className="mt-6 max-w-4xl text-balance font-display text-4xl leading-[1.35] text-transparent sm:text-5xl lg:text-6xl"
                        style={{
                            backgroundImage: `linear-gradient(180deg, ${C.champagne}, ${C.gold} 60%, ${C.bronze})`,
                            WebkitBackgroundClip: "text",
                            backgroundClip: "text",
                        }}
                    >
                        قطعة واحدة... وعوالم متعددة من المعرفة
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.9, delay: 0.25 }}
                        className="mt-6 max-w-2xl text-pretty text-lg leading-loose text-[#E8E2D8]/85"
                    >
                        اكتشف مجالات معرفية كثيرة يمكن أن تصبح العملة جسرًا
                        بينها: من التاريخ والجغرافيا إلى الرياضيات والعلوم
                        والفنون والاقتصاد واللغة.
                    </motion.p>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="mt-3 text-sm text-[#AAA9A3]"
                    >
                        اختر مجالًا معرفيًا لترى كيف يمكن أن تصبح العملة جسرًا
                        يربط بينه وبين مجالات أخرى.
                    </motion.p>
                </div>
                <motion.div
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 1.2,
                        delay: 0.3,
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
                <p className="mt-6 text-center text-xs text-[#AAA9A3]">
                    <span className="text-[#16A6A0]">{`${done.length}/7`}</span>{" "}
                    عوالم أكملت نشاطها
                </p>
            </div>
        </section>
    );
}
