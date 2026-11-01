"use client";

import { useId, useRef, useState } from "react";
import { C } from "@/lib/colors";
import { useReducedMotion } from "framer-motion";
import { Download, RotateCcw, Undo2 } from "lucide-react";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Btn } from "@/components/knowledge-worlds/ui/Btn";
import { SYMBOLS } from "@/components/knowledge-worlds/coin-designer/symbols";
import { shapePoints } from "@/components/knowledge-worlds/coin-designer/shapePoints";
import { Relief } from "@/components/knowledge-worlds/coin-designer/Relief";
import { OptionGroup } from "@/components/knowledge-worlds/coin-designer/OptionGroup";

const SHAPES = { circle: "دائري", octagon: "مثمّن", scalloped: "مسنّن" };

const BORDERS = {
    beaded: "حبيبات",
    rope: "حبل",
    double: "حلقتان",
    none: "بدون",
};

const PATTERNS = {
    none: "بدون",
    rays: "أشعة",
    petals: "بتلات",
    lattice: "شبكة",
    rings: "دوائر",
};

const FINISHES = {
    gold: { label: "ذهبي", c: ["#F6E2A8", "#C5A06A", "#705337"] },
    silver: { label: "فضي", c: ["#F4F3EF", "#AAA9A3", "#4f504c"] },
    bronze: { label: "برونزي", c: ["#E0A66A", "#9A6A3E", "#3e2a1a"] },
    copper: { label: "نحاسي", c: ["#F0A07A", "#B5603A", "#4f2414"] },
};

const STAMPS = { dot: "نقطة", star: "نجمة", petal: "بتلة" };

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
    const [design, setDesign] = useState(DEFAULT_DESIGN);
    const [history, setHistory] = useState([]);
    const [changes, setChanges] = useState(0);
    const [stampMode, setStampMode] = useState("star");
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const svgRef = useRef(null);
    const reduce = useReducedMotion();
    const gid = useId().replace(/:/g, "");
    const fin = FINISHES[design.finish].c;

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
                            className="w-full cursor-crosshair drop-shadow-[0_20px_40px_rgba(197,160,106,0.35)]"
                            onClick={placeStamp}
                            role="img"
                            aria-label={`معاينة تصميم عملة: ${SHAPES[design.shape]}، إطار ${BORDERS[design.border]}، زخرفة ${PATTERNS[design.pattern]}، رمز ${SYMBOLS[design.symbol].label}، لمسة ${FINISHES[design.finish].label}`}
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
                <p className="rounded-full border border-[#C5A06A]/30 px-3 py-1 text-[11px] text-[#E0BD86]">
                    تصميم أصلي من إبداع الزائر — ليس قطعة أثرية تاريخية
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                    <Btn
                        variant="subtle"
                        onClick={undo}
                        disabled={!history.length}
                    >
                        <Undo2 className="h-4 w-4" /> تراجع
                    </Btn>
                    <Btn variant="subtle" onClick={reset}>
                        <RotateCcw className="h-4 w-4" /> إعادة ضبط
                    </Btn>
                    <Btn variant="ghost" onClick={exportPng}>
                        <Download className="h-4 w-4" /> حفظ صورة
                    </Btn>
                </div>
            </div>

            <div className="space-y-4">
                <OptionGroup
                    label="شكل العملة"
                    options={SHAPES}
                    value={design.shape}
                    onPick={(k) => commit({ shape: k })}
                />
                <OptionGroup
                    label="الإطار الزخرفي"
                    options={BORDERS}
                    value={design.border}
                    onPick={(k) => commit({ border: k })}
                />
                <OptionGroup
                    label="النمط الهندسي"
                    options={PATTERNS}
                    value={design.pattern}
                    onPick={(k) => commit({ pattern: k })}
                />
                <OptionGroup
                    label="الرمز المركزي"
                    options={SYMBOLS}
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
                    label="اللمسة المعدنية"
                    options={FINISHES}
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
                    <legend className="mb-2 text-xs text-[#AAA9A3]">
                        ارسم زخارفك: اختر نوعًا ثم اضغط على وجه العملة
                    </legend>
                    <div className="flex flex-wrap items-center gap-1.5">
                        {Object.entries(STAMPS).map(([k, v]) => (
                            <button
                                key={k}
                                type="button"
                                onClick={() => setStampMode(k)}
                                aria-pressed={stampMode === k}
                                className={cx(
                                    "rounded-full border px-3 py-1.5 text-xs transition",
                                    stampMode === k
                                        ? "border-[#E0BD86] bg-[#C5A06A]/15 text-[#E0BD86]"
                                        : "border-white/10 text-[#AAA9A3]",
                                )}
                            >
                                {v}
                            </button>
                        ))}
                        {design.stamps.length > 0 && (
                            <button
                                type="button"
                                className="text-xs text-[#16A6A0] hover:underline"
                                onClick={() => commit({ stamps: [] })}
                            >
                                {`مسح الزخارف (${design.stamps.length})`}
                            </button>
                        )}
                    </div>
                </fieldset>
                <div>
                    <label
                        htmlFor={`txt-${gid}`}
                        className="mb-2 block text-xs text-[#AAA9A3]"
                    >
                        نقش كتابي (اختياري) — الكتابة على العملات وس��لة تواصل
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
                        placeholder="مثال: متحفي"
                        className="w-full rounded-full border border-white/15 bg-[#050707] px-4 py-2 text-sm text-[#E8E2D8] placeholder:text-[#AAA9A3]/50 focus:border-[#16A6A0] focus:outline-none"
                    />
                </div>
            </div>
        </div>
    );
}
