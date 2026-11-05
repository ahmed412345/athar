"use client";

import { motion } from "framer-motion";
import { ArrowRight, ExternalLink, GraduationCap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { C } from "@/lib/colors";
import { CREDIT } from "@/lib/credits";
import { useState } from "react";
import Image from "next/image";

const EASE = [0.22, 1, 0.36, 1];

const fade = (delay = 0) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: EASE },
});

function Avatar({ src, name }) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-base font-semibold"
                style={{
                    background: `linear-gradient(135deg, ${C.champagne}, ${C.gold})`,
                    color: C.black,
                }}
                aria-hidden="true"
            >
                {name.charAt(0)}
            </span>
        );
    }

    return (
        <img
            src={src}
            alt=""
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-11 w-11 shrink-0 rounded-full border object-cover"
            style={{ borderColor: `${C.gold}88` }}
        />
    );
}

export default function AboutPage() {
    const t = useTranslations("About");
    const locale = useLocale();
    const isAr = locale === "ar";

    const members = t.raw("members");
    const supervisors = t.raw("supervisors.list");
    const skills = t.raw("dev.skills");

    return (
        <main
            className="relative isolate min-h-svh overflow-hidden px-5 pb-24 pt-32 md:px-10"
            style={{ background: C.black, color: C.ivory }}
        >
            {/* glow خفيف في الخلفية */}
            <div
                className="pointer-events-none absolute inset-0 -z-10"
                aria-hidden="true"
                style={{
                    background:
                        "radial-gradient(50% 50% at 75% 15%, rgba(197,160,106,0.14), transparent 70%), radial-gradient(40% 40% at 10% 90%, rgba(22,166,160,0.08), transparent 70%)",
                }}
            />

            <div className="mx-auto max-w-4xl">
                {/* العنوان */}
                <motion.div {...fade(0)}>
                    <p
                        className={`text-[11px] font-medium uppercase ${
                            isAr ? "tracking-normal" : "tracking-[0.42em]"
                        }`}
                        style={{ color: C.gold }}
                    >
                        {t("eyebrow")}
                    </p>
                    <h1 className="mm-serif mt-5 text-4xl leading-tight sm:text-5xl">
                        {t("title")}{" "}
                        <span style={{ color: C.gold }}>{t("titleGold")}</span>
                    </h1>
                    <p
                        className="mt-5 max-w-2xl text-[15px] leading-relaxed"
                        style={{ color: C.gray }}
                    >
                        {t("intro")}
                    </p>
                </motion.div>
                {/* تحت إشراف */}
                <motion.section {...fade(0.1)} className="mt-14">
                    {/* عنوان بزخرفة */}
                    <div className="flex items-center gap-4">
                        <span
                            className="h-px flex-1"
                            style={{
                                background: `linear-gradient(to ${isAr ? "left" : "right"}, transparent, ${C.gold}99)`,
                            }}
                            aria-hidden="true"
                        />
                        <h2
                            className={`flex items-center gap-2 text-xs font-semibold uppercase ${
                                isAr ? "tracking-normal" : "tracking-[0.3em]"
                            }`}
                            style={{ color: C.champagne }}
                        >
                            <GraduationCap
                                className="h-4 w-4"
                                style={{ color: C.gold }}
                                aria-hidden="true"
                            />
                            {t("supervisors.title")}
                        </h2>
                        <span
                            className="h-px flex-1"
                            style={{
                                background: `linear-gradient(to ${isAr ? "right" : "left"}, transparent, ${C.gold}99)`,
                            }}
                            aria-hidden="true"
                        />
                    </div>

                    <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {supervisors.map((s, i) => (
                            <motion.li
                                key={s.id}
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.6,
                                    delay: 0.25 + i * 0.12,
                                    ease: EASE,
                                }}
                                className="group relative overflow-hidden rounded-3xl border p-6 text-center transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_20px_50px_-20px_rgba(224,189,134,0.45)]"
                                style={{
                                    borderColor: `${C.gold}55`,
                                    background:
                                        "linear-gradient(160deg, rgba(197,160,106,0.10), rgba(16,20,18,0.9) 55%)",
                                }}
                            >
                                {/* خط ذهبي علوي */}
                                <span
                                    className="absolute inset-x-10 top-0 h-px"
                                    style={{
                                        background: `linear-gradient(90deg, transparent, ${C.champagne}, transparent)`,
                                    }}
                                    aria-hidden="true"
                                />

                                {/* حرف اللقب */}
                                <span
                                    className="mm-serif text-sm"
                                    style={{ color: C.gold }}
                                >
                                    {s.prefix}
                                </span>

                                <h3 className="mm-serif mt-1 text-xl leading-snug sm:text-2xl">
                                    {s.name}
                                </h3>

                                {/* فاصل ماسة */}
                                <div
                                    className="mx-auto mt-4 flex items-center justify-center gap-2"
                                    aria-hidden="true"
                                >
                                    <span
                                        className="h-px w-8"
                                        style={{ background: `${C.gold}88` }}
                                    />
                                    <span
                                        className="h-1.5 w-1.5 rotate-45"
                                        style={{ background: C.gold }}
                                    />
                                    <span
                                        className="h-px w-8"
                                        style={{ background: `${C.gold}88` }}
                                    />
                                </div>

                                {s.role && (
                                    <p
                                        className="mt-3 text-xs"
                                        style={{ color: C.gray }}
                                    >
                                        {s.role}
                                    </p>
                                )}
                            </motion.li>
                        ))}
                    </ul>
                </motion.section>

                {/* الفريق */}
                <motion.section {...fade(0.15)} className="mt-14">
                    <h2
                        className="text-xs font-semibold uppercase tracking-[0.2em]"
                        style={{ color: C.champagne }}
                    >
                        {t("teamTitle")}
                    </h2>
                    <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {members.map((m, i) => (
                            <motion.li
                                key={m.id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.5,
                                    delay: 0.5 + i * 0.06,
                                    ease: EASE,
                                }}
                                className="flex items-center gap-3 rounded-2xl border p-3 pe-5 transition-colors duration-300 hover:border-[#C5A06A]"
                                style={{
                                    borderColor: `${C.bronze}66`,
                                    background: C.charcoal,
                                }}
                            >
                                <Avatar src={m.photo} name={m.name} />
                                <span className="text-sm">{m.name}</span>
                                {m.Marker && (
                                    <Image
                                        alt=""
                                        width={20}
                                        height={20}
                                        className="h-5 w-5 shrink-0 object-contain"
                                        src={m.Marker}
                                    />
                                )}
                            </motion.li>
                        ))}
                    </ul>
                </motion.section>

                {/* دعاية المطوّر */}
                <motion.section
                    {...fade(0.3)}
                    className="mt-14 rounded-3xl border p-7 md:p-9"
                    style={{
                        borderColor: `${C.gold}55`,
                        background:
                            "linear-gradient(160deg, rgba(16,20,18,0.9), rgba(5,7,7,0.6))",
                    }}
                >
                    <p
                        className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em]"
                        style={{ color: C.turquoise }}
                    >
                        <span
                            className="h-1.5 w-1.5 animate-pulse rounded-full"
                            style={{ background: C.turquoise }}
                        />
                        {t("dev.label")}
                    </p>

                    <h3 className="mm-serif mt-4 text-3xl">{t("dev.name")}</h3>
                    <p className="mt-1 text-sm" style={{ color: C.gold }}>
                        {t("dev.role")}
                    </p>
                    <p
                        className="mt-4 max-w-2xl text-[15px] leading-relaxed"
                        style={{ color: C.gray }}
                    >
                        {t("dev.bio")}
                    </p>

                    <ul className="mt-5 flex flex-wrap gap-2">
                        {skills.map((s) => (
                            <li
                                key={s}
                                className="rounded-full border px-3 py-1 text-xs"
                                style={{
                                    borderColor: `${C.bronze}88`,
                                    color: C.ivory,
                                }}
                            >
                                {s}
                            </li>
                        ))}
                    </ul>

                    <a
                        href={CREDIT.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group mt-7 inline-flex items-center gap-3 rounded-full px-6 py-3.5 text-sm font-medium transition-all duration-500 hover:shadow-[0_10px_40px_-10px_rgba(224,189,134,0.6)]"
                        style={{
                            background: `linear-gradient(135deg, ${C.champagne}, ${C.gold} 55%, #9c7a48)`,
                            color: C.black,
                        }}
                    >
                        {t("dev.cta")}
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                </motion.section>

                <motion.div {...fade(0.4)} className="mt-10">
                    <Link
                        href="/"
                        className="group inline-flex items-center gap-2 text-sm transition-colors hover:text-[#E0BD86]"
                        style={{ color: C.gray }}
                    >
                        <ArrowRight
                            className="h-4 w-4 rotate-180 transition-transform group-hover:-translate-x-1 rtl:rotate-0 rtl:group-hover:translate-x-1"
                            aria-hidden="true"
                        />
                        {t("back")}
                    </Link>
                </motion.div>
            </div>
        </main>
    );
}
