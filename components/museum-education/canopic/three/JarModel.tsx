"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { HeadKind, JarMaterial } from "../../data/canopic";
import { getBodyTexture, ROUGHNESS } from "./textures";

export type JarModelProps = {
  head: HeadKind;
  material?: JarMaterial;
  accent?: string;
  owner?: string;
  seed?: number;
  glow?: number;
};

const PROFILE: [number, number][] = [
  [0.0, 0.0],
  [0.42, 0.0],
  [0.48, 0.04],
  [0.5, 0.14],
  [0.57, 0.6],
  [0.65, 1.15],
  [0.67, 1.45],
  [0.63, 1.7],
  [0.55, 1.88],
  [0.47, 1.98],
  [0.5, 2.02],
  [0.53, 2.05],
  [0.53, 2.1],
  [0.0, 2.1],
];

let lathe: THREE.LatheGeometry | null = null;
function bodyGeometry() {
  if (!lathe) lathe = new THREE.LatheGeometry(PROFILE.map(([x, y]) => new THREE.Vector2(x, y)), 96);
  return lathe;
}

const PAINT_DARK = "#1c2a3d"; // lapis-black wig paint
const EYE = "#0b0b0b";

/** A procedurally modelled canopic jar: lathe-turned body, lid and one of four heads. */
export function JarModel({ head, material = "alabaster", accent = "#C5A06A", owner = "", seed = 1, glow = 0 }: JarModelProps) {
  const bodyTex = useMemo(() => getBodyTexture({ material, accent, seed, owner }), [material, accent, seed, owner]);
  const plainTex = useMemo(() => getBodyTexture({ material, accent, seed: 0, panel: false }), [material, accent]);
  const rough = ROUGHNESS[material];

  const stone = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: plainTex,
        roughness: rough,
        metalness: 0,
        emissive: new THREE.Color("#E0BD86"),
        emissiveIntensity: glow * 0.18,
      }),
    [plainTex, rough, glow]
  );
  const bodyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: bodyTex,
        bumpMap: bodyTex,
        bumpScale: 0.6,
        roughness: rough,
        metalness: 0,
        emissive: new THREE.Color("#E0BD86"),
        emissiveIntensity: glow * 0.18,
      }),
    [bodyTex, rough, glow]
  );
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color: PAINT_DARK, roughness: 0.55 }), []);
  const eye = useMemo(() => new THREE.MeshStandardMaterial({ color: EYE, roughness: 0.3 }), []);
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: accent, roughness: 0.3, metalness: 0.75 }), [accent]);

  return (
    <group>
      {/* body — rotated so the inscription column (u = 0.5) faces +Z */}
      <mesh geometry={bodyGeometry()} material={bodyMat} rotation={[0, Math.PI, 0]} castShadow receiveShadow />
      <mesh position={[0, 1.7, 0]} rotation={[Math.PI / 2, 0, 0]} material={gold}>
        <torusGeometry args={[0.632, 0.014, 8, 96]} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]} material={gold}>
        <torusGeometry args={[0.505, 0.012, 8, 96]} />
      </mesh>
      {/* lid */}
      <mesh position={[0, 2.15, 0]} material={stone} castShadow>
        <cylinderGeometry args={[0.44, 0.56, 0.1, 64]} />
      </mesh>
      <group position={[0, 2.19, 0]} scale={1.32}>
        <mesh position={[0, 0.06, 0]} material={stone}>
          <cylinderGeometry args={[0.26, 0.34, 0.14, 48]} />
        </mesh>
        <Head kind={head} stone={stone} paint={paint} eye={eye} />
      </group>
    </group>
  );
}

type HeadProps = { kind: HeadKind; stone: THREE.Material; paint: THREE.Material; eye: THREE.Material };

function Eyes({ y, z, x, eye }: { y: number; z: number; x: number; eye: THREE.Material }) {
  return (
    <>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * x, y, z]} scale={[1.5, 0.75, 0.6]} material={eye}>
          <sphereGeometry args={[0.04, 16, 12]} />
        </mesh>
      ))}
    </>
  );
}

function Lappets({ paint }: { paint: THREE.Material }) {
  return (
    <>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.22, 0.17, -0.01]} rotation={[0.08, 0, s * -0.06]} material={paint}>
          <boxGeometry args={[0.11, 0.36, 0.1]} />
        </mesh>
      ))}
    </>
  );
}

function Head({ kind, stone, paint, eye }: HeadProps) {
  switch (kind) {
    case "human":
      return (
        <group>
          <mesh position={[0, 0.4, -0.05]} scale={[1, 1.05, 0.95]} material={paint}>
            <sphereGeometry args={[0.35, 40, 32]} />
          </mesh>
          <Lappets paint={paint} />
          <mesh position={[0, 0.37, 0.09]} scale={[0.9, 1.15, 0.92]} material={stone}>
            <sphereGeometry args={[0.27, 40, 32]} />
          </mesh>
          <mesh position={[0, 0.35, 0.36]} rotation={[Math.PI / 2, 0, 0]} material={stone}>
            <coneGeometry args={[0.045, 0.12, 16]} />
          </mesh>
          <Eyes x={0.1} y={0.44} z={0.31} eye={eye} />
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.1, 0.5, 0.3]} rotation={[0, 0, s * -0.15]} scale={[1, 0.25, 0.4]} material={eye}>
              <sphereGeometry args={[0.07, 16, 8]} />
            </mesh>
          ))}
          <mesh position={[0, 0.25, 0.3]} scale={[1.2, 0.3, 0.5]} material={eye}>
            <sphereGeometry args={[0.05, 12, 8]} />
          </mesh>
          <mesh position={[0, 0.06, 0.22]} material={paint}>
            <cylinderGeometry args={[0.045, 0.035, 0.2, 16]} />
          </mesh>
        </group>
      );
    case "baboon":
      return (
        <group>
          <mesh position={[0, 0.3, -0.1]} scale={[1.12, 0.92, 0.9]} material={stone}>
            <sphereGeometry args={[0.4, 40, 32]} />
          </mesh>
          <mesh position={[0, 0.36, 0.05]} material={stone}>
            <sphereGeometry args={[0.3, 40, 32]} />
          </mesh>
          <mesh position={[0, 0.27, 0.3]} scale={[0.9, 0.78, 1.35]} material={stone}>
            <sphereGeometry args={[0.18, 32, 24]} />
          </mesh>
          <mesh position={[0, 0.45, 0.27]} scale={[1, 0.35, 0.5]} material={stone}>
            <sphereGeometry args={[0.2, 24, 12]} />
          </mesh>
          <Eyes x={0.09} y={0.4} z={0.31} eye={eye} />
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.035, 0.3, 0.53]} material={eye}>
              <sphereGeometry args={[0.018, 10, 8]} />
            </mesh>
          ))}
          {[-1, 1].map((s) => (
            <mesh key={`e${s}`} position={[s * 0.3, 0.4, 0]} scale={[0.5, 1, 1]} material={stone}>
              <sphereGeometry args={[0.07, 16, 12]} />
            </mesh>
          ))}
        </group>
      );
    case "jackal":
      return (
        <group>
          <Lappets paint={paint} />
          <mesh position={[0, 0.33, 0]} scale={[1, 1.02, 1.05]} material={stone}>
            <sphereGeometry args={[0.27, 40, 32]} />
          </mesh>
          <mesh position={[0, 0.27, 0.32]} rotation={[Math.PI / 2, 0, 0]} material={stone}>
            <cylinderGeometry args={[0.045, 0.15, 0.44, 32]} />
          </mesh>
          <mesh position={[0, 0.27, 0.55]} material={eye}>
            <sphereGeometry args={[0.05, 16, 12]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.12, 0.68, -0.02]} rotation={[-0.1, 0, s * -0.16]} scale={[1, 1, 0.55]} material={stone}>
              <coneGeometry args={[0.1, 0.4, 24]} />
            </mesh>
          ))}
          <Eyes x={0.11} y={0.38} z={0.21} eye={eye} />
        </group>
      );
    case "falcon":
      return (
        <group>
          <Lappets paint={paint} />
          <mesh position={[0, 0.37, 0]} material={stone}>
            <sphereGeometry args={[0.29, 40, 32]} />
          </mesh>
          <mesh position={[0, 0.3, 0.32]} rotation={[Math.PI / 2 + 0.6, 0, 0]} material={stone}>
            <coneGeometry args={[0.09, 0.28, 24]} />
          </mesh>
          <mesh position={[0, 0.24, 0.35]} material={paint}>
            <sphereGeometry args={[0.03, 12, 8]} />
          </mesh>
          <Eyes x={0.13} y={0.43} z={0.23} eye={eye} />
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.15, 0.32, 0.21]} rotation={[0, s * 0.5, 0]} material={paint}>
              <boxGeometry args={[0.025, 0.14, 0.02]} />
            </mesh>
          ))}
        </group>
      );
  }
}
