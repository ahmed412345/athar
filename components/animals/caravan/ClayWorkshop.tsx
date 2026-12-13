"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { type Figure, useAJourney } from "../journey/AnimalsJourney";
import { Reveal } from "../../museum-education/ui/Reveal";
import { WorkshopScene } from "../Scenes3D";

const KINDS: { id: Figure["kind"]; n: string; nEn: string }[] = [
  { id: "camel", n: "جمل", nEn: "Camel" },
  { id: "donkey", n: "حمار", nEn: "Donkey" },
  { id: "ox", n: "ثور", nEn: "Ox" },
];
const LOADS: { id: Figure["load"]; n: string; nEn: string }[] = [
  { id: "amphorae", n: "جرار", nEn: "Amphorae" },
  { id: "sacks", n: "أكياس", nEn: "Sacks" },
  { id: "plough", n: "محراث", nEn: "Plow" },
  { id: "none", n: "بلا حمولة", nEn: "No Load" },
];
const CLAYS = [
  { c: "#b5653a", n: "طين أحمر", nEn: "Red terracotta" },
  { c: "#c98d5a", n: "طين فاتح", nEn: "Light clay" },
  { c: "#8a5a3a", n: "طين بني", nEn: "Brown clay" },
  { c: "#d9c3a0", n: "طين أبيض", nEn: "Pale cream clay" },
];

/** Art: model your own terracotta working animal, like the ancient potter did. */
export function ClayWorkshop() {
  const { isEn, t } = useMeLocale();
  const { state, update } = useAJourney();
  const [f, setF] = useState<Figure>(state.figure ?? { kind: "camel", load: "amphorae", clay: CLAYS[0].c, name: "" });
  const [fired, setFired] = useState(false);
  const set = (p: Partial<Figure>) => {
    setF((x) => ({ ...x, ...p }));
    setFired(false);
  };

  return (
    <Reveal className="me-panel an-workshop">
      <div className={`an-workshop__stage${fired ? " is-fired" : ""}`}>
        <WorkshopScene figure={f} />
        {f.name && <span className="an-workshop__tag">{f.name}</span>}
      </div>
      <div className="an-workshop__panel">
        <p className="me-eyebrow">{t("الفن · ورشة الفخار", "Art · Clay Workshop")}</p>
        <h3 className="me-h3">{t("شكّل تمثالك الفخاري", "Sculpt Your Terracotta Figurine")}</h3>
        <p className="pr-small">
          {t(
            "كن فنانًا رومانيًا في مصر: اختر الحيوان وحمولته ولون الطين، ثم أدخله الفرن.",
            "Become an artisan in Roman Egypt: choose an animal, its cargo, and clay color, then fire it in the kiln."
          )}
        </p>
        <fieldset className="an-pick">
          <legend>{t("الحيوان", "Animal")}</legend>
          {KINDS.map((k) => (
            <button key={k.id} type="button" aria-pressed={f.kind === k.id} className={f.kind === k.id ? "is-on" : ""} onClick={() => set({ kind: k.id })}>
              {isEn ? k.nEn : k.n}
            </button>
          ))}
        </fieldset>
        <fieldset className="an-pick">
          <legend>{t("الحمولة", "Cargo")}</legend>
          {LOADS.map((k) => (
            <button key={k.id} type="button" aria-pressed={f.load === k.id} className={f.load === k.id ? "is-on" : ""} onClick={() => set({ load: k.id })}>
              {isEn ? k.nEn : k.n}
            </button>
          ))}
        </fieldset>
        <fieldset className="an-pick">
          <legend>{t("لون الطين", "Clay Color")}</legend>
          {CLAYS.map((k) => {
            const label = isEn ? k.nEn : k.n;
            return (
              <button key={k.c} type="button" aria-label={label} title={label} aria-pressed={f.clay === k.c} className={`an-swatch${f.clay === k.c ? " is-on" : ""}`} style={{ background: k.c }} onClick={() => set({ clay: k.c })} />
            );
          })}
        </fieldset>
        <label htmlFor="an-fig" className="pr-small">
          {t("سمِّ تمثالك", "Name your figurine")}
        </label>
        <input id="an-fig" className="me-input" maxLength={16} value={f.name} placeholder={t("مثال: قمراء", "e.g. Qamra")} onChange={(e) => set({ name: e.target.value })} />
        <div className="me-actions" style={{ marginTop: 12 }}>
          <button
            type="button"
            className="me-btn"
            onClick={() => {
              setFired(true);
              update((s) => ({ ...s, figure: f }));
            }}
          >
            {t("أدخله الفرن 🔥", "Fire in the Kiln 🔥")}
          </button>
        </div>
        {(fired || state.figure) && (
          <p className="me-feedback ok">
            {fired
              ? t(
                  "خرج تمثالك من الفرن صلبًا متينًا، وحُفظ في متحفك!",
                  "Your figurine came out of the kiln strong and sturdy—and has been saved to your collection!"
                )
              : t("تمثالك محفوظ في متحفك. يمكنك تشكيل غيره.", "Your figurine is saved in your collection. Feel free to sculpt another.")}
          </p>
        )}
      </div>
    </Reveal>
  );
}
