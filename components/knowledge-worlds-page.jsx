"use client";

import { useState } from "react";
import { Reem_Kufi, IBM_Plex_Sans_Arabic } from "next/font/google";
import { MotionConfig } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { WORLDS } from "@/components/knowledge-worlds/constants/worlds";
import { WorldStage } from "@/components/knowledge-worlds/worlds/WorldStage";
import { LanguageSection } from "@/components/knowledge-worlds/sections/LanguageSection";
import { Workshop } from "@/components/knowledge-worlds/sections/workshop/Workshop";
import { Quiz } from "@/components/knowledge-worlds/sections/Quiz";
import { Hero } from "@/components/knowledge-worlds/sections/Hero";
import { Closing } from "@/components/knowledge-worlds/sections/Closing";

const display = Reem_Kufi({
    subsets: ["arabic", "latin"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-display",
});

const body = IBM_Plex_Sans_Arabic({
    subsets: ["arabic", "latin"],
    weight: ["300", "400", "500", "600"],
    variable: "--font-body",
});

export default function KnowledgeWorldsPage() {
    const locale = useLocale();
    const isAr = locale === "ar";
    const t = useTranslations("KnowledgeWorlds");
    const [active, setActive] = useState("history");
    const [done, setDone] = useState([]);
    const select = (id) => {
        setActive(id);
        if (typeof window !== "undefined" && window.innerWidth < 768) {
            requestAnimationFrame(() =>
                document
                    .getElementById("world-panel")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" }),
            );
        }
    };
    const markDone = (id) => setDone((d) => (d.includes(id) ? d : [...d, id]));

    return (
        <MotionConfig reducedMotion="user">
            <div
                dir={isAr ? "rtl" : "ltr"}
                lang={locale}
                className={cx(
                    display.variable,
                    body.variable,
                    "mm-root min-h-screen bg-[#050707] text-[#E8E2D8] antialiased",
                )}
            >
                <style
                    // Injected as raw HTML so server & client markup are byte-identical
                    // (avoids hydration mismatches caused by escaping of quotes in CSS text).
                    dangerouslySetInnerHTML={{
                        __html: `
          .mm-root { font-family: var(--font-body), system-ui, sans-serif; }
          .mm-root .font-display { font-family: var(--font-display), serif; }
          .mm-dash { animation: mm-dash 3s linear infinite; }
          @keyframes mm-dash { to { stroke-dashoffset: -9; } }
          .mm-orbit { transform-origin: 50px 50px; animation: mm-spin 80s linear infinite; }
          @keyframes mm-spin { to { transform: rotate(360deg); } }
          .mm-glint { background: linear-gradient(115deg, transparent 30%, rgba(255,236,200,0.22) 45%, transparent 60%); background-size: 250% 100%; animation: mm-glint 7s ease-in-out infinite; mix-blend-mode: screen; }
          @keyframes mm-glint { 0%, 100% { background-position: 120% 0; } 50% { background-position: -20% 0; } }
          .mm-motif { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cg fill='none' stroke='%23C5A06A' stroke-width='0.6'%3E%3Cpath d='M40 0L80 40L40 80L0 40Z'/%3E%3Cpath d='M40 14L66 40L40 66L14 40Z'/%3E%3Ccircle cx='40' cy='40' r='4'/%3E%3C/g%3E%3C/svg%3E"); mask-image: radial-gradient(circle at center, black, transparent 70%); }
          .mm-root ::selection { background: rgba(22,166,160,0.35); }
          @media (prefers-reduced-motion: reduce) {
            .mm-dash, .mm-orbit, .mm-glint { animation: none !important; }
            .mm-root .animate-ping { animation: none !important; }
          }
        `,
                    }}
                />
                <a
                    href="#world-panel"
                    className="sr-only focus:not-sr-only focus:fixed focus:inset-e-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#16A6A0] focus:px-4 focus:py-2 focus:text-[#050707]"
                >
                    {t("page.skipToWorld")}
                </a>
                <main>
                    <Hero active={active} onSelect={select} done={done} />
                    <section
                        aria-label={t("page.selectedWorldAria")}
                        className="px-5 pb-12 sm:px-8"
                    >
                        <div className="mx-auto max-w-7xl">
                            <WorldStage
                                worldId={active}
                                onDone={markDone}
                                done={done}
                            />
                            <div className="mt-6 flex flex-wrap justify-center gap-2">
                                {WORLDS.map((w, i) => (
                                    <button
                                        key={w.id}
                                        type="button"
                                        onClick={() => setActive(w.id)}
                                        aria-label={t("page.goToWorldAria", {
                                            name: t(`worlds.${w.id}.name`),
                                        })}
                                        className={cx(
                                            "h-1.5 rounded-full transition-all duration-500",
                                            w.id === active
                                                ? "w-10 bg-[#E0BD86]"
                                                : done.includes(w.id)
                                                  ? "w-4 bg-[#16A6A0]"
                                                  : "w-4 bg-white/15 hover:bg-white/30",
                                        )}
                                    >
                                        <span className="sr-only">{i + 1}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </section>
                    <LanguageSection />
                    <Workshop />
                    <Quiz />
                    <Closing />
                </main>
            </div>
        </MotionConfig>
    );
}
