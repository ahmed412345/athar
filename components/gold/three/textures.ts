import * as THREE from "three";

/* Canvas-painted textures for the golden mask (no image downloads). */

const cache = new Map<string, THREE.CanvasTexture>();

function tex(key: string, w: number, h: number, paint: (c: CanvasRenderingContext2D) => void, wrap = false) {
  const hit = cache.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  paint(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  cache.set(key, t);
  return t;
}

export const GOLD = "#E2B04A";
export const GOLD_PALE = "#EDCB78";
export const LAPIS = "#1E3C8C";

/** Horizontal gold / lapis stripes of the nemes headcloth. */
export function stripes(n = 22, a = GOLD, b = LAPIS, key = "") {
  return tex(`stripes${n}${a}${b}${key}`, 64, 1024, (c) => {
    const h = 1024 / n;
    for (let i = 0; i < n; i++) {
      c.fillStyle = i % 2 ? b : a;
      c.fillRect(0, i * h, 64, h);
      c.fillStyle = "rgba(255,255,255,.12)";
      c.fillRect(0, i * h, 64, 2);
    }
  });
}

/** Concentric bands of the broad collar (planar UVs of a ring). */
export function collar(colors?: string[]) {
  const bands = colors ?? ["#a8432f", GOLD, "#1fa2a0", GOLD, LAPIS, GOLD, "#a8432f", GOLD, "#1fa2a0", GOLD, LAPIS];
  return tex(`collar${bands.join()}`, 1024, 1024, (c) => {
    c.fillStyle = GOLD;
    c.fillRect(0, 0, 1024, 1024);
    const cx = 512,
      cy = 512,
      r0 = 512 * (0.5 / 1.15),
      r1 = 512;
    const step = (r1 - r0) / bands.length;
    for (let i = bands.length - 1; i >= 0; i--) {
      c.beginPath();
      c.arc(cx, cy, r0 + step * (i + 1), 0, Math.PI * 2);
      c.fillStyle = bands[i];
      c.fill();
      // bead divisions
      if (bands[i] !== GOLD) {
        c.strokeStyle = "rgba(240,205,120,.75)";
        c.lineWidth = 2;
        const rr = r0 + step * (i + 0.5);
        const count = Math.round((rr * Math.PI * 2) / 22);
        for (let k = 0; k < count; k++) {
          const a = (k / count) * Math.PI * 2;
          c.beginPath();
          c.moveTo(cx + Math.cos(a) * (r0 + step * i), cy + Math.sin(a) * (r0 + step * i));
          c.lineTo(cx + Math.cos(a) * (r0 + step * (i + 1)), cy + Math.sin(a) * (r0 + step * (i + 1)));
          c.stroke();
        }
      }
    }
    c.beginPath();
    c.arc(cx, cy, r0, 0, Math.PI * 2);
    c.fillStyle = GOLD;
    c.fill();
  });
}

/** Braided beard: diagonal gold / lapis chevrons. */
export function braid() {
  return tex("braid", 128, 512, (c) => {
    c.fillStyle = LAPIS;
    c.fillRect(0, 0, 128, 512);
    c.strokeStyle = GOLD;
    c.lineWidth = 10;
    for (let y = -64; y < 600; y += 36) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(64, y + 24);
      c.lineTo(128, y);
      c.stroke();
    }
  }, true);
}

/** Engraved columns of text for the back of the mask (decorative signs, not a real transcription). */
export function engraved() {
  return tex("engraved", 1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 1024, 0);
    g.addColorStop(0, "#c8932f");
    g.addColorStop(0.5, "#ecc46a");
    g.addColorStop(1, "#c8932f");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    c.strokeStyle = "rgba(70,40,5,.75)";
    c.fillStyle = "rgba(70,40,5,.75)";
    c.lineWidth = 3;
    let seed = 7;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let col = 0; col < 10; col++) {
      const x = 120 + col * 80;
      c.beginPath();
      c.moveTo(x - 36, 30);
      c.lineTo(x - 36, 480);
      c.stroke();
      for (let y = 50; y < 470; y += 40) {
        const k = Math.floor(r() * 5);
        c.beginPath();
        if (k === 0) c.arc(x, y, 9, 0, Math.PI * 2);
        else if (k === 1) {
          c.moveTo(x - 14, y);
          c.quadraticCurveTo(x - 7, y - 8, x, y);
          c.quadraticCurveTo(x + 7, y + 8, x + 14, y);
        } else if (k === 2) {
          c.moveTo(x, y - 14);
          c.lineTo(x, y + 14);
          c.moveTo(x - 10, y - 4);
          c.lineTo(x + 10, y - 4);
        } else if (k === 3) c.rect(x - 12, y - 6, 24, 12);
        else {
          c.ellipse(x, y, 13, 7, -0.3, 0, Math.PI * 2);
        }
        c.stroke();
      }
    }
  });
}

/** Material helpers */
export function goldMat(color = GOLD, rough = 0.22) {
  return new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: rough, clearcoat: 0.4, clearcoatRoughness: 0.2 });
}
export function stoneMat(color: string, rough = 0.3) {
  return new THREE.MeshPhysicalMaterial({ color, metalness: 0.05, roughness: rough, clearcoat: 0.8, clearcoatRoughness: 0.1 });
}
export function stripedMat(map: THREE.Texture, repeatY = 1) {
  const m = map.clone();
  m.needsUpdate = true;
  m.wrapS = m.wrapT = THREE.RepeatWrapping;
  m.repeat.set(1, repeatY);
  return new THREE.MeshPhysicalMaterial({ map: m, metalness: 0.75, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.15 });
}
