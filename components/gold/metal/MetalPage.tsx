"use client";

import { useMemo, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { COLORS, SACRED, TECHNIQUES } from "../data/gold";
import { ChapterTransition } from "../../museum-education/journey/ChapterTransition";
import { Particles } from "../../museum-education/ui/Particles";
import { Reveal } from "../../museum-education/ui/Reveal";
import { SectionHeader } from "../../museum-education/ui/SectionHeader";
import { SectionRail } from "../../prosthetics/ui/SectionRail";
import { G_CHAPTERS } from "../journey/routes";
import { NubScene } from "../Scenes3D";
import { GoldLab } from "./GoldLab";
import { MinesMap } from "./MinesMap";
import { UsesExplorer } from "./UsesExplorer";

function Icon({ name }: { name: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden>
      {name === "sun" && (
        <g {...p}>
          <circle cx="16" cy="16" r="6" />
          <path d="M16 3v4M16 25v4M3 16h4M25 16h4M7 7l3 3M22 22l3 3M25 7l-3 3M10 22l-3 3" />
        </g>
      )}
      {name === "ankh" && (
        <g {...p}>
          <ellipse cx="16" cy="9" rx="5" ry="6.5" />
          <path d="M16 15.5V29M8 16h16" />
        </g>
      )}
      {name === "crown" && <path {...p} d="M5 24h22M6 24l-1-13 6 5 5-9 5 9 6-5-1 13" />}
      {name === "gem" && <path {...p} d="M8 5h16l5 7-13 16L3 12zM3 12h26M12 5l4 23 4-23" />}
    </svg>
  );
}

function ColorCard({ c }: { c: (typeof COLORS)[number] }) {
  const { t } = useMeLocale();
  const [flip, setFlip] = useState(false);
  return (
    <button type="button" className={`gd-colorcard${flip ? " is-flip" : ""}`} onClick={() => setFlip((f) => !f)} aria-pressed={flip}>
      <span className="gd-colorcard__front">
        <i style={{ background: c.hex }} />
        <b>{t(c.name, c.nameEn)}</b>
        <small>{t("اضغط لتعرف السر", "Tap to reveal")}</small>
      </span>
      <span className="gd-colorcard__back">
        <small>{t("من أين؟", "Source")}</small>
        <b>{t(c.source, c.sourceEn)}</b>
        <small>{t("ماذا يعني؟", "Symbolism")}</small>
        <b>{t(c.meaning, c.meaningEn)}</b>
      </span>
    </button>
  );
}

export function MetalPage() {
  const { isEn, arrowNext, t } = useMeLocale();
  const rail = useMemo(
    () => [
      { id: "sacred", label: isEn ? "Sacred" : "القداسة" },
      { id: "uses", label: isEn ? "Uses" : "الاستخدامات" },
      { id: "mines", label: isEn ? "Mines" : "المناجم" },
      { id: "lab", label: isEn ? "Gold Lab" : "المختبر" },
      { id: "craft", label: isEn ? "Craft" : "الصياغة" },
      { id: "colors", label: isEn ? "Colors" : "الألوان" },
    ],
    [isEn]
  );

  return (
    <>
      <SectionRail items={rail} />

      <section className="me-hero">
        <Particles density={70} />
        <div className="me-hero__grid">
          <Reveal className="me-hero__copy">
            <span className="me-hero__kicker">
              <i /> {t("الفصل الأول · نشاط تعليمي لطلاب الصف الأول الإعدادي", "Chapter 1 · Interactive Museum Learning Activity")}
            </span>
            <h1 className="me-h1">{t("معدن الخلود والأبدية", "Metal of Eternity")}</h1>
            <p className="pr-hero__sub">{t("ذهب الآلهة في مصر القديمة", "Gold of the Gods in Ancient Egypt")}</p>
            <p className="me-lead">
              {t(
                "كتب المصري القديم كلمة «الذهب» بعلامة تشبه قلادة عريضة تتدلى منها الخيوط، ونطقها «نوب». اكتشف لماذا اعتبره معدنًا مقدسًا لا يفنى، وأين وجده، وكيف صاغ منه أجمل كنوز العالم.",
                'Ancient Egyptians wrote the word for gold as a broad beaded collar with hanging strands, pronounced "nub." Discover why they revered it as an imperishable sacred metal, where they mined it, and how they shaped the world\'s finest treasures.'
              )}
            </p>
            <div className="me-hero__actions">
              <a href="#sacred" className="me-btn">
                {t("ابدأ الرحلة الذهبية", "Start the Golden Journey")}
              </a>
              <a href="#lab" className="me-btn me-btn--ghost">
                {t("ادخل مختبر الذهب", "Enter the Gold Lab")}
              </a>
            </div>
            <div className="me-hero__stats">
              <div>
                <b>6</b>
                <span>{t("استخدامات", "Uses")}</span>
              </div>
              <div>
                <b>19.3</b>
                <span>{t("كثافة الذهب", "Gold Density")}</span>
              </div>
              <div>
                <b>3</b>
                <span>{t("أنشطة تفاعلية", "Interactive Labs")}</span>
              </div>
            </div>
          </Reveal>
          <Reveal className="me-hero__art" delay={200}>
            <div className="me-hero__halo" />
            <NubScene />
            <div className="gd-nub-label">
              <span className="gd-glyph">𓋞</span>
              <small>{t("«نوب» · الذهب بالهيروغليفية", '"Nub" · Gold in Hieroglyphs')}</small>
            </div>
          </Reveal>
        </div>
        <a href="#sacred" className="me-hero__scroll">
          {t("اكتشف", "Explore")} <i />
        </a>
      </section>

      <section className="me-section" id="sacred">
        <div className="me-wrap">
          <SectionHeader
            index="01"
            eyebrow={t("أهمية الذهب في الحضارة المصرية القديمة", "Significance of Gold in Ancient Egypt")}
            title={t("لماذا كان الذهب مقدسًا؟", "Why Was Gold Sacred?")}
            lead={t(
              "كان الذهب عند المصريين القدماء شيئًا مقدسًا، ورمزًا للقوة والجمال والثراء.",
              "To the ancient Egyptians, gold was sacred—a timeless symbol of power, beauty, and wealth."
            )}
          />
          <div className="me-cards">
            {SACRED.map((s, i) => (
              <Reveal key={s.t} delay={i * 90}>
                <article className="me-card gd-sacred">
                  <span className="me-card__icon">
                    <Icon name={s.icon} />
                  </span>
                  <h3 className="me-h3">{isEn ? s.tEn : s.t}</h3>
                  <p>{isEn ? s.bEn : s.b}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="me-section me-band" id="uses">
        <div className="me-wrap">
          <SectionHeader
            index="02"
            eyebrow={t("التاريخ", "History")}
            title={t("ستة استخدامات للذهب", "Six Uses of Gold")}
            lead={t(
              "استُخدم الذهب في أغراض فنية ودينية وسياسية كثيرة. افتح كل فاترينة في قاعة العرض، وصنّفها حسب الغرض.",
              "Gold served artistic, religious, political, and scientific purposes. Open each display case in the gallery and filter by purpose."
            )}
          />
          <UsesExplorer />
        </div>
      </section>

      <section className="me-section" id="mines">
        <div className="me-wrap">
          <SectionHeader index="03" eyebrow={t("الجغرافيا", "Geography")} title={t("رحلة البحث عن الذهب", "The Quest for Gold")} />
          <MinesMap />
        </div>
      </section>

      <section className="me-section me-band" id="lab">
        <div className="me-wrap">
          <SectionHeader
            index="04"
            eyebrow={t("العلوم", "Science")}
            title={t("مختبر الذهب", "The Gold Lab")}
            lead={t(
              "لماذا اختار المصري القديم الذهب ليصنع منه رموز الخلود؟ الإجابة في خواصه. أجرِ التجارب الثلاث بنفسك.",
              "Why did ancient Egyptians choose gold to craft symbols of eternity? The answer lies in its properties. Try all three experiments yourself."
            )}
          />
          <GoldLab />
        </div>
      </section>

      <section className="me-section" id="craft">
        <div className="me-wrap">
          <SectionHeader
            index="05"
            eyebrow={t("ورشة الصائغ", "The Goldsmith's Workshop")}
            title={t("كيف صاغ المصري القديم الذهب؟", "How Did Ancient Egyptians Craft Gold?")}
          />
          <ol className="gd-steps">
            {TECHNIQUES.map((tech, i) => (
              <Reveal as="li" key={tech.t} delay={i * 90}>
                <span className="gd-steps__n">{i + 1}</span>
                <h3 className="me-h3">{t(tech.t, tech.tEn)}</h3>
                <p>{t(tech.b, tech.bEn)}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="me-section me-band" id="colors">
        <div className="me-wrap">
          <SectionHeader
            index="06"
            eyebrow={t("الفن والرسم", "Art & Pigments")}
            title={t("الألوان الأساسية في مصر القديمة", "Core Colors of Ancient Egypt")}
            lead={t(
              "استخدم الفنان المصري ستة ألوان أساسية، صنعها من الأحجار والمعادن، ولكل لون معنى. اقلب كل بطاقة لتعرف سرها.",
              "Egyptian artists worked with six primary colors ground from stones and minerals—each carrying symbolic meaning. Flip each card to uncover its secret."
            )}
          />
          <Reveal className="gd-colors">
            {COLORS.map((c) => (
              <ColorCard key={c.name} c={c} />
            ))}
          </Reveal>
        </div>
      </section>

      <ChapterTransition
        eyebrow={t("نهاية الفصل الأول", "End of Chapter 1")}
        title={t("عرفت سر الذهب... حان وقت لقاء أشهر قناع في العالم!", "You know the secret of gold—now meet the world's most famous mask!")}
        text={t(
          "بعد أن اكتشفت لماذا قدّس المصري القديم الذهب، انتقل إلى القاعة المظلمة وخمّن صاحب القناع الذهبي، ثم اكتب اسمك بالهيروغليفية ولوّن القناع بنفسك.",
          "Now that you know why ancient Egyptians revered gold, step into the darkened gallery to guess the mask's owner, write your name in hieroglyphs, and color the mask yourself."
        )}
        href={G_CHAPTERS[1].href}
        label={t(`ادخل قاعة القناع ${arrowNext}`, `Enter the Mask Gallery ${arrowNext}`)}
      />
    </>
  );
}
