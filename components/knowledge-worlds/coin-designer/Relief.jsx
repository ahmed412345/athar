"use client";

import { roundCoord } from "@/lib/roundCoord";
import { SYMBOLS } from "@/components/knowledge-worlds/coin-designer/symbols";

export function Relief({ d, color }) {
    const els = [];
    if (d.border === "beaded")
        for (let i = 0; i < 40; i++) {
            const a = (i / 40) * Math.PI * 2;
            els.push(
                <circle
                    key={`b${i}`}
                    cx={roundCoord(100 + 78 * Math.cos(a))}
                    cy={roundCoord(100 + 78 * Math.sin(a))}
                    r="2.2"
                    fill={color}
                />,
            );
        }
    if (d.border === "rope")
        els.push(
            <circle
                key="rope"
                cx="100"
                cy="100"
                r="78"
                fill="none"
                stroke={color}
                strokeWidth="4"
                strokeDasharray="3 2.5"
            />,
        );
    if (d.border === "double")
        els.push(
            <circle
                key="d1"
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke={color}
                strokeWidth="1.6"
            />,
            <circle
                key="d2"
                cx="100"
                cy="100"
                r="74"
                fill="none"
                stroke={color}
                strokeWidth="1"
            />,
        );
    if (d.pattern === "rays")
        for (let i = 0; i < 24; i++) {
            const a = (i / 24) * Math.PI * 2;
            els.push(
                <line
                    key={`r${i}`}
                    x1={roundCoord(100 + 34 * Math.cos(a))}
                    y1={roundCoord(100 + 34 * Math.sin(a))}
                    x2={roundCoord(100 + 58 * Math.cos(a))}
                    y2={roundCoord(100 + 58 * Math.sin(a))}
                    stroke={color}
                    strokeWidth="1.2"
                />,
            );
        }
    if (d.pattern === "petals")
        for (let i = 0; i < 8; i++)
            els.push(
                <ellipse
                    key={`p${i}`}
                    cx="100"
                    cy="54"
                    rx="7"
                    ry="16"
                    fill="none"
                    stroke={color}
                    strokeWidth="1.3"
                    transform={`rotate(${i * 45} 100 100)`}
                />,
            );
    if (d.pattern === "lattice")
        for (let i = -3; i <= 3; i++)
            els.push(
                <line
                    key={`l1${i}`}
                    x1={100 + i * 14 - 60}
                    y1="40"
                    x2={100 + i * 14 + 60}
                    y2="160"
                    stroke={color}
                    strokeWidth="0.9"
                    clipPath="url(#inner)"
                />,
                <line
                    key={`l2${i}`}
                    x1={100 + i * 14 + 60}
                    y1="40"
                    x2={100 + i * 14 - 60}
                    y2="160"
                    stroke={color}
                    strokeWidth="0.9"
                    clipPath="url(#inner)"
                />,
            );
    if (d.pattern === "rings")
        [36, 46, 56, 64].forEach((r) =>
            els.push(
                <circle
                    key={`c${r}`}
                    cx="100"
                    cy="100"
                    r={r}
                    fill="none"
                    stroke={color}
                    strokeWidth="1"
                />,
            ),
        );
    d.stamps.forEach((s, i) => {
        if (s.kind === "dot")
            els.push(
                <circle key={`s${i}`} cx={s.x} cy={s.y} r="3" fill={color} />,
            );
        if (s.kind === "petal")
            els.push(
                <ellipse
                    key={`s${i}`}
                    cx={s.x}
                    cy={s.y}
                    rx="2.5"
                    ry="6"
                    fill="none"
                    stroke={color}
                    strokeWidth="1.2"
                    transform={`rotate(${s.r} ${s.x} ${s.y})`}
                />,
            );
        if (s.kind === "star") {
            const pts = [];
            for (let k = 0; k < 10; k++) {
                const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
                const r = k % 2 ? 2.6 : 6;
                pts.push(`${s.x + r * Math.cos(a)},${s.y + r * Math.sin(a)}`);
            }
            els.push(
                <polygon key={`s${i}`} points={pts.join(" ")} fill={color} />,
            );
        }
    });
    const Sym = SYMBOLS[d.symbol].Icon;
    if (Sym)
        els.push(
            <Sym
                key="sym"
                x={72}
                y={72}
                width={56}
                height={56}
                color={color}
                strokeWidth={1.5}
            />,
        );
    if (d.text)
        els.push(
            <text
                key="txt"
                fill={color}
                fontSize="12"
                fontFamily="Arial, sans-serif"
                textAnchor="middle"
            >
                <textPath href="#arc" startOffset="50%">
                    {d.text}
                </textPath>
            </text>,
        );
    return <>{els}</>;
}
