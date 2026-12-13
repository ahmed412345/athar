"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getLegParts } from "../data/lab";
import { Reveal } from "../../museum-education/ui/Reveal";
import { ExplodedLegScene } from "../Scenes3D";

/** Explode a modern leg into its five parts and inspect each. */
export function Anatomy() {
  const { locale, t } = useMeLocale();
  const legParts = getLegParts(locale);
  const [explode, setExplode] = useState(0.6);
  const [active, setActive] = useState("socket");
  const part = legParts.find((p) => p.id === active)!;
  return (
    <Reveal className="me-panel pr-anatomy">
      <div className="pr-anatomy__stage">
        <ExplodedLegScene explode={explode} active={active} onPick={setActive} />
        <div className="pr-slider">
          <label htmlFor="pr-explode">{t("فكّ الطرف إلى أجزائه", "Explode limb into parts")}</label>
          <input id="pr-explode" type="range" min={0} max={1} step={0.01} value={explode} onChange={(e) => setExplode(+e.target.value)} />
        </div>
      </div>
      <div className="pr-anatomy__info">
        <p className="me-eyebrow">{t("اضغط على أي جزء في المجسم أو القائمة", "Tap any part on the 3D model or list")}</p>
        <ol className="pr-parts">
          {[...legParts].reverse().map((p, i) => (
            <li key={p.id}>
              <button type="button" className={active === p.id ? "is-active" : ""} onClick={() => setActive(p.id)}>
                <span>{legParts.length - i}</span>
                <b>{p.title}</b>
                <small>{p.material}</small>
              </button>
            </li>
          ))}
        </ol>
        <div className="pr-zone-card me-fade-swap" key={active} aria-live="polite">
          <small>{part.material}</small>
          <h3 className="me-h3">{part.title}</h3>
          <p>{part.body}</p>
        </div>
      </div>
    </Reveal>
  );
}
