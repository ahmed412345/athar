"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/* Reusable prosthetic parts. Units ≈ metres × 4 so a whole leg is ~2.4 tall. */

export function lathe(points: [number, number][], segs = 64) {
  return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segs);
}

/* ---------- Hand with articulated fingers ---------- */
type FingerProps = { length: number; radius: number; curl: React.MutableRefObject<number[]>; idx: number; mat: THREE.Material; joint: THREE.Material };
const PROPS = [0.45, 0.31, 0.24];
const MAX = [1.35, 1.55, 1.1];

function Finger({ length, radius, curl, idx, mat, joint }: FingerProps) {
  const j = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null)];
  useFrame(() => {
    const c = curl.current[idx] ?? 0;
    j.forEach((r, k) => {
      if (r.current) r.current.rotation.x = c * MAX[k];
    });
  });
  const seg = (k: number) => Math.max(0.02, length * PROPS[k] - radius * 2);
  return (
    <group ref={j[0]}>
      <mesh material={joint}>
        <sphereGeometry args={[radius * 1.12, 16, 12]} />
      </mesh>
      <mesh position={[0, length * PROPS[0] / 2, 0]} material={mat}>
        <capsuleGeometry args={[radius, seg(0), 6, 14]} />
      </mesh>
      <group position={[0, length * PROPS[0], 0]} ref={j[1]}>
        <mesh material={joint}>
          <sphereGeometry args={[radius * 1.08, 16, 12]} />
        </mesh>
        <mesh position={[0, length * PROPS[1] / 2, 0]} material={mat}>
          <capsuleGeometry args={[radius * 0.95, seg(1), 6, 14]} />
        </mesh>
        <group position={[0, length * PROPS[1], 0]} ref={j[2]}>
          <mesh material={joint}>
            <sphereGeometry args={[radius, 16, 12]} />
          </mesh>
          <mesh position={[0, length * PROPS[2] / 2, 0]} material={mat}>
            <capsuleGeometry args={[radius * 0.9, seg(2), 6, 14]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/**
 * curl: index, middle, ring, little, thumb — values 0 (open) … 1 (closed).
 * `target` is eased toward smoothly each frame.
 */
export function Hand({
  target,
  mat,
  joint,
  palmMat,
  speed = 7,
  scale = 1,
}: {
  target: number[] | React.MutableRefObject<number[]>;
  mat: THREE.Material;
  joint: THREE.Material;
  palmMat?: THREE.Material;
  speed?: number;
  scale?: number;
}) {
  const read = () => (Array.isArray(target) ? target : target.current);
  const curl = useRef<number[]>([...read()]);
  const thumb = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const tg = read();
    curl.current = curl.current.map((c, i) => THREE.MathUtils.damp(c, tg[i] ?? 0, speed, dt));
    if (thumb.current) {
      const t = curl.current[4];
      thumb.current.rotation.z = -0.95 + t * 0.75;
      thumb.current.rotation.x = t * 0.9;
    }
  });
  const xs = [-0.21, -0.07, 0.07, 0.2];
  const lens = [0.5, 0.56, 0.52, 0.42];
  return (
    <group scale={scale}>
      <RoundedBox args={[0.6, 0.66, 0.2]} radius={0.07} smoothness={4} material={palmMat ?? mat} />
      {xs.map((x, i) => (
        <group key={i} position={[x, 0.35, 0]} rotation={[0, 0, (x - 0.0) * -0.12]}>
          <Finger length={lens[i]} radius={0.055 - i * 0.003} curl={curl} idx={i} mat={mat} joint={joint} />
        </group>
      ))}
      <group position={[0.27, -0.12, 0.04]} ref={thumb}>
        <Finger length={0.42} radius={0.062} curl={{ current: [0, 0, 0, 0, 0] }} idx={0} mat={mat} joint={joint} />
      </group>
    </group>
  );
}

/* ---------- Forearm socket ---------- */
export function Forearm({ mat, length = 1.3, top = 0.21, bottom = 0.3 }: { mat: THREE.Material; length?: number; top?: number; bottom?: number }) {
  const geo = useMemo(
    () =>
      lathe([
        [bottom * 0.9, 0],
        [bottom, 0.06],
        [bottom * 0.98, length * 0.4],
        [top * 1.05, length * 0.9],
        [top, length],
        [top * 0.8, length],
      ]),
    [length, top, bottom]
  );
  return <mesh geometry={geo} material={mat} castShadow />;
}

/* ---------- Leg parts ---------- */
export function Socket({ mat, h = 0.9, rTop = 0.36, rBot = 0.22 }: { mat: THREE.Material; h?: number; rTop?: number; rBot?: number }) {
  const geo = useMemo(
    () =>
      lathe([
        [0, 0],
        [rBot * 0.7, 0],
        [rBot, 0.08],
        [rBot + (rTop - rBot) * 0.6, h * 0.55],
        [rTop, h * 0.92],
        [rTop * 1.04, h],
        [rTop * 0.92, h],
      ]),
    [h, rTop, rBot]
  );
  return <mesh geometry={geo} material={mat} castShadow />;
}

export function Pylon({ mat, h = 0.9, r = 0.055 }: { mat: THREE.Material; h?: number; r?: number }) {
  return (
    <mesh position={[0, h / 2, 0]} material={mat} castShadow>
      <cylinderGeometry args={[r, r, h, 32]} />
    </mesh>
  );
}

export function Foot({ mat, sole }: { mat: THREE.Material; sole?: THREE.Material }) {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.14, 0);
    s.lineTo(0.5, 0);
    s.quadraticCurveTo(0.62, 0.02, 0.6, 0.1);
    s.quadraticCurveTo(0.4, 0.16, 0.1, 0.24);
    s.lineTo(0.02, 0.32);
    s.lineTo(-0.1, 0.32);
    s.quadraticCurveTo(-0.2, 0.2, -0.14, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.26, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 });
    g.translate(0, 0, -0.13);
    g.rotateY(-Math.PI / 2);
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow />
      {sole && (
        <mesh position={[0, 0.01, 0.2]} material={sole}>
          <boxGeometry args={[0.3, 0.03, 0.74]} />
        </mesh>
      )}
    </group>
  );
}

export function Blade({ mat }: { mat: THREE.Material }) {
  const geo = useMemo(() => {
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.1, 0),
      new THREE.Vector3(0, 0.75, -0.02),
      new THREE.Vector3(0, 0.38, -0.2),
      new THREE.Vector3(0, 0.08, -0.12),
      new THREE.Vector3(0, 0.02, 0.18),
      new THREE.Vector3(0, 0.08, 0.42),
    ]);
    const g = new THREE.TubeGeometry(path, 80, 0.06, 12, false);
    g.scale(2.2, 1, 0.55);
    return g;
  }, []);
  return <mesh geometry={geo} material={mat} castShadow />;
}

export function Knee({ body, accent, glow }: { body: THREE.Material; accent: THREE.Material; glow?: THREE.Material }) {
  return (
    <group>
      <RoundedBox args={[0.3, 0.34, 0.3]} radius={0.06} smoothness={3} material={body} castShadow />
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.06, 0]} material={accent}>
        <cylinderGeometry args={[0.1, 0.1, 0.36, 32]} />
      </mesh>
      {glow && (
        <mesh position={[0, -0.02, 0.152]} material={glow}>
          <boxGeometry args={[0.16, 0.035, 0.01]} />
        </mesh>
      )}
      {/* hydraulic cylinder at the back */}
      <mesh position={[0, -0.26, -0.08]} material={accent}>
        <cylinderGeometry args={[0.045, 0.045, 0.34, 20]} />
      </mesh>
    </group>
  );
}
