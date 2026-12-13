import * as THREE from "three";
import type { JarMaterial } from "../../data/canopic";

/* Procedural stone / clay textures painted on a canvas — no image downloads needed. */

const cache = new Map<string, THREE.CanvasTexture>();

function rand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const BASE: Record<JarMaterial, string> = {
  alabaster: "#e6d9bf",
  limestone: "#d3c19b",
  pottery: "#a9653c",
};

function paintSurface(ctx: CanvasRenderingContext2D, w: number, h: number, mat: JarMaterial) {
  const r = rand(mat === "alabaster" ? 11 : mat === "limestone" ? 23 : 37);
  ctx.fillStyle = BASE[mat];
  ctx.fillRect(0, 0, w, h);

  if (mat === "alabaster") {
    // soft translucent banding typical of Egyptian calcite
    for (let i = 0; i < 46; i++) {
      const y0 = r() * h;
      const amp = 6 + r() * 26;
      const freq = (1 + Math.floor(r() * 3)) * ((Math.PI * 2) / w);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) ctx.lineTo(x, y0 + Math.sin(x * freq + i) * amp);
      ctx.strokeStyle = r() > 0.5 ? `rgba(255,250,238,${0.12 + r() * 0.25})` : `rgba(176,148,104,${0.06 + r() * 0.14})`;
      ctx.lineWidth = 2 + r() * 14;
      ctx.stroke();
    }
  } else if (mat === "limestone") {
    for (let i = 0; i < 9000; i++) {
      const x = r() * w,
        y = r() * h,
        s = r() * 2.4;
      ctx.fillStyle = r() > 0.5 ? `rgba(90,72,44,${r() * 0.25})` : `rgba(255,246,226,${r() * 0.3})`;
      ctx.fillRect(x, y, s, s);
    }
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = `rgba(150,124,84,${0.05 + r() * 0.06})`;
      ctx.beginPath();
      ctx.ellipse(r() * w, r() * h, 40 + r() * 140, 20 + r() * 60, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    for (let i = 0; i < 26; i++) {
      const g = ctx.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 60 + r() * 160);
      g.addColorStop(0, `rgba(70,32,16,${0.12 + r() * 0.18})`);
      g.addColorStop(1, "rgba(70,32,16,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    // potter's wheel rings
    for (let y = 0; y < h; y += 5 + r() * 9) {
      ctx.fillStyle = `rgba(${r() > 0.5 ? "255,210,170" : "60,28,12"},${0.05 + r() * 0.07})`;
      ctx.fillRect(0, y, w, 1 + r() * 2);
    }
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = `rgba(40,18,8,${r() * 0.2})`;
      ctx.fillRect(r() * w, r() * h, 1.5, 1.5);
    }
  }
}

/* Simple hieroglyph-inspired signs (decorative, not a real text). */
function glyph(ctx: CanvasRenderingContext2D, kind: number, cx: number, cy: number, s: number) {
  ctx.beginPath();
  switch (kind % 7) {
    case 0: // water
      for (let i = 0; i < 4; i++) {
        ctx.moveTo(cx - s + i * (s / 2), cy);
        ctx.quadraticCurveTo(cx - s + i * (s / 2) + s / 4, cy - s / 4, cx - s + (i + 1) * (s / 2), cy);
      }
      ctx.stroke();
      break;
    case 1: // ankh
      ctx.ellipse(cx, cy - s * 0.45, s * 0.28, s * 0.35, 0, 0, Math.PI * 2);
      ctx.moveTo(cx - s * 0.5, cy);
      ctx.lineTo(cx + s * 0.5, cy);
      ctx.moveTo(cx, cy - s * 0.1);
      ctx.lineTo(cx, cy + s * 0.8);
      ctx.stroke();
      break;
    case 2: // sun
      ctx.arc(cx, cy, s * 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.08, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 3: // reed
      ctx.moveTo(cx, cy + s * 0.7);
      ctx.lineTo(cx, cy - s * 0.5);
      ctx.quadraticCurveTo(cx + s * 0.4, cy - s * 0.6, cx + s * 0.2, cy - s * 0.1);
      ctx.stroke();
      break;
    case 4: // bird
      ctx.ellipse(cx, cy, s * 0.42, s * 0.22, -0.3, 0, Math.PI * 2);
      ctx.moveTo(cx - s * 0.3, cy - s * 0.15);
      ctx.arc(cx - s * 0.34, cy - s * 0.32, s * 0.14, 0, Math.PI * 2);
      ctx.moveTo(cx + s * 0.1, cy + s * 0.2);
      ctx.lineTo(cx + s * 0.05, cy + s * 0.55);
      ctx.fill();
      ctx.stroke();
      break;
    case 5: // eye
      ctx.moveTo(cx - s * 0.5, cy);
      ctx.quadraticCurveTo(cx, cy - s * 0.4, cx + s * 0.5, cy);
      ctx.quadraticCurveTo(cx, cy + s * 0.3, cx - s * 0.5, cy);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.12, 0, Math.PI * 2);
      ctx.fill();
      break;
    default: // djed
      ctx.moveTo(cx, cy + s * 0.7);
      ctx.lineTo(cx, cy - s * 0.6);
      for (let i = 0; i < 3; i++) {
        ctx.moveTo(cx - s * 0.35, cy - s * 0.5 + i * s * 0.18);
        ctx.lineTo(cx + s * 0.35, cy - s * 0.5 + i * s * 0.18);
      }
      ctx.stroke();
  }
}

export type BodyTextureOpts = {
  material: JarMaterial;
  accent: string;
  seed: number;
  owner?: string;
  panel?: boolean;
};

/** Body texture with decorative bands and a vertical inscription column centred at u = 0.5. */
export function getBodyTexture({ material, accent, seed, owner = "", panel = true }: BodyTextureOpts) {
  const key = `${material}|${accent}|${seed}|${owner}|${panel}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const w = 1024,
    h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  paintSurface(ctx, w, h, material);

  if (panel) {
    const ink = material === "pottery" ? "#1c120b" : "#2a2016";
    // decorative bands around the jar
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(0, 22, w, 8);
    ctx.fillRect(0, 40, w, 3);
    ctx.fillRect(0, h - 70, w, 3);
    ctx.fillRect(0, h - 60, w, 8);
    ctx.globalAlpha = 1;

    // inscription column (faces the viewer)
    const px = w / 2 - 54,
      pw = 108,
      py = 70,
      ph = 330;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(px, py, pw, ph);
    ctx.strokeRect(px + 8, py + 8, pw - 16, ph - 16);
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    const r = rand(seed * 97 + 5);
    for (let i = 0; i < 6; i++) glyph(ctx, Math.floor(r() * 7), w / 2, py + 40 + i * 50, 36);

    if (owner) {
      // cartouche with the owner's name on the side of the jar
      const cx = w / 2 + 190;
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(cx - 110, 200, 220, 74, 37);
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.font = "600 34px 'Reem Kufi', 'IBM Plex Sans Arabic', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.direction = /[\u0600-\u06FF]/.test(owner) ? "rtl" : "ltr";
      ctx.fillText(owner.slice(0, 14), cx, 238, 196);
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  cache.set(key, tex);
  if (cache.size > 40) {
    const oldest = cache.keys().next().value as string;
    cache.get(oldest)?.dispose();
    cache.delete(oldest);
  }
  return tex;
}

export const ROUGHNESS: Record<JarMaterial, number> = {
  alabaster: 0.32,
  limestone: 0.78,
  pottery: 0.88,
};
