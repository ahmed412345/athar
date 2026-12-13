"use client";

import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { GLYPHS, LATIN_DIGRAPHS, LATIN_GLYPHS } from "../data/gold";
import { useGJourney } from "../journey/GoldJourney";
import { Reveal } from "../../museum-education/ui/Reveal";

const EXAMPLES_AR = ["روان", "توت عنخ آمون", "مريم", "عمر"];
const EXAMPLES_EN = ["Tutankhamun", "Rawan", "Maya", "Omar"];

/** Arabic or English name → list of hieroglyph signs (diacritics and unsupported characters are skipped). */
export function toGlyphs(name: string) {
  const out: { ch: string; g: string; n: string; nEn: string }[] = [];
  const cleaned = name.replace(/[ً-ْ]/g, "");
  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const ar = GLYPHS[ch];
    if (ar) {
      out.push({ ch, ...ar });
      continue;
    }
    const pair = cleaned.slice(i, i + 2).toLowerCase();
    if (pair.length === 2 && LATIN_DIGRAPHS[pair]) {
      out.push({ ch: cleaned.slice(i, i + 2).toUpperCase(), ...LATIN_DIGRAPHS[pair] });
      i++;
      continue;
    }
    const lat = LATIN_GLYPHS[ch.toLowerCase()];
    if (lat) {
      out.push({ ch: ch.toUpperCase(), ...lat });
    }
  }
  return out;
}

/** Activity from the file: «كتابة الاسم على البردي بالمصرية القديمة», now interactive. */
export function Cartouche() {
  const { isEn, t } = useMeLocale();
  const { state, update } = useGJourney();
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (state.cartouche && !name) setName(state.cartouche);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.cartouche]);

  const glyphs = toGlyphs(name.trim());
  const examples = isEn ? EXAMPLES_EN : EXAMPLES_AR;

  return (
    <Reveal className="me-panel me-activity gd-cart">
      <div className="me-activity__head">
        <div>
          <p className="me-eyebrow">{t("نشاط تطبيقي · اللغة", "Hands-On Activity · Language")}</p>
          <h3 className="me-h3">{t("اكتب اسمك على البردي بالهيروغليفية", "Write Your Name in Hieroglyphs on Papyrus")}</h3>
          <p className="me-lead" style={{ marginTop: 6 }}>
            {t(
              "كان الملك يكتب اسمه داخل «خرطوش» يحميه. اكتب اسمك بالعربية، وشاهد كل حرف يتحول إلى علامة هيروغليفية تنطق صوتًا قريبًا منه.",
              "Pharaohs wrote their names inside a protective oval called a cartouche. Type your name in English or Arabic and watch each letter turn into a phonetic hieroglyph."
            )}
          </p>
        </div>
        <span className={`me-status${state.cartouche ? " is-done" : ""}`}>
          {state.cartouche ? t("✓ مكتمل", "✓ Completed") : t("لم يكتمل بعد", "Not completed yet")}
        </span>
      </div>

      <div className="gd-cart__grid">
        <div className="gd-papyrus gd-papyrus--big">
          <span
            className="gd-cartouche"
            aria-label={t(`اسم ${name} بالهيروغليفية`, `${name.trim() || "Your name"} in hieroglyphs`)}
          >
            <span>
              {glyphs.length ? (
                glyphs.map((g, i) => (
                  <i key={i} style={{ animationDelay: `${i * 70}ms` }}>
                    {g.g}
                  </i>
                ))
              ) : (
                <em>{t("اكتب اسمك", "Your name")}</em>
              )}
            </span>
          </span>
          <p className="gd-papyrus__name">{name.trim() || "…"}</p>
        </div>

        <div className="gd-cart__ctrl">
          <label htmlFor="gd-cart-name">{t("اسمك بالعربية", "Your name (English or Arabic)")}</label>
          <input
            id="gd-cart-name"
            className="me-input"
            value={name}
            maxLength={16}
            placeholder={t("مثال: روان", "e.g. Rawan")}
            onChange={(e) => {
              setName(e.target.value);
              setSaved(false);
            }}
          />
          <div className="gd-chips" aria-label={t("أمثلة سريعة", "Quick examples")}>
            {examples.map((ex) => (
              <button
                key={ex}
                type="button"
                className={name.trim() === ex ? "is-active" : ""}
                onClick={() => {
                  setName(ex);
                  setSaved(false);
                }}
              >
                {ex}
              </button>
            ))}
          </div>
          <ul className="gd-legend" aria-label={t("معنى كل علامة", "Meaning of each hieroglyph")}>
            {glyphs.map((g, i) => (
              <li key={i}>
                <b className="gd-glyph">{g.g}</b>
                <span>
                  {g.ch} <small>{t(g.n, g.nEn)}</small>
                </span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="me-btn"
            disabled={!glyphs.length}
            onClick={() => {
              update((s) => ({ ...s, cartouche: name.trim(), name: s.name || name.trim() }));
              setSaved(true);
            }}
          >
            {t("احفظ خرطوشي", "Save My Cartouche")}
          </button>
          {saved && (
            <p className="me-feedback ok">
              {t(
                "حُفظ اسمك، وسيظهر على بردية الشهادة في نهاية الرحلة.",
                "Your name is saved and will appear on your papyrus certificate at the end of the journey."
              )}
            </p>
          )}
          <p className="pr-note">
            {t(
              "هذه أبجدية تعليمية مبسطة؛ فالمصري القديم كتب الأصوات الساكنة غالبًا ولم يكن لكل حرف عربي مقابل دقيق.",
              "This is a simplified classroom alphabet; ancient Egyptian mainly recorded consonant sounds and did not have an exact match for every modern letter."
            )}
          </p>
        </div>
      </div>
    </Reveal>
  );
}
