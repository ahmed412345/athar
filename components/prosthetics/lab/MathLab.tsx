"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { Reveal } from "../../museum-education/ui/Reveal";

/*
 * Maths link: estimate the pylon length of a below-knee prosthesis.
 * Knee height ≈ 0.285 × body height (anthropometric proportion used in classrooms);
 * an educational estimate only — a prosthetist measures each person precisely.
 */
const FOOT = 8; // cm, foot + adapter height

export function MathLab() {
  const { isEn, dir, t } = useMeLocale();
  const [height, setHeight] = useState(155);
  const [residual, setResidual] = useState(15);
  const [knee, setKnee] = useState(30);

  const kneeH = Math.round(height * 0.285 * 10) / 10;
  const pylon = Math.max(0, Math.round((kneeH - residual - FOOT) * 10) / 10);
  const unit = t("سم", "cm");
  const svgFont = isEn ? "Plus Jakarta Sans, system-ui, sans-serif" : "IBM Plex Sans Arabic";

  // drawing scale
  const s = 260 / 200; // px per cm (max 200 cm body)
  const ground = 290;
  const kneeY = ground - kneeH * s;
  const footTop = ground - FOOT * s;
  const sockBottom = kneeY + residual * s;
  const rad = (knee * Math.PI) / 180;
  const shinLen = kneeH * s;
  const fx = 300 + Math.sin(rad) * shinLen * -1;
  const fy = kneeY + Math.cos(rad) * shinLen;

  return (
    <Reveal className="me-panel pr-math">
      <div className="pr-math__fig">
        <svg viewBox="0 0 520 320" role="img" aria-label={t("رسم يوضح أطوال الساق الصناعية وزاوية الركبة", "Diagram showing prosthetic leg lengths and knee flexion angle")} style={{ direction: "ltr" }}>
          <line x1="20" y1={ground} x2="500" y2={ground} stroke="#705337" strokeWidth="2" />
          {/* straight leg with measurements */}
          <g>
            <rect x="110" y={kneeY - 60} width="40" height="60" rx="10" fill="#2a241b" stroke="#C5A06A" />
            <rect x="112" y={kneeY} width="36" height={residual * s} rx="10" fill="#c9a48a" opacity=".55" />
            <path d={`M108 ${kneeY} h44 v${residual * s + 6} q-22 10 -44 0z`} fill="none" stroke="#E0BD86" strokeWidth="2" />
            <rect x="126" y={sockBottom + 6} width="8" height={Math.max(0, footTop - sockBottom - 6)} fill="#b9bec4" />
            <path d={`M112 ${footTop} h40 q14 0 14 ${FOOT * s} h-58z`} fill="#3a3f44" />
            {/* dimension lines */}
            <g stroke="#16A6A0" strokeWidth="1.5" fill="#16A6A0" fontSize="13" fontFamily={svgFont}>
              <path d={`M70 ${kneeY} V${ground}`} />
              <path d={`M64 ${kneeY} h12 M64 ${ground} h12`} />
              <text x="20" y={(kneeY + ground) / 2} stroke="none">
                {kneeH} {unit}
              </text>
              <path d={`M180 ${sockBottom + 6} V${footTop}`} stroke="#E0BD86" />
              <path d={`M174 ${sockBottom + 6} h12 M174 ${footTop} h12`} stroke="#E0BD86" />
              <text x="190" y={(sockBottom + footTop) / 2 + 4} fill="#E0BD86" stroke="none">
                {t(`الأنبوب ${pylon} سم`, `Pylon ${pylon} cm`)}
              </text>
            </g>
          </g>
          {/* bending knee */}
          <g>
            <circle cx="300" cy={kneeY} r="9" fill="#101412" stroke="#C5A06A" strokeWidth="2" />
            <line x1="300" y1={kneeY - 90} x2="300" y2={kneeY} stroke="#C5A06A" strokeWidth="10" strokeLinecap="round" />
            <line x1="300" y1={kneeY} x2={fx} y2={fy} stroke="#b9bec4" strokeWidth="8" strokeLinecap="round" />
            <path d={`M300 ${kneeY + 34} A34 34 0 0 ${0} ${300 - Math.sin(rad) * 34} ${kneeY + Math.cos(rad) * 34}`} fill="none" stroke="#16A6A0" strokeWidth="2" />
            <text x="320" y={kneeY + 44} fill="#16A6A0" fontSize="15" fontFamily={svgFont}>
              {knee}°
            </text>
          </g>
        </svg>
      </div>
      <div className="pr-math__ctrl">
        <h3 className="me-h3">{t("احسب طول الأنبوب", "Calculate the Pylon Length")}</h3>
        <p className="pr-small">
          {isEn ? (
            <>
              Knee height from the floor is approximately <b className="me-gold">0.285 × body height</b>. Subtract the residual limb length inside
              the socket and the foot height ({FOOT} cm).
            </>
          ) : (
            <>
              ارتفاع الركبة عن الأرض يساوي تقريبًا <b className="me-gold">0.285 × الطول</b>. نطرح منه طول الجزء المتبقي من الساق داخل التجويف، وارتفاع
              القدم ({FOOT} سم).
            </>
          )}
        </p>
        <label htmlFor="pr-h">{t(`طول الشخص: ${height} سم`, `Person's height: ${height} cm`)}</label>
        <input id="pr-h" type="range" min={120} max={195} value={height} onChange={(e) => setHeight(+e.target.value)} />
        <label htmlFor="pr-res">{t(`طول الجزء المتبقي من الساق: ${residual} سم`, `Residual limb length: ${residual} cm`)}</label>
        <input id="pr-res" type="range" min={8} max={25} value={residual} onChange={(e) => setResidual(+e.target.value)} />
        <div className="pr-eq">
          <span>{kneeH}</span>−<span>{residual}</span>−<span>{FOOT}</span>=<b dir={dir}>{pylon} {unit}</b>
        </div>
        <label htmlFor="pr-k">{t(`زاوية انثناء الركبة: ${knee}°`, `Knee flexion angle: ${knee}°`)}</label>
        <input id="pr-k" type="range" min={0} max={90} value={knee} onChange={(e) => setKnee(+e.target.value)} />
        <p className="pr-small">
          {t(
            "أثناء المشي تنثني الركبة إلى نحو 60° حتى ترتفع القدم عن الأرض. جرّب الزوايا وشاهد مسار القدم.",
            "While walking, the knee bends to around 60° so the foot clears the ground. Try different angles and watch the foot's path."
          )}
        </p>
        <p className="pr-note">
          {t(
            "هذا تقدير تعليمي. في الحقيقة يقيس أخصائي الأطراف كل شخص بدقة.",
            "This is an educational estimate. In practice, a certified prosthetist measures every individual precisely."
          )}
        </p>
      </div>
    </Reveal>
  );
}
