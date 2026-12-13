"use client";

import { useMemo, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getFeatures, getTerrains } from "../data/lab";
import { addOnce, usePJourney } from "../journey/ProstheticsJourney";
import { Reveal } from "../../museum-education/ui/Reveal";

function Scene({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 320 140" aria-hidden className="pr-terrain__art">
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#101412" />
          <stop offset="1" stopColor="#1d1a14" />
        </linearGradient>
      </defs>
      <rect width="320" height="140" fill={`url(#sky-${id})`} />
      {id === "mountain" && (
        <g>
          <path d="M0 140 L70 50 L120 100 L180 30 L250 110 L320 70 V140z" fill="#705337" />
          <path d="M180 30 l-14 18 h28z M70 50 l-10 14 h20z" fill="#E8E2D8" opacity=".8" />
        </g>
      )}
      {id === "desert" && (
        <g>
          <circle cx="250" cy="36" r="18" fill="#E0BD86" />
          <path d="M0 110 q60 -30 120 0 t120 -6 t80 4 V140H0z" fill="#C5A06A" />
          <path d="M0 126 q80 -18 160 0 t160 0 V140H0z" fill="#a27d4b" />
        </g>
      )}
      {id === "city" && (
        <g fill="#2a2f33">
          {[10, 50, 85, 130, 170, 215, 255, 290].map((x, i) => (
            <rect key={x} x={x} y={40 + ((i * 37) % 50)} width="30" height={110} />
          ))}
          {Array.from({ length: 30 }).map((_, i) => (
            <rect key={i} x={16 + (i % 8) * 40} y={60 + Math.floor(i / 8) * 18} width="6" height="6" fill="#16A6A0" opacity=".7" />
          ))}
          <rect y="126" width="320" height="14" fill="#3a3f44" />
        </g>
      )}
      {id === "rural" && (
        <g>
          <path d="M0 100 q160 -40 320 0 V140H0z" fill="#3e5a3a" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${i * 60} 140 L${160} 100`} stroke="#2c4029" strokeWidth="2" />
          ))}
          <path d="M60 96 v-24 l14 -12 l14 12 v24z" fill="#705337" />
          <circle cx="250" cy="70" r="16" fill="#2c4029" />
          <rect x="247" y="80" width="6" height="22" fill="#705337" />
        </g>
      )}
    </svg>
  );
}

/** Geography link: choose the right prosthesis for each environment. */
export function TerrainLab() {
  const { locale, t } = useMeLocale();
  const terrains = getTerrains(locale);
  const features = getFeatures(locale);
  const { state, update } = usePJourney();
  const [id, setId] = useState<string>(terrains[0].id);
  const [pick, setPick] = useState<Record<string, number | null>>({});
  const terrain = terrains.find((x) => x.id === id)!;

  // three options per terrain: the right one + two from other terrains (stable order)
  const options = useMemo(() => {
    const others = terrains.filter((x) => x.id !== id).slice(0, 2).map((x) => x.pick);
    const all = [terrain.pick, ...others];
    const rot = terrains.findIndex((x) => x.id === id) % 3;
    return all.slice(rot).concat(all.slice(0, rot));
  }, [id, terrain.pick, terrains]);

  const chosen = pick[id] ?? null;
  const correct = chosen !== null && options[chosen] === terrain.pick;

  const choose = (i: number) => {
    setPick((p) => ({ ...p, [id]: i }));
    if (options[i] === terrain.pick) update((s) => ({ ...s, terrainsDone: addOnce(s.terrainsDone, id) }));
  };

  return (
    <Reveal className="me-panel me-activity">
      <div className="me-activity__head">
        <div>
          <p className="me-eyebrow">{t("نشاط تفاعلي · الجغرافيا", "Interactive Activity · Geography")}</p>
          <h3 className="me-h3">{t("أي طرف يناسب هذه البيئة؟", "Which Prosthesis Fits This Environment?")}</h3>
          <p className="me-lead" style={{ marginTop: 6 }}>
            {t(
              "تؤثر التضاريس والمناخ وبُعد مراكز الصيانة في اختيار الطرف المناسب. اختر الحل الأنسب لكل بيئة من البيئات الأربع.",
              "Terrain, climate, and access to repair clinics all shape the right prosthesis choice. Pick the best match for each of the four environments."
            )}
          </p>
        </div>
        <span className={`me-status${state.terrainsDone.length >= 4 ? " is-done" : ""}`}>
          {state.terrainsDone.length >= 4 ? t("✓ مكتمل", "✓ Completed") : t(`${state.terrainsDone.length}/4 بيئات`, `${state.terrainsDone.length}/4 terrains`)}
        </span>
      </div>

      <div className="pr-terrains">
        {terrains.map((x) => (
          <button key={x.id} type="button" className={`pr-terrain${x.id === id ? " is-active" : ""}`} onClick={() => setId(x.id)}>
            <Scene id={x.id} />
            <b>
              {state.terrainsDone.includes(x.id) ? "✓ " : ""}
              {x.title}
            </b>
            <small>{x.need}</small>
          </button>
        ))}
      </div>

      <div className="pr-terrain__q me-fade-swap" key={id}>
        <p className="me-quiz__q" style={{ fontSize: 20 }}>
          {t(`شخص يعيش في ${terrain.title}: ما أنسب طرف له؟`, `For someone living in this setting (${terrain.title}), which prosthesis fits best?`)}
        </p>
        <div className="me-quiz__opts" style={{ gridTemplateColumns: "minmax(0,1fr)" }}>
          {options.map((o, i) => (
            <button
              key={i}
              type="button"
              className={chosen === i ? (o === terrain.pick ? "ok" : "bad") : ""}
              onClick={() => choose(i)}
            >
              {o}
            </button>
          ))}
        </div>
        {chosen !== null && (
          <div className={`me-feedback ${correct ? "ok" : "bad"}`} role="status">
            {correct ? (
              <>
                <b>{t("اختيار صحيح!", "Correct!")}</b> {terrain.why}
                <div className="pr-feats">
                  {terrain.features.map((f) => (
                    <span key={f} className="me-tag me-tag--teal">
                      {features[f]}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              t("فكّر مرة أخرى في طبيعة هذه البيئة، ثم جرّب خيارًا آخر.", "Think again about the challenges of this environment, and try another option.")
            )}
          </div>
        )}
      </div>
    </Reveal>
  );
}
