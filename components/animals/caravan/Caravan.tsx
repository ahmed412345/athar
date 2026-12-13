"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getRoute } from "../data/animals";
import { useAJourney } from "../journey/AnimalsJourney";
import { Reveal } from "../../museum-education/ui/Reveal";

const DESERT_KM = 380; // Berenike → Coptos, approx.

/** Lead the caravan from the Red Sea to Alexandria; compute the desert crossing in days. */
export function Caravan() {
  const { locale, isEn, dir, arrowNext, t } = useMeLocale();
  const route = getRoute(locale);
  const { state, update } = useAJourney();
  const [step, setStep] = useState(0);
  const [perDay, setPerDay] = useState(30);
  const days = Math.ceil(DESERT_KM / perDay);
  const pts = route.map((r) => `${r.x},${r.y}`).join(" ");
  const cur = route[step];
  const svgFont = isEn ? "var(--me-body), sans-serif" : "IBM Plex Sans Arabic";

  const next = () => {
    const n = Math.min(route.length - 1, step + 1);
    setStep(n);
    if (n === route.length - 1) update((s) => ({ ...s, caravanDone: true }));
  };

  return (
    <Reveal className="me-panel an-route">
      <div className="an-route__map">
        <svg viewBox="0 0 420 380" role="img" aria-label={t("طريق القافلة من البحر الأحمر إلى الإسكندرية", "Caravan trade route from the Red Sea to Alexandria")} style={{ direction: "ltr" }}>
          <rect width="420" height="380" fill="#0b0d0c" />
          <path d="M0 0h420v24c-80 10-160 12-260 6S40 18 0 26z" fill="#12333a" />
          <path d="M310 30 C330 30 350 40 360 70 L420 330 L420 380 L350 380 C345 300 320 200 300 90 C296 60 298 40 310 30Z" fill="#12333a" />
          <path d="M120 40 C140 100 150 140 160 200 S190 300 210 380" fill="none" stroke="#16A6A0" strokeWidth="5" strokeLinecap="round" opacity=".8" />
          <polyline points={pts} fill="none" stroke="#705337" strokeWidth="2" strokeDasharray="5 7" />
          <polyline points={route.slice(0, step + 1).map((r) => `${r.x},${r.y}`).join(" ")} fill="none" stroke="#E0BD86" strokeWidth="3" className="an-route__trail" />
          {route.map((r, i) => (
            <g key={r.id}>
              <circle cx={r.x} cy={r.y} r={i === step ? 9 : 6} fill={i <= step ? "#E0BD86" : "#101412"} stroke="#C5A06A" strokeWidth="2" />
              <text x={r.x + 14} y={r.y + 4} fill={i === step ? "#E0BD86" : "#AAA9A3"} fontSize="13" fontFamily={svgFont}>
                {r.name}
              </text>
            </g>
          ))}
          <g className="an-route__camel" style={{ transform: `translate(${cur.x}px, ${cur.y - 16}px)` }}>
            <g fill="#E0BD86">
              <ellipse cx="0" cy="0" rx="9" ry="5" />
              <ellipse cx="-1" cy="-5" rx="5" ry="4" />
              <path d="M6 -2 L10 -12 L13 -12 L9 0z" />
              <ellipse cx="13" cy="-12" rx="3.4" ry="2" />
              <rect x="-7" y="3" width="2" height="8" rx="1" />
              <rect x="-3" y="3" width="2" height="8" rx="1" />
              <rect x="3" y="3" width="2" height="8" rx="1" />
              <rect x="6" y="3" width="2" height="8" rx="1" />
            </g>
          </g>
          <text x="370" y="200" fill="#16A6A0" fontSize="12" fontFamily={svgFont} transform="rotate(76 370 200)">
            {t("البحر الأحمر", "Red Sea")}
          </text>
          <text x="140" y="16" fill="#16A6A0" fontSize="12" fontFamily={svgFont}>
            {t("البحر المتوسط", "Mediterranean Sea")}
          </text>
        </svg>
        <p className="pr-note">{t("خريطة مبسطة للتوضيح وليست بمقياس رسم.", "Simplified schematic map for illustration—not to scale.")}</p>
      </div>

      <div className="an-route__side">
        <p className="me-eyebrow">{t("قُد القافلة", "Lead the Caravan")}</p>
        <h3 className="me-h3">{t("من برنيكي إلى الإسكندرية", "From Berenike to Alexandria")}</h3>
        <div className="pr-zone-card me-fade-swap" key={step}>
          <small>
            {t(`المحطة ${step + 1} من ${route.length}`, `Stop ${step + 1} of ${route.length}`)}
          </small>
          <h3 className="me-h3">{cur.name}</h3>
          <p>{cur.note}</p>
        </div>
        <div className="me-actions" style={{ marginTop: 12 }}>
          <button type="button" className="me-btn" onClick={next} disabled={step === route.length - 1}>
            {step === route.length - 1
              ? t("وصلت القافلة!", "Caravan Arrived!")
              : `${t("تقدّم بالقافلة", "Advance Caravan")} ${arrowNext}`}
          </button>
          {step > 0 && (
            <button type="button" className="me-btn me-btn--ghost" onClick={() => setStep(0)}>
              {t("ابدأ من جديد", "Start Over")}
            </button>
          )}
        </div>

        <div className="an-calc">
          <b>{t("احسب: كم يومًا لعبور الصحراء؟", "Calculate: How Many Days to Cross the Desert?")}</b>
          <p className="pr-small">
            {t(
              `المسافة بين برنيكي وقفط نحو ${DESERT_KM} كم. كم كيلومترًا تقطع القافلة في اليوم؟`,
              `The distance between Berenike and Coptos is about ${DESERT_KM} km. How many kilometers does the caravan cover each day?`
            )}
          </p>
          <label htmlFor="an-kmd" className="pr-small">
            {t(`${perDay} كم في اليوم`, `${perDay} km per day`)}
          </label>
          <input id="an-kmd" type="range" min={20} max={60} step={5} value={perDay} onChange={(e) => setPerDay(+e.target.value)} />
          <div className="pr-eq">
            <span>{DESERT_KM}</span>÷<span>{perDay}</span>≈
            <b dir={dir}>{isEn ? `${days} ${days === 1 ? "day" : "days"}` : `${days} يومًا`}</b>
          </div>
          <p className="pr-small">
            {t(
              "تسير القافلة المحمّلة ببطء، وتستريح عند الآبار. لذلك كانت الرحلة تستغرق أيامًا طويلة.",
              "A heavily loaded caravan travels slowly and stops to rest at desert wells—so the crossing took many days."
            )}
          </p>
        </div>
        {state.caravanDone && (
          <p className="me-feedback ok">
            {t("وصلت بضائعك إلى الإسكندرية، ومنها تبحر إلى روما!", "Your goods have reached Alexandria, ready to set sail for Rome!")}
          </p>
        )}
      </div>
    </Reveal>
  );
}
