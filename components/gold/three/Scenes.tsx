"use client";

import { ContactShadows, Environment, Html, Lightformer, OrbitControls, Sparkles } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { MaskModel, NubModel, type Paint, type PartId } from "./MaskModel";

/* Studio lighting built from light panels (no HDR download) — gives gold its reflections. */
function GoldStudio({ intensity = 1 }: { intensity?: number }) {
  return (
    <Environment resolution={256} frames={1} environmentIntensity={intensity}>
      <Lightformer form="rect" intensity={4} color="#ffd9a0" position={[2, 3, 4]} scale={[4, 2, 1]} />
      <Lightformer form="rect" intensity={2.5} color="#ffe9c4" position={[-4, 1, 2]} scale={[2, 4, 1]} />
      <Lightformer form="ring" intensity={0.8} color="#16A6A0" position={[-2, 2, -4]} scale={3} />
      <Lightformer form="rect" intensity={3} color="#ffe2b0" position={[0, 0.4, 6]} scale={[3, 3, 1]} />
      <Lightformer form="rect" intensity={1.5} color="#fff3dc" position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 6, 1]} />
      <Lightformer form="rect" intensity={0.6} color="#705337" position={[0, -3, 2]} scale={[8, 1, 1]} />
    </Environment>
  );
}

function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "120px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, on] as const;
}

function Fit({ wide, narrow, y = 0 }: { wide: number; narrow: number; y?: number }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const z = size.width / size.height < 0.95 ? narrow : wide;
    camera.position.set(0, y + 0.3, z);
    camera.lookAt(0, y, 0);
  }, [camera, size.width, size.height, wide, narrow, y]);
  return null;
}

const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Shell({ children, cam }: { children: React.ReactNode; cam: [number, number, number] }) {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  return (
    <div ref={ref} style={{ position: "absolute", inset: 0 }}>
      <Canvas frameloop={on ? "always" : "never"} dpr={[1, 1.75]} shadows gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }} camera={{ fov: 30, position: cam }}>
        {children}
      </Canvas>
    </div>
  );
}

/* ---------- Hero of chapter one: the «nub» gold sign ---------- */
export function NubScene() {
  return (
    <Shell cam={[0, 0.3, 7]}>
      <Fit wide={7} narrow={8.6} y={-0.3} />
      <GoldStudio />
      <ambientLight intensity={0.3} />
      <directionalLight position={[3, 5, 4]} intensity={1.5} color="#ffd9a0" />
      <NubModel />
      <Sparkles count={60} scale={[5, 4, 3]} size={3} speed={0.3} color="#E0BD86" />
      <ContactShadows position={[0, -2.2, 0]} opacity={0.5} scale={7} blur={2.8} far={3} />
    </Shell>
  );
}

/* ---------- The mask: reveal / inspect / measure / paint ---------- */
function Revealer({ revealed, children }: { revealed: boolean; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const k = useRef(revealed ? 1 : 0);
  const { scene } = useThree();
  useFrame((s, dt) => {
    k.current = THREE.MathUtils.damp(k.current, revealed ? 1 : 0, 2.2, dt);
    (scene as THREE.Scene & { environmentIntensity?: number }).environmentIntensity = 0.06 + k.current * 0.94;
    if (g.current) {
      const goal = revealed || reduce() ? 0 : Math.sin(s.clock.elapsedTime * 0.5) * 0.5;
      g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, goal, revealed ? 3 : 8, dt);
    }
  });
  return <group ref={g}>{children}</group>;
}

type MeasureLabels = { height: string; width: string; depth: string };

function Measure({ dir, labels }: { dir: "rtl" | "ltr"; labels: MeasureLabels }) {
  const line = useMemo(() => new THREE.MeshBasicMaterial({ color: "#16A6A0" }), []);
  const label = (text: string) => (
    <div className="gd-measure" dir={dir}>
      {text}
    </div>
  );
  return (
    <group>
      {/* height 54 cm */}
      <mesh position={[1.55, 0, 0]} material={line}>
        <boxGeometry args={[0.015, 2.7, 0.015]} />
      </mesh>
      {[-1.35, 1.35].map((y) => (
        <mesh key={y} position={[1.55, y, 0]} material={line}>
          <boxGeometry args={[0.18, 0.015, 0.015]} />
        </mesh>
      ))}
      <Html position={[1.62, 0, 0]} center>
        {label(labels.height)}
      </Html>
      {/* width 39.3 cm */}
      <mesh position={[0, -1.55, 0.6]} material={line}>
        <boxGeometry args={[1.97, 0.015, 0.015]} />
      </mesh>
      <Html position={[0, -1.7, 0.6]} center>
        {label(labels.width)}
      </Html>
      {/* depth 49 cm */}
      <mesh position={[-1.2, -1.35, -0.2]} rotation={[0, Math.PI / 2, 0]} material={line}>
        <boxGeometry args={[2.45, 0.015, 0.015]} />
      </mesh>
      <Html position={[-1.1, -1.5, 0.4]} center>
        {label(labels.depth)}
      </Html>
    </group>
  );
}

function AutoSpin({ on, children }: { on: boolean; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (g.current && on && !reduce()) g.current.rotation.y += dt * 0.25;
  });
  return <group ref={g}>{children}</group>;
}

export function MaskScene({
  revealed = true,
  active = null,
  onPick,
  measure = false,
  spin = false,
  paint,
  turnTo,
  interactive = true,
}: {
  revealed?: boolean;
  active?: PartId | null;
  onPick?: (id: PartId) => void;
  measure?: boolean;
  spin?: boolean;
  paint?: Paint;
  turnTo?: "front" | "back" | null;
  interactive?: boolean;
}) {
  const { dir, t } = useMeLocale();
  const measureLabels: MeasureLabels = {
    height: t("الارتفاع 54 سم", "Height 54 cm"),
    width: t("العرض 39.3 سم", "Width 39.3 cm"),
    depth: t("العمق 49 سم", "Depth 49 cm"),
  };

  return (
    <Shell cam={[0, 0.3, 8.2]}>
      <Fit wide={8.2} narrow={10} y={-0.1} />
      <GoldStudio />
      <ambientLight intensity={0.15} />
      <spotLight position={[2.5, 5, 5]} angle={0.5} penumbra={0.8} intensity={revealed ? 60 : 4} color="#ffd9a0" castShadow />
      <directionalLight position={[-3, 2, -4]} intensity={1.2} color="#16A6A0" />
      <Revealer revealed={revealed}>
        <AutoSpin on={spin}>
          <Turn to={turnTo}>
            <MaskModel active={active} onPick={onPick} paint={paint} />
          </Turn>
        </AutoSpin>
      </Revealer>
      {measure && <Measure dir={dir} labels={measureLabels} />}
      {revealed && <Sparkles count={40} scale={[4, 4, 3]} size={2.5} speed={0.25} color="#E0BD86" />}
      <ContactShadows position={[0, -1.4, 0]} opacity={0.55} scale={6} blur={2.6} far={3} />
      {interactive && <OrbitControls target={[0, -0.1, 0]} enablePan={false} enableZoom={false} minPolarAngle={0.9} maxPolarAngle={Math.PI / 2 + 0.25} enableDamping />}
    </Shell>
  );
}

function Turn({ to, children }: { to?: "front" | "back" | null; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!g.current || !to) return;
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, to === "back" ? Math.PI : 0, 4, dt);
  });
  return <group ref={g}>{children}</group>;
}
