"use client";

import { Link } from "@/i18n/routing";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { ACTIVITIES, useJourney } from "./JourneyProvider";
import { CHAPTERS } from "./routes";
import { Reveal } from "../ui/Reveal";

const DISCOVERIES_AR = [
  "لماذا حنّط المصري القديم موتاه وارتباط ذلك بخلود الروح.",
  "مراحل التحنيط السبع من التطهير حتى القناع والتابوت.",
  "مواد التحنيط: النطرون والراتنج والكتان والزيوت العطرية.",
  "أبناء حورس الأربعة والعضو الذي يحرسه كل منهم.",
  "مواد صناعة الأواني وزخارفها ونقوشها الحامية.",
];

const DISCOVERIES_EN = [
  "Why ancient Egyptians mummified the dead and how it tied to the immortality of the soul.",
  "The seven stages of mummification from purification to the funerary mask and coffin.",
  "Mummification materials: natron, resin, linen, and fragrant oils.",
  "The four sons of Horus and the organ each guardian protects.",
  "Canopic jar materials, sculpted details, and protective inscriptions.",
];

export function ChapterCompletion() {
  const { done, totalDone, chapterDone, chapterTotal, reset } = useJourney();
  const { isEn, t } = useMeLocale();
  const all = totalDone === ACTIVITIES.length;
  const discoveries = isEn ? DISCOVERIES_EN : DISCOVERIES_AR;

  return (
    <section className="me-section me-completion" id="completion">
      <Reveal className="me-completion__card">
        <div className={`me-medal${all ? " is-earned" : ""}`} aria-hidden>
          <svg viewBox="0 0 120 120">
            <defs>
              <linearGradient id="me-medal-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#E0BD86" />
                <stop offset="1" stopColor="#705337" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="54" fill="none" stroke="url(#me-medal-g)" strokeWidth="3" />
            <circle cx="60" cy="60" r="44" fill="#101412" stroke="#C5A06A" strokeOpacity=".4" />
            {/* scarab-like emblem */}
            <ellipse cx="60" cy="66" rx="15" ry="19" fill="url(#me-medal-g)" />
            <circle cx="60" cy="43" r="8" fill="url(#me-medal-g)" />
            <path d="M45 58 L28 48 M45 70 L26 74 M75 58 L92 48 M75 70 L94 74" stroke="#C5A06A" strokeWidth="3" strokeLinecap="round" />
            <circle cx="60" cy="28" r="7" fill="none" stroke="#16A6A0" strokeWidth="2.5" />
          </svg>
          {all && (
            <span className="me-medal__rays">
              {Array.from({ length: 12 }).map((_, i) => (
                <i key={i} style={{ transform: `rotate(${i * 30}deg)` }} />
              ))}
            </span>
          )}
        </div>

        <h2 className="me-h2 me-center">
          {all
            ? t("لقد أكملت رحلة أسرار التحنيط وأواني الأحشاء!", "You've Completed the Mummification & Canopic Jars Journey!")
            : t("رحلتك تقترب من نهايتها", "Your Journey Is Almost Complete")}
        </h2>
        <p className="me-lead me-center">
          {all
            ? t(
                "أصبحت الآن مستكشفًا حقيقيًا لأسرار مصر القديمة. يمكنك العودة إلى أي فصل في أي وقت، وسيبقى تقدمك محفوظًا.",
                "You are now a true explorer of ancient Egypt's secrets. You can revisit either chapter anytime, and your progress will stay saved."
              )
            : t(
                "أكمل الأنشطة المتبقية لتحصل على وسام المستكشف. تقدمك محفوظ على هذا الجهاز.",
                "Complete the remaining activities to earn the Explorer Medal. Your progress is saved on this device."
              )}
        </p>

        <div className="me-completion__chapters">
          {CHAPTERS.map((c) => {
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
              {discoveries.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="me-h3">
              {t("الأنشطة المكتملة:", "Completed Activities:")} <span className="me-gold">{totalDone}</span> / {ACTIVITIES.length}
            </h3>
            <ul className="me-activity-list">
              {ACTIVITIES.map((a) => (
                <li key={a.id} className={done[a.id] ? "is-done" : ""}>
                  <span aria-hidden>{done[a.id] ? "✓" : "○"}</span>
                  {isEn ? a.labelEn : a.label}
                  <small>{isEn ? `Chapter 0${a.chapter}` : `الفصل 0${a.chapter}`}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <button type="button" className="me-linkbtn" onClick={reset}>
          {t("إعادة الرحلة من البداية", "Restart Journey from the Beginning")}
        </button>
      </Reveal>
    </section>
  );
}
