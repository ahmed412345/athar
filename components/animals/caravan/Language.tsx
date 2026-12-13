"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getNames, getWords } from "../data/animals";
import { Reveal } from "../../museum-education/ui/Reveal";

/** Language & humanities: vocabulary cards, camel names, a proverb and Quranic verses. */
export function Language() {
  const { locale, isEn, t } = useMeLocale();
  const words = getWords(locale);
  const names = getNames(locale);
  const [flip, setFlip] = useState<string[]>([]);
  const toggle = (w: string) => setFlip((f) => (f.includes(w) ? f.filter((x) => x !== w) : [...f, w]));
  return (
    <div className="an-lang">
      <div className="an-words">
        {words.map((x, i) => (
          <Reveal key={x.w} delay={i * 60}>
            <button type="button" className={`an-word${flip.includes(x.w) ? " is-flipped" : ""}`} onClick={() => toggle(x.w)} aria-pressed={flip.includes(x.w)}>
              <span className="an-word__front" style={isEn ? { fontSize: "24px" } : undefined}>
                {x.w}
              </span>
              <span className="an-word__back">{x.m}</span>
            </button>
          </Reveal>
        ))}
      </div>

      <div className="an-lang__grid">
        <Reveal className="me-card an-names">
          <p className="me-eyebrow">{t("أسماء أطلقها العرب على الإبل", "Traditional Arabic Camel Names")}</p>
          <div>
            <b>{t("للذكور", "For Males")}</b>
            <p>{names.male.map((n) => <span key={n}>{n}</span>)}</p>
          </div>
          <div>
            <b>{t("للإناث", "For Females")}</b>
            <p>{names.female.map((n) => <span key={n}>{n}</span>)}</p>
          </div>
        </Reveal>
        <Reveal className="me-card an-proverb" delay={80}>
          <p className="me-eyebrow">{t("مثل شعبي", "Arabic Proverb")}</p>
          <q style={isEn ? { quotes: '"“" "”"', fontSize: "24px", lineHeight: 1.35 } : undefined}>
            {t("الجمل بما حمل", "The camel with all it carries")}
          </q>
          <p className="pr-small">
            {t(
              "يُقال عند أخذ الشيء كله أو تركه كله دون تفرقة، وأصله أن الجمل يُباع بحمولته كاملة.",
              'Used to mean taking or leaving something in its entirety ("lock, stock, and barrel"), originating from the custom of selling a camel together with its entire load.'
            )}
          </p>
        </Reveal>
        <Reveal className="me-card an-verse" delay={160}>
          <p className="me-eyebrow">{t("في القرآن الكريم", "In the Holy Quran")}</p>
          <blockquote style={isEn ? { fontSize: "17px", lineHeight: 1.65 } : undefined}>
            {t("﴿أَفَلَا يَنظُرُونَ إِلَى الْإِبِلِ كَيْفَ خُلِقَتْ﴾", "“Then do they not look at the camels—how they are created?”")}
          </blockquote>
          <small>{t("سورة الغاشية، الآية 17", "Surah Al-Ghashiyah, Verse 17")}</small>
          <blockquote style={isEn ? { fontSize: "17px", lineHeight: 1.65 } : undefined}>
            {t(
              "﴿وَتَحْمِلُ أَثْقَالَكُمْ إِلَىٰ بَلَدٍ لَّمْ تَكُونُوا بَالِغِيهِ إِلَّا بِشِقِّ الْأَنفُسِ﴾",
              "“And they carry your loads to a land you could not have reached except with great hardship.”"
            )}
          </blockquote>
          <small>{t("سورة النحل، من الآية 7", "Surah An-Nahl, Verse 7")}</small>
        </Reveal>
      </div>
    </div>
  );
}
