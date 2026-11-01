"use client";

import { C } from "@/lib/colors";

export function Particles() {
    const dots = [
        [12, 22, 6],
        [24, 70, 9],
        [38, 35, 7],
        [52, 82, 11],
        [66, 18, 8],
        [78, 60, 10],
        [88, 30, 7],
        [8, 88, 12],
        [46, 12, 9],
        [92, 78, 8],
    ];
    return (
        <div className="absolute inset-0">
            {dots.map(([x, y, d], i) => (
                <span
                    key={i}
                    className="mm-particle absolute size-[3px] rounded-full"
                    style={{
                        left: `${x}%`,
                        top: `${y}%`,
                        background: i % 3 === 0 ? C.turquoise : C.champagne,
                        animationDuration: `${d}s`,
                        animationDelay: `${i * 0.7}s`,
                    }}
                />
            ))}
        </div>
    );
}
