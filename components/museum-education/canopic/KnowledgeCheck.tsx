"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getCanopicData } from "../data/canopic";
import { useJourney } from "../journey/JourneyProvider";
import { Reveal } from "../ui/Reveal";

export function KnowledgeCheck() {
  const { state, update } = useJourney();
  const { locale, isEn, arrowNext, t } = useMeLocale();
  const { quiz } = getCanopicData(locale);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = quiz[i];
  const answered = pick !== null;

  const choose = (k: number) => {
    if (answered) return;
    setPick(k);
    if (k === q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (i < quiz.length - 1) {
      setI(i + 1);
      setPick(null);
    } else {
      setFinished(true);
      update((s) => ({ ...s, quizScore: Math.max(s.quizScore ?? 0, score) }));
    }
  };
  const restart = () => {
    setI(0);
    setPick(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <Reveal className="me-panel me-activity me-quiz">
      <div className="me-activity__head">
        <div>
          <p className="me-eyebrow">{t("اختبار المعرفة", "Knowledge Check")}</p>
          <h3 className="me-h3">{t("خمسة أسئلة سريعة عن الرحلة كلها", "Five Quick Questions About the Journey")}</h3>
        </div>
        <span className={`me-status${state.quizScore !== null ? " is-done" : ""}`}>
          {state.quizScore !== null
            ? t(`✓ أفضل نتيجة ${state.quizScore}/${quiz.length}`, `✓ Best Score ${state.quizScore}/${quiz.length}`)
            : t("لم يكتمل بعد", "Not completed yet")}
        </span>
      </div>

      {!finished ? (
        <div className="me-fade-swap" key={i}>
          <div className="me-quiz__bar" aria-hidden>
            <i
              style={{
                width: `${((i + (answered ? 1 : 0)) / quiz.length) * 100}%`,
                ...(isEn ? { background: "linear-gradient(90deg, var(--me-champagne), var(--me-turquoise))" } : {}),
              }}
            />
          </div>
          <p className="me-eyebrow" style={{ marginTop: 18, marginBottom: 0 }}>
            {t(`السؤال ${i + 1} من ${quiz.length}`, `Question ${i + 1} of ${quiz.length}`)}
          </p>
          <p className="me-quiz__q">{q.q}</p>
          <div className="me-quiz__opts">
            {q.options.map((o, k) => {
              const cls = answered ? (k === q.answer ? "ok" : k === pick ? "bad" : "") : "";
              return (
                <button key={k} type="button" className={cls} onClick={() => choose(k)} disabled={answered}>
                  {o}
                </button>
              );
            })}
          </div>
          {answered && (
            <p className={`me-feedback ${pick === q.answer ? "ok" : "bad"}`} role="status">
              {pick === q.answer ? t("إجابة صحيحة! ", "Correct! ") : t("ليست الإجابة الصحيحة. ", "Not quite. ")}
              {q.why}
            </p>
          )}
          <div className="me-actions">
            <button type="button" className="me-btn" onClick={next} disabled={!answered}>
              {i < quiz.length - 1
                ? `${t("السؤال التالي", "Next Question")} ${arrowNext}`
                : t("اعرض النتيجة", "Show Score")}
            </button>
          </div>
        </div>
      ) : (
        <div className="me-score me-fade-swap">
          <b>
            {score}/{quiz.length}
          </b>
          <p className="me-lead me-center">
            {score === quiz.length
              ? t(
                  "علامة كاملة! أنت خبير حقيقي في أسرار التحنيط وأواني الأحشاء.",
                  "Perfect score! You are a true expert on mummification and canopic jars."
                )
              : score >= 3
                ? t(
                    "نتيجة رائعة! راجع الأسئلة التي أخطأت فيها لتصل إلى العلامة الكاملة.",
                    "Great score! Review the questions you missed to reach a perfect score."
                  )
                : t(
                    "بداية جيدة! عُد إلى الفصلين وراجع المعلومات ثم حاول مرة أخرى.",
                    "Good start! Revisit both chapters to review and try again."
                  )}
          </p>
          <div className="me-actions" style={{ justifyContent: "center" }}>
            <button type="button" className="me-btn me-btn--ghost" onClick={restart}>
              {t("أعد الاختبار", "Retake Quiz")}
            </button>
            <a href="#completion" className="me-btn">
              {t("إلى نهاية الرحلة ↓", "To the End of the Journey ↓")}
            </a>
          </div>
        </div>
      )}
    </Reveal>
  );
}
