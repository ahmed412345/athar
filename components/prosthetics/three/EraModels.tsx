"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { EraId } from "../data/eras";
import { glowMaterial, goldMaterial, makeMaterial } from "./materials";
import { Blade, Foot, Forearm, Hand, Knee, lathe, Pylon, Socket } from "./parts";

/* One code-built 3D model per «محطة تحول». Each sits on y = 0 and is ~2.2–2.6 tall. */

function useMats() {
  return useMemo(
    () => ({
      wood: makeMaterial("wood"),
      staves: makeMaterial("staves"),
      bronze: makeMaterial("bronze"),
      iron: makeMaterial("iron"),
      leather: makeMaterial("leather"),
      carbon: makeMaterial("carbon"),
      titanium: makeMaterial("titanium"),
      plastic: makeMaterial("plastic"),
      silicone: makeMaterial("silicone"),
      dark: new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.6 }),
      gold: goldMaterial(),
      glow: glowMaterial(),
    }),
    []
  );
}

/* 1 — Cairo toe: three-part wood & leather big toe */
function CairoToe() {
  const m = useMats();
  const holes = useMemo(() => Array.from({ length: 8 }, (_, i) => i), []);
  return (
    <group position={[0, 0.9, 0]} rotation={[0.25, -0.6, 0]} scale={1.35}>
      {/* toe */}
      <mesh position={[0, 0, 0.62]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.78]} material={m.wood} castShadow>
        <capsuleGeometry args={[0.22, 0.42, 8, 24]} />
      </mesh>
      {/* toenail */}
      <mesh position={[0, 0.14, 0.86]} rotation={[-0.25, 0, 0]} material={m.wood}>
        <boxGeometry args={[0.24, 0.03, 0.2]} />
      </mesh>
      {/* middle wooden plate */}
      <RoundedBox args={[0.5, 0.16, 0.5]} radius={0.06} position={[0, -0.02, 0.18]} material={m.wood} castShadow />
      {/* rear leather plate with lacing holes */}
      <RoundedBox args={[0.6, 0.12, 0.55]} radius={0.05} position={[0, -0.04, -0.32]} material={m.leather} castShadow />
      {holes.map((i) => (
        <mesh key={i} position={[i < 4 ? -0.27 : 0.27, 0.03, -0.5 + (i % 4) * 0.12]} material={m.dark}>
          <cylinderGeometry args={[0.022, 0.022, 0.03, 10]} />
        </mesh>
      ))}
      {/* linen strap */}
      <mesh position={[0, 0.02, -0.12]} rotation={[0, 0, Math.PI / 2]} material={makeMaterial("linen", "#cdbb95")}>
        <torusGeometry args={[0.3, 0.025, 8, 40, Math.PI]} />
      </mesh>
    </group>
  );
}

/* 2 — Capua leg: bronze-sheathed calf with iron bars */
function CapuaLeg() {
  const m = useMats();
  const calf = useMemo(
    () =>
      lathe([
        [0.12, 0],
        [0.16, 0.1],
        [0.26, 0.7],
        [0.32, 1.25],
        [0.3, 1.6],
        [0.34, 1.75],
        [0.3, 1.78],
      ]),
    []
  );
  return (
    <group position={[0, 0.35, 0]}>
      <mesh geometry={calf} material={m.bronze} castShadow />
      {[-0.07, 0.07].map((x) => (
        <mesh key={x} position={[x, -0.15, 0]} material={m.iron}>
          <boxGeometry args={[0.05, 0.5, 0.05]} />
        </mesh>
      ))}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} position={[Math.sin(i * 0.63) * 0.33, 1.7, Math.cos(i * 0.63) * 0.33]} material={m.iron}>
          <sphereGeometry args={[0.025, 8, 6]} />
        </mesh>
      ))}
      <mesh position={[0, 1.79, 0]} material={m.leather}>
        <cylinderGeometry args={[0.3, 0.3, 0.03, 40]} />
      </mesh>
    </group>
  );
}

/* 3 — Iron hand of the German knight: cuff + jointed fingers that slowly flex */
function IronHand() {
  const m = useMats();
  const target = useRef([0.2, 0.2, 0.2, 0.2, 0.1]);
  useFrame((s) => {
    const k = (Math.sin(s.clock.elapsedTime * 0.8) + 1) / 2;
    target.current = [0.15 + k * 0.6, 0.15 + k * 0.65, 0.15 + k * 0.65, 0.15 + k * 0.6, 0.1 + k * 0.4];
  });
  return (
    <group position={[0, 0.15, 0]}>
      <Forearm mat={m.iron} length={1.3} top={0.22} bottom={0.3} />
      {[0.25, 0.6, 0.95].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.iron}>
          <torusGeometry args={[0.31 - y * 0.07, 0.018, 8, 48]} />
        </mesh>
      ))}
      <mesh position={[0.3, 0.2, 0]} rotation={[0, Math.PI / 2, 0]} material={m.iron}>
        <torusGeometry args={[0.06, 0.015, 8, 20]} />
      </mesh>
      <group position={[0, 1.66, 0]}>
        <Hand target={target} mat={m.iron} joint={m.iron} />
      </group>
    </group>
  );
}

/* 4 — Anglesey leg: wooden thigh, hinged knee and ankle, linked by a cord */
function AngleseyLeg({ staves = false }: { staves?: boolean }) {
  const m = useMats();
  const shin = useRef<THREE.Group>(null);
  const foot = useRef<THREE.Group>(null);
  const woodM = staves ? m.staves : m.wood;
  useFrame((s) => {
    const k = (Math.sin(s.clock.elapsedTime * 1.1) + 1) / 2;
    if (shin.current) shin.current.rotation.x = -k * (staves ? 0.5 : 0.7);
    if (foot.current) foot.current.rotation.x = staves ? 0 : k * 0.35;
  });
  const thigh = useMemo(() => lathe([[0.2, 0], [0.24, 0.2], [0.33, 0.8], [0.37, 1.02], [0.33, 1.04]]), []);
  const calf = useMemo(() => lathe([[0.12, 0], [0.15, 0.15], [0.22, 0.6], [0.2, 0.95], [0.17, 1.0]]), []);
  return (
    <group position={[0, 0.12, 0]} scale={0.95}>
      <group position={[0, 1.15, 0]}>
        <mesh geometry={thigh} material={woodM} castShadow />
        {staves &&
          [0.2, 0.75].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.iron}>
              <torusGeometry args={[0.24 + y * 0.12, 0.02, 8, 48]} />
            </mesh>
          ))}
        {[0, 1].map((i) => (
          <mesh key={i} position={[i ? 0.22 : -0.22, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={m.iron}>
            <cylinderGeometry args={[0.05, 0.05, 0.06, 20]} />
          </mesh>
        ))}
      </group>
      <group position={[0, 1.15, 0]} ref={shin}>
        <group rotation={[Math.PI, 0, 0]}>
          <mesh geometry={calf} material={woodM} castShadow />
        </group>
        {/* cord down the back (Anglesey "clapper") */}
        {!staves && (
          <mesh position={[0, -0.5, -0.17]} material={m.dark}>
            <cylinderGeometry args={[0.012, 0.012, 0.95, 6]} />
          </mesh>
        )}
        {staves && (
          <mesh position={[0, -0.75, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.leather}>
            <torusGeometry args={[0.19, 0.03, 8, 40]} />
          </mesh>
        )}
        <group position={[0, -1.0, 0.02]} ref={foot}>
          <group position={[0, -0.28, -0.12]} scale={0.85}>
            <Foot mat={woodM} sole={m.leather} />
          </group>
        </group>
      </group>
    </group>
  );
}

/* 6 — Myoelectric arm: plastic shell, glowing electrodes, hand opening and closing */
function MyoArm() {
  const m = useMats();
  const target = useRef([0, 0, 0, 0, 0]);
  const glow = useMemo(() => glowMaterial("#16A6A0", 1), []);
  useFrame((s) => {
    const k = Math.sin(s.clock.elapsedTime * 1.4) > 0 ? 0.9 : 0.05;
    target.current = [k, k, k, k, k * 0.8];
    (glow as THREE.MeshStandardMaterial).emissiveIntensity = 0.4 + k * 2.4;
  });
  return (
    <group position={[0, 0.1, 0]}>
      <Forearm mat={m.plastic} length={1.35} top={0.2} bottom={0.31} />
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[Math.sin(i * 0.9 - 0.9) * 0.3, 0.32, Math.cos(i * 0.9 - 0.9) * 0.3]} material={glow}>
          <sphereGeometry args={[0.045, 16, 12]} />
        </mesh>
      ))}
      <mesh position={[0.0, 0.62, 0.26]} rotation={[0.1, 0, 0]} material={m.dark}>
        <boxGeometry args={[0.2, 0.3, 0.06]} />
      </mesh>
      <group position={[0, 1.72, 0]}>
        <Hand target={target} mat={m.silicone} joint={m.silicone} />
      </group>
    </group>
  );
}

/* 7 — Smart leg: carbon socket, microprocessor knee, titanium pylon, carbon foot + running blade */
function SmartLeg() {
  const m = useMats();
  return (
    <group position={[0, 0.05, 0]}>
      <group position={[-0.42, 0, 0]}>
        <group position={[0, 0.02, 0]}>
          <Foot mat={m.carbon} sole={m.dark} />
        </group>
        <group position={[0, 0.3, 0]}>
          <Pylon mat={m.titanium} h={0.9} />
        </group>
        <group position={[0, 1.38, 0]}>
          <Knee body={m.dark} accent={m.titanium} glow={m.glow} />
        </group>
        <group position={[0, 1.58, 0]}>
          <Socket mat={m.carbon} h={0.95} />
        </group>
      </group>
      <group position={[0.5, 0, 0.1]} rotation={[0, -0.5, 0]}>
        <Blade mat={m.carbon} />
        <group position={[0, 1.12, 0]}>
          <Socket mat={m.carbon} h={0.8} rTop={0.3} rBot={0.18} />
        </group>
      </group>
    </group>
  );
}

export function EraModel({ id }: { id: EraId }) {
  switch (id) {
    case "toe":
      return <CairoToe />;
    case "capua":
      return <CapuaLeg />;
    case "iron":
      return <IronHand />;
    case "anglesey":
      return <AngleseyLeg />;
    case "hanger":
      return <AngleseyLeg staves />;
    case "myo":
      return <MyoArm />;
    case "smart":
      return <SmartLeg />;
  }
}
