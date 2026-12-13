"use client";

import { Link } from "@/i18n/routing";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { G_ACTIVITIES, useGJourney } from "./GoldJourney";
import { G_CHAPTERS } from "./routes";
import { Reveal } from "../../museum-education/ui/Reveal";
import { toGlyphs } from "../mask/Cartouche";

const LEARNED = [
  "لماذا قدّس المصري القديم الذهب واعتبره «لحم الآلهة».",
  "ستة استخدامات للذهب في الفن والدين والسياسة والعلوم.",
  "أين تقع مناجم الذهب، وبردية تورين أقدم خريطة جيولوجية معروفة.",
  "خواص الذهب: لا يصدأ، ويُطرق رقائق رفيعة، وثقيل جدًا.",
  "أسرار قناع توت عنخ آمون: مواده ومقاييسه ورموزه، وكيف تُكتب الأسماء بالهيروغليفية.",
];

const LEARNED_EN = [
  "Why ancient Egyptians revered gold as the 'flesh of the gods.'",
  "Six uses of gold across art, religion, kingship, and science.",
  "Where Egypt's gold mines lay, and the Turin Papyrus—the oldest known geological map.",
  "The properties of gold: it never rusts, hammers into paper-thin sheets, and is extraordinarily dense.",
  "The secrets of Tutankhamun's mask—its materials, measurements, symbols, and how names are written in hieroglyphs.",
];

export function GoldCompletion() {
  const { isEn, t } = useMeLocale();
  const { state, update, done, totalDone, chapterDone, chapterTotal, reset } = useGJourney();
  const all = totalDone === G_ACTIVITIES.length;
  const today = new Date().toLocaleDateString(isEn ? "en-US" : "ar-EG", { year: "numeric", month: "long", day: "numeric" });
  const name = state.name.trim();
  const learned = isEn ? LEARNED_EN : LEARNED;

  return (
    <section className="me-section" id="completion">
      <Reveal className="me-completion__card">
        <h2 className="me-h2 me-center">
          {all
            ? t("لقد أكملت رحلة معدن الخلود والأبدية!", "You Completed the Eternal Gold Journey!")
            : t("رحلتك تقترب من نهايتها", "Your Journey Is Almost Complete")}
        </h2>
        <p className="me-lead me-center">
          {all
            ? t(
                "أصبحت تعرف سر بريق الذهب الذي لا ينطفئ، وقصة أشهر قناع في العالم. بردية شهادتك جاهزة!",
                "You now know the secret behind gold's eternal shine and the story of the world's most famous mask. Your papyrus certificate is ready!"
              )
            : t(
                "أكمل الأنشطة المتبقية لتفتح بردية الشهادة. تقدمك محفوظ على هذا الجهاز.",
                "Complete the remaining activities to unlock your papyrus certificate. Your progress is saved on this device."
              )}
        </p>

        <div className="me-completion__chapters">
          {G_CHAPTERS.map((c) => {
            const complete = chapterDone[c.n] === chapterTotal[c.n];
            return (
              <Link key={c.n} href={c.href} className={`me-chapter-badge${complete ? " is-complete" : ""}`}>
                <span className="me-chapter-badge__n">{complete ? "✓" : `0${c.n}`}</span>
                <span>
                  <b>{isEn ? c.titleEn : c.title}</b>
                  <small>
                    {t(
                      `${chapterDone[c.n]} من ${chapterTotal[c.n]} أنشطة`,
                      `${chapterDone[c.n]} of ${chapterTotal[c.n]} activities`
                    )}
                  </small>
                </span>
              </Link>
            );
          })}
        </div>

        <div className="me-completion__grid">
          <div>
            <h3 className="me-h3">{t("ما اكتشفته", "What You Discovered")}</h3>
            <ul className="me-ticks">
              {learned.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="me-h3">
              {t("الأنشطة المكتملة: ", "Completed Activities: ")}
              <span className="me-gold">{totalDone}</span> / {G_ACTIVITIES.length}
            </h3>
            <ul className="me-activity-list">
              {G_ACTIVITIES.map((a) => (
                <li key={a.id} className={done[a.id] ? "is-done" : ""}>
                  <span aria-hidden>{done[a.id] ? "✓" : "○"}</span>
                  {isEn ? a.labelEn : a.label}
                  <small>{t(`الفصل 0${a.chapter}`, `Chapter 0${a.chapter}`)}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={`gd-cert${all ? " is-earned" : ""}`}>
          <div className="gd-papyrus">
            <p className="gd-papyrus__kicker">{t("بردية المستكشف الذهبي", "Golden Explorer Papyrus")}</p>
            <div className="gd-papyrus__row">
              <span className="gd-cartouche gd-cartouche--sm" aria-hidden>
                <span>
                  {toGlyphs(name || t("مستكشف", "Explorer")).map((g, i) => (
                    <i key={i}>{g.g}</i>
                  ))}
                </span>
              </span>
              <div>
                <p className="gd-papyrus__name">{name || t("اسم المستكشف", "Explorer's Name")}</p>
                <p className="gd-papyrus__text">
                  {t(
                    "أتمّ رحلة «معدن الخلود والأبدية» بفصليها وأنشطتها الثمانية.",
                    "Has completed the Eternal Gold journey across both chapters and all eight activities."
                  )}
                </p>
                <p className="gd-papyrus__date">{today}</p>
              </div>
            </div>
          </div>
          <div className="pr-cert__controls">
            <label htmlFor="gd-name">{t("اكتب اسمك على البردية", "Write your name on the papyrus")}</label>
            <input
              id="gd-name"
              className="me-input"
              maxLength={24}
              value={state.name}
              placeholder={t("مثال: روان", "e.g. Rawan")}
              onChange={(e) => {
                const v = e.target.value;
                update((s) => ({ ...s, name: v }));
              }}
            />
            {all ? (
              <button
                type="button"
                className="me-btn me-btn--sm"
                onClick={() => {
                  try {
                    window.print();
                  } catch {
                    /* not available */
                  }
                }}
              >
                {t("اطبع البردية", "Print Papyrus")}
              </button>
            ) : (
              <small>
                {t("تُفتح البردية عند إكمال الأنشطة الثمانية.", "The papyrus unlocks once all eight activities are completed.")}
              </small>
            )}
          </div>
        </div>

        <button type="button" className="me-linkbtn" onClick={reset}>
          {t("إعادة الرحلة من البداية", "Restart Journey")}
        </button>
      </Reveal>
    </section>
  );
}
