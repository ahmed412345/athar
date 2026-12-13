"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { Reveal } from "../../museum-education/ui/Reveal";

type Tab = "cable" | "hydraulic" | "electric";

/** Science link: three ways to move a prosthesis — cable, hydraulics, electronics — each a live diagram. */
export function Mechanisms() {
  const { isEn, t } = useMeLocale();
  const [tab, setTab] = useState<Tab>("cable");
  const [shoulder, setShoulder] = useState(0.3);
  const [force, setForce] = useState(20);
  const [ratio, setRatio] = useState(4);
  const [emg, setEmg] = useState(0.2);

  const hook = shoulder * 38; // degrees the hook opens
  const lift = force * ratio;
  const motor = emg > 0.55;
  const svgFont = isEn ? "Plus Jakarta Sans, system-ui, sans-serif" : "IBM Plex Sans Arabic";

  return (
    <Reveal className="me-panel pr-mech">
      <div className="pr-tabs" role="tablist">
        {(
          [
            ["cable", t("الكابل والحزام", "Cable & Harness")],
            ["hydraulic", t("الهيدروليكا", "Hydraulics")],
            ["electric", t("الإلكترونيات", "Electronics")],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "is-active" : ""} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {tab === "cable" && (
        <div className="pr-mech__body me-fade-swap">
          <svg viewBox="0 0 520 300" role="img" aria-label={t("حركة الكتف تسحب الكابل فينفتح الخطاف", "Shoulder movement pulls the cable to open the hook")} style={{ direction: "ltr" }}>
            <g stroke="#C5A06A" strokeWidth="3" fill="none" strokeLinecap="round">
              {/* torso & shoulder */}
              <path d="M80 60 q40 -20 80 0 v170" />
              <circle cx="160" cy="62" r="14" fill="#101412" />
              <path d={`M160 62 L${215 + shoulder * 20} ${70 + shoulder * 10}`} strokeWidth="10" stroke="#705337" />
              {/* forearm socket */}
              <path d={`M${215 + shoulder * 20} ${70 + shoulder * 10} L400 150`} strokeWidth="26" stroke="#2a2a2a" />
              {/* cable */}
              <path d={`M120 90 Q 260 ${170 - shoulder * 40} 395 168`} stroke="#16A6A0" strokeWidth="2.5" strokeDasharray="6 5" />
              {/* split hook */}
              <g transform="translate(410 155)">
                <path d={`M0 0 q30 -6 40 10`} transform={`rotate(${-hook})`} stroke="#E0BD86" strokeWidth="6" />
                <path d="M0 4 q30 10 40 -4" stroke="#E0BD86" strokeWidth="6" />
              </g>
            </g>
            <text x={isEn ? 72 : 100} y="270" fill="#AAA9A3" fontSize="14" fontFamily={svgFont}>
              {t("حزام الكتف", "Shoulder harness")}
            </text>
            <text x="300" y="215" fill="#16A6A0" fontSize="14" fontFamily={svgFont}>
              {t("الكابل", "Cable")}
            </text>
            <text x="420" y="215" fill="#E0BD86" fontSize="14" fontFamily={svgFont}>
              {t("الخطاف", "Hook")}
            </text>
          </svg>
          <div className="pr-mech__ctrl">
            <label htmlFor="pr-sh">{t("حرّك الكتف إلى الأمام", "Flex the shoulder forward")}</label>
            <input id="pr-sh" type="range" min={0} max={1} step={0.01} value={shoulder} onChange={(e) => setShoulder(+e.target.value)} />
            <p>
              {t("فتحة الخطاف:", "Hook opening:")} <b className="me-gold">{Math.round(hook)}°</b>
            </p>
            <p className="pr-small">
              {t(
                "كلما تحرك الكتف شدّ الحزام الكابل، فانفتح الخطاف. لا محرك ولا بطارية: قوة الجسم وحدها.",
                "As the shoulder moves forward, the harness pulls the cable and opens the split hook. No motor, no battery—pure body power."
              )}
            </p>
          </div>
        </div>
      )}

      {tab === "hydraulic" && (
        <div className="pr-mech__body me-fade-swap">
          <svg viewBox="0 0 520 300" role="img" aria-label={t("مكبس صغير يدفع زيتًا فيرفع مكبسًا كبيرًا", "Small piston pushes fluid to lift a larger piston")} style={{ direction: "ltr" }}>
            <rect x="60" y="210" width="400" height="40" fill="#705337" opacity=".55" />
            <rect x="80" y={120} width="60" height="130" fill="none" stroke="#C5A06A" strokeWidth="3" />
            <rect x={300} y={70} width={60 + ratio * 12} height="180" fill="none" stroke="#C5A06A" strokeWidth="3" />
            <rect x="80" y="120" width="60" height="130" fill="#16A6A0" opacity=".35" />
            <rect x={300} y={130 - lift / 12} width={60 + ratio * 12} height={120 + lift / 12} fill="#16A6A0" opacity=".35" />
            <rect x="82" y={110 + force / 4} width="56" height="12" fill="#E0BD86" />
            <rect x={302} y={118 - lift / 12} width={56 + ratio * 12} height="12" fill="#E0BD86" />
            <path d={`M110 ${70 + force / 4} v36`} stroke="#E0BD86" strokeWidth="4" markerEnd="url(#a)" />
            <defs>
              <marker id="a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                <path d="M0 0L10 5L0 10z" fill="#E0BD86" />
              </marker>
            </defs>
            <text x="70" y="285" fill="#AAA9A3" fontSize="14" fontFamily={svgFont}>
              {t("مكبس صغير", "Small piston")}
            </text>
            <text x="300" y="285" fill="#AAA9A3" fontSize="14" fontFamily={svgFont}>
              {t("مكبس كبير", "Large piston")}
            </text>
          </svg>
          <div className="pr-mech__ctrl">
            <label htmlFor="pr-f">{t(`القوة على المكبس الصغير: ${force} نيوتن`, `Force on small piston: ${force} N`)}</label>
            <input id="pr-f" type="range" min={5} max={60} value={force} onChange={(e) => setForce(+e.target.value)} />
            <label htmlFor="pr-r">{t(`المكبس الكبير أكبر بـ ${ratio} مرات`, `Large piston area ratio: ${ratio}×`)}</label>
            <input id="pr-r" type="range" min={1} max={8} value={ratio} onChange={(e) => setRatio(+e.target.value)} />
            <p>
              {t("القوة الناتجة =", "Output force =")} {force} × {ratio} = <b className="me-gold">{t(`${lift} نيوتن`, `${lift} N`)}</b>
            </p>
            <p className="pr-small">
              {t(
                "الزيت لا ينضغط، فيُنقل الضغط كما هو (قاعدة باسكال). هكذا تتحكم الركبة الهيدروليكية في سرعة انثنائها وتمنع السقوط.",
                "Hydraulic fluid is incompressible, so pressure transmits evenly throughout (Pascal's principle). Hydraulic knees use this to control bending speed and prevent falls."
              )}
            </p>
          </div>
        </div>
      )}

      {tab === "electric" && (
        <div className="pr-mech__body me-fade-swap">
          <svg viewBox="0 0 520 300" role="img" aria-label={t("سلسلة: عضلة ثم أقطاب ثم معالج ثم محرك", "Signal chain: muscle to electrodes to processor to motor")} style={{ direction: "ltr" }}>
            {[
              { x: 30, label: t("العضلة", "Muscle") },
              { x: 150, label: t("الأقطاب", "Electrodes") },
              { x: 270, label: t("المعالج", "Processor") },
              { x: 390, label: t("المحرك", "Motor") },
            ].map((b, i) => (
              <g key={b.x}>
                <rect
                  x={b.x}
                  y="110"
                  width="100"
                  height="70"
                  rx="14"
                  fill={i <= (motor ? 3 : emg > 0.15 ? 1 : 0) ? "rgba(22,166,160,.18)" : "#101412"}
                  stroke={i <= (motor ? 3 : emg > 0.15 ? 1 : 0) ? "#16A6A0" : "#C5A06A"}
                  strokeWidth="2"
                />
                <text x={b.x + 50} y="152" textAnchor="middle" fill="#E8E2D8" fontSize={isEn ? 14 : 16} fontFamily={svgFont}>
                  {b.label}
                </text>
                {i < 3 && <path d={`M${b.x + 104} 145 h14`} stroke={motor ? "#16A6A0" : "#705337"} strokeWidth="3" />}
              </g>
            ))}
            <path
              d={`M40 80 ${Array.from({ length: 22 }, (_, i) => `L${40 + i * 20} ${80 + (i % 2 ? -1 : 1) * (6 + emg * 30)}`).join(" ")}`}
              fill="none"
              stroke={motor ? "#16A6A0" : "#E0BD86"}
              strokeWidth="2"
            />
            <g transform="translate(440 230)">
              <circle r="26" fill="none" stroke="#C5A06A" strokeWidth="2" />
              <path d="M0 -20 L0 20 M-20 0 L20 0" stroke="#E0BD86" strokeWidth="3" className={motor ? "pr-spin" : ""} />
            </g>
          </svg>
          <div className="pr-mech__ctrl">
            <label htmlFor="pr-e">{t("قوة انقباض العضلة", "Muscle contraction strength")}</label>
            <input id="pr-e" type="range" min={0} max={1} step={0.01} value={emg} onChange={(e) => setEmg(+e.target.value)} />
            <p>
              {t("حالة المحرك:", "Motor status:")} <b className={motor ? "pr-teal" : "me-gold"}>{motor ? t("يعمل", "Running") : t("متوقف", "Idle")}</b>
            </p>
            <p className="pr-small">
              {t(
                "العضلة تصدر إشارة كهربائية ضعيفة جدًا. تلتقطها الأقطاب، ويقارنها المعالج بحد معيّن، فإذا تجاوزته شغّل المحرك.",
                "A contracting muscle produces a tiny electrical signal. Skin electrodes pick it up, the processor compares it to a threshold, and if it crosses, the motor turns on."
              )}
            </p>
          </div>
        </div>
      )}
    </Reveal>
  );
}
