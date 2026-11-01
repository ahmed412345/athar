"use client";

import { useCallback, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import {
    ArrowLeft,
    ArrowRight,
    Coins,
    Compass,
    Hourglass,
    Sparkles,
} from "lucide-react";
import { C } from "@/lib/colors";

import { ASSETS } from "@/components/artifact-discovery/constants/assets";
import { Reveal } from "@/components/artifact-discovery/ui/Reveal";
import { Eyebrow } from "@/components/artifact-discovery/ui/Eyebrow";
import { Modal } from "@/components/artifact-discovery/sections/portals/Modal";
import { ShapePortal } from "@/components/artifact-discovery/sections/portals/ShapePortal";
import { ValuePortal } from "@/components/artifact-discovery/sections/portals/ValuePortal";
import { TimePortal } from "@/components/artifact-discovery/sections/portals/TimePortal";
import { FuturePortal } from "@/components/artifact-discovery/sections/portals/FuturePortal";

const PORTALS = [
    { id: "shape", image: ASSETS.portrait, icon: Compass },
    { id: "value", image: ASSETS.value, icon: Coins },
    { id: "time", image: ASSETS.time, icon: Hourglass },
    { id: "future", image: ASSETS.future, icon: Sparkles },
];

export function DiscoveryPortals() {
    const t = useTranslations("ArtifactDiscovery.portals");
    const isAr = useLocale() === "ar";
    const Arrow = isAr ? ArrowLeft : ArrowRight;
    const [open, setOpen] = useState(null);
    const close = useCallback(() => setOpen(null), []);
    const portal = PORTALS.find((p) => p.id === open);

    return (
        <section
            id="portals"
            aria-labelledby="portals-title"
            className="relative scroll-mt-16 py-24 lg:py-32"
        >
            <div className="mx-auto max-w-7xl px-5 lg:px-10">
                <Reveal className="mb-12 flex flex-col items-center gap-4 text-center">
                    <Eyebrow>{t("eyebrow")}</Eyebrow>
                    <h2
                        id="portals-title"
                        className="mm-display text-balance text-3xl sm:text-4xl lg:text-5xl"
                        style={{ color: C.champagne }}
                    >
                        {t("title")}
                    </h2>
                </Reveal>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {PORTALS.map((p, i) => (
                        <Reveal key={p.id} delay={i * 0.1}>
                            <button
                                type="button"
                                onClick={() => setOpen(p.id)}
                                className="mm-portal group relative flex aspect-[3/4] w-full flex-col justify-end overflow-hidden rounded-3xl p-6 text-start"
                                aria-haspopup="dialog"
                            >
                                <Image
                                    src={p.image}
                                    alt=""
                                    fill
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                    className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-110"
                                />
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        background: `linear-gradient(to top, ${C.black} 10%, ${C.black}99 45%, transparent)`,
                                    }}
                                />
                                <div
                                    aria-hidden="true"
                                    className="absolute inset-3 rounded-[1.25rem] border opacity-60 transition-opacity group-hover:opacity-100"
                                    style={{ borderColor: `${C.gold}44` }}
                                />
                                <div className="relative flex flex-col gap-3">
                                    <span
                                        className="grid size-11 place-items-center rounded-full border backdrop-blur"
                                        style={{
                                            borderColor: `${C.gold}55`,
                                            background: `${C.black}88`,
                                        }}
                                    >
                                        <p.icon
                                            aria-hidden="true"
                                            className="size-5"
                                            style={{ color: C.champagne }}
                                        />
                                    </span>
                                    <h3
                                        className="mm-display text-2xl"
                                        style={{ color: C.ivory }}
                                    >
                                        {t(`items.${p.id}.title`)}
                                    </h3>
                                    <p
                                        className="text-sm leading-7"
                                        style={{ color: C.gray }}
                                    >
                                        {t(`items.${p.id}.text`)}
                                    </p>
                                    <span
                                        className="inline-flex items-center gap-2 text-xs font-semibold"
                                        style={{ color: C.turquoise }}
                                    >
                                        {t("openPortal")}
                                        <Arrow
                                            aria-hidden="true"
                                            className={`size-3.5 transition-transform ${
                                                isAr
                                                    ? "group-hover:-translate-x-1"
                                                    : "group-hover:translate-x-1"
                                            }`}
                                        />
                                    </span>
                                </div>
                            </button>
                        </Reveal>
                    ))}
                </div>
            </div>

            <Modal
                open={!!portal}
                onClose={close}
                title={portal ? t(`items.${portal.id}.title`) : ""}
                image={portal?.image}
            >
                {open === "shape" && <ShapePortal />}
                {open === "value" && <ValuePortal />}
                {open === "time" && <TimePortal />}
                {open === "future" && <FuturePortal />}
            </Modal>
        </section>
    );
}
