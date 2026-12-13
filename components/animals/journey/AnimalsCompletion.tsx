"use client";

import { Link } from "@/i18n/routing";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { A_ACTIVITIES, useAJourney } from "./AnimalsJourney";
import { A_CHAPTERS } from "./routes";
import { Reveal } from "../../museum-education/ui/Reveal";

const LEARNED = [
  "خمسة حيوانات عملت مع الإنسان القديم: الثور والحمار والحصان والخروف والجمل.",
  "كيف يرتبط كل حيوان بعمله وبالبيئة التي يعيش فيها.",
  "كيف نقرأ مقتنى متحفيًا صغيرًا: تمثال الجمل الفخاري بالمتروبوليتان.",
  "طريق التجارة من البحر الأحمر إلى الإسكندرية، وحساب أيام الرحلة.",
  "أسرار تكيّف الجمل مع الصحراء، وكلماته في اللغة والأدب.",
];

const LEARNED_EN = [
  "Five animals that worked alongside people in antiquity: the ox, donkey, horse, sheep, and camel.",
  "How each animal's body and abilities match its job and natural habitat.",
  "How to read a small museum object closely: The Met's terracotta camel figurine.",
  "The ancient trade route from the Red Sea to Alexandria, and how to calculate caravan travel days.",
  "The camel's desert adaptations, along with its rich place in Arabic language and heritage.",
];

export function AnimalsCompletion() {
  const { isEn, t } = useMeLocale();
  const { state, update, done, totalDone, chapterDone, chapterTotal, reset } = useAJourney();
  const all = totalDone === A_ACTIVITIES.length;
  const today = new Date().toLocaleDateString(isEn ? "en-US" : "ar-EG", { year: "numeric", month: "long", day: "numeric" });
  const name = state.name.trim();
  const learned = isEn ? LEARNED_EN : LEARNED;

  return (
    <section className="me-section" id="completion">
      <Reveal className="me-completion__card">
        <h2 className="me-h2 me-center">
          {all
            ? t("وصلت قافلتك بسلام!", "Your Caravan Has Arrived Safely!")
            : t("قافلتك تقترب من نهاية الطريق", "Your Caravan Is Nearing the Finish Line")}
        </h2>
        <p className="me-lead me-center">
          {all
            ? t(
                "أصبحت تعرف كيف شارك الحيوان الإنسانَ عمله في العالم القديم. ختم القافلة على شهادتك جاهز!",
                "You now know how working animals partnered with people in the ancient world. Your caravan seal is ready on your pass!"
              )
            : t(
                "أكمل الأنشطة المتبقية لتحصل على ختم القافلة. تقدمك محفوظ على هذا الجهاز.",
                "Complete the remaining activities to earn your caravan seal. Your progress is saved on this device."
              )}
        </p>

        <div className="me-completion__chapters">
          {A_CHAPTERS.map((c) => {
            const complete = chapterDone[c.n] === chapterTotal[c.n];
            return (
              <Link key={c.n} href={c.href} className={`me-chapter-badge${complete ? " is-complete" : ""}`}>
                <span className="me-chapter-badge__n">{complete ? "✓" : `0${c.n}`}</span>
                <span>
                  <b>{isEn ? c.titleEn : c.title}</b>
                  <small>
                    {isEn
                      ? `${chapterDone[c.n]} of ${chapterTotal[c.n]} activities`
                      : `${chapterDone[c.n]} من ${chapterTotal[c.n]} أنشطة`}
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
              {t("الأنشطة المكتملة:", "Completed Activities:")} <span className="me-gold">{totalDone}</span> / {A_ACTIVITIES.length}
            </h3>
            <ul className="me-activity-list">
              {A_ACTIVITIES.map((a) => (
                <li key={a.id} className={done[a.id] ? "is-done" : ""}>
                  <span aria-hidden>{done[a.id] ? "✓" : "○"}</span>
                  {isEn ? a.labelEn : a.label}
                  <small>{isEn ? `Chapter 0${a.chapter}` : `الفصل 0${a.chapter}`}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={`an-cert${all ? " is-earned" : ""}`}>
          <div className="an-pass">
            <div className="an-pass__seal" aria-hidden>
              <svg viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="46" />
                <circle cx="50" cy="50" r="38" />
                <path d="M26 62c1-8 6-9 8-1 2-12 10-14 15-5l6 1 6-8 4 1-6 11v7l-1 12h-4l-1-10H44l-1 10h-4l-1-12c-4-1-7-3-8-6z" />
              </svg>
              <span>{t("ختم القافلة", "Caravan Seal")}</span>
            </div>
            <div>
              <p className="an-pass__kicker">
                {t("جواز مرور القافلة · من برنيكي إلى الإسكندرية", "Caravan Pass · From Berenike to Alexandria")}
              </p>
              <p className="an-pass__name">{name || t("اسم قائد القافلة", "Caravan Leader's Name")}</p>
              <p className="an-pass__text">
                {isEn ? (
                  <>
                    Completed the &ldquo;Ancient Animals at Work&rdquo; journey across both chapters and all eight activities
                    {state.figure?.name ? `, accompanied by their terracotta figurine "${state.figure.name}".` : "."}
                  </>
                ) : (
                  <>
                    أتمّ رحلة «الحيوانات في بيئة العمل بالعالم القديم» بفصليها وأنشطتها الثمانية
                    {state.figure?.name ? `، ومعه تمثاله الفخاري «${state.figure.name}».` : "."}
                  </>
                )}
              </p>
              <p className="an-pass__date">{today}</p>
            </div>
          </div>
          <div className="pr-cert__controls">
            <label htmlFor="an-name">{t("اكتب اسمك على الجواز", "Write your name on the pass")}</label>
            <input
              id="an-name"
              className="me-input"
              maxLength={24}
              value={state.name}
              placeholder={t("مثال: يوسف", "e.g. Youssef")}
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
                {t("اطبع الشهادة", "Print Certificate")}
              </button>
            ) : (
              <small>
                {t("يُختم الجواز عند إكمال الأنشطة الثمانية.", "The pass is stamped once all eight activities are completed.")}
              </small>
            )}
          </div>
        </div>

        <button type="button" className="me-linkbtn" onClick={reset}>
          {t("إعادة الرحلة من البداية", "Restart the Journey")}
        </button>
      </Reveal>
    </section>
  );
}
