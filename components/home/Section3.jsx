"use client";
import { ArrowUpRight, MapPin } from "lucide-react";
import { useState } from "react";

import {
    AnimatePresence,
    motion,
    useReducedMotion,
    useSpring,
} from "framer-motion";

function TiltCard({ children, className = "" }) {
    const reduce = useReducedMotion();
    const rx = useSpring(0, { stiffness: 120, damping: 14 });
    const ry = useSpring(0, { stiffness: 120, damping: 14 });
    return (
        <motion.div
            className={className}
            style={{ rotateX: rx, rotateY: ry, transformPerspective: 1200 }}
            onMouseMove={e => {
                if (reduce) return;
                const r = e.currentTarget.getBoundingClientRect();
                ry.set(((e.clientX - r.left) / r.width - 0.5) * 6);
                rx.set(-((e.clientY - r.top) / r.height - 0.5) * 6);
            }}
            onMouseLeave={() => {
                rx.set(0);
                ry.set(0);
            }}
        >
            {children}
        </motion.div>
    );
}

export function GallerySection({
    onDiscover,
    ARTIFACTS,
    DESTINATIONS,
    SectionTitle,
    Reveal,
    C,
    GoldButton,
    GoldRule,
    t,
}) {
    return (
        <section
            id="museums"
            className="relative scroll-mt-20 py-28 md:py-36"
            aria-labelledby="gallery-title"
        >
            <div className="mx-auto max-w-360 px-5 md:px-10">
                <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-7">
                        <SectionTitle
                            id="gallery-title"
                            eyebrow={t.section3.eyebrow}
                            title={t.section3.title}
                            gold={t.section3.gold}
                        />
                    </div>
                    <Reveal delay={0.15} className="lg:col-span-5">
                        <p
                            className="text-pretty leading-relaxed"
                            style={{ color: C.gray }}
                        >
                            {t.section3.lead}
                        </p>
                    </Reveal>
                </div>

                <div className="mt-16 grid gap-5 lg:grid-cols-12">
                    <Reveal className="lg:col-span-8">
                        <TiltCard className="group relative h-130 overflow-hidden rounded-[28px] lg:h-175">
                            <img
                                src={"/musemap/gem.png"}
                                alt="Illustrative interior of the Grand Egyptian Museum with a colossal statue in the atrium"
                                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[2s] group-hover:scale-105"
                            />
                            <div
                                className="absolute inset-0"
                                style={{
                                    background:
                                        "linear-gradient(to top, rgba(5,7,7,0.97) 8%, rgba(5,7,7,0.3) 55%, rgba(5,7,7,0.1))",
                                }}
                            />
                            <div
                                className="absolute inset-0 rounded-[28px] border"
                                style={{ borderColor: `${C.bronze}66` }}
                            />
                            <div className="absolute inset-x-0 bottom-0 p-7 md:p-12">
                                <p
                                    className="text-[11px] uppercase tracking-[0.3em]"
                                    style={{ color: C.turquoise }}
                                >
                                    {t.section3.category}
                                </p>
                                <h3
                                    className="mm-serif mt-4 max-w-xl text-5xl leading-[0.95] md:text-7xl"
                                    style={{ color: C.ivory }}
                                >
                                    {t.section3.titlePart1}{" "}
                                    <em style={{ color: C.champagne }}>
                                        {t.section3.titleEmphasized}
                                    </em>{" "}
                                    {t.section3.titlePart2}
                                </h3>
                                <p
                                    className="mt-5 max-w-lg text-sm leading-relaxed opacity-80 transition-opacity duration-700 group-hover:opacity-100"
                                    style={{ color: C.gray }}
                                >
                                    {t.section3.description1}
                                </p>
                                <div className="mt-6 flex flex-wrap items-center gap-5">
                                    <GoldButton
                                        onClick={() => onDiscover("gem")}
                                    >
                                        {t.section3.buttonText}
                                    </GoldButton>
                                    <span
                                        className="text-xs"
                                        style={{ color: C.gray }}
                                    >
                                        {t.section3.tags}
                                    </span>
                                </div>
                            </div>
                        </TiltCard>
                    </Reveal>

                    <div className="grid gap-5 lg:col-span-4">
                        <>
                            {/* Card 02 - Tahrir Museum */}
                            <Reveal delay={0.1}>
                                <TiltCard className="group relative h-85 overflow-hidden rounded-[28px]">
                                    <img
                                        src="/musemap/tahrir.png"
                                        alt="Illustrative view of Tahrir Museum"
                                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.6s] group-hover:scale-110"
                                    />
                                    <div
                                        className="absolute inset-0"
                                        style={{
                                            background:
                                                "linear-gradient(to top, rgba(5,7,7,0.95), transparent 65%)",
                                        }}
                                    />
                                    <div
                                        className="absolute inset-0 rounded-[28px] border"
                                        style={{ borderColor: `${C.bronze}66` }}
                                    />
                                    <span
                                        className="mm-serif absolute inset-e-6 top-5 text-5xl"
                                        style={{ color: `${C.gold}66` }}
                                    >
                                        02
                                    </span>
                                    <div className="absolute inset-x-0 bottom-0 p-6">
                                        <p
                                            className="text-[10px] uppercase tracking-[0.28em]"
                                            style={{ color: C.gold }}
                                        >
                                            {t.section3.card1.category}
                                        </p>
                                        <h3
                                            className="mm-serif mt-2 text-3xl leading-tight"
                                            style={{ color: C.ivory }}
                                        >
                                            {t.section3.card1.name}
                                        </h3>
                                        <p
                                            className="mt-2 max-h-0 overflow-hidden text-xs leading-relaxed opacity-0 transition-all duration-700 group-hover:max-h-24 group-hover:opacity-100"
                                            style={{ color: C.gray }}
                                        >
                                            {t.section3.card1.desc}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => onDiscover("tahrir")}
                                            className="mt-3 inline-flex items-center gap-2 text-xs"
                                            style={{ color: C.champagne }}
                                        >
                                            {t.section3.discoverButton}{" "}
                                            <ArrowUpRight
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                            />
                                        </button>
                                    </div>
                                </TiltCard>
                            </Reveal>

                            {/* Card 03 - NMEC Museum */}
                            <Reveal delay={0.2}>
                                <TiltCard className="group relative h-85 overflow-hidden rounded-[28px]">
                                    <img
                                        src="/musemap/nmec.png"
                                        alt="Illustrative view of NMEC"
                                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.6s] group-hover:scale-110"
                                    />
                                    <div
                                        className="absolute inset-0"
                                        style={{
                                            background:
                                                "linear-gradient(to top, rgba(5,7,7,0.95), transparent 65%)",
                                        }}
                                    />
                                    <div
                                        className="absolute inset-0 rounded-[28px] border"
                                        style={{ borderColor: `${C.bronze}66` }}
                                    />
                                    <span
                                        className="mm-serif absolute inset-e-6 top-5 text-5xl"
                                        style={{ color: `${C.gold}66` }}
                                    >
                                        03
                                    </span>
                                    <div className="absolute inset-x-0 bottom-0 p-6">
                                        <p
                                            className="text-[10px] uppercase tracking-[0.28em]"
                                            style={{ color: C.gold }}
                                        >
                                            {t.section3.card2.category}
                                        </p>
                                        <h3
                                            className="mm-serif mt-2 text-3xl leading-tight"
                                            style={{ color: C.ivory }}
                                        >
                                            {t.section3.card2.name}
                                        </h3>
                                        <p
                                            className="mt-2 max-h-0 overflow-hidden text-xs leading-relaxed opacity-0 transition-all duration-700 group-hover:max-h-24 group-hover:opacity-100"
                                            style={{ color: C.gray }}
                                        >
                                            {t.section3.card2.desc}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => onDiscover("nmec")}
                                            className="mt-3 inline-flex items-center gap-2 text-xs"
                                            style={{ color: C.champagne }}
                                        >
                                            {t.section3.discoverButton}{" "}
                                            <ArrowUpRight
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                            />
                                        </button>
                                    </div>
                                </TiltCard>
                            </Reveal>
                        </>
                    </div>
                </div>

                <div className="mt-20">
                    <GoldRule className="w-full" />
                    <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                        <h3
                            className="mm-serif text-3xl md:text-4xl"
                            style={{ color: C.ivory }}
                        >
                            {t.section3.highlights}
                        </h3>
                    </div>
                    <div className="mm-scrollbar -mx-5 mt-8 flex snap-x gap-5 overflow-x-auto px-5 pb-6 md:-mx-10 md:px-10">
                        <AnimatePresence mode="popLayout">
                            {t.section3.artifacts.map(a => (
                                <motion.article
                                    layout
                                    key={a.id}
                                    initial={{ opacity: 0, scale: 0.94 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.94 }}
                                    transition={{ duration: 0.45 }}
                                    className="group relative w-65 shrink-0 snap-start md:w-75"
                                >
                                    <div
                                        className="relative h-90 overflow-hidden rounded-b-2xl rounded-t-[140px] border"
                                        style={{ borderColor: `${C.bronze}66` }}
                                    >
                                        <img
                                            src={a.img || "/placeholder.svg"}
                                            alt={`Illustrative ${a.name}`}
                                            className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110"
                                        />
                                        <div
                                            className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                                            style={{
                                                background:
                                                    "linear-gradient(to top, rgba(5,7,7,0.92), rgba(5,7,7,0.2))",
                                            }}
                                        />
                                        <div className="absolute inset-x-0 bottom-0 translate-y-4 p-5 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                                            <p
                                                className="text-xs"
                                                style={{ color: C.gray }}
                                            >
                                                {a.category}
                                            </p>
                                            <p
                                                className="text-xs"
                                                style={{ color: C.turquoise }}
                                            >
                                                {a.museum}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start justify-between gap-3 pt-4">
                                        <div>
                                            <p
                                                className="text-[10px] uppercase tracking-[0.24em]"
                                                style={{ color: C.gold }}
                                            >
                                                {a.period}
                                            </p>
                                            <h4
                                                className="mm-serif mt-1 text-xl"
                                                style={{ color: C.ivory }}
                                            >
                                                {a.name}
                                            </h4>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const d = DESTINATIONS.find(
                                                    x => x.name === a.museum,
                                                );
                                                if (d) onDiscover(d.id);
                                            }}
                                            className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors hover:bg-[#C5A06A]/15"
                                            style={{
                                                borderColor: `${C.gold}88`,
                                            }}
                                            aria-label={`Locate ${a.museum} on the map`}
                                        >
                                            <MapPin
                                                className="h-4 w-4"
                                                style={{ color: C.champagne }}
                                                aria-hidden="true"
                                            />
                                        </button>
                                    </div>
                                </motion.article>
                            ))}
                        </AnimatePresence>
                        {t.section3.artifacts.length === 0 && (
                            <p
                                className="py-10 text-sm"
                                style={{ color: C.gray }}
                            >
                                No artifacts in this combination yet.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
