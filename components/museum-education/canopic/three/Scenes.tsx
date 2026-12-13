"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { JARS, type HeadKind, type JarMaterial } from "../../data/canopic";
import { JarModel } from "./JarModel";

/* ---------- shared lighting: warm museum spot + turquoise rim ---------- */
function MuseumLights() {
  return (
    <>
      <ambientLight intensity={0.35} color="#f3e3c8" />
      <hemisphereLight args={["#ffe7bf", "#0a0c0b", 0.45]} />
      <directionalLight position={[3.5, 6, 5]} intensity={2.4} color="#ffd9a0" castShadow />
      <directionalLight position={[-4, 3, -4]} intensity={1.2} color="#16A6A0" />
      <pointLight position={[0, 0.4, 3]} intensity={3} distance={6} color="#C5A06A" />
    </>
  );
}

function Plinth({ radius = 1.1 }: { radius?: number }) {
  return (
    <mesh position={[0, -0.08, 0]} receiveShadow>
      <cylinderGeometry args={[radius, radius * 1.06, 0.16, 64]} />
      <meshStandardMaterial color="#1a1814" roughness={0.6} metalness={0.2} />
    </mesh>
  );
}

/* Only renders frames while on screen (saves battery on phones). */
function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, on] as const;
}

const reduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ======================================================================
   1) Hero line-up of the four jars
   ====================================================================== */
function FitLineup() {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const halfW = 3.15;
    const z = Math.max(7.5, halfW / (Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * aspect));
    cam.position.set(0, 2.5, z);
    cam.lookAt(0, 1.55, 0);
    cam.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

function LineupJar({
  head,
  index,
  active,
  isEn,
  onPick,
}: {
  head: HeadKind;
  index: number;
  active: boolean;
  isEn: boolean;
  onPick: (h: HeadKind) => void;
}) {
  const g = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  // RTL: first jar (Imsety) sits on the right; LTR: first jar sits on the left.
  const x = isEn ? -2.3 + index * 1.53 : 2.3 - index * 1.53;
  const z = index === 1 || index === 2 ? 0.35 : -0.2;
  const still = reduceMotion();

  useFrame((state, dt) => {
    if (!g.current) return;
    const t = state.clock.elapsedTime;
    if (!still) g.current.rotation.y = Math.sin(t * 0.35 + index) * 0.55;
    const lift = hover || active ? 0.16 : 0;
    g.current.position.y = THREE.MathUtils.damp(g.current.position.y, lift, 6, dt);
  });

  return (
    <group position={[x, 0, z]}>
      <group
        ref={g}
        onClick={(e) => {
          e.stopPropagation();
          onPick(head);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = "";
        }}
      >
        <JarModel head={head} material="alabaster" seed={index + 1} glow={hover || active ? 1 : 0} />
      </group>
    </group>
  );
}

export function JarLineupScene({ active, onPick }: { active: HeadKind | null; onPick: (h: HeadKind) => void }) {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  const { isEn } = useMeLocale();
  return (
    <div ref={ref} style={{ position: "absolute", inset: 0 }}>
      <Canvas
        frameloop={on ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ fov: 32, near: 0.1, far: 60, position: [0, 2.2, 9] }}
        gl={{ antialias: true, alpha: true }}
        shadows
      >
        <FitLineup />
        <MuseumLights />
        {JARS.map((j, i) => (
          <LineupJar key={j.id} head={j.id} index={i} active={active === j.id} isEn={isEn} onPick={onPick} />
        ))}
        <ContactShadows position={[0, -0.01, 0]} opacity={0.65} scale={10} blur={2.6} far={3} color="#000" />
      </Canvas>
    </div>
  );
}

/* ======================================================================
   2) Single-jar inspector / designer stage with orbit controls
   ====================================================================== */
function Spinner({ children, spin }: { children: React.ReactNode; spin: boolean }) {
  const g = useRef<THREE.Group>(null);
  const t0 = useRef(0);
  useEffect(() => {
    // little entrance rise whenever the shown jar changes (component is keyed)
    t0.current = 1;
  }, []);
  useFrame((_, dt) => {
    if (!g.current) return;
    if (t0.current > 0) {
      t0.current = Math.max(0, t0.current - dt * 1.6);
      g.current.position.y = -0.25 * t0.current * t0.current;
    }
    if (spin) g.current.rotation.y += dt * 0.35;
  });
  return <group ref={g}>{children}</group>;
}

function FitStage() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / size.height;
    const z = aspect < 0.95 ? 8.8 : 7.4;
    camera.position.set(0, 2.4, z);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

export function JarStageScene({
  head,
  material,
  accent = "#C5A06A",
  owner = "",
  seed = 1,
}: {
  head: HeadKind;
  material: JarMaterial;
  accent?: string;
  owner?: string;
  seed?: number;
}) {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  const [interacting, setInteracting] = useState(false);
  const still = reduceMotion();

  return (
    <div ref={ref} style={{ position: "absolute", inset: 0 }}>
      <Canvas
        frameloop={on ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ fov: 30, near: 0.1, far: 50, position: [0, 2.4, 7.4] }}
        gl={{ antialias: true, alpha: true }}
        shadows
      >
        <FitStage />
        <MuseumLights />
        <Spinner key={`${head}-${material}`} spin={!interacting && !still}>
          <JarModel head={head} material={material} accent={accent} owner={owner} seed={seed} />
        </Spinner>
        <Plinth />
        <ContactShadows position={[0, -0.159, 0]} opacity={0.6} scale={6} blur={2.4} far={2} color="#000" />
        <OrbitControls
          target={[0, 1.5, 0]}
          enablePan={false}
          minDistance={4}
          maxDistance={9}
          minPolarAngle={0.35}
          maxPolarAngle={Math.PI / 2 + 0.05}
          enableDamping
          onStart={() => setInteracting(true)}
          onEnd={() => setTimeout(() => setInteracting(false), 2500)}
        />
      </Canvas>
    </div>
  );
}
