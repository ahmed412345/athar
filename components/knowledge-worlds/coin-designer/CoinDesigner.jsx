"use client";

import { useId, useMemo, useRef, useState } from "react";
import { C } from "@/lib/colors";
import { useReducedMotion } from "framer-motion";
import { Download, RotateCcw, Undo2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Btn } from "@/components/knowledge-worlds/ui/Btn";
import { SYMBOLS } from "@/components/knowledge-worlds/coin-designer/symbols";
import { shapePoints } from "@/components/knowledge-worlds/coin-designer/shapePoints";
import { Relief } from "@/components/knowledge-worlds/coin-designer/Relief";
import { OptionGroup } from "@/components/knowledge-worlds/coin-designer/OptionGroup";

const SHAPE_KEYS = ["circle", "octagon", "scalloped"];
const BORDER_KEYS = ["beaded", "rope", "double", "none"];
const PATTERN_KEYS = ["none", "rays", "petals", "lattice", "rings"];
const STAMP_KEYS = ["dot", "star", "petal"];

const FINISH_COLORS = {
    gold: ["#F6E2A8", "#C5A06A", "#705337"],
    silver: ["#F4F3EF", "#AAA9A3", "#4f504c"],
    bronze: ["#E0A66A", "#9A6A3E", "#3e2a1a"],
    copper: ["#F0A07A", "#B5603A", "#4f2414"],
};

const DEFAULT_DESIGN = {
    shape: "circle",
    border: "beaded",
    pattern: "rays",
    symbol: "sun",
    finish: "gold",
    text: "",
    stamps: [],
};

export function CoinDesigner({ onProgress }) {
    const t = useTranslations("KnowledgeWorlds.coinDesigner");
    const [design, setDesign] = useState(DEFAULT_DESIGN);
    const [history, setHistory] = useState([]);
    const [changes, setChanges] = useState(0);
    const [stampMode, setStampMode] = useState("star");
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const svgRef = useRef(null);
    const reduce = useReducedMotion();
    const gid = useId().replace(/:/g, "");
    const fin = FINISH_COLORS[design.finish];

    const shapes = useMemo(
        () => Object.fromEntries(SHAPE_KEYS.map((k) => [k, t(`shapes.${k}`)])),
        [t],
    );
    const borders = useMemo(
        () =>
            Object.fromEntries(BORDER_KEYS.map((k) => [k, t(`borders.${k}`)])),
        [t],
    );
    const patterns = useMemo(
        () =>
            Object.fromEntries(
                PATTERN_KEYS.map((k) => [k, t(`patterns.${k}`)]),
            ),
        [t],
    );
    const symbols = useMemo(
        () =>
            Object.fromEntries(
                Object.entries(SYMBOLS).map(([k, v]) => [
                    k,
                    { ...v, label: t(`symbols.${k}`) },
                ]),
            ),
        [t],
    );
    const finishes = useMemo(
        () =>
            Object.fromEntries(
                Object.entries(FINISH_COLORS).map(([k, c]) => [
                    k,
                    { label: t(`finishes.${k}`), c },
                ]),
            ),
        [t],
    );

    const commit = (patch) => {
        setHistory((h) => [...h.slice(-30), design]);
        setDesign((d) => ({ ...d, ...patch }));
        const n = changes + 1;
        setChanges(n);
        onProgress?.(n);
    };
    const undo = () => {
        if (!history.length) return;
        setDesign(history[history.length - 1]);
        setHistory((h) => h.slice(0, -1));
    };
    const reset = () => {
        setHistory((h) => [...h, design]);
        setDesign(DEFAULT_DESIGN);
    };

    const placeStamp = (e) => {
        const svg = svgRef.current;
        if (!svg || design.stamps.length >= 30) return;
        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        if (Math.hypot(p.x - 100, p.y - 100) > 84) return;
        commit({
            stamps: [
                ...design.stamps,
                {
                    x: +p.x.toFixed(1),
                    y: +p.y.toFixed(1),
                    kind: stampMode,
                    r: Math.round(
                        Math.atan2(p.y - 100, p.x - 100) * (180 / Math.PI) + 90,
                    ),
                },
            ],
        });
    };

    const exportPng = () => {
        const svg = svgRef.current;
        if (!svg) return;
        const clone = svg.cloneNode(true);
        clone.setAttribute("width", "800");
        clone.setAttribute("height", "800");
        const url = URL.createObjectURL(
            new Blob([new XMLSerializer().serializeToString(clone)], {
                type: "image/svg+xml",
            }),
        );
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = 800;
            canvas.height = 800;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = C.black;
            ctx.fillRect(0, 0, 800, 800);
            ctx.drawImage(img, 0, 0, 800, 800);
            URL.revokeObjectURL(url);
            canvas.toBlob((blob) => {
                if (!blob) return;
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = "musemap-my-coin-design.png";
                a.click();
            });
        };
        img.src = url;
    };

    return (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr]">
            <div className="flex flex-col items-center gap-3">
                <div
                    className="relative w-full max-w-[340px]"
                    style={{ perspective: 1000 }}
                    onPointerMove={(e) => {
                        if (reduce) return;
                        const r = e.currentTarget.getBoundingClientRect();
                        setTilt({
                            x: ((e.clientY - r.top) / r.height - 0.5) * -22,
                            y: ((e.clientX - r.left) / r.width - 0.5) * 22,
                        });
                    }}
                    onPointerLeave={() => setTilt({ x: 0, y: 0 })}
                >
                    <div
                        className="absolute inset-x-8 -bottom-4 h-8 rounded-[50%] bg-black/80 blur-xl"
                        aria-hidden="true"
                    />
                    <div
                        className="transition-transform duration-200 ease-out"
                        style={{
                            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                            transformStyle: "preserve-3d",
                        }}
                    >
                        <svg
                            ref={svgRef}
                            viewBox="0 0 200 200"
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-full cursor-crosshair drop-shadow-[0_16px_28px_rgba(0,0,0,0.55)]"
                            onClick={placeStamp}
                            role="img"
                            aria-label={t("previewAria", {
                                shape: shapes[design.shape],
                                border: borders[design.border],
                                pattern: patterns[design.pattern],
                                symbol: symbols[design.symbol].label,
                                finish: finishes[design.finish].label,
                            })}
                        >
                            <defs>
                                <radialGradient
                                    id={`face-${gid}`}
                                    cx="35%"
                                    cy="30%"
                                    r="80%"
                                >
                                    <stop offset="0" stopColor={fin[0]} />
                                    <stop offset="0.55" stopColor={fin[1]} />
                                    <stop offset="1" stopColor={fin[2]} />
                                </radialGradient>
                                <linearGradient
                                    id={`edge-${gid}`}
                                    x1="0"
                                    y1="0"
                                    x2="1"
                                    y2="1"
                                >
                                    <stop offset="0" stopColor={fin[1]} />
                                    <stop offset="1" stopColor={fin[2]} />
                                </linearGradient>
                                <clipPath id="inner">
                                    <circle cx="100" cy="100" r="66" />
                                </clipPath>
                                <path
                                    id="arc"
                                    d="M 33,100 A 67,67 0 0,1 167,100"
                                    fill="none"
                                />
                            </defs>
                            <polygon
                                points={shapePoints(design.shape)}
                                fill={`url(#edge-${gid})`}
                                transform="translate(2.5 3.5)"
                            />
                            <polygon
                                points={shapePoints(design.shape)}
                                fill={`url(#face-${gid})`}
                                stroke={fin[2]}
                                strokeWidth="1"
                            />
                            <g transform="translate(0.9 0.9)" opacity="0.75">
                                <Relief d={design} color={fin[2]} />
                            </g>
                            <g opacity="0.9">
                                <Relief d={design} color={fin[0]} />
                            </g>
                            <ellipse
                                cx="72"
                                cy="58"
                                rx="44"
                                ry="22"
                                fill="#fff"
                                opacity="0.12"
                                transform="rotate(-30 72 58)"
                            />
                        </svg>
                    </div>
                </div>
                <p className="rounded-full border border-[rgba(234,228,218,0.12)] px-3 py-1 text-[11px] text-[#D9BC8E]">
                    {t("badge")}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                    <Btn
                        variant="subtle"
                        onClick={undo}
                        disabled={!history.length}
                    >
                        <Undo2 className="h-4 w-4" /> {t("undoBtn")}
                    </Btn>
                    <Btn variant="subtle" onClick={reset}>
                        <RotateCcw className="h-4 w-4" /> {t("resetBtn")}
                    </Btn>
                    <Btn variant="ghost" onClick={exportPng}>
                        <Download className="h-4 w-4" /> {t("savePngBtn")}
                    </Btn>
                </div>
            </div>

            <div className="space-y-4">
                <OptionGroup
                    label={t("shapeLabel")}
                    options={shapes}
                    value={design.shape}
                    onPick={(k) => commit({ shape: k })}
                />
                <OptionGroup
                    label={t("borderLabel")}
                    options={borders}
                    value={design.border}
                    onPick={(k) => commit({ border: k })}
                />
                <OptionGroup
                    label={t("patternLabel")}
                    options={patterns}
                    value={design.pattern}
                    onPick={(k) => commit({ pattern: k })}
                />
                <OptionGroup
                    label={t("symbolLabel")}
                    options={symbols}
                    value={design.symbol}
                    onPick={(k) => commit({ symbol: k })}
                    render={(k, v) => (
                        <>
                            {v.Icon && (
                                <v.Icon
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                />
                            )}
                            {v.label}
                        </>
                    )}
                />
                <OptionGroup
                    label={t("finishLabel")}
                    options={finishes}
                    value={design.finish}
                    onPick={(k) => commit({ finish: k })}
                    render={(k, v) => (
                        <>
                            <span
                                className="h-3 w-3 rounded-full"
                                style={{
                                    background: `linear-gradient(135deg, ${v.c[0]}, ${v.c[2]})`,
                                }}
                                aria-hidden="true"
                            />
                            {v.label}
                        </>
                    )}
                />
                <fieldset>
                    <legend className="mb-2 text-xs text-[#9E9B94]">
                        {t("stampsLegend")}
                    </legend>
                    <div className="flex flex-wrap items-center gap-1.5">
                        {STAMP_KEYS.map((k) => (
                            <button
                                key={k}
                                type="button"
                                onClick={() => setStampMode(k)}
                                aria-pressed={stampMode === k}
                                className={cx(
                                    "rounded-full border px-3 py-1.5 text-xs transition-colors duration-200",
                                    stampMode === k
                                        ? "border-[#D9BC8E] bg-[#181C1A] text-[#D9BC8E]"
                                        : "border-[rgba(234,228,218,0.09)] text-[#9E9B94] hover:text-[#EAE4DA]",
                                )}
                            >
                                {t(`stamps.${k}`)}
                            </button>
                        ))}
                        {design.stamps.length > 0 && (
                            <button
                                type="button"
                                className="text-xs text-[#2D8F8A] hover:underline"
                                onClick={() => commit({ stamps: [] })}
                            >
                                {t("clearStamps", {
                                    count: design.stamps.length,
                                })}
                            </button>
                        )}
                    </div>
                </fieldset>
                <div>
                    <label
                        htmlFor={`txt-${gid}`}
                        className="mb-2 block text-xs text-[#9E9B94]"
                    >
                        {t("textLabel")}
                    </label>
                    <input
                        id={`txt-${gid}`}
                        maxLength={18}
                        value={design.text}
                        onChange={(e) =>
                            setDesign((d) => ({ ...d, text: e.target.value }))
                        }
                        onBlur={(e) =>
                            e.target.value && commit({ text: e.target.value })
                        }
                        placeholder={t("textPlaceholder")}
                        className="w-full rounded-full border border-[rgba(234,228,218,0.14)] bg-[#080A09] px-4 py-2 text-sm text-[#EAE4DA] placeholder:text-[#9E9B94]/50 focus:border-[#2D8F8A] focus:outline-none"
                    />
                </div>
            </div>
        </div>
    );
}
