"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { useReducedMotion } from "framer-motion";
import { C } from "@/lib/colors";

import { ASSETS } from "@/components/artifact-discovery/constants/assets";
import { CoinFace } from "@/components/artifact-discovery/coin/CoinFace";

export function Coin3D({
    command,
    zoom = 1,
    autoRotate = true,
    interactive = true,
    parallax = false,
    thickness = 16,
    priority = false,
    onVisibleSideChange,
    className = "",
    ariaLabel,
}) {
    const t = useTranslations("ArtifactDiscovery.coin");
    const resolvedAria = ariaLabel ?? t("aria3D");
    const reduced = useReducedMotion();
    const bodyRef = useRef(null);
    const onVisRef = useRef(onVisibleSideChange);
    const reducedRef = useRef(reduced);
    const state = useRef({
        angle: -22,
        target: -22,
        tilt: 6,
        tiltTarget: 6,
        z: 1,
        zoomTarget: 1,
        dragging: false,
        lastX: 0,
        lastY: 0,
        auto: autoRotate,
        px: 0,
        py: 0,
        pxs: 0,
        pys: 0,
        visible: "front",
        resumeTimer: null,
    });

    useEffect(() => {
        onVisRef.current = onVisibleSideChange;
    }, [onVisibleSideChange]);

    useEffect(() => {
        reducedRef.current = reduced;
    }, [reduced]);

    useEffect(() => {
        state.current.zoomTarget = zoom;
    }, [zoom]);

    useEffect(() => {
        if (!command) return;
        const s = state.current;
        clearTimeout(s.resumeTimer);
        if (command.type === "side") {
            s.auto = false;
            const base = command.side === "front" ? 0 : 180;
            s.target = Math.round((s.target - base) / 360) * 360 + base;
            s.tiltTarget = 0;
        } else if (command.type === "reset") {
            s.auto = autoRotate;
            s.target = Math.round(s.target / 360) * 360 - 22;
            s.tiltTarget = 6;
        }
    }, [command, autoRotate]);

    useEffect(() => {
        const el = bodyRef.current;
        if (!el) return undefined;
        let raf = 0;
        let last = performance.now();
        const onMove = (e) => {
            if (!parallax) return;
            state.current.px = (e.clientX / window.innerWidth) * 2 - 1;
            state.current.py = (e.clientY / window.innerHeight) * 2 - 1;
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        const loop = (time) => {
            const dt = Math.min(50, time - last);
            last = time;
            const s = state.current;
            const still = reducedRef.current;
            if (s.auto && !s.dragging && !still) s.target += dt * 0.016;
            s.angle +=
                (s.target - s.angle) * (s.dragging ? 0.4 : still ? 1 : 0.07);
            s.tilt += (s.tiltTarget - s.tilt) * 0.08;
            s.z += (s.zoomTarget - s.z) * 0.12;
            if (!still) {
                s.pxs += (s.px * 10 - s.pxs) * 0.05;
                s.pys += (s.py * -7 - s.pys) * 0.05;
            }
            const a = s.angle + s.pxs;
            el.style.transform = `scale(${s.z.toFixed(4)}) rotateX(${(s.tilt + s.pys).toFixed(3)}deg) rotateY(${a.toFixed(3)}deg)`;
            const norm = ((a % 360) + 360) % 360;
            el.style.setProperty(
                "--mm-sheen",
                `${((norm / 360) * 220 - 60).toFixed(1)}%`,
            );
            const vis =
                Math.cos((a * Math.PI) / 180) >= 0 ? "front" : "reverse";
            if (vis !== s.visible) {
                s.visible = vis;
                onVisRef.current?.(vis);
            }
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("pointermove", onMove);
            clearTimeout(state.current.resumeTimer);
        };
    }, [parallax]);

    const handlePointerDown = (e) => {
        if (!interactive) return;
        const s = state.current;
        s.dragging = true;
        s.auto = false;
        s.lastX = e.clientX;
        s.lastY = e.clientY;
        clearTimeout(s.resumeTimer);
        e.currentTarget.setPointerCapture?.(e.pointerId);
    };
    const handlePointerMove = (e) => {
        const s = state.current;
        if (!s.dragging) return;
        const dx = e.clientX - s.lastX;
        const dy = e.clientY - s.lastY;
        s.lastX = e.clientX;
        s.lastY = e.clientY;
        s.target += dx * 0.55;
        if (e.pointerType === "mouse")
            s.tiltTarget = Math.max(-28, Math.min(28, s.tiltTarget - dy * 0.3));
    };
    const endDrag = () => {
        const s = state.current;
        if (!s.dragging) return;
        s.dragging = false;
        if (autoRotate) {
            s.resumeTimer = setTimeout(() => {
                s.auto = true;
            }, 2600);
        }
    };
    const handleKeyDown = (e) => {
        if (!interactive) return;
        const s = state.current;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            s.auto = false;
            s.target += e.key === "ArrowLeft" ? -20 : 20;
        } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            s.tiltTarget = Math.max(
                -28,
                Math.min(28, s.tiltTarget + (e.key === "ArrowUp" ? 6 : -6)),
            );
        }
    };

    const layers = 14;
    const half = thickness / 2;

    return (
        <div
            role={interactive ? "group" : "img"}
            aria-label={
                interactive
                    ? `${resolvedAria}. ${t("rotateHint")}`
                    : resolvedAria
            }
            tabIndex={interactive ? 0 : -1}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={handleKeyDown}
            className={`mm-coin-stage relative aspect-square select-none rounded-full outline-none ${interactive ? "cursor-grab active:cursor-grabbing" : ""} ${className}`}
            style={{
                perspective: "1400px",
                touchAction: interactive ? "pan-y" : "auto",
            }}
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[12%] -bottom-[9%] h-[14%] rounded-[50%] blur-2xl"
                style={{ background: "rgba(0,0,0,0.85)" }}
            />
            <div
                ref={bodyRef}
                className="absolute inset-0"
                style={{
                    transformStyle: "preserve-3d",
                    willChange: "transform",
                }}
            >
                {Array.from({ length: layers }).map((_, i) => {
                    const z = -half + (thickness / (layers - 1)) * i;
                    return (
                        <div
                            key={i}
                            aria-hidden="true"
                            className="absolute inset-[0.6%] rounded-full"
                            style={{
                                transform: `translateZ(${z.toFixed(2)}px)`,
                                background: `radial-gradient(circle at 32% 28%, #9a7a52 0%, ${C.bronze} 38%, #2b1f14 78%)`,
                                boxShadow:
                                    "inset 0 0 0 1px rgba(224,189,134,0.18)",
                            }}
                        />
                    );
                })}
                <div
                    className="mm-face absolute inset-0 rounded-full"
                    style={{ transform: `translateZ(${half + 0.6}px)` }}
                >
                    <CoinFace
                        src={ASSETS.front}
                        alt={t("frontAlt")}
                        priority={priority}
                    />
                    <div
                        aria-hidden="true"
                        className="mm-sheen absolute inset-0 rounded-full"
                    />
                    <div
                        aria-hidden="true"
                        className="mm-rim absolute inset-0 rounded-full"
                    />
                </div>
                <div
                    className="mm-face absolute inset-0 rounded-full"
                    style={{
                        transform: `rotateY(180deg) translateZ(${half + 0.6}px)`,
                    }}
                >
                    <CoinFace
                        src={ASSETS.reverse}
                        alt={t("reverseAlt")}
                        priority={priority}
                    />
                    <div
                        aria-hidden="true"
                        className="mm-sheen absolute inset-0 rounded-full"
                    />
                    <div
                        aria-hidden="true"
                        className="mm-rim absolute inset-0 rounded-full"
                    />
                </div>
            </div>
        </div>
    );
}
