"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/* Parametric terracotta figurines, in the hand-modelled style of ancient clay animals. */

const texCache = new Map<string, THREE.CanvasTexture>();

export function clayTexture(color: string) {
  const hit = texCache.get(color);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const c = cv.getContext("2d")!;
  c.fillStyle = color;
  c.fillRect(0, 0, 256, 256);
  let s = 11;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = r() > 0.5 ? `rgba(60,25,8,${r() * 0.16})` : `rgba(255,220,180,${r() * 0.12})`;
    c.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
  }
  for (let i = 0; i < 14; i++) {
    c.strokeStyle = `rgba(70,30,10,${0.05 + r() * 0.08})`;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(r() * 256, r() * 256, 4 + r() * 14, 0, Math.PI * (1 + r()));
    c.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  texCache.set(color, t);
  return t;
}

export function clayMat(color = "#b5653a", emissive = 0) {
  return new THREE.MeshStandardMaterial({ map: clayTexture(color), roughness: 0.92, metalness: 0, emissive: new THREE.Color("#ffb070"), emissiveIntensity: emissive });
}

/* ---------- amphora (transport jar) ---------- */
let amphoraGeo: THREE.LatheGeometry | null = null;
function amphora() {
  if (!amphoraGeo) {
    const pts: [number, number][] = [
      [0.0, 0.0],
      [0.03, 0.02],
      [0.05, 0.1],
      [0.11, 0.26],
      [0.135, 0.4],
      [0.12, 0.5],
      [0.06, 0.56],
      [0.045, 0.66],
      [0.06, 0.68],
      [0.055, 0.7],
      [0.0, 0.7],
    ];
    amphoraGeo = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 32);
  }
  return amphoraGeo;
}

export function Amphora({ mat, scale = 1 }: { mat: THREE.Material; scale?: number }) {
  return (
    <group scale={scale}>
      <mesh geometry={amphora()} material={mat} castShadow />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.07, 0.6, 0]} rotation={[0, 0, s * 0.2]} material={mat}>
          <torusGeometry args={[0.045, 0.014, 8, 16, Math.PI]} />
        </mesh>
      ))}
      {/* ribbing on the neck, like the Met figurine */}
      {[0.6, 0.63, 0.66].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat}>
          <torusGeometry args={[0.05, 0.008, 6, 20]} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- quadruped ---------- */
export type Kind = "camel" | "ox" | "donkey" | "horse" | "sheep";
export type Load = "amphorae" | "sacks" | "plough" | "none" | "goods";

type Spec = {
  body: [number, number, number];
  bodyY: number;
  leg: number;
  legR: number;
  neck: [number, number, number][];
  neckR: number;
  head: [number, number, number];
  extra?: "hump" | "horns" | "ears" | "mane" | "wool";
};

const SPECS: Record<Kind, Spec> = {
  camel: { body: [0.64, 0.37, 0.32], bodyY: 0.95, leg: 0.8, legR: 0.1, neck: [[0.5, 1.02, 0], [0.75, 1.05, 0], [0.88, 1.35, 0], [0.92, 1.62, 0]], neckR: 0.11, head: [0.22, 0.13, 0.12], extra: "hump" },
  ox: { body: [0.7, 0.38, 0.34], bodyY: 0.85, leg: 0.62, legR: 0.09, neck: [[0.6, 0.95, 0], [0.8, 0.98, 0]], neckR: 0.18, head: [0.2, 0.17, 0.15], extra: "horns" },
  donkey: { body: [0.52, 0.27, 0.22], bodyY: 0.8, leg: 0.62, legR: 0.06, neck: [[0.42, 0.88, 0], [0.6, 1.05, 0], [0.68, 1.15, 0]], neckR: 0.1, head: [0.2, 0.1, 0.09], extra: "ears" },
  horse: { body: [0.6, 0.3, 0.24], bodyY: 1.0, leg: 0.82, legR: 0.06, neck: [[0.48, 1.08, 0], [0.66, 1.3, 0], [0.74, 1.5, 0]], neckR: 0.11, head: [0.24, 0.1, 0.09], extra: "mane" },
  sheep: { body: [0.48, 0.3, 0.28], bodyY: 0.62, leg: 0.42, legR: 0.05, neck: [[0.4, 0.7, 0], [0.52, 0.78, 0]], neckR: 0.1, head: [0.14, 0.11, 0.09], extra: "wool" },
};

function Leg({ x, z, len, r, mat }: { x: number; z: number; len: number; r: number; mat: THREE.Material }) {
  return (
    <group position={[x, len / 2, z]}>
      <mesh material={mat} castShadow>
        <cylinderGeometry args={[r * 1.15, r * 0.95, len, 12]} />
      </mesh>
      <mesh position={[0.02, -len / 2 + 0.03, 0]} scale={[1.4, 0.5, 1.2]} material={mat}>
        <sphereGeometry args={[r * 1.1, 12, 8]} />
      </mesh>
    </group>
  );
}

export function Quadruped({
  kind,
  mat,
  load = "none",
  loadMat,
  sink = 0,
  goods = [],
}: {
  kind: Kind;
  mat: THREE.Material;
  load?: Load;
  loadMat?: THREE.Material;
  sink?: number;
  goods?: string[];
}) {
  const s = SPECS[kind];
  const neckGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(s.neck.map((p) => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(curve, 24, s.neckR, 12, false);
  }, [s]);
  const end = s.neck[s.neck.length - 1];
  const lm = loadMat ?? mat;
  const [bx, by, bz] = s.body;
  const top = s.bodyY + by;

  return (
    <group position={[-0.15, -sink, 0]}>
      {/* body */}
      <mesh position={[0, s.bodyY, 0]} scale={[bx, by, bz]} material={mat} castShadow>
        <sphereGeometry args={[1, 32, 24]} />
      </mesh>
      {/* legs */}
      {[
        [bx * 0.62, bz * 0.5],
        [bx * 0.62, -bz * 0.5],
        [-bx * 0.62, bz * 0.5],
        [-bx * 0.62, -bz * 0.5],
      ].map(([x, z], i) => (
        <Leg key={i} x={x} z={z} len={s.bodyY - by * 0.4 + sink * 0} r={s.legR} mat={mat} />
      ))}
      {/* neck + head */}
      <mesh geometry={neckGeo} material={mat} castShadow />
      <group position={end} rotation={[0, 0, kind === "camel" ? -0.15 : kind === "horse" || kind === "donkey" ? -0.6 : -0.2]}>
        <mesh position={[s.head[0] * 0.5, 0, 0]} scale={s.head} material={mat}>
          <sphereGeometry args={[1, 24, 16]} />
        </mesh>
        {/* eyes */}
        {[-1, 1].map((z) => (
          <mesh key={z} position={[s.head[0] * 0.35, s.head[1] * 0.45, z * s.head[2] * 0.75]} material={mat}>
            <sphereGeometry args={[s.head[1] * 0.28, 10, 8]} />
          </mesh>
        ))}
        {/* ears */}
        {[-1, 1].map((z) =>
          kind === "donkey" ? (
            <mesh key={z} position={[-0.02, s.head[1] * 1.6, z * 0.05]} rotation={[z * 0.25, 0, 0.2]} material={mat}>
              <coneGeometry args={[0.035, 0.24, 10]} />
            </mesh>
          ) : kind === "ox" ? (
            <mesh key={z} position={[0.02, s.head[1] * 0.9, z * 0.13]} rotation={[z * -1.2, 0, 0.4]} material={lm}>
              <torusGeometry args={[0.12, 0.022, 8, 16, Math.PI * 0.8]} />
            </mesh>
          ) : (
            <mesh key={z} position={[-0.03, s.head[1] * 0.9, z * s.head[2] * 0.7]} material={mat}>
              <coneGeometry args={[0.028, 0.08, 8]} />
            </mesh>
          )
        )}
        {kind === "camel" && (
          <mesh position={[s.head[0] * 1.35, -0.03, 0]} scale={[0.7, 0.8, 0.9]} material={mat}>
            <sphereGeometry args={[0.1, 16, 12]} />
          </mesh>
        )}
      </group>
      {/* neck harness bands */}
      {kind === "camel" &&
        [0.35, 0.5, 0.65].map((t, i) => {
          const curve = new THREE.CatmullRomCurve3(s.neck.map((p) => new THREE.Vector3(...p)));
          const p = curve.getPoint(t);
          const tan = curve.getTangent(t);
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
          return (
            <mesh key={i} position={p} quaternion={q} material={mat}>
              <torusGeometry args={[s.neckR * 1.08, 0.018, 8, 24]} />
            </mesh>
          );
        })}
      {s.extra === "hump" && (
        <mesh position={[-0.02, top - 0.02, 0]} scale={[0.32, 0.26, 0.24]} material={mat}>
          <sphereGeometry args={[1, 24, 16]} />
        </mesh>
      )}
      {s.extra === "mane" && (
        <mesh geometry={neckGeo} material={lm} scale={[1, 1, 0.4]} position={[-0.04, 0.05, 0]} />
      )}
      {s.extra === "wool" &&
        Array.from({ length: 14 }).map((_, i) => (
          <mesh key={i} position={[Math.cos(i * 1.3) * bx * 0.7, s.bodyY + Math.sin(i * 2.1) * by * 0.6, Math.sin(i * 1.3) * bz * 0.75]} material={mat}>
            <sphereGeometry args={[0.13, 12, 10]} />
          </mesh>
        ))}
      {/* tail */}
      <mesh position={[-bx - 0.02, s.bodyY, 0]} rotation={[0, 0, 0.5]} material={mat}>
        <cylinderGeometry args={[0.02, 0.012, 0.3, 6]} />
      </mesh>

      {/* ---------- loads ---------- */}
      {load === "amphorae" &&
        [
          [-0.1, 1],
          [0.16, 1],
          [-0.1, -1],
          [0.16, -1],
        ].map(([x, side], i) => (
          <group key={i} position={[x, top - 0.36, side * (bz + 0.05)]} rotation={[side * 0.15, 0, 0]}>
            <Amphora mat={lm} scale={1.05} />
          </group>
        ))}
      {load === "amphorae" && (
        <mesh position={[0.03, top + 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} material={lm}>
          <torusGeometry args={[bz + 0.05, 0.02, 6, 24, Math.PI]} />
        </mesh>
      )}
      {load === "sacks" &&
        [-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[0, top - 0.12, side * (bz + 0.08)]} scale={[0.22, 0.2, 0.12]} material={lm}>
              <sphereGeometry args={[1, 16, 12]} />
            </mesh>
            <mesh position={[0, top + 0.02, side * (bz + 0.05)]} rotation={[0, 0, 0]} material={lm}>
              <cylinderGeometry args={[0.04, 0.06, 0.1, 10]} />
            </mesh>
          </group>
        ))}
      {load === "plough" && (
        <group>
          <mesh position={[0.62, s.bodyY + 0.28, 0]} rotation={[Math.PI / 2, 0, 0]} material={lm}>
            <cylinderGeometry args={[0.03, 0.03, 0.7, 8]} />
          </mesh>
          <mesh position={[-0.2, s.bodyY - 0.1, 0]} rotation={[0, 0, -1.25]} material={lm}>
            <cylinderGeometry args={[0.025, 0.025, 1.9, 8]} />
          </mesh>
          <mesh position={[-1.05, 0.25, 0]} rotation={[0, 0, 0.6]} material={lm}>
            <coneGeometry args={[0.05, 0.4, 8]} />
          </mesh>
        </group>
      )}
      {load === "goods" && <GoodsStack goods={goods} top={top} bz={bz} mat={lm} />}
    </group>
  );
}

function GoodsStack({ goods, top, bz, mat }: { goods: string[]; top: number; bz: number; mat: THREE.Material }) {
  const sack = useMemo(() => clayMat("#c9b48a"), []);
  const wood = useMemo(() => clayMat("#7b4a26"), []);
  return (
    <group>
      {goods.map((g, i) => {
        const side = i % 2 ? -1 : 1;
        const tier = Math.floor(i / 2);
        const x = -0.12 + (tier % 2) * 0.26;
        const y = top - 0.3 + Math.floor(tier / 2) * 0.32;
        const pos: [number, number, number] = [x, y, side * (bz + 0.06 + Math.floor(tier / 2) * 0.03)];
        if (g === "wine" || g === "oil")
          return (
            <group key={i} position={pos} rotation={[side * 0.15, 0, 0]}>
              <Amphora mat={mat} scale={0.9} />
            </group>
          );
        if (g === "grain" || g === "pepper")
          return (
            <mesh key={i} position={[pos[0], pos[1] + 0.2, pos[2]]} scale={[0.17, 0.2, 0.11]} material={sack}>
              <sphereGeometry args={[1, 14, 10]} />
            </mesh>
          );
        return <RoundedBox key={i} args={[0.24, 0.2, 0.16]} radius={0.03} position={[pos[0], pos[1] + 0.2, pos[2]]} material={wood} />;
      })}
    </group>
  );
}

/** Gentle idle motion for a figure on display. */
export function Bob({ children, amp = 0.03, speed = 1.2, spin = 0 }: { children: React.ReactNode; amp?: number; speed?: number; spin?: number }) {
  const g = useRef<THREE.Group>(null);
  useFrame((s, dt) => {
    if (!g.current) return;
    g.current.position.y = Math.sin(s.clock.elapsedTime * speed) * amp;
    if (spin) g.current.rotation.y += dt * spin;
  });
  return <group ref={g}>{children}</group>;
}
