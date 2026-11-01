"use client";

import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Eye, Hand, Network } from "lucide-react";
import { C } from "@/lib/colors";

import { EASE } from "@/components/artifact-discovery/constants/ease";
import { Reveal } from "@/components/artifact-discovery/ui/Reveal";
import { Eyebrow } from "@/components/artifact-discovery/ui/Eyebrow";

const PRINCIPLE_ICONS = [Eye, Network, Hand];

export function EducationPrinciples() {
    const t = useTranslations("ArtifactDiscovery.principles");
    const isAr = useLocale() === "ar";
    return (
        <section
            id="education"
            aria-labelledby="edu-title"
            className="relative scroll-mt-16 py-24 lg:py-32"
        >
            <div className="mx-auto max-w-6xl px-5 lg:px-10">
                <Reveal className="mx-auto flex max-w-2xl flex-col items-center gap-5 text-center">
                    <Eyebrow>{t("eyebrow")}</Eyebrow>
                    <h2
                        id="edu-title"
                        className="mm-display text-balance text-3xl sm:text-4xl lg:text-5xl"
                        style={{ color: C.champagne }}
                    >
                        {t("title")}
                    </h2>
                    <p
                        className="text-pretty leading-8"
                        style={{ color: C.gray }}
                    >
                        {t("lead")}
                    </p>
                </Reveal>

                <ol className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-6">
                    <motion.span
                        aria-hidden="true"
                        className={`absolute inset-x-[16%] top-8 hidden h-px md:block ${
                            isAr ? "origin-right" : "origin-left"
                        }`}
                        style={{
                            background: `linear-gradient(to ${isAr ? "left" : "right"}, ${C.gold}00, ${C.gold}88, ${C.turquoise}88, ${C.gold}00)`,
                        }}
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, amount: 0.5 }}
                        transition={{ duration: 1.6, ease: EASE }}
                    />
                    {PRINCIPLE_ICONS.map((Icon, i) => (
                        <Reveal
                            key={i}
                            delay={0.2 + i * 0.18}
                            className="relative flex flex-col items-center gap-4 text-center"
                        >
                            <span
                                className="relative grid size-16 place-items-center rounded-full border"
                                style={{
                                    borderColor: `${C.gold}55`,
                                    background: C.charcoal,
                                }}
                            >
                                <Icon
                                    aria-hidden="true"
                                    className="size-6"
                                    style={{ color: C.champagne }}
                                />
                                <span
                                    className="absolute -top-1 -inset-e-1 grid size-6 place-items-center rounded-full text-[10px] font-semibold"
                                    style={{
                                        background: C.turquoise,
                                        color: C.black,
                                    }}
                                >
                                    {i + 1}
                                </span>
                            </span>
                            <h3
                                className="mm-display text-2xl"
                                style={{ color: C.ivory }}
                            >
                                {t(`items.${i}.title`)}
                            </h3>
                            <p
                                className="max-w-xs text-sm leading-7"
                                style={{ color: C.gray }}
                            >
                                {t(`items.${i}.text`)}
                            </p>
                        </Reveal>
                    ))}
                </ol>
            </div>
        </section>
    );
}
