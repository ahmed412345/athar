"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getHabitats, getWorkAnimals, type Habitat, type Kind } from "../data/animals";
import { useAJourney } from "../journey/AnimalsJourney";
import { Reveal } from "../../museum-education/ui/Reveal";

function Land({ id }: { id: Habitat }) {
  return (
    <svg viewBox="0 0 320 120" aria-hidden preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="120" fill="#0e1110" />
      {id === "desert" && (
        <g>
          <circle cx="260" cy="30" r="16" fill="#E0BD86" />
          <path d="M0 90 q60 -40 130 -6 t130 -8 t60 6 V120H0z" fill="#C5A06A" />
          <path d="M0 106 q90 -20 170 0 t150 0 V120H0z" fill="#a27d4b" />
        </g>
      )}
      {id === "rural" && (
        <g>
          <path d="M0 80 q160 -30 320 0 V120H0z" fill="#3e5a3a" />
          <path d="M0 96 C80 86 140 100 320 92 V104 C150 112 80 98 0 108z" fill="#16A6A0" opacity=".8" />
          {[40, 70, 250, 280].map((x) => (
            <g key={x}>
              <rect x={x} y="50" width="4" height="30" fill="#705337" />
              <path d={`M${x + 2} 50 l-14 6 M${x + 2} 50 l14 6 M${x + 2} 50 l-8 -10 M${x + 2} 50 l8 -10`} stroke="#3d8a5a" strokeWidth="4" strokeLinecap="round" />
            </g>
          ))}
        </g>
      )}
      {id === "city" && (
        <g fill="#2a2f33">
          {[10, 60, 100, 150, 190, 240, 280].map((x, i) => (
            <rect key={x} x={x} y={40 + ((i * 29) % 40)} width="36" height="90" />
          ))}
          <path d="M150 40 l20 -20 l20 20z" fill="#C5A06A" />
          <rect y="108" width="320" height="12" fill="#3a3f44" />
        </g>
      )}
      {id === "coast" && (
        <g>
          <rect y="70" width="320" height="50" fill="#12333a" />
          <path d="M0 74 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#16A6A0" fill="none" strokeWidth="2" />
          <path d="M180 120 L240 60 L320 60 V120z" fill="#3e5a3a" />
          <circle cx="60" cy="30" r="12" fill="#E8E2D8" opacity=".8" />
        </g>
      )}
    </svg>
  );
}

/** Geography activity: place each animal in a habitat where it lives and works. */
export function HabitatSort() {
  const { locale, t } = useMeLocale();
  const animals = getWorkAnimals(locale);
  const habitats = getHabitats(locale);
  const { state, update } = useAJourney();
  const [picked, setPicked] = useState<Kind | null>(null);
  const [where, setWhere] = useState<Partial<Record<Kind, Habitat>>>({});
  const [checked, setChecked] = useState(false);

  const ok = (k: Kind) => !!where[k] && animals.find((a) => a.id === k)!.habitats.includes(where[k]!);
  const complete = animals.every((a) => where[a.id]);
  const right = animals.filter((a) => ok(a.id)).length;

  return (
    <Reveal className="me-panel me-activity">
      <div className="me-activity__head">
        <div>
          <p className="me-eyebrow">{t("نشاط تفاعلي · الجغرافيا", "Interactive Activity · Geography")}</p>
          <h3 className="me-h3">{t("لكل بيئة حيواناتها", "Each Habitat Has Its Animals")}</h3>
          <p className="me-lead" style={{ marginTop: 6 }}>
            {t(
              "اختر حيوانًا، ثم ضعه في بيئة يعيش ويعمل فيها. بعض الحيوانات تعيش في أكثر من بيئة.",
              "Select an animal, then place it in a habitat where it lives and works. Some animals live in more than one habitat."
            )}
          </p>
        </div>
        <span className={`me-status${state.habitatsSolved ? " is-done" : ""}`}>
          {state.habitatsSolved ? t("✓ مكتمل", "✓ Completed") : t("لم يكتمل بعد", "Not completed yet")}
        </span>
      </div>

      <div className="an-tokens">
        {animals.map((a) => (
          <button key={a.id} type="button" className={`an-token${picked === a.id ? " is-picked" : ""}${where[a.id] ? " is-placed" : ""}`} onClick={() => setPicked(picked === a.id ? null : a.id)} aria-pressed={picked === a.id}>
            {a.name}
          </button>
        ))}
      </div>

      <div className="an-lands">
        {habitats.map((h) => (
          <button
            key={h.id}
            type="button"
            className={`an-land${picked ? " is-ready" : ""}`}
            onClick={() => {
              if (!picked) return;
              setWhere((w) => ({ ...w, [picked]: h.id }));
              setPicked(null);
              setChecked(false);
            }}
          >
            <Land id={h.id} />
            <span className="an-land__body">
              <b>{h.name}</b>
              <small>{h.climate}</small>
              <span className="an-land__animals">
                {animals.filter((a) => where[a.id] === h.id).map((a) => (
                  <i key={a.id} className={checked ? (ok(a.id) ? "ok" : "bad") : ""}>
                    {a.name}
                  </i>
                ))}
              </span>
            </span>
          </button>
        ))}
      </div>

      {checked && complete && (
        <p className={`me-feedback ${right === 5 ? "ok" : "bad"}`} role="status">
          {right === 5
            ? t(
                "أحسنت! الجمل سيد الصحراء، والثور والحمار رفيقا الفلاح في الريف، والحصان في المدن وساحات القتال، والخروف في المراعي.",
                "Well done! The camel rules the desert, the ox and donkey assist farmers in the countryside, the horse serves in cities and battlefields, and sheep graze in pastures."
              )
            : t(
                `${right} من 5 في مكانها. اختر الحيوان ذا اللون الأحمر وانقله إلى بيئة أخرى.`,
                `${right} of 5 in the right place. Select any animal marked in red and move it to another habitat.`
              )}
        </p>
      )}
      <div className="me-actions">
        <button
          type="button"
          className="me-btn"
          disabled={!complete}
          onClick={() => {
            setChecked(true);
            if (right === 5) update((s) => ({ ...s, habitatsSolved: true }));
          }}
        >
          {t("تحقّق من البيئات", "Check Habitats")}
        </button>
      </div>
    </Reveal>
  );
}
