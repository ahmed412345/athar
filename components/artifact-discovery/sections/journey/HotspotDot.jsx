"use client";

import { useTranslations } from "next-intl";
import { C } from "@/lib/colors";

export function HotspotDot({ h, active, seen, onSelect, hidden }) {
    const t = useTranslations("ArtifactDiscovery");
    const label = t(`hotspots.${h.id}.label`);
    return (
        <button
            type="button"
            onClick={onSelect}
            tabIndex={hidden ? -1 : 0}
            aria-label={t("observe.hotspotBtnAria", { label })}
            aria-pressed={active}
            className="group absolute z-10 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
            style={{ left: `${h.x}%`, top: `${h.y}%` }}
        >
            <span
                aria-hidden="true"
                className={`absolute inset-0 rounded-full ${active ? "" : "mm-ping"}`}
                style={{
                    border: `1px solid ${active ? C.champagne : C.turquoise}`,
                }}
            />
            <span
                aria-hidden="true"
                className="relative size-3 rounded-full transition-transform group-hover:scale-125"
                style={{
                    background: active
                        ? C.champagne
                        : seen
                          ? C.gold
                          : C.turquoise,
                    boxShadow: `0 0 14px ${active ? C.champagne : C.turquoise}`,
                }}
            />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute top-full mt-1 hidden whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] group-hover:block group-focus-visible:block"
                style={{ background: C.black, color: C.champagne }}
            >
                {label}
            </span>
        </button>
    );
}
