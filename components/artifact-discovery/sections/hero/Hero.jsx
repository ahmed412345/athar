"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { CircleHelp, Move, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { C } from "@/lib/colors";

import { EASE } from "@/components/artifact-discovery/constants/ease";
import { ASSETS } from "@/components/artifact-discovery/constants/assets";
import { STAGES } from "@/components/artifact-discovery/constants/stages";
import { scrollToId } from "@/components/artifact-discovery/utils/scrollToId";
import { Reveal } from "@/components/artifact-discovery/ui/Reveal";
import { Eyebrow } from "@/components/artifact-discovery/ui/Eyebrow";
import { PrimaryButton } from "@/components/artifact-discovery/ui/PrimaryButton";
import { GhostButton } from "@/components/artifact-discovery/ui/GhostButton";
import { IconButton } from "@/components/artifact-discovery/ui/IconButton";
import { DemoBadge } from "@/components/artifact-discovery/ui/DemoBadge";
import { Coin3D } from "@/components/artifact-discovery/coin/Coin3D";
import { OrbitalDiagram } from "@/components/artifact-discovery/sections/hero/OrbitalDiagram";
import { Particles } from "@/components/artifact-discovery/sections/hero/Particles";

export function Hero() {
    const [command, setCommand] = useState(null);
    const [zoom, setZoom] = useState(1);
    const [visible, setVisible] = useState("front");
    const counter = useRef(0);
    const send = (cmd) => setCommand({ ...cmd, id: ++counter.current });

    return (
        <section
            aria-labelledby="hero-title"
            className="relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden"
        >
            <div aria-hidden="true" className="absolute inset-0 -z-10">
                <Image
                    src={ASSETS.hall}
                    alt=""
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover opacity-40"
                />
                <div
                    className="absolute inset-0"
                    style={{
                        background: `radial-gradient(ellipse at 30% 50%, transparent 0%, ${C.black}cc 55%, ${C.black} 100%)`,
                    }}
                />
                <div
                    className="absolute inset-x-0 bottom-0 h-40"
                    style={{
                        background: `linear-gradient(to top, ${C.black}, transparent)`,
                    }}
                />
                <Particles />
            </div>

            <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-14 lg:grid-cols-[1fr_1.05fr] lg:gap-6 lg:px-10">
                <div className="relative z-10 flex flex-col gap-7 text-center lg:text-start">
                    <Reveal>
                        <Eyebrow>رحلة اكتشاف القطعة الأثرية</Eyebrow>
                    </Reveal>
                    <Reveal delay={0.1}>
                        <h1
                            id="hero-title"
                            className="mm-display text-balance text-4xl leading-[1.35] sm:text-5xl lg:text-6xl"
                            style={{ color: C.champagne }}
                        >
                            كل قطعة أثرية تخفي حكاية...
                            <span className="block" style={{ color: C.ivory }}>
                                اكتشفها بنفسك.
                            </span>
                        </h1>
                    </Reveal>
                    <Reveal delay={0.2}>
                        <p
                            className="mx-auto max-w-lg text-pretty text-base leading-8 lg:mx-0 lg:text-lg"
                            style={{ color: C.gray }}
                        >
                            رحلة تفاعلية تحوّل زيارة المتحف من مشاهدة المقتنيات
                            إلى استكشاف التاريخ وفهمه.
                        </p>
                    </Reveal>
                    <Reveal
                        delay={0.3}
                        className="flex flex-wrap items-center justify-center gap-3 lg:justify-start"
                    >
                        <PrimaryButton onClick={() => scrollToId("journey")}>
                            ابدأ رحلة الاكتشاف
                        </PrimaryButton>
                        <GhostButton
                            onClick={() => scrollToId("education")}
                            icon={CircleHelp}
                        >
                            اكتشف كيف نتعلم من الآثار
                        </GhostButton>
                    </Reveal>
                    <Reveal delay={0.4}>
                        <ol
                            className="mx-auto flex max-w-md items-center justify-between gap-2 border-t pt-6 lg:mx-0"
                            style={{ borderColor: `${C.gold}22` }}
                        >
                            {STAGES.map((s) => (
                                <li
                                    key={s.num}
                                    className="flex flex-col items-center gap-1 lg:items-start"
                                >
                                    <span
                                        className="text-[11px] tracking-[0.2em]"
                                        style={{ color: C.turquoise }}
                                    >
                                        {s.num}
                                    </span>
                                    <span
                                        className="mm-display text-lg"
                                        style={{ color: C.ivory }}
                                    >
                                        {s.title}
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </Reveal>
                </div>

                <div className="relative flex flex-col items-center gap-6">
                    <div className="relative w-[min(76vw,500px)]">
                        <OrbitalDiagram />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 1.4, ease: EASE }}
                        >
                            <Coin3D
                                command={command}
                                zoom={zoom}
                                parallax
                                priority
                                onVisibleSideChange={setVisible}
                                ariaLabel="عملة توضيحية — القطعة المختارة للتعلم"
                            />
                        </motion.div>
                    </div>

                    <div className="flex flex-col items-center gap-3">
                        <p
                            className="flex items-center gap-2 text-xs"
                            style={{ color: C.gray }}
                        >
                            <span
                                className="mm-pulse-dot size-1.5 rounded-full"
                                style={{ background: C.turquoise }}
                            />
                            القطعة المختارة للتعلم ·{" "}
                            {visible === "front"
                                ? "الوجه الأمامي"
                                : "الوجه الخلفي"}
                        </p>
                        <DemoBadge />
                    </div>

                    <div
                        role="toolbar"
                        aria-label="أدوات عرض العملة"
                        className="flex flex-wrap items-center justify-center gap-2 rounded-full border p-1.5"
                        style={{
                            borderColor: `${C.gold}2a`,
                            background: `${C.charcoal}cc`,
                        }}
                    >
                        <button
                            type="button"
                            onClick={() =>
                                send({ type: "side", side: "front" })
                            }
                            aria-pressed={visible === "front"}
                            className="mm-seg rounded-full px-4 py-2 text-xs font-medium"
                        >
                            الوجه الأمامي
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                send({ type: "side", side: "reverse" })
                            }
                            aria-pressed={visible === "reverse"}
                            className="mm-seg rounded-full px-4 py-2 text-xs font-medium"
                        >
                            الوجه الخلفي
                        </button>
                        <span
                            aria-hidden="true"
                            className="mx-1 h-5 w-px"
                            style={{ background: `${C.gold}33` }}
                        />
                        <IconButton
                            label="تكبير"
                            onClick={() =>
                                setZoom((z) =>
                                    Math.min(1.45, +(z + 0.15).toFixed(2)),
                                )
                            }
                        >
                            <ZoomIn aria-hidden="true" className="size-4" />
                        </IconButton>
                        <IconButton
                            label="تصغير"
                            onClick={() =>
                                setZoom((z) =>
                                    Math.max(0.75, +(z - 0.15).toFixed(2)),
                                )
                            }
                        >
                            <ZoomOut aria-hidden="true" className="size-4" />
                        </IconButton>
                        <IconButton
                            label="إعادة ضبط العرض"
                            onClick={() => {
                                setZoom(1);
                                send({ type: "reset" });
                            }}
                        >
                            <RotateCcw aria-hidden="true" className="size-4" />
                        </IconButton>
                    </div>
                    <p
                        className="flex items-center gap-2 text-[11px]"
                        style={{ color: `${C.gray}cc` }}
                    >
                        <Move aria-hidden="true" className="size-3.5" />
                        معاينة ثلاثية الأبعاد مبنية على صور الوجهين — اسحب
                        للتدوير
                    </p>
                </div>
            </div>
        </section>
    );
}
