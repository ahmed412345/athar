"use client";

import { useMemo } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { MASK_FACTS } from "../data/gold";
import { ChapterTransition } from "../../museum-education/journey/ChapterTransition";
import { Particles } from "../../museum-education/ui/Particles";
import { Reveal } from "../../museum-education/ui/Reveal";
import { SectionHeader } from "../../museum-education/ui/SectionHeader";
import { CountUp } from "../../prosthetics/ui/CountUp";
import { SectionRail } from "../../prosthetics/ui/SectionRail";
import { GoldCompletion } from "../journey/GoldCompletion";
import { G_CHAPTERS } from "../journey/routes";
import { Cartouche } from "./Cartouche";
import { ColoringActivity } from "./ColoringActivity";
import { GuessHero } from "./GuessHero";
import { Inspector } from "./Inspector";
import { MathLab } from "./MathLab";
import { Quiz } from "./Quiz";

const STORY = [
  {
    y: "نحو 1323 ق.م",
    yEn: "c. 1323 BCE",
    t: "دفن الملك",
    tEn: "The King's Burial",
    b: "يُدفن توت عنخ آمون في وادي الملوك، والقناع فوق وجه موميائه داخل ثلاثة توابيت.",
    bEn: "Tutankhamun is buried in the Valley of the Kings, the golden mask resting over his mummy's face inside three nested coffins.",
  },
  {
    y: "1922م",
    yEn: "1922 CE",
    t: "اكتشاف المقبرة",
    tEn: "Tomb Discovery",
    b: "يعثر هوارد كارتر على المقبرة رقم 62 في وادي الملوك (KV62) شبه كاملة.",
    bEn: "Howard Carter discovers Tomb 62 in the Valley of the Kings (KV62), preserved nearly intact.",
  },
  {
    y: "1925م",
    yEn: "1925 CE",
    t: "ظهور القناع",
    tEn: "The Mask Revealed",
    b: "يُفتح التابوت الذهبي الداخلي ويظهر القناع، وكانت اللحية منفصلة عنه.",
    bEn: "The innermost solid-gold coffin is opened to reveal the mask; its braided beard had come detached.",
  },
  {
    y: "1944م",
    yEn: "1944 CE",
    t: "إعادة اللحية",
    tEn: "Beard Reattached",
    b: "تُثبَّت اللحية في القناع مرة أخرى بوتد خشبي.",
    bEn: "Conservators reattach the ceremonial beard to the mask with a wooden dowel.",
  },
  {
    y: "2025م",
    yEn: "2025 CE",
    t: "بيت جديد",
    tEn: "A New Home",
    b: "يُعرض القناع في قاعة توت عنخ آمون بالمتحف المصري الكبير مع آلاف القطع من مقبرته.",
    bEn: "The mask takes center stage in the Tutankhamun galleries at the Grand Egyptian Museum alongside thousands of treasures from his tomb.",
  },
];

const SCRIPTS = [
  {
    t: "الهيروغليفية",
    tEn: "Hieroglyphic",
    b: "خط مقدس من الصور، نُقش على جدران المعابد والمقابر والتحف مثل القناع والخرطوش.",
    bEn: "A sacred pictorial script carved on temple walls, tombs, and royal treasures such as the mask and cartouche.",
    s: "𓂀𓋹𓊹",
  },
  {
    t: "الهيراطيقية",
    tEn: "Hieratic",
    b: "خط مختصر سريع يكتبه الكهنة والكتبة على البردي، وبه كُتبت خريطة مناجم الذهب.",
    bEn: "A faster cursive script written by priests and scribes on papyrus—used on the Turin gold-mine map.",
    s: "≈",
  },
  {
    t: "الديموطيقية",
    tEn: "Demotic",
    b: "خط شعبي ظهر لاحقًا للمعاملات اليومية، وهو أحد خطوط حجر رشيد.",
    bEn: "A popular everyday script developed later for daily records, and one of the three scripts on the Rosetta Stone.",
    s: "∿",
  },
];

export function MaskPage() {
  const { isEn, arrowPrev, t } = useMeLocale();
  const rail = useMemo(
    () => [
      { id: "inspect", label: isEn ? "Inspect" : "افحص القناع" },
      { id: "story", label: isEn ? "Timeline" : "القصة" },
      { id: "math", label: isEn ? "Math" : "الرياضيات" },
      { id: "language", label: isEn ? "Language" : "اللغة" },
      { id: "color", label: isEn ? "Coloring" : "التلوين" },
      { id: "quiz", label: isEn ? "Quiz" : "الاختبار" },
    ],
    [isEn]
  );

  return (
    <>
      <SectionRail items={rail} />

      <section className="me-hero gd-hero2">
        <Particles density={45} />
        <div className="pr-hero-lab">
          <Reveal className="pr-hero-lab__copy">
            <span className="me-hero__kicker">
              <i /> {t("الفصل الثاني · القناع الذهبي", "Chapter 2 · The Golden Mask")}
            </span>
            <h1 className="me-h1">{t("قناع الخلود", "The Mask of Eternity")}</h1>
            <p className="me-lead">
              {t(
                "في قاعة مظلمة يلمع شيء من الذهب. قبل أن نضيء القاعة: هل تستطيع أن تخمّن صاحب هذا القناع والمادة التي صُنع منها؟",
                "Something golden glimmers inside a darkened gallery. Before we turn on the lights, can you guess whose mask this is—and what it is made of?"
              )}
            </p>
          </Reveal>
          <GuessHero />
        </div>
      </section>

      <section className="me-section me-band" id="inspect">
        <div className="me-wrap">
          <SectionHeader
            index="01"
            eyebrow={t("تحت المجهر", "Up Close")}
            title={t("أسرار القناع جزءًا جزءًا", "Secrets of the Mask, Part by Part")}
            lead={t(
              "القناع ليس قطعة ذهب فقط، بل رسالة مليئة بالرموز. اضغط على كل جزء، واعرض القياسات، واقلب القناع لترى النص المنقوش على ظهره.",
              "The mask is more than gold—it is a message rich with symbolism. Click each part, toggle the measurements, and turn the mask around to view the inscription on its back."
            )}
          />
          <Inspector />
        </div>
      </section>

      <section className="me-section" id="story">
        <div className="me-wrap">
          <SectionHeader index="02" eyebrow={t("التاريخ", "History")} title={t("رحلة القناع عبر 3300 عام", "A 3,300-Year Journey")} />
          <ol className="gd-story">
            {STORY.map((s, i) => (
              <Reveal as="li" key={s.y} delay={i * 90}>
                <span className="gd-story__y">{t(s.y, s.yEn)}</span>
                <b>{t(s.t, s.tEn)}</b>
                <p>{t(s.b, s.bEn)}</p>
              </Reveal>
            ))}
          </ol>
          <div className="me-facts" style={{ marginTop: 40 }}>
            {MASK_FACTS.map((f, i) => (
              <Reveal key={f.t} delay={i * 80}>
                <div className="me-fact">
                  <div className="me-fact__k">
                    <CountUp value={f.k} />
                    <small>{isEn ? f.unitEn : f.unit}</small>
                  </div>
                  <p>{isEn ? f.tEn : f.t}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="me-section me-band" id="math">
        <div className="me-wrap">
          <SectionHeader
            index="03"
            eyebrow={t("الرياضيات", "Mathematics")}
            title={t("ما أبعاد القناع ووزنه؟", "How Tall & Heavy Is the Mask?")}
            lead={t(
              "الأرقام تحكي القصة أيضًا. قارن القناع بطولك، واحسب نقاء الذهب.",
              "Numbers tell the story too. Compare the mask's height to yours and calculate gold purity."
            )}
          />
          <MathLab />
        </div>
      </section>

      <section className="me-section" id="language">
        <div className="me-wrap">
          <SectionHeader
            index="04"
            eyebrow={t("اللغة", "Language")}
            title={t("ما نوع الخط على القطعة؟", "What Script Is Inscribed on the Mask?")}
            lead={t(
              "الخرطوش في ملف النشاط مكتوب بالخط الهيروغليفي. تعرّف على خطوط مصر القديمة الثلاثة، ثم اكتب اسمك.",
              "Royal cartouches were written in hieroglyphs. Explore ancient Egypt's three scripts, then write your own name."
            )}
          />
          <div className="gd-scripts">
            {SCRIPTS.map((s, i) => (
              <Reveal key={s.t} delay={i * 80}>
                <article className="me-card">
                  <span className="gd-script-sign">{s.s}</span>
                  <h3 className="me-h3">{t(s.t, s.tEn)}</h3>
                  <p>{t(s.b, s.bEn)}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <div style={{ marginTop: 28 }}>
            <Cartouche />
          </div>
        </div>
      </section>

      <section className="me-section me-band" id="color">
        <div className="me-wrap">
          <SectionHeader index="05" eyebrow={t("الفن والرسم", "Art & Design")} title={t("مرسم القناع", "The Mask Studio")} center />
          <ColoringActivity />
        </div>
      </section>

      <section className="me-section" id="quiz">
        <div className="me-wrap">
          <SectionHeader index="06" eyebrow={t("المحطة الأخيرة", "Final Challenge")} title={t("اختبار المواد الدراسية", "Cross-Subject Quiz")} center />
          <Quiz />
        </div>
      </section>

      <ChapterTransition
        variant="prev"
        eyebrow={t("هل تريد المراجعة؟", "Want to Review?")}
        title={t("عُد إلى الفصل الأول: ذهب الآلهة", "Return to Chapter 1: Gold of the Gods")}
        text={t("تقدّمك محفوظ، ويمكنك التنقل بين الفصلين متى شئت.", "Your progress is saved, and you can switch between both chapters anytime.")}
        href={G_CHAPTERS[0].href}
        label={t(`${arrowPrev} الفصل السابق: ذهب الآلهة`, `${arrowPrev} Previous Chapter: Gold of the Gods`)}
      />
      <GoldCompletion />
    </>
  );
}
