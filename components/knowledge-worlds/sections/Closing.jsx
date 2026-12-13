"use client";

import { ArrowLeft, ArrowRight, Compass } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Reveal } from "@/components/knowledge-worlds/ui/Reveal";
import { Coin } from "@/components/knowledge-worlds/ui/Coin";
import { Link } from "@/i18n/routing";

export function Closing() {
    const locale = useLocale();
    const isAr = locale === "ar";
    const BackArrow = isAr ? ArrowRight : ArrowLeft;
    const t = useTranslations("KnowledgeWorlds.closing");
    return (
        <section className="relative overflow-hidden border-t border-[rgba(234,228,218,0.09)] px-5 py-28 sm:px-8">
            <Reveal className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
                <div className="w-32">
                    <Coin />
                </div>
                <h2 className="mt-10 text-balance font-display text-3xl font-semibold leading-relaxed text-[#D9BC8E] sm:text-5xl">
                    {t("title")}
                </h2>
                <div className="mt-10 flex flex-wrap justify-center gap-3">
                    <Link
                        href={`/museum-education`}
                        className="inline-flex items-center gap-2 rounded-full bg-[#D9BC8E] px-7 py-3.5 font-medium text-[#080A09] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#E4CCA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D8F8A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080A09]"
                    >
                        <Compass className="h-4 w-4" /> {t("newJourneyBtn")}
                    </Link>
                    <Link
                        href={`/museum-education`}
                        className="inline-flex items-center gap-2 rounded-full border border-[rgba(234,228,218,0.16)] px-7 py-3.5 text-[#D9BC8E] transition-colors duration-200 hover:border-[#C29E68]/50 hover:bg-[#D9BC8E]/10"
                    >
                        <BackArrow className="h-4 w-4" />{" "}
                        {t("backToArtifactBtn")}
                    </Link>
                </div>
            </Reveal>
        </section>
    );
}
