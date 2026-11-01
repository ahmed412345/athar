"use client";

import { useTranslations } from "next-intl";
import { C } from "@/lib/colors";
import { roundCoord } from "@/lib/roundCoord";

export function OrbitalDiagram() {
    const t = useTranslations("ArtifactDiscovery.hero.orbital");
    const markers = [
        { angle: -60, label: t("inscriptions"), color: C.champagne },
        { angle: 25, label: t("edges"), color: C.turquoise },
        { angle: 150, label: t("relief"), color: C.champagne },
        { angle: 215, label: t("patina"), color: C.turquoise },
    ];
    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[16%]"
        >
            <svg
                viewBox="0 0 200 200"
                className="mm-orbit-slow absolute inset-0 size-full"
            >
                <circle
                    cx="100"
                    cy="100"
                    r="96"
                    fill="none"
                    stroke={C.gold}
                    strokeOpacity="0.25"
                    strokeWidth="0.3"
                />
                <circle
                    cx="100"
                    cy="100"
                    r="90"
                    fill="none"
                    stroke={C.gold}
                    strokeOpacity="0.35"
                    strokeWidth="0.25"
                    strokeDasharray="0.6 2.4"
                />
                {Array.from({ length: 72 }).map((_, i) => {
                    const a = (i * 5 * Math.PI) / 180;
                    const r1 = i % 6 === 0 ? 92.5 : 94;
                    return (
                        <line
                            key={i}
                            x1={roundCoord(100 + Math.cos(a) * r1)}
                            y1={roundCoord(100 + Math.sin(a) * r1)}
                            x2={roundCoord(100 + Math.cos(a) * 96)}
                            y2={roundCoord(100 + Math.sin(a) * 96)}
                            stroke={C.gold}
                            strokeOpacity={i % 6 === 0 ? 0.6 : 0.25}
                            strokeWidth="0.25"
                        />
                    );
                })}
            </svg>
            <svg
                viewBox="0 0 200 200"
                className="mm-orbit-rev absolute inset-0 size-full"
            >
                <circle
                    cx="100"
                    cy="100"
                    r="82"
                    fill="none"
                    stroke={C.turquoise}
                    strokeOpacity="0.35"
                    strokeWidth="0.3"
                    strokeDasharray="22 6 2 6"
                />
            </svg>
            {markers.map((m) => {
                const a = (m.angle * Math.PI) / 180;
                const x = roundCoord(50 + Math.cos(a) * 45);
                const y = roundCoord(50 + Math.sin(a) * 45);
                return (
                    <div
                        key={m.angle}
                        className="absolute hidden -translate-x-1/2 -translate-y-1/2 items-center gap-2 sm:flex"
                        style={{ left: `${x}%`, top: `${y}%` }}
                    >
                        <span
                            className="mm-pulse-dot size-2 rounded-full"
                            style={{
                                background: m.color,
                                boxShadow: `0 0 12px ${m.color}`,
                            }}
                        />
                        <span
                            className="whitespace-nowrap rounded-full px-2 py-0.5 text-[10px]"
                            style={{
                                color: m.color,
                                background: `${C.black}aa`,
                            }}
                        >
                            {m.label}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}
