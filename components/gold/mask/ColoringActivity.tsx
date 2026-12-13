"use client";

import { useMemo, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { useGJourney } from "../journey/GoldJourney";
import { Reveal } from "../../museum-education/ui/Reveal";
import { MaskScene } from "../Scenes3D";
import type { Paint } from "../three/MaskModel";

/* Activity from the file: «توزيع صور غير ملونة للقناع وتلوينها» — on screen, with a live 3D preview. */

const PALETTE = [
  { c: "#E2B04A", n: "ذهبي", nEn: "Gold" },
  { c: "#1E3C8C", n: "لازوردي", nEn: "Lapis Blue" },
  { c: "#a8432f", n: "عقيقي", nEn: "Carnelian Red" },
  { c: "#1fa2a0", n: "فيروزي", nEn: "Turquoise" },
  { c: "#3d8a5a", n: "أخضر", nEn: "Malachite Green" },
  { c: "#1a1a1a", n: "أسود", nEn: "Black" },
  { c: "#ece6d8", n: "أبيض", nEn: "White" },
  { c: "#EDCB78", n: "ذهبي فاتح", nEn: "Pale Gold" },
];

type Key = keyof Required<Paint>;
const REGIONS: { key: Key; label: string; labelEn: string; original: string }[] = [
  { key: "face", label: "الوجه", labelEn: "Face", original: "#EDCB78" },
  { key: "stripeA", label: "خطوط النمس (1)", labelEn: "Nemes Stripes (1)", original: "#E2B04A" },
  { key: "stripeB", label: "خطوط النمس (2)", labelEn: "Nemes Stripes (2)", original: "#1E3C8C" },
  { key: "brows", label: "الحاجبان والكحل", labelEn: "Eyebrows & Kohl", original: "#1E3C8C" },
  { key: "collar1", label: "القلادة (1)", labelEn: "Broad Collar (1)", original: "#a8432f" },
  { key: "collar2", label: "القلادة (2)", labelEn: "Broad Collar (2)", original: "#1fa2a0" },
  { key: "collar3", label: "القلادة (3)", labelEn: "Broad Collar (3)", original: "#1E3C8C" },
  { key: "beard", label: "اللحية", labelEn: "Beard", original: "#1E3C8C" },
];

export function ColoringActivity() {
  const { t } = useMeLocale();
  const { state, update } = useGJourney();
  const [brush, setBrush] = useState(PALETTE[0].c);
  const [fill, setFill] = useState<Partial<Record<Key, string>>>({});
  const [show3d, setShow3d] = useState(true);

  const count = REGIONS.filter((r) => fill[r.key]).length;
  const match = REGIONS.filter((r) => fill[r.key]?.toLowerCase() === r.original.toLowerCase()).length;
  const all = count === REGIONS.length;

  const paint = (k: Key) => {
    const next = { ...fill, [k]: brush };
    setFill(next);
    if (REGIONS.every((r) => next[r.key])) update((s) => ({ ...s, colored: true }));
  };
  const c = (k: Key) => fill[k] ?? "#f6f0e2";

  // stable object for the 3D preview, only regions already painted
  const paint3d = useMemo<Paint>(() => ({ ...fill }), [fill]);

  const stripeRows = Array.from({ length: 12 });

  return (
    <Reveal className="me-panel me-activity">
      <div className="me-activity__head">
        <div>
          <p className="me-eyebrow">{t("نشاط تطبيقي · الفن والرسم", "Hands-On Activity · Art")}</p>
          <h3 className="me-h3">{t("لوّن القناع الذهبي", "Color the Golden Mask")}</h3>
          <p className="me-lead" style={{ marginTop: 6 }}>
            {t(
              "اختر لونًا من ألوان الفن المصري، ثم اضغط على أي جزء في الرسم. شاهد ألوانك تظهر على المجسم ثلاثي الأبعاد، ثم قارنها بالقناع الحقيقي.",
              "Pick a pigment from the Egyptian palette and click any section of the drawing. Watch your colors appear live on the 3D model, then compare with the real mask."
            )}
          </p>
        </div>
        <span className={`me-status${state.colored ? " is-done" : ""}`}>
          {state.colored ? t("✓ مكتمل", "✓ Completed") : t(`${count}/${REGIONS.length} أجزاء`, `${count}/${REGIONS.length} parts`)}
        </span>
      </div>

      <div className="gd-color">
        <div className="gd-color__sheet">
          <svg viewBox="0 0 400 460" role="img" aria-label={t("رسم للقناع للتلوين", "Line drawing of the mask for coloring")} style={{ direction: "ltr" }}>
            <defs>
              <clipPath id="gd-nemes-clip">
                <path d="M200 30 C290 30 330 90 335 160 L370 330 L300 330 L280 200 L120 200 L100 330 L30 330 L65 160 C70 90 110 30 200 30Z" />
              </clipPath>
            </defs>
            <g stroke="#2a2016" strokeWidth="2.5" strokeLinejoin="round">
              {/* nemes */}
              <g clipPath="url(#gd-nemes-clip)">
                {stripeRows.map((_, i) => (
                  <rect
                    key={i}
                    x="20"
                    y={30 + i * 26}
                    width="360"
                    height="26"
                    fill={i % 2 ? c("stripeB") : c("stripeA")}
                    onClick={() => paint(i % 2 ? "stripeB" : "stripeA")}
                    className="gd-region"
                  />
                ))}
              </g>
              <path d="M200 30 C290 30 330 90 335 160 L370 330 L300 330 L280 200 L120 200 L100 330 L30 330 L65 160 C70 90 110 30 200 30Z" fill="none" />
              {/* collar */}
              <path d="M70 330 Q200 470 330 330 L300 330 Q200 420 100 330Z" fill={c("collar1")} onClick={() => paint("collar1")} className="gd-region" />
              <path d="M100 330 Q200 420 300 330 L280 318 Q200 392 120 318Z" fill={c("collar2")} onClick={() => paint("collar2")} className="gd-region" />
              <path d="M120 318 Q200 392 280 318 L262 300 Q200 362 138 300Z" fill={c("collar3")} onClick={() => paint("collar3")} className="gd-region" />
              {/* face */}
              <path d="M130 110 C140 80 260 80 270 110 L272 210 C270 268 238 300 200 304 C162 300 130 268 128 210Z" fill={c("face")} onClick={() => paint("face")} className="gd-region" />
              {/* brows & eyes */}
              <g onClick={() => paint("brows")} className="gd-region">
                <path d="M146 142 q26 -16 52 -4 l-2 8 q-24 -10 -48 4z M254 142 q-26 -16 -52 -4 l2 8 q24 -10 48 4z" fill={c("brows")} />
                <path d="M146 170 q24 -16 48 0 q-24 12 -48 0z M206 170 q24 -16 48 0 q-24 12 -48 0z" fill="#fff" />
                <path d="M144 170 q26 -20 52 0 q-26 16 -52 0z M204 170 q26 -20 52 0 q-26 16 -52 0z M196 170 l16 6 M204 170 l-16 6" fill="none" stroke={c("brows")} strokeWidth="5" />
                <circle cx="170" cy="170" r="6" fill="#111" />
                <circle cx="230" cy="170" r="6" fill="#111" />
              </g>
              <path d="M200 176 l-10 46 q10 6 20 0z" fill="none" />
              <path d="M182 250 q18 8 36 0" fill="none" />
              {/* beard */}
              <path d="M188 300 h24 l-4 100 q-8 12 -16 0z" fill={c("beard")} onClick={() => paint("beard")} className="gd-region" />
              {/* brow emblems */}
              <path d="M188 92 q12 -26 24 0 q-12 8 -24 0z" fill="#E2B04A" />
            </g>
          </svg>
          <div className="gd-palette" role="radiogroup" aria-label={t("الألوان", "Color palette")}>
            {PALETTE.map((p) => (
              <button
                key={p.c}
                type="button"
                role="radio"
                aria-checked={brush === p.c}
                title={t(p.n, p.nEn)}
                aria-label={t(p.n, p.nEn)}
                className={brush === p.c ? "is-active" : ""}
                style={{ background: p.c }}
                onClick={() => setBrush(p.c)}
              />
            ))}
          </div>
        </div>

        <div className="gd-color__side">
          <div className="gd-color__3d">
            {show3d ? <MaskScene paint={paint3d} spin interactive={false} /> : null}
            <button type="button" className="gd-toggle" onClick={() => setShow3d((v) => !v)}>
              {show3d ? t("إخفاء المجسم", "Hide 3D Model") : t("عرض المجسم", "Show 3D Model")}
            </button>
          </div>
          <ul className="gd-regions">
            {REGIONS.map((r) => (
              <li key={r.key}>
                <span style={{ background: fill[r.key] ?? "transparent" }} className={fill[r.key] ? "on" : ""} />
                {t(r.label, r.labelEn)}
              </li>
            ))}
          </ul>
          {all && (
            <div className="me-feedback ok" role="status">
              {t(
                `لوّنت القناع كله! ${match} من ${REGIONS.length} أجزاء تطابق ألوان القناع الحقيقي.`,
                `You colored the entire mask! ${match} of ${REGIONS.length} parts match the original mask's colors.`
              )}
              <div className="gd-compare">
                {REGIONS.map((r) => (
                  <span key={r.key} title={t(r.label, r.labelEn)}>
                    <i style={{ background: fill[r.key] }} />
                    <i style={{ background: r.original }} />
                  </span>
                ))}
              </div>
              <small>
                {t(
                  "الصف العلوي ألوانك، والسفلي ألوان القناع الحقيقي.",
                  "Top row: your colors. Bottom row: the original mask's colors."
                )}
              </small>
            </div>
          )}
          <button type="button" className="me-btn me-btn--ghost me-btn--sm" onClick={() => setFill({})}>
            {t("امسح وابدأ من جديد", "Clear & Start Over")}
          </button>
        </div>
      </div>
    </Reveal>
  );
}
