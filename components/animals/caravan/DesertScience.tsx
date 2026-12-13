"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getAdaptations } from "../data/animals";
import { Reveal } from "../../museum-education/ui/Reveal";

const SPOTS: Record<string, [number, number]> = { hump: [205, 70], drink: [330, 110], feet: [150, 285], eyes: [352, 62], nose: [384, 86] };

const SPEEDS = [
  { n: "إنسان يمشي", nEn: "Person walking", v: 5 },
  { n: "جمل محمّل في قافلة", nEn: "Loaded caravan camel", v: 4 },
  { n: "جمل يجري لمسافة طويلة", nEn: "Camel running long distance", v: 40 },
  { n: "جمل يندفع لمسافة قصيرة", nEn: "Camel sprinting short burst", v: 65 },
  { n: "سيارة على الطريق السريع", nEn: "Car on a highway", v: 100 },
];

/** Science: how the camel survives the desert, with a sandstorm you can switch on. */
export function DesertScience() {
  const { locale, isEn, t } = useMeLocale();
  const adaptations = getAdaptations(locale);
  const [a, setA] = useState(adaptations[0].id);
  const [storm, setStorm] = useState(false);
  const [race, setRace] = useState(false);
  const cur = adaptations.find((x) => x.id === a)!;
  return (
    <div className="an-sci">
      <Reveal className={`me-panel an-anat${storm ? " is-storm" : ""}`}>
        <div className="an-anat__fig">
          <svg viewBox="0 0 460 320" role="img" aria-label={t("رسم لجمل يوضح أعضاء التكيف مع الصحراء", "Diagram of a camel showing its desert adaptations")} style={{ direction: "ltr" }}>
            <path d="M0 300 q120 -30 240 -6 t220 -8 V320H0z" fill="#a27d4b" opacity=".6" />
            <path
              d="M120 200 C110 150 140 110 175 110 C185 70 225 60 245 95 C265 110 300 110 318 100 C330 80 336 60 352 52 C372 46 392 60 394 80 C396 92 386 98 374 96 C360 96 350 110 344 130 C336 160 318 186 300 196 L300 296 L286 296 L280 210 C250 214 200 214 170 210 L164 296 L150 296 L146 210 C136 206 124 204 120 200Z"
              fill="#b5653a"
              stroke="#E0BD86"
              strokeWidth="2"
            />
            {Object.entries(SPOTS).map(([id, [x, y]]) => (
              <g key={id} className={`an-hot${a === id ? " is-active" : ""}`} onClick={() => setA(id)} role="button" tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setA(id)} aria-label={adaptations.find((x) => x.id === id)!.title}>
                <circle cx={x} cy={y} r="16" />
                <circle cx={x} cy={y} r="6" />
              </g>
            ))}
          </svg>
          {storm && (
            <div className="an-sand" aria-hidden>
              {Array.from({ length: 40 }).map((_, i) => (
                <i key={i} style={{ top: `${(i * 37) % 100}%`, animationDelay: `${(i % 10) * 0.12}s`, animationDuration: `${0.8 + (i % 5) * 0.2}s` }} />
              ))}
            </div>
          )}
        </div>
        <div className="an-anat__info">
          <p className="me-eyebrow">{t("العلوم · اضغط على النقاط", "Science · Click the hotspots")}</p>
          <div className="pr-zone-card me-fade-swap" key={a} style={{ marginTop: 0 }}>
            <small>{t("عضو التكيف", "Adaptation")}</small>
            <h3 className="me-h3">{cur.title}</h3>
            <p>{cur.body}</p>
          </div>
          <button type="button" className="gd-toggle" style={{ position: "static", marginTop: 14 }} onClick={() => setStorm((s) => !s)} aria-pressed={storm}>
            {storm ? t("أوقف العاصفة الرملية", "Stop the Sandstorm") : t("أطلق عاصفة رملية", "Trigger a Sandstorm")}
          </button>
          {storm && (
            <p className="pr-small" style={{ marginTop: 8 }}>
              {t(
                "في العاصفة يغلق الجمل أنفه، وتحمي رموشه الطويلة عينيه من الرمال.",
                "During a sandstorm, the camel seals its nostrils shut while its long eyelashes protect its eyes from sand."
              )}
            </p>
          )}
        </div>
      </Reveal>

      <Reveal className="me-panel an-race">
        <div className="me-activity__head" style={{ marginBottom: 12 }}>
          <div>
            <p className="me-eyebrow">{t("الرياضيات · المقارنة", "Mathematics · Comparison")}</p>
            <h3 className="me-h3">{t("سباق السرعات", "Speed Race")}</h3>
          </div>
          <button type="button" className="me-btn me-btn--sm" onClick={() => setRace((r) => !r)}>
            {race ? t("أعد السباق", "Reset Race") : t("ابدأ السباق", "Start Race")}
          </button>
        </div>
        <ul className="an-bars">
          {SPEEDS.map((s) => (
            <li key={s.n}>
              <span>{isEn ? s.nEn : s.n}</span>
              <div>
                <i style={{ width: race ? `${s.v}%` : "2%" }} />
              </div>
              <b>
                {s.v} {t("كم/س", "km/h")}
              </b>
            </li>
          ))}
        </ul>
        <p className="pr-small">
          {t(
            "الجمل يستطيع الجري بسرعة كبيرة، لكن القافلة المحمّلة تمشي ببطء لتحافظ على طاقتها في الرحلة الطويلة.",
            "A camel can sprint at impressive speed, yet a loaded caravan walks slowly to conserve energy across the long desert trek."
          )}
        </p>
      </Reveal>
    </div>
  );
}
