"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { braid, collar, engraved, GOLD, GOLD_PALE, goldMat, LAPIS, stoneMat, stripedMat, stripes } from "./textures";

/*
 * Code-built interpretation of Tutankhamun's funerary mask (≈ 54 cm tall → 2.7 units).
 * Each named group can be highlighted: nemes, brow, eyes, beard, collar, back.
 */

export type PartId = "nemes" | "brow" | "eyes" | "beard" | "collar" | "back";

export type Paint = Partial<Record<"face" | "stripeA" | "stripeB" | "collar1" | "collar2" | "collar3" | "beard" | "brows", string>>;

function Glow({ id, active, onPick, children }: { id: PartId; active?: PartId | null; onPick?: (id: PartId) => void; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (!g.current) return;
    const on = active === id;
    const pulse = on ? 0.18 + Math.sin(s.clock.elapsedTime * 4) * 0.08 : 0;
    g.current.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
      if (m && "emissive" in m) {
        m.emissive.set(on ? "#ffd37a" : "#000000");
        m.emissiveIntensity = pulse;
      }
    });
  });
  return (
    <group
      ref={g}
      onClick={
        onPick
          ? (e) => {
              e.stopPropagation();
              onPick(id);
            }
          : undefined
      }
      onPointerOver={onPick ? () => (document.body.style.cursor = "pointer") : undefined}
      onPointerOut={onPick ? () => (document.body.style.cursor = "") : undefined}
    >
      {children}
    </group>
  );
}

export function MaskModel({ active = null, onPick, paint }: { active?: PartId | null; onPick?: (id: PartId) => void; paint?: Paint }) {
  // each part owns its materials so highlighting one part does not light the others
  const m = useMemo(() => {
    const p = paint ?? {};
    const sA = p.stripeA ?? GOLD;
    const sB = p.stripeB ?? LAPIS;
    return {
      dome: stripedMat(stripes(26, sA, sB, "dome")),
      flare: stripedMat(stripes(22, sA, sB, "flare")),
      lappet: stripedMat(stripes(14, sA, sB, "lap"), 1),
      band: goldMat(sA === GOLD ? GOLD : sA),
      face: (() => { const mm = goldMat(p.face ?? GOLD_PALE, 0.3); mm.metalness = 0.82; return mm; })(),
      neck: (() => { const mm = goldMat(p.face ?? GOLD_PALE, 0.32); mm.metalness = 0.82; return mm; })(),
      quartz: stoneMat("#f4efe6", 0.15),
      obsidian: stoneMat("#0b0b0d", 0.08),
      lapis: stoneMat(p.brows ?? LAPIS, 0.25),
      browGold: goldMat(),
      carnelian: stoneMat("#a8432f", 0.25),
      beard: (() => {
        const mm = stripedMat(braid(), 2);
        if (p.beard) (mm as THREE.MeshPhysicalMaterial).color.set(p.beard);
        return mm;
      })(),
      beardGold: goldMat(),
      collar: new THREE.MeshPhysicalMaterial({
        map: collar(p.collar1 ? [p.collar1, GOLD, p.collar2 ?? "#1fa2a0", GOLD, p.collar3 ?? LAPIS, GOLD, p.collar1, GOLD, p.collar2 ?? "#1fa2a0", GOLD, p.collar3 ?? LAPIS] : undefined),
        metalness: 0.55,
        roughness: 0.3,
        clearcoat: 0.7,
        side: THREE.DoubleSide,
      }),
      collarGold: goldMat(),
      shoulder: goldMat(),
      back: new THREE.MeshPhysicalMaterial({ map: engraved(), metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide }),
    };
  }, [paint]);

  const flareGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.8, 1.06, 1.05, 72, 1, true, 0.66, Math.PI * 2 - 1.32);
    return g;
  }, []);
  const backGeo = useMemo(() => new THREE.CylinderGeometry(0.97, 1.075, 0.8, 48, 1, true, Math.PI - 0.7, 1.4), []);
  const collarGeo = useMemo(() => new THREE.RingGeometry(0.5, 1.15, 72, 1, Math.PI + 0.18, Math.PI - 0.36), []);

  return (
    <group>
      {/* ---------- NEMES ---------- */}
      <Glow id="nemes" active={active} onPick={onPick}>
        <mesh position={[0, 0.62, -0.08]} scale={[1.0, 0.8, 1.0]} material={m.dome} castShadow>
          <sphereGeometry args={[0.8, 64, 48, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        </mesh>
        <mesh position={[0, 0.12, -0.08]} geometry={flareGeo} material={m.flare} castShadow />
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.6, -0.55, 0.36]} rotation={[0.06, s * 0.3, 0]}>
            <RoundedBox args={[0.3, 0.95, 0.1]} radius={0.05} smoothness={3} material={m.lappet} castShadow />
          </group>
        ))}
        {/* brow band */}
        <mesh position={[0, 0.66, 0.05]} rotation={[Math.PI / 2 - 0.25, 0, 0]} scale={[1.02, 0.92, 1]} material={m.band}>
          <torusGeometry args={[0.62, 0.045, 12, 64, Math.PI]} />
        </mesh>
        {/* pigtail at the back */}
        <mesh position={[0, -0.35, -0.95]} rotation={[0.25, 0, 0]} material={m.flare}>
          <cylinderGeometry args={[0.16, 0.12, 0.9, 24]} />
        </mesh>
      </Glow>

      {/* ---------- FACE ---------- */}
      <group>
        <mesh position={[0, 0.16, 0.3]} scale={[0.88, 1.12, 0.8]} material={m.face} castShadow>
          <sphereGeometry args={[0.52, 64, 48]} />
        </mesh>
        <mesh position={[0, -0.55, 0.18]} material={m.neck}>
          <cylinderGeometry args={[0.36, 0.42, 0.7, 48]} />
        </mesh>
        {/* nose */}
        <mesh position={[0, 0.12, 0.73]} rotation={[0.25, 0, 0]} scale={[0.7, 1.3, 0.8]} material={m.face}>
          <coneGeometry args={[0.075, 0.26, 24]} />
        </mesh>
        <mesh position={[0, 0.02, 0.74]} scale={[1.2, 0.6, 0.7]} material={m.face}>
          <sphereGeometry args={[0.06, 20, 14]} />
        </mesh>
        {/* lips */}
        {[0, 1].map((i) => (
          <mesh key={i} position={[0, -0.14 - i * 0.07, 0.69 - i * 0.02]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.8]} material={m.face}>
            <capsuleGeometry args={[0.032 - i * 0.004, 0.14, 6, 16]} />
          </mesh>
        ))}
        {/* ears */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.44, 0.16, 0.22]} rotation={[0, s * 1.2, 0]}>
            <mesh material={m.face} scale={[0.8, 1.3, 0.6]}>
              <torusGeometry args={[0.08, 0.035, 12, 24]} />
            </mesh>
            <mesh position={[0, -0.09, 0]} material={m.obsidian}>
              <sphereGeometry args={[0.014, 8, 6]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ---------- EYES ---------- */}
      <Glow id="eyes" active={active} onPick={onPick}>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.18, 0.3, 0.62]} rotation={[0, s * 0.25, 0]} scale={1.22}>
            <mesh scale={[1.7, 0.75, 0.45]} material={m.quartz}>
              <sphereGeometry args={[0.07, 24, 16]} />
            </mesh>
            <mesh position={[0, 0, 0.03]} material={m.obsidian}>
              <sphereGeometry args={[0.032, 16, 12]} />
            </mesh>
            {/* kohl outline + tail */}
            <mesh scale={[1.85, 0.9, 0.42]} position={[0, 0, -0.004]} material={m.lapis}>
              <torusGeometry args={[0.068, 0.012, 8, 32]} />
            </mesh>
            <mesh position={[s * 0.16, -0.01, -0.02]} rotation={[0, 0, s * 0.08]} material={m.lapis}>
              <boxGeometry args={[0.12, 0.018, 0.02]} />
            </mesh>
            {/* eyebrow */}
            <mesh position={[s * 0.02, 0.11, -0.01]} rotation={[0, 0, Math.PI / 2 + s * 0.12]} material={m.lapis}>
              <capsuleGeometry args={[0.016, 0.2, 6, 12]} />
            </mesh>
          </group>
        ))}
      </Glow>

      {/* ---------- VULTURE & COBRA ---------- */}
      <Glow id="brow" active={active} onPick={onPick}>
        {/* vulture (Nekhbet) */}
        <group position={[-0.08, 0.78, 0.66]}>
          <mesh material={m.browGold} scale={[0.8, 1, 0.9]}>
            <sphereGeometry args={[0.06, 16, 12]} />
          </mesh>
          <mesh position={[0, -0.03, 0.06]} rotation={[Math.PI / 2 + 0.6, 0, 0]} material={m.browGold}>
            <coneGeometry args={[0.022, 0.08, 12]} />
          </mesh>
          <mesh position={[0, -0.09, -0.01]} material={m.lapis}>
            <cylinderGeometry args={[0.03, 0.04, 0.1, 12]} />
          </mesh>
        </group>
        {/* cobra (Wadjet) */}
        <group position={[0.08, 0.76, 0.66]}>
          <mesh scale={[1, 1.4, 0.5]} material={m.browGold}>
            <sphereGeometry args={[0.055, 16, 12]} />
          </mesh>
          <mesh position={[0, 0, 0.025]} scale={[0.5, 0.9, 0.3]} material={m.carnelian}>
            <sphereGeometry args={[0.05, 12, 10]} />
          </mesh>
          <mesh position={[0, 0.09, 0.02]} material={m.browGold}>
            <sphereGeometry args={[0.03, 12, 10]} />
          </mesh>
          <mesh position={[0, -0.1, -0.02]} rotation={[0.4, 0, 0]} material={m.browGold}>
            <torusGeometry args={[0.04, 0.014, 8, 20, Math.PI * 1.4]} />
          </mesh>
        </group>
      </Glow>

      {/* ---------- BEARD ---------- */}
      <Glow id="beard" active={active} onPick={onPick}>
        <group position={[0, -0.42, 0.55]} rotation={[-0.18, 0, 0]}>
          <mesh position={[0, -0.28, 0]} material={m.beard} castShadow>
            <cylinderGeometry args={[0.07, 0.06, 0.56, 24]} />
          </mesh>
          <mesh position={[0, -0.56, 0.05]} rotation={[0, Math.PI / 2, 0]} material={m.beardGold}>
            <torusGeometry args={[0.06, 0.03, 10, 24, Math.PI]} />
          </mesh>
          <mesh position={[0, 0.02, -0.03]} material={m.beardGold}>
            <boxGeometry args={[0.16, 0.04, 0.06]} />
          </mesh>
        </group>
      </Glow>

      {/* ---------- BROAD COLLAR ---------- */}
      <Glow id="collar" active={active} onPick={onPick}>
        <mesh position={[0, -0.6, 0.46]} rotation={[-0.42, 0, 0]} geometry={collarGeo} material={m.collar} />
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 1.1, -0.66, 0.42]}>
            <mesh material={m.collarGold}>
              <sphereGeometry args={[0.09, 16, 12]} />
            </mesh>
            <mesh position={[s * 0.05, -0.05, 0.08]} rotation={[Math.PI / 2 + 0.5, 0, 0]} material={m.collarGold}>
              <coneGeometry args={[0.03, 0.09, 10]} />
            </mesh>
          </group>
        ))}
        {/* shoulders */}
        <mesh position={[0, -1.12, 0.05]} scale={[1, 0.36, 0.55]} material={m.shoulder} castShadow>
          <sphereGeometry args={[1.2, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
      </Glow>

      {/* ---------- BACK TEXT ---------- */}
      <Glow id="back" active={active} onPick={onPick}>
        <mesh position={[0, 0.02, -0.08]} geometry={backGeo} material={m.back} />
      </Glow>
    </group>
  );
}

/* ---------- «nub» — the hieroglyph for gold: a broad collar with hanging strands ---------- */
export function NubModel() {
  const gold = useMemo(() => goldMat(GOLD, 0.18), []);
  const lapis = useMemo(() => stoneMat(LAPIS, 0.25), []);
  const carn = useMemo(() => stoneMat("#a8432f", 0.25), []);
  const g = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (g.current) {
      g.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.4) * 0.6;
      g.current.position.y = 0.45 + Math.sin(s.clock.elapsedTime * 0.8) * 0.06;
    }
  });
  const strands = [-0.9, -0.54, -0.18, 0.18, 0.54, 0.9];
  return (
    <group ref={g}>
      <mesh rotation={[0, 0, Math.PI]} material={gold} castShadow>
        <torusGeometry args={[1.25, 0.2, 32, 96, Math.PI]} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI]} position={[0, 0, 0.16]} material={lapis}>
        <torusGeometry args={[1.25, 0.05, 12, 96, Math.PI]} />
      </mesh>
      {strands.map((x, i) => {
        const y0 = -Math.sqrt(Math.max(0, 1.25 * 1.25 - x * x)) - 0.12;
        return (
          <group key={x} position={[x, y0, 0]}>
            <mesh position={[0, -0.32, 0]} material={gold}>
              <cylinderGeometry args={[0.035, 0.035, 0.62, 12]} />
            </mesh>
            {[0, 1, 2].map((k) => (
              <mesh key={k} position={[0, -0.1 - k * 0.22, 0]} material={k === 1 ? (i % 2 ? carn : lapis) : gold}>
                <sphereGeometry args={[0.07, 16, 12]} />
              </mesh>
            ))}
            <mesh position={[0, -0.7, 0]} material={gold}>
              <coneGeometry args={[0.09, 0.16, 16]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
