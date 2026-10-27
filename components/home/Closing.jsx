"use client";
import { useScroll, useTransform, motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { useRef } from "react";
import { C } from "@/lib/colors";

export function Closing({ Reveal, Eyebrow, GoldButton }) {
    const t = useTranslations("Closing");
    const lang = useLocale();
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end end"],
    });
    const scale = useTransform(scrollYProgress, [0, 1], [1.25, 1]);
    const op = useTransform(scrollYProgress, [0, 0.6], [0.25, 1]);
    return (
        <section
            ref={ref}
            className="relative isolate flex min-h-svh items-end overflow-hidden"
            aria-labelledby="closing-title"
        >
            <motion.img
                style={{ scale, opacity: op }}
                src="/musemap/closing.png"
                alt="The colossal facade of Abu Simbel illuminated in gold at night"
                className="absolute inset-0 -z-10 h-full w-full object-cover object-top"
            />
            <div
                className="absolute inset-0 -z-10"
                style={{
                    background: `linear-gradient(to bottom, ${C.black} 0%, transparent 25%, rgba(5,7,7,0.4) 55%, ${C.black} 92%)`,
                }}
            />
            <div className="mx-auto w-full max-w-360 px-5 pb-24 md:px-10 md:pb-32">
                <Reveal>
                    <Eyebrow>MuseMap Egypt</Eyebrow>
                </Reveal>
                <h2
                    id="closing-title"
                    className="mm-serif mt-6 text-5xl leading-[0.95] md:text-8xl"
                >
                    <Reveal delay={0.1}>
                        <span className="block mb-8" style={{ color: C.ivory }}>
                            {t("closingA")}
                        </span>
                    </Reveal>
                    <Reveal delay={0.2}>
                        <span
                            className={`block ${lang === "en" ? "italic" : ""}`}
                            style={{ color: C.champagne }}
                        >
                            {t("closingB")}
                        </span>
                    </Reveal>
                </h2>
                <Reveal delay={0.3}>
                    <p
                        className="mt-8 max-w-lg text-pretty leading-relaxed"
                        style={{ color: C.ivory }}
                    >
                        MuseMap Egypt connects people with the museums and
                        monuments that hold humanity’s oldest stories — so every
                        visitor, student and researcher can find their way in.
                    </p>
                </Reveal>
                <Reveal delay={0.4} className="mt-10 flex flex-wrap gap-3">
                    <GoldButton href="#museums">
                        Explore Egypt’s Museums
                    </GoldButton>
                    <GoldButton href="#knowledge" variant="ghost">
                        Discover MuseMap
                    </GoldButton>
                </Reveal>
            </div>
        </section>
    );
}
