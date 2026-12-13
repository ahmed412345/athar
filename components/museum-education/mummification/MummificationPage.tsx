"use client";

import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getMummificationData } from "../data/mummification";
import { useMarkVisited } from "../journey/JourneyProvider";
import { ChapterTransition } from "../journey/ChapterTransition";
import { CHAPTERS } from "../journey/routes";
import { Particles } from "../ui/Particles";
import { Reveal } from "../ui/Reveal";
import { SectionHeader } from "../ui/SectionHeader";
import { Glyph, HeroCoffin } from "./Illustrations";
import { OrderingActivity } from "./OrderingActivity";
import { StagesExplorer } from "./StagesExplorer";
import { MiniJar } from "../canopic/JarIcons";

export function MummificationPage() {
  useMarkVisited("mummification");
  const { locale, arrowNext, t } = useMeLocale();
  const { whyPoints, materials, facts } = getMummificationData(locale);

  return (
    <>
      {/* 1 — Hero */}
      <section className="me-hero">
        <Particles density={70} />
        <div className="me-hero__grid">
          <Reveal className="me-hero__copy">
            <span className="me-hero__kicker">
              <i /> {t("الفصل الأول من رحلة المتحف", "Chapter One of the Museum Journey")}
            </span>
            <h1 className="me-h1">{t("أسرار التحنيط", "Secrets of Mummification")}</h1>
            <p className="me-lead">
              {t(
                "قبل أكثر من أربعة آلاف عام، أتقن المصري القديم علمًا وفنًا حفظ به أجساد موتاه لآلاف السنين. ادخل ورشة المحنّطين، وتعرّف على مراحل التحنيط السبع وأدواته وأسراره.",
                "More than four thousand years ago, ancient Egyptians mastered a science and art that preserved bodies for millennia. Step inside the embalmers' workshop and explore the seven stages of mummification, its tools, and its secrets."
              )}
            </p>
            <div className="me-hero__actions">
              <a href="#stages" className="me-btn">
                {t("ابدأ رحلة التحنيط", "Begin the Mummification Journey")}
              </a>
              <a href="#why" className="me-btn me-btn--ghost">
                {t("لماذا حنّطوا موتاهم؟", "Why Did They Mummify?")}
              </a>
            </div>
            <div className="me-hero__stats">
              <div>
                <b>7</b>
                <span>{t("مراحل رئيسية", "Key Stages")}</span>
              </div>
              <div>
                <b>70</b>
                <span>{t("يومًا للتحنيط", "Days to Embalm")}</span>
              </div>
              <div>
                <b>2</b>
                <span>{t("نشاطان تفاعليان", "Interactive Activities")}</span>
              </div>
            </div>
          </Reveal>
          <Reveal className="me-hero__art" delay={200}>
            <div className="me-hero__halo" />
            <HeroCoffin />
          </Reveal>
        </div>
        <a href="#why" className="me-hero__scroll">
          {t("اكتشف", "Explore")} <i />
        </a>
      </section>

      {/* 2 — Why */}
      <section className="me-section" id="why">
        <div className="me-wrap">
          <SectionHeader
            index="01"
            eyebrow={t("المعتقد وراء العلم", "The Belief Behind the Science")}
            title={t("لماذا مارس المصري القديم التحنيط؟", "Why Did Ancient Egyptians Practice Mummification?")}
            lead={t(
              "لم يكن التحنيط إجراءً طبيًا فقط، بل كان جسرًا بين الحياة الدنيا والحياة الأبدية في معتقد المصري القديم.",
              "Mummification was not merely a medical procedure—in ancient Egyptian belief, it was a bridge between earthly life and eternity."
            )}
          />
          <div className="me-cards">
            {whyPoints.map((w, i) => (
              <Reveal key={w.glyph} delay={i * 90}>
                <article className="me-card">
                  <span className="me-card__icon">
                    <Glyph name={w.glyph} />
                  </span>
                  <h3 className="me-h3">{w.title}</h3>
                  <p>{w.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3 — Seven stages */}
      <section className="me-section me-band" id="stages">
        <div className="me-wrap">
          <SectionHeader
            index="02"
            eyebrow={t("من خيمة التطهير إلى التابوت", "From the Tent of Purification to the Coffin")}
            title={t("مراحل التحنيط السبع", "The Seven Stages of Mummification")}
            lead={t(
              "اختر أي مرحلة لتشاهد ما كان يحدث فيها. استكشف المراحل السبع كلها لتكمل النشاط الأول.",
              "Select any stage to see what happened during it. Explore all seven stages to complete the first activity."
            )}
          />
          <StagesExplorer />
        </div>
      </section>

      {/* 4 — Materials & techniques */}
      <section className="me-section" id="materials">
        <div className="me-wrap">
          <SectionHeader
            index="03"
            eyebrow={t("ورشة المحنّط", "The Embalmer's Workshop")}
            title={t("المواد والتقنيات", "Materials & Techniques")}
            lead={t(
              "اعتمد المحنّطون على مواد من البيئة المصرية، وجمعوا بين معرفة الكيمياء والطب والطقوس الدينية.",
              "Embalmers relied on resources from the Egyptian landscape, blending chemistry, anatomy, and sacred ritual."
            )}
          />
          <div className="me-materials">
            {materials.map((m, i) => (
              <Reveal key={m.tone} delay={i * 70}>
                <div className="me-material">
                  <span className="me-material__swatch" style={{ background: m.tone }} />
                  <div>
                    <h3 className="me-h3">{m.name}</h3>
                    <p>{m.note}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="me-techniques">
            <div>
              <b>{t("التجفيف", "Desiccation")}</b>
              <p>
                {t(
                  "سحب الماء من الأنسجة هو سر الحفظ، فالبكتيريا لا تعيش دون رطوبة.",
                  "Drawing moisture out of the tissues was the key to preservation—bacteria cannot survive without water."
                )}
              </p>
            </div>
            <div>
              <b>{t("العزل والتعقيم", "Sealing & Preservation")}</b>
              <p>
                {t(
                  "كوّنت الراتنجات والزيوت طبقة واقية تمنع الحشرات والفطريات.",
                  "Resins and fragrant oils formed a protective barrier that kept away insects and fungi."
                )}
              </p>
            </div>
            <div>
              <b>{t("الطقوس والتعاويذ", "Rituals & Spells")}</b>
              <p>
                {t(
                  "رافق الكهنةُ كل خطوة بالصلوات، وارتدى كبيرهم قناع أنوبيس.",
                  "Priests accompanied every step with prayers, with the chief embalmer wearing the mask of Anubis."
                )}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5 — Facts */}
      <section className="me-section me-band" id="facts">
        <div className="me-wrap">
          <SectionHeader
            index="04"
            eyebrow={t("هل تعلم؟", "Did You Know?")}
            title={t("حقائق تاريخية مدهشة", "Fascinating Historical Facts")}
          />
          <div className="me-facts">
            {facts.map((f, i) => (
              <Reveal key={i} delay={i * 80}>
                <div className="me-fact">
                  <div className="me-fact__k">
                    {f.k}
                    <small>{f.unit}</small>
                  </div>
                  <p>{f.t}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6 — Ordering activity */}
      <section className="me-section" id="activity">
        <div className="me-wrap">
          <SectionHeader
            index="05"
            eyebrow={t("اختبر نفسك", "Test Yourself")}
            title={t("هل تتذكر التسلسل؟", "Do You Remember the Sequence?")}
            center
          />
          <OrderingActivity />
        </div>
      </section>

      {/* Transition to chapter two */}
      <ChapterTransition
        eyebrow={t("نهاية الفصل الأول", "End of Chapter One")}
        title={t(
          "اكتشفت أسرار التحنيط... حان الوقت للتعرف على حراس الأحشاء!",
          "You've Uncovered the Secrets of Mummification—Now Meet the Guardians of the Organs!"
        )}
        text={t(
          "بعد أن تعرفت على كيفية الحفاظ على الجسد، انتقل لاكتشاف الأواني التي ارتبطت بحماية الأحشاء في معتقدات المصري القديم.",
          "Now that you know how the body was preserved, continue on to discover the sacred jars that protected the internal organs in ancient Egyptian belief."
        )}
        href={CHAPTERS[1].href}
        label={`${t("اكتشف أواني الأحشاء", "Explore Canopic Jars")} ${arrowNext}`}
      >
        <div className="me-transition__jars" aria-hidden>
          <MiniJar head="human" />
          <MiniJar head="baboon" />
          <MiniJar head="jackal" />
          <MiniJar head="falcon" />
        </div>
      </ChapterTransition>
    </>
  );
}
