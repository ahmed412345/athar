"use client";

import { Link } from "@/i18n/routing";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { P_ACTIVITIES, usePJourney } from "./ProstheticsJourney";
import { P_CHAPTERS } from "./routes";
import { Reveal } from "../../museum-education/ui/Reveal";

const LEARNED_AR = [
  "ما الطرف الصناعي، ولماذا يفقد الإنسان أحد أطرافه.",
  "سبع محطات تحوّل من إصبع القاهرة الخشبي إلى الركبة الذكية.",
  "كيف تعمل الأطراف: الكابل والهيدروليك والإشارة الكهربائية للعضلة.",
  "كيف نحسب الأطوال والزوايا، ولماذا تختلف الأطراف بين الجبل والصحراء والمدينة والريف.",
  "أن المتاحف تحفظ قصة الإنسان وابتكاراته، وليست مخازن للآثار فقط.",
];

const LEARNED_EN = [
  "What a prosthesis is, and why people experience limb loss.",
  "Seven milestones of evolution, from the wooden Cairo Toe to the smart knee.",
  "How prostheses move: cables, hydraulics, and electrical muscle signals.",
  "How engineers calculate lengths and angles, and why limbs differ across mountain, desert, city, and rural environments.",
  "That museums preserve human ingenuity and stories—not just store ancient relics.",
];

/** Final section of chapter two: progress summary + a personal explorer certificate. */
export function ProstheticsCompletion() {
  const { isEn, t } = useMeLocale();
  const { state, update, done, totalDone, chapterDone, chapterTotal, reset } = usePJourney();
  const all = totalDone === P_ACTIVITIES.length;
  const today = new Date().toLocaleDateString(isEn ? "en-US" : "ar-EG", { year: "numeric", month: "long", day: "numeric" });
  const learned = isEn ? LEARNED_EN : LEARNED_AR;

  const print = () => {
    try {
      window.print();
    } catch {
      /* printing not available here */
    }
  };

  return (
    <section className="me-section" id="completion">
      <Reveal className="me-completion__card">
        <h2 className="me-h2 me-center">
          {all
            ? t("لقد أكملت رحلة مراحل التحول في الأطراف الصناعية!", "You've completed the Prosthetics Evolution journey!")
            : t("رحلتك تقترب من نهايتها", "Your journey is almost complete")}
        </h2>
        <p className="me-lead me-center">
          {all
            ? t(
                "أصبحت تعرف كيف تحوّل الخشب والبرونز إلى ألياف كربون ومعالجات ذكية. شهادتك جاهزة!",
                "You now know how wood and bronze evolved into carbon fiber and smart microprocessors. Your certificate is ready!"
              )
            : t(
                "أكمل الأنشطة المتبقية لتفتح شهادة المستكشف. تقدمك محفوظ على هذا الجهاز.",
                "Complete the remaining activities to unlock your Explorer Certificate. Your progress is saved on this device."
              )}
        </p>

        <div className="me-completion__chapters">
          {P_CHAPTERS.map((c) => {
            const complete = chapterDone[c.n] === chapterTotal[c.n];
            return (
              <Link key={c.n} href={c.href} className={`me-chapter-badge${complete ? " is-complete" : ""}`}>
                <span className="me-chapter-badge__n">{complete ? "✓" : `0${c.n}`}</span>
                <span>
                  <b>{t(c.title, c.titleEn)}</b>
                  <small>{t(`${chapterDone[c.n]} من ${chapterTotal[c.n]} أنشطة`, `${chapterDone[c.n]} of ${chapterTotal[c.n]} activities`)}</small>
                </span>
              </Link>
            );
          })}
        </div>

        <div className="me-completion__grid">
          <div>
            <h3 className="me-h3">{t("ما اكتشفته", "What You Discovered")}</h3>
            <ul className="me-ticks">
              {learned.map((d, idx) => (
                <li key={idx}>{d}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="me-h3">
              {t("الأنشطة المكتملة:", "Completed Activities:")} <span className="me-gold">{totalDone}</span> / {P_ACTIVITIES.length}
            </h3>
            <ul className="me-activity-list">
              {P_ACTIVITIES.map((a) => (
                <li key={a.id} className={done[a.id] ? "is-done" : ""}>
                  <span aria-hidden>{done[a.id] ? "✓" : "○"}</span>
                  {t(a.label, a.labelEn)}
                  <small>{t(`الفصل 0${a.chapter}`, `Chapter 0${a.chapter}`)}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* certificate */}
        <div className={`pr-cert${all ? " is-earned" : ""}`} aria-live="polite">
          <div className="pr-cert__frame">
            <svg className="pr-cert__seal" viewBox="0 0 100 100" aria-hidden>
              <circle cx="50" cy="50" r="46" fill="none" stroke="#C5A06A" strokeWidth="2" strokeDasharray="3 4" />
              <circle cx="50" cy="50" r="36" fill="#101412" stroke="#E0BD86" />
              <path d="M44 24h12v7l-2 2v12l4 4v26h-6V58l-2-2-2 2v17h-6V49l4-4V33l-2-2z" fill="#E0BD86" />
              <circle cx="50" cy="52" r="3" fill="#16A6A0" />
            </svg>
            <p className="pr-cert__kicker">{t("شهادة مستكشف", "Explorer Certificate")}</p>
            <p className="pr-cert__name">{state.name.trim() || t("اسم المستكشف", "Explorer Name")}</p>
            <p className="pr-cert__text">
              {t(
                "أتمّ رحلة «مراحل التحول: رحلة الإبداع في الأطراف الصناعية» بفصليها وأنشطتها السبعة.",
                'Has completed "Stages of Evolution: The Journey of Prosthetic Innovation" across both chapters and all seven activities.'
              )}
            </p>
            <p className="pr-cert__date">{today}</p>
          </div>
          <div className="pr-cert__controls">
            <label htmlFor="pr-name">{t("اكتب اسمك على الشهادة", "Enter your name for the certificate")}</label>
            <input
              id="pr-name"
              className="me-input"
              maxLength={30}
              value={state.name}
              placeholder={t("مثال: يوسف أحمد", "e.g., Alex Morgan")}
              onChange={(e) => {
                const v = e.target.value;
                update((s) => ({ ...s, name: v }));
              }}
            />
            {all && (
              <button type="button" className="me-btn me-btn--sm" onClick={print}>
                {t("اطبع الشهادة", "Print Certificate")}
              </button>
            )}
            {!all && <small>{t("تُفتح الشهادة عند إكمال الأنشطة السبعة.", "Complete all 7 activities to unlock your certificate.")}</small>}
          </div>
        </div>

        <button type="button" className="me-linkbtn" onClick={reset}>
          {t("إعادة الرحلة من البداية", "Restart journey from the beginning")}
        </button>
      </Reveal>
    </section>
  );
}
