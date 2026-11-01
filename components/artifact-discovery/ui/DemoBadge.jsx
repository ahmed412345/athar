"use client";

import { useTranslations } from "next-intl";
import { Info } from "lucide-react";
import { C } from "@/lib/colors";

export function DemoBadge({ className = "" }) {
    const t = useTranslations("ArtifactDiscovery");
    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium ${className}`}
            style={{
                borderColor: `${C.gold}55`,
                color: C.champagne,
                background: `${C.black}b3`,
            }}
        >
            <Info aria-hidden="true" className="size-3.5" />
            {t("demoLabel")}
        </span>
    );
}
