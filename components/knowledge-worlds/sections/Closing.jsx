"use client";

import { ArrowRight, Sparkles } from "lucide-react";

import { PAGE_ONE_HREF } from "@/components/knowledge-worlds/constants/pageOneHref";
import { Reveal } from "@/components/knowledge-worlds/ui/Reveal";
import { Coin } from "@/components/knowledge-worlds/ui/Coin";

export function Closing() {
    return (
        <section className="relative overflow-hidden px-5 py-28 sm:px-8">
            <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(197,160,106,0.14),transparent_60%)]"
                aria-hidden="true"
            />
            <Reveal className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
                <div className="w-32">
                    <Coin />
                </div>
                <h2 className="mt-10 text-balance font-display text-3xl leading-relaxed text-[#E0BD86] sm:text-5xl">
                    اكتشفت عوالم المعرفة... حان وقت اكتشاف قطعة جديدة.
                </h2>
                <div className="mt-10 flex flex-wrap justify-center gap-3">
                    <a
                        href={PAGE_ONE_HREF}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#E0BD86] to-[#C5A06A] px-7 py-3.5 font-medium text-[#050707] shadow-[0_10px_40px_-10px_rgba(197,160,106,0.7)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050707]"
                    >
                        <Sparkles className="h-4 w-4" /> ابدأ رحلة اكتشاف جديدة
                    </a>
                    <a
                        href={PAGE_ONE_HREF}
                        className="inline-flex items-center gap-2 rounded-full border border-[#C5A06A]/40 px-7 py-3.5 text-[#E0BD86] transition hover:bg-[#C5A06A]/10"
                    >
                        <ArrowRight className="h-4 w-4" /> العودة إلى رحلة
                        اكتشاف القطعة
                    </a>
                </div>
            </Reveal>
        </section>
    );
}
