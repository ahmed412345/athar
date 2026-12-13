"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getCanopicData, type Jar } from "../data/canopic";
import { Reveal } from "../ui/Reveal";
import { MiniJar } from "./JarIcons";

export const ORGAN_COLORS: Record<Jar["organKey"], string> = {
  lungs: "#d49a8c",
  liver: "#9a3f31",
  stomach: "#c0734f",
  intestines: "#d8a77a",
};

/** Torso diagram: tap an organ to see which son of Horus guarded it. */
export function OrganMap({ onJar }: { onJar: (id: Jar["id"]) => void }) {
  const [active, setActive] = useState<Jar["organKey"]>("liver");
  const { locale, t } = useMeLocale();
  const { jars } = getCanopicData(locale);
  const activeJar = jars.find((j) => j.organKey === active)!;
  const cls = (k: Jar["organKey"]) => `organ${active === k ? " is-active" : ""}`;

  return (
    <div className="me-organs">
      <Reveal>
        <svg
          viewBox="0 0 300 420"
          className="me-body-svg"
          role="img"
          aria-label={t("مخطط الأعضاء الداخلية في الجسد", "Diagram of internal organs in the body")}
        >
          <defs>
            <linearGradient id="me-torso" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#2a241b" />
              <stop offset="1" stopColor="#14120e" />
            </linearGradient>
          </defs>
          <circle cx="150" cy="40" r="30" fill="url(#me-torso)" stroke="#C5A06A" strokeOpacity=".5" />
          <path
            d="M120 70 h60 l10 14 C232 92 262 110 264 150 L252 260 C246 300 240 340 232 400 H68 C60 340 54 300 48 260 L36 150 C38 110 68 92 110 84 Z"
            fill="url(#me-torso)"
            stroke="#C5A06A"
            strokeOpacity=".5"
          />
          {/* lungs */}
          <g className={cls("lungs")} onClick={() => setActive("lungs")}>
            <path d="M138 104 C110 102 92 130 90 170 C88 200 104 212 130 204 C140 180 142 140 138 104Z" fill={ORGAN_COLORS.lungs} />
            <path d="M162 104 C190 102 208 130 210 170 C212 200 196 212 170 204 C160 180 158 140 162 104Z" fill={ORGAN_COLORS.lungs} />
          </g>
          {/* heart stays in the body */}
          <path className="heart" d="M150 152 c-10 -14 -30 -4 -20 12 l20 18 l20 -18 c10 -16 -10 -26 -20 -12z" fill="#b84d3c" />
          {/* liver — the body's right side (viewer's left) */}
          <g className={cls("liver")} onClick={() => setActive("liver")}>
            <path d="M84 214 C110 206 150 210 160 222 C150 252 112 262 88 250 C78 240 76 224 84 214Z" fill={ORGAN_COLORS.liver} />
          </g>
          {/* stomach — body's left side (viewer's right) */}
          <g className={cls("stomach")} onClick={() => setActive("stomach")}>
            <path d="M176 212 C204 206 222 222 218 246 C214 268 188 274 172 262 C184 252 186 240 176 234 C168 228 166 216 176 212Z" fill={ORGAN_COLORS.stomach} />
          </g>
          {/* intestines */}
          <g className={cls("intestines")} onClick={() => setActive("intestines")}>
            <path
              d="M96 290 q18 -18 36 0 t36 0 t36 0 M96 314 q18 -18 36 0 t36 0 t36 0 M96 338 q18 -18 36 0 t36 0 t36 0"
              stroke={ORGAN_COLORS.intestines}
              strokeWidth="14"
              strokeLinecap="round"
              fill="none"
            />
            <rect x="84" y="270" width="132" height="86" fill="transparent" />
          </g>
          <text x="150" y="196" textAnchor="middle" fontSize="11" fill="#E8E2D8" opacity=".8">
            {t("القلب", "Heart")}
          </text>
        </svg>
      </Reveal>

      <div className="me-organ-list">
        {jars.map((j, i) => (
          <Reveal key={j.id} delay={i * 70}>
            <button
              type="button"
              className={`me-organ-row${active === j.organKey ? " is-active" : ""}`}
              onClick={() => setActive(j.organKey)}
            >
              <span className="me-organ-dot" style={{ background: ORGAN_COLORS[j.organKey] }} />
              <span>
                <b>{j.organ}</b>
                <small>
                  {j.god} · {j.headLabel} · {t(`بحماية ${j.goddess}`, `Protected by ${j.goddess}`)}
                </small>
              </span>
              <span className="arrow" style={{ width: 34, color: "#C5A06A" }}>
                <MiniJar head={j.id} />
              </span>
            </button>
          </Reveal>
        ))}
        <p className="me-feedback" style={{ marginTop: 6 }}>
          <b className="me-gold">{t("والقلب؟", "What about the heart?")}</b>{" "}
          {t(
            "بقي القلب داخل الجسد لأنه في معتقدهم مركز العقل والضمير، ويوزن أمام ريشة ماعت في محكمة أوزير.",
            "The heart remained inside the body because ancient Egyptians believed it was the seat of intellect and conscience, weighed against the feather of Ma'at in the Hall of Osiris."
          )}
        </p>
        <button type="button" className="me-btn me-btn--ghost me-btn--sm" onClick={() => onJar(activeJar.id)}>
          {t(`افحص إناء ${activeJar.organ} ثلاثي الأبعاد ↑`, `Inspect the ${activeJar.organ} Jar in 3D ↑`)}
        </button>
      </div>
    </div>
  );
}
