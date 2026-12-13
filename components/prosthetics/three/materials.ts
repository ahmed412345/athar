import * as THREE from "three";

/* Procedural material textures (wood, carbon fibre, leather, patinated bronze, brushed metal).
   Everything is painted on a canvas: no image files to download. */

const cache = new Map<string, THREE.Texture>();

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function make(key: string, w: number, h: number, paint: (c: CanvasRenderingContext2D, r: () => number) => void, repeat = 1) {
  const hit = cache.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d")!;
  paint(ctx, rng(key.length * 7919 + 13));
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
}

export function woodTex(tone = "#8a5a32", staves = false) {
  return make(`wood${tone}${staves}`, 512, 512, (c, r) => {
    c.fillStyle = tone;
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 140; i++) {
      const x = r() * 512;
      c.strokeStyle = `rgba(${r() > 0.5 ? "40,22,8" : "255,220,170"},${0.05 + r() * 0.12})`;
      c.lineWidth = 1 + r() * 4;
      c.beginPath();
      for (let y = 0; y <= 512; y += 16) c.lineTo(x + Math.sin(y / (30 + r() * 40) + i) * 6, y);
      c.stroke();
    }
    for (let i = 0; i < 6; i++) {
      c.strokeStyle = "rgba(50,25,10,.25)";
      c.beginPath();
      c.ellipse(r() * 512, r() * 512, 6 + r() * 10, 18 + r() * 30, 0, 0, Math.PI * 2);
      c.stroke();
    }
    if (staves) {
      for (let x = 0; x < 512; x += 64) {
        c.fillStyle = "rgba(20,10,4,.55)";
        c.fillRect(x, 0, 3, 512);
      }
    }
  });
}

export function carbonTex() {
  return make("carbon", 256, 256, (c) => {
    c.fillStyle = "#121416";
    c.fillRect(0, 0, 256, 256);
    const s = 16;
    for (let y = 0; y < 256; y += s) {
      for (let x = 0; x < 256; x += s) {
        const odd = ((x + y) / s) % 2 === 0;
        const g = odd ? c.createLinearGradient(x, y, x + s, y) : c.createLinearGradient(x, y, x, y + s);
        g.addColorStop(0, "#1b1e21");
        g.addColorStop(0.5, "#3a3f44");
        g.addColorStop(1, "#1b1e21");
        c.fillStyle = g;
        c.fillRect(x + 1, y + 1, s - 2, s - 2);
      }
    }
  }, 3);
}

export function leatherTex(tone = "#6b3f22") {
  return make(`leather${tone}`, 256, 256, (c, r) => {
    c.fillStyle = tone;
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = `rgba(${r() > 0.5 ? "0,0,0" : "255,210,160"},${r() * 0.08})`;
      c.fillRect(r() * 256, r() * 256, 2, 2);
    }
  });
}

export function bronzeTex() {
  return make("bronze", 512, 512, (c, r) => {
    c.fillStyle = "#8a6a3a";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 60; i++) {
      const g = c.createRadialGradient(r() * 512, r() * 512, 0, r() * 512, r() * 512, 30 + r() * 120);
      g.addColorStop(0, `rgba(70,150,125,${0.25 + r() * 0.35})`);
      g.addColorStop(1, "rgba(70,150,125,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 512);
    }
    for (let i = 0; i < 4000; i++) {
      c.fillStyle = `rgba(30,20,10,${r() * 0.2})`;
      c.fillRect(r() * 512, r() * 512, 2, 2);
    }
  });
}

export function brushedTex(tone = "#9aa0a6") {
  return make(`brushed${tone}`, 256, 256, (c, r) => {
    c.fillStyle = tone;
    c.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      c.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${r() * 0.08})`;
      c.fillRect(0, y, 256, 1);
    }
  });
}

/* ---------- material presets ---------- */
export type MatKind = "wood" | "staves" | "bronze" | "iron" | "leather" | "carbon" | "titanium" | "plastic" | "silicone" | "linen";

export function makeMaterial(kind: MatKind, accent = "#C5A06A"): THREE.Material {
  switch (kind) {
    case "wood":
      return new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.75 });
    case "staves":
      return new THREE.MeshStandardMaterial({ map: woodTex("#9b6a3e", true), roughness: 0.8 });
    case "bronze":
      return new THREE.MeshStandardMaterial({ map: bronzeTex(), roughness: 0.55, metalness: 0.6 });
    case "iron":
      return new THREE.MeshStandardMaterial({ map: brushedTex("#5d5a55"), roughness: 0.5, metalness: 0.85 });
    case "leather":
      return new THREE.MeshStandardMaterial({ map: leatherTex(), roughness: 0.85 });
    case "carbon":
      return new THREE.MeshPhysicalMaterial({ map: carbonTex(), roughness: 0.35, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.15 });
    case "titanium":
      return new THREE.MeshStandardMaterial({ map: brushedTex("#b9bec4"), roughness: 0.3, metalness: 0.95 });
    case "plastic":
      return new THREE.MeshStandardMaterial({ color: "#d9cdb8", roughness: 0.45 });
    case "silicone":
      return new THREE.MeshStandardMaterial({ color: "#c9a48a", roughness: 0.7 });
    case "linen":
      return new THREE.MeshStandardMaterial({ color: accent, roughness: 0.6 });
  }
}

export function glowMaterial(color = "#16A6A0", intensity = 1.6) {
  return new THREE.MeshStandardMaterial({ color, emissive: new THREE.Color(color), emissiveIntensity: intensity, roughness: 0.3 });
}

export function goldMaterial(color = "#C5A06A") {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.28, metalness: 0.85 });
}

/** Small plate texture with a name (for the designer). */
export function nameplateTex(text: string, accent: string, locale: "ar" | "en" = "ar") {
  const label = text || (locale === "en" ? "Explorer" : "مستكشف");
  const hasArabic = /[\u0600-\u06FF]/.test(label);
  const key = `plate:${locale}:${label}:${accent}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 128;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#101412";
  c.fillRect(0, 0, 512, 128);
  c.strokeStyle = accent;
  c.lineWidth = 6;
  c.strokeRect(8, 8, 496, 112);
  c.fillStyle = accent;
  c.font = hasArabic
    ? "700 56px 'Reem Kufi', 'IBM Plex Sans Arabic', sans-serif"
    : "700 52px 'Cinzel', 'Plus Jakarta Sans', system-ui, sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.direction = hasArabic ? "rtl" : "ltr";
  c.fillText(label, 256, 66, 470);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, t);
  if (cache.size > 60) {
    const k = cache.keys().next().value as string;
    cache.get(k)?.dispose();
    cache.delete(k);
  }
  return t;
}
