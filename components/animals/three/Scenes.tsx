"use client";

import { ContactShadows, Html, OrbitControls, Sparkles } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import type { Figure } from "../journey/AnimalsJourney";
import { Bob, clayMat, Quadruped, type Kind } from "./Figurines";

const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Lights() {
  return (
    <>
      <ambientLight intensity={0.45} color="#f3e3c8" />
      <hemisphereLight args={["#ffe7bf", "#0a0c0b", 0.6]} />
      <spotLight position={[3, 6, 4]} angle={0.55} penumbra={0.8} intensity={55} color="#ffd9a0" castShadow />
      <directionalLight position={[-4, 3, -3]} intensity={1.2} color="#16A6A0" />
      <pointLight position={[0, 1, 3]} intensity={3} distance={7} color="#C5A06A" />
    </>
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

function Fit({ wide, narrow, y = 0.9, h = 0.6 }: { wide: number; narrow: number; y?: number; h?: number }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const z = size.width / size.height < 0.95 ? narrow : wide;
    camera.position.set(0, y + h, z);
    camera.lookAt(0, y, 0);
  }, [camera, size.width, size.height, wide, narrow, y, h]);
  return null;
}

function Shell({ children, cam = [0, 1.6, 6] }: { children: React.ReactNode; cam?: [number, number, number] }) {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  return (
    <div ref={ref} style={{ position: "absolute", inset: 0 }}>
      <Canvas frameloop={on ? "always" : "never"} dpr={[1, 1.75]} shadows gl={{ antialias: true, alpha: true }} camera={{ fov: 30, position: cam }}>
        <Lights />
        {children}
      </Canvas>
    </div>
  );
}

function Plinth({ r = 1.3 }: { r?: number }) {
  return (
    <mesh position={[0, -0.06, 0]} receiveShadow>
      <cylinderGeometry args={[r, r * 1.05, 0.12, 64]} />
      <meshStandardMaterial color="#17150f" roughness={0.55} metalness={0.3} />
    </mesh>
  );
}

/* ======================================================================
   1) Museum vitrine: five clay figures on a turning carousel
   ====================================================================== */
const ORDER: Kind[] = ["ox", "donkey", "horse", "sheep", "camel"];

function Carousel({ active, onPick }: { active: Kind; onPick: (k: Kind) => void }) {
  const g = useRef<THREE.Group>(null);
  const idx = ORDER.indexOf(active);
  const mats = useMemo(() => Object.fromEntries(ORDER.map((k) => [k, clayMat(k === "sheep" ? "#cdb08a" : "#b5653a")])), []);
  const loads: Record<Kind, "amphorae" | "sacks" | "plough" | "none"> = { ox: "plough", donkey: "sacks", horse: "none", sheep: "none", camel: "amphorae" };
  useFrame((_, dt) => {
    if (!g.current) return;
    const target = -(idx / ORDER.length) * Math.PI * 2;
    let cur = g.current.rotation.y;
    // shortest path
    while (target - cur > Math.PI) cur += Math.PI * 2;
    while (target - cur < -Math.PI) cur -= Math.PI * 2;
    g.current.rotation.y = THREE.MathUtils.damp(cur, target, 3.5, dt);
    ORDER.forEach((k) => {
      const m = mats[k] as THREE.MeshStandardMaterial;
      m.emissiveIntensity = THREE.MathUtils.damp(m.emissiveIntensity, k === active ? 0.12 : 0, 5, dt);
    });
  });
  return (
    <group ref={g}>
      {ORDER.map((k, i) => {
        const a = (i / ORDER.length) * Math.PI * 2;
        return (
          <group
            key={k}
            position={[Math.sin(a) * 2.15, 0, Math.cos(a) * 2.15]}
            rotation={[0, a, 0]}
            scale={k === active ? 1.15 : 0.85}
            onClick={(e) => {
              e.stopPropagation();
              onPick(k);
            }}
            onPointerOver={() => (document.body.style.cursor = "pointer")}
            onPointerOut={() => (document.body.style.cursor = "")}
          >
            <Quadruped kind={k} mat={mats[k]} load={loads[k]} />
          </group>
        );
      })}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <cylinderGeometry args={[3.0, 3.1, 0.12, 80]} />
        <meshStandardMaterial color="#17150f" roughness={0.55} metalness={0.3} />
      </mesh>
    </group>
  );
}

export function VitrineScene({ active, onPick }: { active: Kind; onPick: (k: Kind) => void }) {
  return (
    <Shell cam={[0, 2.2, 7.4]}>
      <Fit wide={8.8} narrow={11.5} y={0.9} h={1.4} />
      <Carousel active={active} onPick={onPick} />
      <Sparkles count={50} scale={[6, 3, 4]} size={2.5} speed={0.3} color="#E0BD86" position={[0, 1.4, 0]} />
      <ContactShadows position={[0, 0.01, 0]} opacity={0.5} scale={8} blur={2.6} far={3} />
    </Shell>
  );
}

/* ======================================================================
   2) The Met figurine: close looking with hotspots
   ====================================================================== */
export function ObjectScene({ spot }: { spot: string | null }) {
  const { t } = useMeLocale();
  const rulerLabel = t("11.8 سم فقط!", "Only 11.8 cm!");
  return (
    <Shell cam={[0, 1.6, 6]}>
      <Fit wide={5.6} narrow={7} y={0.95} h={0.5} />
      <ObjectInner spot={spot} />
      {spot === "size" && <Ruler label={rulerLabel} />}
      <Plinth r={1.4} />
      <ContactShadows position={[0, 0.01, 0]} opacity={0.55} scale={6} blur={2.4} far={3} />
      <OrbitControls target={[0, 0.95, 0]} enablePan={false} enableZoom={false} minPolarAngle={0.5} maxPolarAngle={Math.PI / 2} enableDamping />
    </Shell>
  );
}

function ObjectInner({ spot }: { spot: string | null }) {
  const mat = useMemo(() => clayMat("#b5653a"), []);
  const glow = useMemo(() => clayMat("#c97a4a", 0.35), []);
  const g = useRef<THREE.Group>(null);
  useFrame((s, dt) => {
    if (!g.current) return;
    const goal = spot === "head" || spot === "neck" ? 0.35 : spot === "amphorae" ? -0.6 : spot === "legs" ? 0.2 : Math.sin(s.clock.elapsedTime * 0.3) * 0.4;
    if (!reduce()) g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, goal, 2.5, dt);
    (glow as THREE.MeshStandardMaterial).emissiveIntensity = 0.2 + Math.sin(s.clock.elapsedTime * 4) * 0.12;
  });
  return (
    <group ref={g}>
      <Quadruped kind="camel" mat={mat} load="amphorae" loadMat={spot === "amphorae" ? glow : mat} />
      {spot && spot !== "amphorae" && <SpotMarker spot={spot} />}
    </group>
  );
}

function SpotMarker({ spot }: { spot: string }) {
  const pos: Record<string, [number, number, number]> = { head: [0.95, 1.72, 0], neck: [0.82, 1.3, 0], legs: [0.3, 0.4, 0.3] };
  const p = pos[spot];
  const ring = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (ring.current) {
      const k = 1 + ((s.clock.elapsedTime * 0.8) % 1) * 0.8;
      ring.current.scale.setScalar(k);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = 1 - (k - 1) / 0.8;
    }
  });
  if (!p) return null;
  return (
    <group position={p}>
      <mesh>
        <sphereGeometry args={[0.04, 12, 10]} />
        <meshBasicMaterial color="#16A6A0" />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[0.1, 0.13, 32]} />
        <meshBasicMaterial color="#16A6A0" transparent side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Ruler({ label }: { label: string }) {
  return (
    <group position={[1.6, 0, 0.3]}>
      <mesh position={[0, 0.97, 0]}>
        <boxGeometry args={[0.02, 1.94, 0.02]} />
        <meshBasicMaterial color="#16A6A0" />
      </mesh>
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[-0.04, i * (1.94 / 11.8), 0]}>
          <boxGeometry args={[i % 5 === 0 ? 0.14 : 0.07, 0.01, 0.01]} />
          <meshBasicMaterial color="#16A6A0" />
        </mesh>
      ))}
      <Html position={[0.1, 2.08, 0]} center>
        <div className="gd-measure">{label}</div>
      </Html>
    </group>
  );
}

/* ======================================================================
   3) Load the camel: goods pile up; overload makes it sink and wobble
   ====================================================================== */
export function LoadScene({ goods, over }: { goods: string[]; over: boolean }) {
  return (
    <Shell cam={[0, 1.6, 6.4]}>
      <Fit wide={6} narrow={7.6} y={0.95} h={0.5} />
      <LoadInner goods={goods} over={over} />
      <Plinth r={1.5} />
      <ContactShadows position={[0, 0.01, 0]} opacity={0.55} scale={6} blur={2.4} far={3} />
      <OrbitControls target={[0, 0.95, 0]} enablePan={false} enableZoom={false} minPolarAngle={0.5} maxPolarAngle={Math.PI / 2} enableDamping />
    </Shell>
  );
}

function LoadInner({ goods, over }: { goods: string[]; over: boolean }) {
  const mat = useMemo(() => clayMat("#b5653a"), []);
  const g = useRef<THREE.Group>(null);
  const sink = useRef(0);
  useFrame((s, dt) => {
    if (!g.current) return;
    sink.current = THREE.MathUtils.damp(sink.current, over ? 0.18 : 0, 4, dt);
    g.current.position.y = -sink.current;
    g.current.rotation.z = over && !reduce() ? Math.sin(s.clock.elapsedTime * 14) * 0.02 : 0;
  });
  return (
    <group rotation={[0, -0.5, 0]}>
      <group ref={g}>
        <Quadruped kind="camel" mat={mat} load="goods" goods={goods} />
      </group>
    </group>
  );
}

/* ======================================================================
   4) Clay workshop: the student's own figurine
   ====================================================================== */
export function WorkshopScene({ figure }: { figure: Figure }) {
  const mat = useMemo(() => clayMat(figure.clay), [figure.clay]);
  return (
    <Shell cam={[0, 1.6, 6]}>
      <Fit wide={5.8} narrow={7.2} y={0.9} h={0.5} />
      <group rotation={[0, -0.75, 0]}>
        <Bob amp={0} spin={reduce() ? 0 : 0.35}>
          <Quadruped kind={figure.kind} mat={mat} load={figure.load} />
        </Bob>
      </group>
      <Plinth r={1.4} />
      <Sparkles count={30} scale={[4, 3, 3]} size={2} speed={0.25} color="#E0BD86" position={[0, 1.2, 0]} />
      <ContactShadows position={[0, 0.01, 0]} opacity={0.55} scale={6} blur={2.4} far={3} />
      <OrbitControls target={[0, 0.9, 0]} enablePan={false} enableZoom={false} minPolarAngle={0.5} maxPolarAngle={Math.PI / 2} enableDamping />
    </Shell>
  );
}
