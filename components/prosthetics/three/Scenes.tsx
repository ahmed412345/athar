"use client";

import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useMeLocale, type MeLocale } from "@/components/museum-education/lib/i18n";
import type { EraId } from "../data/eras";
import type { LimbDesign } from "../journey/ProstheticsJourney";
import { EraModel } from "./EraModels";
import { glowMaterial, goldMaterial, makeMaterial, nameplateTex } from "./materials";
import { Blade, Foot, Forearm, Hand, Knee, Pylon, Socket } from "./parts";

const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Lights() {
  return (
    <>
      <ambientLight intensity={0.35} color="#f3e3c8" />
      <hemisphereLight args={["#ffe7bf", "#0a0c0b", 0.5]} />
      <directionalLight position={[3.5, 6, 5]} intensity={2.3} color="#ffd9a0" castShadow />
      <directionalLight position={[-4, 3, -3]} intensity={1.4} color="#16A6A0" />
      <pointLight position={[0, 0.5, 3]} intensity={2.5} distance={7} color="#C5A06A" />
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

function Frame({ children, camera, shadowsY = 0 }: { children: React.ReactNode; camera: [number, number, number]; shadowsY?: number }) {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  return (
    <div ref={ref} style={{ position: "absolute", inset: 0 }}>
      <Canvas frameloop={on ? "always" : "never"} dpr={[1, 1.75]} shadows gl={{ antialias: true, alpha: true }} camera={{ fov: 32, position: camera, near: 0.1, far: 60 }}>
        <Lights />
        {children}
        <ContactShadows position={[0, shadowsY, 0]} opacity={0.6} scale={8} blur={2.6} far={3} color="#000" />
      </Canvas>
    </div>
  );
}

/** Narrow canvases (phones) pull the camera back so the whole model fits. */
function Fit({ wide, narrow, target }: { wide: number; narrow: number; target: [number, number, number] }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const a = size.width / size.height;
    const z = a < 0.95 ? narrow : wide;
    camera.position.set(0, target[1] + 0.9, z);
    camera.lookAt(...target);
  }, [camera, size.width, size.height, wide, narrow, target]);
  return null;
}

/* ======================================================================
   1) «آلة الزمن» — the era model inside a golden portal, with a morph burst
   ====================================================================== */
function Portal() {
  const g = useRef<THREE.Group>(null);
  const gold = useMemo(() => goldMaterial(), []);
  const teal = useMemo(() => glowMaterial("#16A6A0", 0.9), []);
  useFrame((_, dt) => {
    if (g.current && !reduce()) g.current.rotation.z += dt * 0.08;
  });
  return (
    <group position={[0, 1.3, -0.9]}>
      <mesh material={gold}>
        <torusGeometry args={[1.85, 0.035, 16, 160]} />
      </mesh>
      <mesh material={teal}>
        <torusGeometry args={[1.68, 0.008, 8, 160]} />
      </mesh>
      <group ref={g}>
        {Array.from({ length: 60 }).map((_, i) => {
          const a = (i / 60) * Math.PI * 2;
          const long = i % 5 === 0;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.77, Math.sin(a) * 1.77, 0]} rotation={[0, 0, a]} material={long ? teal : gold}>
              <boxGeometry args={[long ? 0.12 : 0.06, 0.012, 0.012]} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function Sparks({ trigger }: { trigger: string }) {
  const N = 160;
  const pts = useRef<THREE.Points>(null);
  const vel = useMemo(() => new Float32Array(N * 3), []);
  const life = useRef(0);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    return g;
  }, []);
  const mat = useMemo(
    () => new THREE.PointsMaterial({ color: "#E0BD86", size: 0.05, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
    []
  );
  useEffect(() => {
    const p = geo.attributes.position.array as Float32Array;
    for (let i = 0; i < N; i++) {
      p[i * 3] = (Math.random() - 0.5) * 0.4;
      p[i * 3 + 1] = 1.2 + (Math.random() - 0.5) * 1.4;
      p[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
      const a = Math.random() * Math.PI * 2;
      const s = 0.8 + Math.random() * 1.8;
      vel[i * 3] = Math.cos(a) * s;
      vel[i * 3 + 1] = (Math.random() - 0.3) * 1.2;
      vel[i * 3 + 2] = Math.sin(a) * s;
    }
    geo.attributes.position.needsUpdate = true;
    life.current = 1;
  }, [trigger, geo, vel]);
  useFrame((_, dt) => {
    if (life.current <= 0) return;
    life.current = Math.max(0, life.current - dt * 0.9);
    const p = geo.attributes.position.array as Float32Array;
    for (let i = 0; i < N * 3; i++) p[i] += vel[i] * dt * life.current;
    geo.attributes.position.needsUpdate = true;
    mat.opacity = life.current;
  });
  return <points ref={pts} geometry={geo} material={mat} />;
}

function Morph({ id, leaving, onGone }: { id: EraId; leaving: boolean; onGone: () => void }) {
  const g = useRef<THREE.Group>(null);
  const s = useRef(leaving ? 1 : 0.001);
  const spin = useRef(0);
  useFrame((_, dt) => {
    if (!g.current) return;
    const goal = leaving ? 0 : 1;
    s.current = THREE.MathUtils.damp(s.current, goal, leaving ? 9 : 5, dt);
    if (!reduce()) spin.current += dt * (leaving ? 3 : 0.35);
    g.current.scale.setScalar(Math.max(0.001, s.current));
    g.current.rotation.y = spin.current + (1 - s.current) * 2.4;
    if (leaving && s.current < 0.02) onGone();
  });
  return (
    <group ref={g}>
      <EraModel id={id} />
    </group>
  );
}

export function TimeMachineScene({ era }: { era: EraId }) {
  const [slots, setSlots] = useState<{ id: EraId; key: number; leaving: boolean }[]>([{ id: era, key: 0, leaving: false }]);
  const k = useRef(1);
  useEffect(() => {
    setSlots((cur) => {
      if (cur.some((c) => c.id === era && !c.leaving)) return cur;
      return [...cur.map((c) => ({ ...c, leaving: true })), { id: era, key: k.current++, leaving: false }];
    });
  }, [era]);
  return (
    <Frame camera={[0, 2.2, 7.4]}>
      <Fit wide={7.4} narrow={8.8} target={[0, 1.25, 0]} />
      <Portal />
      {slots.map((s) => (
        <Morph key={s.key} id={s.id} leaving={s.leaving} onGone={() => setSlots((c) => c.filter((x) => x.key !== s.key))} />
      ))}
      <Sparks trigger={era} />
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <cylinderGeometry args={[1.3, 1.38, 0.12, 64]} />
        <meshStandardMaterial color="#17150f" roughness={0.55} metalness={0.3} />
      </mesh>
      <OrbitControls target={[0, 1.2, 0]} enablePan={false} enableZoom={false} minPolarAngle={0.6} maxPolarAngle={Math.PI / 2} enableDamping />
    </Frame>
  );
}

/* ======================================================================
   2) Bionic hand driven by a (simulated) muscle signal
   ====================================================================== */
export function BionicHandScene({ target, signal }: { target: number[]; signal: number }) {
  const m = useMemo(
    () => ({
      shell: makeMaterial("carbon"),
      finger: new THREE.MeshStandardMaterial({ color: "#c9ccd1", roughness: 0.28, metalness: 0.85 }),
      joint: new THREE.MeshStandardMaterial({ color: "#1b1f22", roughness: 0.4, metalness: 0.5 }),
      palm: new THREE.MeshStandardMaterial({ color: "#23272b", roughness: 0.45, metalness: 0.4 }),
      glow: glowMaterial("#16A6A0", 0.5),
      gold: goldMaterial(),
    }),
    []
  );
  const tgt = useRef(target);
  tgt.current = target;
  (m.glow as THREE.MeshStandardMaterial).emissiveIntensity = 0.3 + signal * 3;
  return (
    <Frame camera={[0, 2.3, 6.6]}>
      <Fit wide={6.4} narrow={7.6} target={[0, 1.45, 0]} />
      <group rotation={[0.08, -0.95, 0]}>
        <Forearm mat={m.shell} length={1.4} top={0.2} bottom={0.31} />
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[Math.sin(i * 0.75 - 1.1) * 0.305, 0.45, Math.cos(i * 0.75 - 1.1) * 0.305]} material={m.glow}>
            <boxGeometry args={[0.07, 0.12, 0.02]} />
          </mesh>
        ))}
        <mesh position={[0, 1.36, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.gold}>
          <torusGeometry args={[0.205, 0.02, 10, 48]} />
        </mesh>
        <group position={[0, 1.76, 0]}>
          <Hand target={tgt} mat={m.finger} joint={m.joint} palmMat={m.palm} speed={9} />
        </group>
      </group>
      <OrbitControls target={[0, 1.4, 0]} enablePan={false} enableZoom={false} minPolarAngle={0.5} maxPolarAngle={Math.PI / 2} enableDamping />
    </Frame>
  );
}

/* ======================================================================
   3) Modern leg, explodable into its parts
   ====================================================================== */
const PART_Y: Record<string, [number, number]> = {
  foot: [0.02, 0],
  pylon: [0.3, 0.3],
  knee: [1.38, 0.65],
  socket: [1.58, 1.05],
  liner: [1.66, 1.55],
};

function Pickable({ id, active, onPick, children, explode }: { id: string; active: string; onPick: (id: string) => void; explode: React.MutableRefObject<number>; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  useFrame((_, dt) => {
    if (!g.current) return;
    const [base, off] = PART_Y[id];
    g.current.position.y = THREE.MathUtils.damp(g.current.position.y, base + off * explode.current, 6, dt);
    const sc = active === id || hover ? 1.04 : 1;
    g.current.scale.setScalar(THREE.MathUtils.damp(g.current.scale.x, sc, 8, dt));
    g.current.traverse((o) => {
      const mm = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (mm && "emissive" in mm && !mm.userData.glow) {
        mm.emissive.set(active === id ? "#C5A06A" : "#000");
        mm.emissiveIntensity = active === id ? 0.25 : 0;
      }
    });
  });
  return (
    <group
      ref={g}
      position={[0, PART_Y[id][0], 0]}
      onClick={(e) => {
        e.stopPropagation();
        onPick(id);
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
      {children}
    </group>
  );
}

export function ExplodedLegScene({ explode, active, onPick }: { explode: number; active: string; onPick: (id: string) => void }) {
  // each part gets its own material instance so highlighting one does not light the others
  const m = useMemo(() => {
    const glow = glowMaterial();
    glow.userData.glow = true;
    return {
      foot: makeMaterial("carbon"),
      sole: new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.7 }),
      pylon: makeMaterial("titanium"),
      kneeBody: new THREE.MeshStandardMaterial({ color: "#22262a", roughness: 0.4, metalness: 0.5 }),
      kneeAcc: makeMaterial("titanium"),
      glow,
      socket: makeMaterial("carbon"),
      liner: makeMaterial("silicone"),
    };
  }, []);
  const ex = useRef(explode);
  ex.current = explode;
  return (
    <Frame camera={[0, 2.6, 8]}>
      <Fit wide={8.4} narrow={10.2} target={[0, 1.7, 0]} />
      <group rotation={[0, -0.5, 0]}>
        <Pickable id="foot" active={active} onPick={onPick} explode={ex}>
          <Foot mat={m.foot} sole={m.sole} />
        </Pickable>
        <Pickable id="pylon" active={active} onPick={onPick} explode={ex}>
          <Pylon mat={m.pylon} h={0.9} />
        </Pickable>
        <Pickable id="knee" active={active} onPick={onPick} explode={ex}>
          <Knee body={m.kneeBody} accent={m.kneeAcc} glow={m.glow} />
        </Pickable>
        <Pickable id="socket" active={active} onPick={onPick} explode={ex}>
          <Socket mat={m.socket} h={0.95} />
        </Pickable>
        <Pickable id="liner" active={active} onPick={onPick} explode={ex}>
          <Socket mat={m.liner} h={0.85} rTop={0.3} rBot={0.18} />
        </Pickable>
      </group>
      <OrbitControls target={[0, 1.5, 0]} enablePan={false} enableZoom={false} minPolarAngle={0.4} maxPolarAngle={Math.PI / 2} enableDamping />
    </Frame>
  );
}

/* ======================================================================
   4) Designer: the student's own limb
   ====================================================================== */
function DesignedLimb({ d, locale }: { d: LimbDesign; locale: MeLocale }) {
  const g = useRef<THREE.Group>(null);
  const t = useRef(0);
  const shell = useMemo(() => makeMaterial(d.material === "wood" ? "wood" : d.material), [d.material]);
  const accent = useMemo(() => goldMaterial(d.accent), [d.accent]);
  const glow = useMemo(() => glowMaterial(d.accent, 1.4), [d.accent]);
  const metal = useMemo(() => makeMaterial("titanium"), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1d2124", roughness: 0.45, metalness: 0.4 }), []);
  const plate = useMemo(() => new THREE.MeshStandardMaterial({ map: nameplateTex(d.owner, d.accent, locale), roughness: 0.4 }), [d.owner, d.accent, locale]);
  const curl = useRef([0, 0, 0, 0, 0]);
  useFrame((_, dt) => {
    t.current += dt;
    if (g.current && !reduce()) g.current.rotation.y += dt * 0.3;
    const k = d.control === "body" ? 0.15 : (Math.sin(t.current * 1.3) + 1) / 2;
    curl.current = d.control === "body" ? [0.3, 0.3, 0.3, 0.3, 0.2] : [k, k, k, k, k * 0.8];
    (glow as THREE.MeshStandardMaterial).emissiveIntensity = d.control === "body" ? 0 : 0.5 + k * 1.8;
  });

  return (
    <group ref={g}>
      {d.kind === "arm" ? (
        <group position={[0, 0.1, 0]}>
          <Forearm mat={shell} length={1.4} top={0.2} bottom={0.31} />
          {[0.3, 1.0].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={accent}>
              <torusGeometry args={[0.3 - y * 0.08, 0.016, 8, 48]} />
            </mesh>
          ))}
          {d.control === "body" && (
            <mesh position={[0.26, 0.8, -0.1]} material={dark}>
              <cylinderGeometry args={[0.012, 0.012, 1.6, 6]} />
            </mesh>
          )}
          {d.control !== "body" &&
            [0, 1, 2].map((i) => (
              <mesh key={i} position={[Math.sin(i * 0.8 - 0.8) * 0.3, 0.45, Math.cos(i * 0.8 - 0.8) * 0.3]} material={glow}>
                <boxGeometry args={[0.07, 0.11, 0.02]} />
              </mesh>
            ))}
          {d.control === "smart" && (
            <mesh position={[0, 0.85, 0.235]} rotation={[-0.08, 0, 0]} material={glow}>
              <boxGeometry args={[0.16, 0.08, 0.01]} />
            </mesh>
          )}
          <mesh position={[0, 0.66, 0.27]} rotation={[-0.12, 0, 0]} material={plate}>
            <planeGeometry args={[0.36, 0.09]} />
          </mesh>
          <group position={[0, 1.76, 0]}>
            <Hand target={curl} mat={d.material === "wood" ? shell : metal} joint={dark} palmMat={shell} />
          </group>
        </group>
      ) : (
        <group>
          <Foot mat={shell} sole={dark} />
          <group position={[0, 0.3, 0]}>
            <Pylon mat={metal} h={0.9} />
          </group>
          <group position={[0, 1.38, 0]}>
            <Knee body={d.control === "smart" ? dark : shell} accent={accent} glow={d.control === "body" ? undefined : glow} />
          </group>
          <group position={[0, 1.58, 0]}>
            <Socket mat={shell} h={0.95} />
            <mesh position={[0, 0.5, 0.3]} rotation={[-0.08, 0, 0]} material={plate}>
              <planeGeometry args={[0.36, 0.09]} />
            </mesh>
            <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]} material={accent}>
              <torusGeometry args={[0.36, 0.018, 8, 60]} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
}

export function DesignerScene({ design }: { design: LimbDesign }) {
  const { locale } = useMeLocale();
  return (
    <Frame camera={[0, 2.4, 7.4]}>
      <Fit wide={7.2} narrow={8.6} target={[0, 1.35, 0]} />
      <DesignedLimb d={design} locale={locale} />
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <cylinderGeometry args={[1.0, 1.06, 0.12, 64]} />
        <meshStandardMaterial color="#17150f" roughness={0.55} metalness={0.3} />
      </mesh>
      <OrbitControls target={[0, 1.3, 0]} enablePan={false} enableZoom={false} minPolarAngle={0.5} maxPolarAngle={Math.PI / 2} enableDamping />
    </Frame>
  );
}

