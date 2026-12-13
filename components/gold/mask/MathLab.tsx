"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { Reveal } from "../../museum-education/ui/Reveal";

/* Maths link from the file: «ما أبعاد ووزن المقتني؟» — explored with three small calculators. */
export function MathLab() {
  const { isEn, t } = useMeLocale();
  const [karat, setKarat] = useState(22.5);
  const [height, setHeight] = useState(150);
  const purity = (karat / 24) * 100;
  const maskH = 54;
  const ratio = (maskH / height) * 100;
  const bottles = 10.23 / 1.5;

  return (
    <Reveal className="gd-math">
      <div className="me-panel gd-math__card">
        <p className="me-eyebrow">{t("الوزن", "Weight")}</p>
        <h3 className="me-h3">{t("10.23 كيلوجرام من الذهب", "10.23 Kilograms of Gold")}</h3>
        <div className="gd-bottles" aria-hidden>
          {Array.from({ length: 7 }).map((_, i) => (
            <i key={i} style={{ height: i === 6 ? `${(bottles - 6) * 100}%` : undefined }} />
          ))}
        </div>
        <p className="pr-small">
          {isEn ? (
            <>
              Roughly equal to <b className="me-gold">{bottles.toFixed(1)}</b> water bottles (1.5 L each). Imagine lifting all that weight—in solid gold!
            </>
          ) : (
            <>
              تعادل تقريبًا وزن <b className="me-gold">{bottles.toFixed(1)}</b> زجاجات ماء سعة 1.5 لتر. جرّب أن تحمل هذا الوزن، وتخيّل أنه كله ذهب!
            </>
          )}
        </p>
      </div>

      <div className="me-panel gd-math__card">
        <p className="me-eyebrow">{t("الارتفاع", "Height")}</p>
        <h3 className="me-h3">{t("القناع بجانبك", "The Mask Next to You")}</h3>
        <div className="gd-heights">
          <div>
            <i style={{ height: `${(maskH / 190) * 100}%` }} className="gold" />
            <small>{t(`القناع ${maskH} سم`, `Mask ${maskH} cm`)}</small>
          </div>
          <div>
            <i style={{ height: `${(height / 190) * 100}%` }} />
            <small>{t(`أنت ${height} سم`, `You ${height} cm`)}</small>
          </div>
        </div>
        <label htmlFor="gd-h" className="pr-small">
          {t(`طولك: ${height} سم`, `Your height: ${height} cm`)}
        </label>
        <input id="gd-h" type="range" min={110} max={185} value={height} onChange={(e) => setHeight(+e.target.value)} />
        <p className="pr-small">
          {isEn ? (
            <>
              Mask height = <b className="me-gold">{ratio.toFixed(0)}%</b> of your height.
            </>
          ) : (
            <>
              ارتفاع القناع = <b className="me-gold">{ratio.toFixed(0)}٪</b> من طولك.
            </>
          )}
        </p>
      </div>

      <div className="me-panel gd-math__card">
        <p className="me-eyebrow">{t("العيار والنقاء", "Karat & Purity")}</p>
        <h3 className="me-h3">{t("كم في المئة ذهب؟", "How Pure Is the Gold?")}</h3>
        <div className="gd-purity">
          <i style={{ width: `${purity}%` }} />
        </div>
        <label htmlFor="gd-k" className="pr-small">
          {t(`العيار: ${karat} قيراط`, `Purity: ${karat} karats`)}
        </label>
        <input id="gd-k" type="range" min={12} max={24} step={0.1} value={karat} onChange={(e) => setKarat(+e.target.value)} />
        <p className="pr-small">
          {isEn ? (
            <>
              Purity = {karat} ÷ 24 = <b className="me-gold">{purity.toFixed(1)}%</b>. Two alloys were used: paler 18.4-karat gold for the face and neck, and
              22.5-karat gold for the rest of the mask.
            </>
          ) : (
            <>
              النقاء = {karat} ÷ 24 = <b className="me-gold">{purity.toFixed(1)}٪</b>. سطح القناع من سبيكتين: عيار 18.4 للوجه والرقبة بلون أفتح، وعيار 22.5 لبقية القناع.
            </>
          )}
        </p>
        <div className="gd-chips">
          <button type="button" onClick={() => setKarat(18.4)}>
            {t("الوجه 18.4", "Face 18.4k")}
          </button>
          <button type="button" onClick={() => setKarat(22.5)}>
            {t("بقية القناع 22.5", "Rest of mask 22.5k")}
          </button>
          <button type="button" onClick={() => setKarat(24)}>
            {t("ذهب خالص 24", "Pure gold 24k")}
          </button>
        </div>
      </div>
    </Reveal>
  );
}
