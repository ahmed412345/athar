"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { C } from "@/lib/colors";

import { ASSETS } from "@/components/artifact-discovery/constants/assets";
import { DemoBadge } from "@/components/artifact-discovery/ui/DemoBadge";
import { CoinFace } from "@/components/artifact-discovery/coin/CoinFace";

const SHAPE_TABS = [
    { id: "front", image: ASSETS.front },
    { id: "reverse", image: ASSETS.reverse },
    { id: "edge", image: ASSETS.edge },
    { id: "relief", image: ASSETS.portrait },
    { id: "text", image: ASSETS.inscription },
];

export function ShapePortal() {
    const t = useTranslations("ArtifactDiscovery.portals.shape");
    const [tab, setTab] = useState(SHAPE_TABS[0].id);
    const current = SHAPE_TABS.find((x) => x.id === tab);
    const label = t(`tabs.${current.id}.label`);
    return (
        <div className="flex flex-col gap-5">
            <div
                role="tablist"
                aria-label={t("tablistAria")}
                className="flex flex-wrap gap-2"
            >
                {SHAPE_TABS.map((x) => (
                    <button
                        key={x.id}
                        type="button"
                        role="tab"
                        aria-selected={tab === x.id}
                        onClick={() => setTab(x.id)}
                        className="mm-seg rounded-full px-4 py-2 text-xs font-medium"
                    >
                        {t(`tabs.${x.id}.label`)}
                    </button>
                ))}
            </div>
            <AnimatePresence mode="wait">
                <motion.div
                    key={current.id}
                    role="tabpanel"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="grid items-center gap-5 sm:grid-cols-[200px_1fr]"
                >
                    <div
                        className="relative mx-auto aspect-square w-48 overflow-hidden rounded-full"
                        style={{ boxShadow: `0 0 0 1px ${C.gold}44` }}
                    >
                        {current.id === "front" || current.id === "reverse" ? (
                            <CoinFace
                                src={current.image}
                                alt={t("coinAlt", { label })}
                                sizes="200px"
                            />
                        ) : (
                            <Image
                                src={current.image}
                                alt={t("closeupAlt", { label })}
                                fill
                                sizes="200px"
                                className="object-cover"
                            />
                        )}
                    </div>
                    <p className="leading-8" style={{ color: C.ivory }}>
                        {t(`tabs.${current.id}.text`)}
                    </p>
                </motion.div>
            </AnimatePresence>
            <DemoBadge className="self-start" />
        </div>
    );
}
