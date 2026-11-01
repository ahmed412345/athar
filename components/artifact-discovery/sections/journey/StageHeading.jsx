"use client";

import { useTranslations } from "next-intl";
import { C } from "@/lib/colors";

export function StageHeading({ num, title, prompt, children }) {
    const t = useTranslations("ArtifactDiscovery.journey");
    return (
        <div className="flex flex-col gap-3">
            <p
                className="text-xs tracking-[0.22em]"
                style={{ color: C.turquoise }}
            >
                {t("stageLabel")} {num}
            </p>
            <h3
                className="mm-display text-balance text-3xl lg:text-4xl"
                style={{ color: C.champagne }}
            >
                {title}
            </h3>
            {prompt && (
                <p className="text-pretty leading-8" style={{ color: C.gray }}>
                    {prompt}
                </p>
            )}
            {children}
        </div>
    );
}
