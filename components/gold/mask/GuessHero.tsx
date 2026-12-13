"use client";

import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { useGJourney } from "../journey/GoldJourney";
import { MaskScene } from "../Scenes3D";

/* Skill from the file: «تنمية مهارة التخمين: من صاحب هذا القناع؟ وما المادة المصنوع منها؟» */

const CLUES = [
  "ملك شاب حكم مصر وهو صبي، من الأسرة الثامنة عشرة.",
  "اكتُشفت مقبرته شبه كاملة في وادي الملوك عام 1922.",
  "يزن القناع نحو 10 كيلوجرامات، ولم يصدأ رغم مرور أكثر من 3000 عام.",
];
const CLUES_EN = [
  "A young pharaoh who ruled Egypt as a boy during the 18th Dynasty.",
  "His tomb was discovered nearly intact in the Valley of the Kings in 1922.",
  "The mask weighs about 10 kilograms and has never rusted in over 3,000 years.",
];
const OWNERS = ["رمسيس الثاني", "توت عنخ آمون", "خوفو", "حتشبسوت"];
const OWNERS_EN = ["Ramesses II", "Tutankhamun", "Khufu", "Hatshepsut"];
const MATERIALS = ["النحاس", "الحجر الجيري", "الذهب", "البرونز"];
const MATERIALS_EN = ["Copper", "Limestone", "Gold", "Bronze"];

export function GuessHero() {
  const { isEn, t } = useMeLocale();
  const { state, update, ready } = useGJourney();
  const [clue, setClue] = useState(1);
  const [owner, setOwner] = useState<number | null>(null);
  const [mat, setMat] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const clues = isEn ? CLUES_EN : CLUES;
  const owners = isEn ? OWNERS_EN : OWNERS;
  const materials = isEn ? MATERIALS_EN : MATERIALS;

  useEffect(() => {
    if (ready && state.guessed) setRevealed(true);
  }, [ready, state.guessed]);

  const ownerOk = owner === 1;
  const matOk = mat === 2;

  useEffect(() => {
    if (ownerOk && matOk && !revealed) {
      const timer = setTimeout(() => {
        setRevealed(true);
        update((s) => ({ ...s, guessed: true }));
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [ownerOk, matOk, revealed, update]);

  return (
    <div className={`gd-guess${revealed ? " is-revealed" : ""}`}>
      <div className="gd-guess__stage">
        <MaskScene revealed={revealed} interactive={revealed} />
        <div className="gd-guess__veil" aria-hidden />
        {revealed && (
          <div className="gd-guess__title">
            <small>{t("القناع الذهبي للملك", "The Golden Mask of King")}</small>
            <b>{t("توت عنخ آمون", "Tutankhamun")}</b>
          </div>
        )}
      </div>

      <div className="gd-guess__panel me-panel">
        {!revealed ? (
          <>
            <p className="me-eyebrow" style={{ marginBottom: 4 }}>
              {t("لغز في الظلام", "Mystery in the Dark")}
            </p>
            <h3 className="me-h3">{t("من صاحب هذا القناع؟ ومم صُنع؟", "Whose mask is this, and what is it made of?")}</h3>
            <ol className="gd-clues">
              {clues.slice(0, clue).map((c, i) => (
                <li key={i} className="me-fade-swap">
                  <span>{i + 1}</span>
                  {c}
                </li>
              ))}
            </ol>
            {clue < clues.length && (
              <button type="button" className="me-linkbtn" style={{ margin: "0 0 10px" }} onClick={() => setClue((n) => n + 1)}>
                {t("أحتاج دليلًا آخر", "Need another clue")}
              </button>
            )}
            <p className="gd-q">{t("صاحب القناع:", "Mask owner:")}</p>
            <div className="gd-opts">
              {owners.map((o, i) => (
                <button key={i} type="button" className={owner === i ? (i === 1 ? "ok" : "bad") : ""} onClick={() => setOwner(i)} disabled={ownerOk}>
                  {o}
                </button>
              ))}
            </div>
            <p className="gd-q">{t("المادة:", "Material:")}</p>
            <div className="gd-opts">
              {materials.map((o, i) => (
                <button key={i} type="button" className={mat === i ? (i === 2 ? "ok" : "bad") : ""} onClick={() => setMat(i)} disabled={matOk}>
                  {o}
                </button>
              ))}
            </div>
            {(owner !== null && !ownerOk) || (mat !== null && !matOk) ? (
              <p className="pr-small">{t("ليست الإجابة. اطلب دليلًا آخر وحاول مرة أخرى.", "Not quite. Reveal another clue and try again.")}</p>
            ) : null}
          </>
        ) : (
          <div className="me-fade-swap">
            <p className="me-eyebrow" style={{ marginBottom: 4 }}>
              {t("أحسنت التخمين!", "Great Guess!")}
            </p>
            <h3 className="me-h3">{t("قناع الموت للملك توت عنخ آمون", "Funerary Mask of King Tutankhamun")}</h3>
            <p className="pr-small" style={{ marginTop: 8 }}>
              {t(
                "صُنع من طبقتين من الذهب طُرقتا معًا، ثم نُقش وصُقل ورُصّع بالأحجار الكريمة. يُعد من أجمل وأشهر القطع الأثرية في العالم، ويُعرض اليوم في المتحف المصري الكبير.",
                "Crafted from two sheets of gold hammered together, then chased, burnished, and inlaid with precious stones. It is among the most iconic artifacts in the world and is displayed today at the Grand Egyptian Museum."
              )}
            </p>
            <a href="#inspect" className="me-btn me-btn--sm" style={{ marginTop: 14 }}>
              {t("افحص القناع عن قرب ↓", "Inspect the Mask Up Close ↓")}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
