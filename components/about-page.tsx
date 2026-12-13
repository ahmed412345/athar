"use client";

import { motion } from "framer-motion";
import { ArrowRight, ExternalLink, GraduationCap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";
import { Link } from "@/i18n/routing";
import { C } from "@/lib/colors";
import { CREDIT } from "@/lib/credits";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fade = (delay = 0) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: EASE },
});

interface TeamMember {
    id: string;
    name: string;
    photo?: string;
    Marker?: string;
}

interface Supervisor {
    id: string;
    prefix?: string;
    name: string;
    role?: string;
}

function Avatar({ src, name }: { src?: string; name: string }) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full border text-sm font-medium"
                style={{
                    background: C.raised,
                    borderColor: C.hairline,
                    color: C.champagne,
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
            alt={name}
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-11 w-11 shrink-0 rounded-full border object-cover"
            style={{ borderColor: C.hairline }}
        />
    );
}

export default function AboutPageClient() {
    const t = useTranslations("About");
    const locale = useLocale();
    const isAr = locale === "ar";

    const members = t.raw("members") as TeamMember[];
    const supervisors = t.raw("supervisors.list") as Supervisor[];
    const skills = t.raw("dev.skills") as string[];

    return (
        <main
            className="relative isolate min-h-svh overflow-hidden px-5 pb-24 pt-28 md:px-10"
            style={{ background: C.black, color: C.ivory }}
        >
            <div className="mx-auto max-w-4xl">
                <motion.div {...fade(0)}>
                    <p
                        className={`text-[11px] font-medium uppercase ${
                            isAr ? "tracking-normal" : "tracking-[0.12em]"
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

                <motion.section {...fade(0.1)} className="mt-14">
                    <div className="flex items-center gap-4">
                        <span
                            className="h-px flex-1"
                            style={{
                                background: "rgba(234, 228, 218, 0.12)",
                            }}
                            aria-hidden="true"
                        />
                        <h2
                            className={`flex items-center gap-2 text-xs font-medium uppercase ${
                                isAr ? "tracking-normal" : "tracking-[0.12em]"
                            }`}
                            style={{ color: C.champagne }}
                        >
                            <GraduationCap
                                className="h-4 w-4"
                                strokeWidth={1.5}
                                style={{ color: C.gold }}
                                aria-hidden="true"
                            />
                            {t("supervisors.title")}
                        </h2>
                        <span
                            className="h-px flex-1"
                            style={{
                                background: "rgba(234, 228, 218, 0.12)",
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
                                className="rounded-2xl border p-6 text-center transition-colors duration-200 hover:border-[#C29E68]/40"
                                style={{
                                    borderColor: C.hairline,
                                    background: C.charcoal,
                                }}
                            >
                                <span
                                    className="mm-serif text-sm"
                                    style={{ color: C.gold }}
                                >
                                    {s.prefix}
                                </span>

                                <h3 className="mm-serif mt-1 text-xl leading-snug sm:text-2xl">
                                    {s.name}
                                </h3>

                                <div
                                    className="mx-auto mt-4 flex items-center justify-center gap-2"
                                    aria-hidden="true"
                                >
                                    <span
                                        className="h-px w-8"
                                        style={{
                                            background:
                                                "rgba(234, 228, 218, 0.12)",
                                        }}
                                    />
                                    <span
                                        className="h-1.5 w-1.5 rotate-45"
                                        style={{ background: C.gold }}
                                    />
                                    <span
                                        className="h-px w-8"
                                        style={{
                                            background:
                                                "rgba(234, 228, 218, 0.12)",
                                        }}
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

                <motion.section {...fade(0.15)} className="mt-14">
                    <h2
                        className={`text-xs font-medium uppercase ${
                            isAr ? "tracking-normal" : "tracking-[0.12em]"
                        }`}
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
                                className="flex items-center gap-3 rounded-2xl border p-3 pe-5 transition-colors duration-200 hover:border-[#C29E68]/40"
                                style={{
                                    borderColor: C.hairline,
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

                <motion.section
                    {...fade(0.3)}
                    className="mt-14 rounded-2xl border p-6 md:p-8"
                    style={{
                        borderColor: C.hairline,
                        background: C.charcoal,
                    }}
                >
                    <p
                        className={`flex items-center gap-2 text-[11px] font-medium uppercase ${
                            isAr ? "tracking-normal" : "tracking-[0.12em]"
                        }`}
                        style={{ color: C.turquoise }}
                    >
                        <span
                            className="h-1.5 w-1.5 rounded-full"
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
                                className="rounded-lg border px-3 py-1 text-xs"
                                style={{
                                    borderColor: C.hairline,
                                    background: C.raised,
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
                        className="mt-7 inline-flex items-center gap-3 rounded-lg bg-[#D9BC8E] px-6 py-3 text-sm font-medium text-[#080A09] transition-colors duration-200 hover:bg-[#C29E68] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9BC8E]"
                    >
                        {t("dev.cta")}
                        <ExternalLink
                            className="h-4 w-4"
                            strokeWidth={1.5}
                            aria-hidden="true"
                        />
                    </a>
                </motion.section>

                <motion.div {...fade(0.4)} className="mt-10">
                    <Link
                        href="/"
                        className="group inline-flex items-center gap-2 text-sm transition-colors duration-200 hover:text-[#D9BC8E]"
                        style={{ color: C.gray }}
                    >
                        <ArrowRight
                            className="h-4 w-4 rotate-180 transition-transform duration-200 group-hover:-translate-x-1 rtl:rotate-0 rtl:group-hover:translate-x-1"
                            strokeWidth={1.5}
                            aria-hidden="true"
                        />
                        {t("back")}
                    </Link>
                </motion.div>
            </div>
        </main>
    );
}
