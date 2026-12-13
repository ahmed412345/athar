"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getQuiz } from "../data/lab";
import { usePJourney } from "../journey/ProstheticsJourney";
import { Reveal } from "../../museum-education/ui/Reveal";

export function Quiz() {
  const { locale, t, arrowNext } = useMeLocale();
  const quiz = getQuiz(locale);
  const { state, update } = usePJourney();
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [end, setEnd] = useState(false);
  const q = quiz[i];
  const answered = pick !== null;

  return (
    <Reveal className="me-panel me-activity me-quiz">
      <div className="me-activity__head">
        <div>
          <p className="me-eyebrow">{t("اختبار المعرفة", "Knowledge Quiz")}</p>
          <h3 className="me-h3">{t("ستة أسئلة من النشاط", "Six Questions from the Journey")}</h3>
        </div>
        <span className={`me-status${state.quizScore !== null ? " is-done" : ""}`}>
          {state.quizScore !== null
            ? t(`✓ أفضل نتيجة ${state.quizScore}/${quiz.length}`, `✓ Best score ${state.quizScore}/${quiz.length}`)
            : t("لم يكتمل بعد", "Not completed yet")}
        </span>
      </div>
      {!end ? (
        <div className="me-fade-swap" key={i}>
          <div className="me-quiz__bar" aria-hidden>
            <i style={{ width: `${((i + (answered ? 1 : 0)) / quiz.length) * 100}%` }} />
          </div>
          <p className="me-eyebrow" style={{ marginTop: 18, marginBottom: 0 }}>
            {t(`السؤال ${i + 1} من ${quiz.length}`, `Question ${i + 1} of ${quiz.length}`)}
          </p>
          <p className="me-quiz__q">{q.q}</p>
          <div className="me-quiz__opts">
            {q.options.map((o, k) => (
              <button
                key={k}
                type="button"
                disabled={answered}
                className={answered ? (k === q.answer ? "ok" : k === pick ? "bad" : "") : ""}
                onClick={() => {
                  setPick(k);
                  if (k === q.answer) setScore((s) => s + 1);
                }}
              >
                {o}
              </button>
            ))}
          </div>
          {answered && (
            <p className={`me-feedback ${pick === q.answer ? "ok" : "bad"}`} role="status">
              {pick === q.answer ? t("إجابة صحيحة! ", "Correct! ") : t("ليست الإجابة الصحيحة. ", "Not quite. ")}
              {q.why}
            </p>
          )}
          <div className="me-actions">
            <button
              type="button"
              className="me-btn"
              disabled={!answered}
              onClick={() => {
                if (i < quiz.length - 1) {
                  setI(i + 1);
                  setPick(null);
                } else {
                  setEnd(true);
                  update((s) => ({ ...s, quizScore: Math.max(s.quizScore ?? 0, score) }));
                }
              }}
            >
              {i < quiz.length - 1 ? `${t("السؤال التالي", "Next Question")} ${arrowNext}` : t("اعرض النتيجة", "See Results")}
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
              ? t("علامة كاملة! أنت مهندس أطراف المستقبل.", "Perfect score! You're a future prosthetics engineer.")
              : score >= 4
                ? t("نتيجة رائعة! راجع ما أخطأت فيه لتصل إلى العلامة الكاملة.", "Great score! Review any missed questions to reach a perfect mark.")
                : t("بداية جيدة! راجع الفصلين وحاول مرة أخرى.", "Good start! Review both chapters and try again.")}
          </p>
          <div className="me-actions" style={{ justifyContent: "center" }}>
            <button
              type="button"
              className="me-btn me-btn--ghost"
              onClick={() => {
                setI(0);
                setPick(null);
                setScore(0);
                setEnd(false);
              }}
            >
              {t("أعد الاختبار", "Retake Quiz")}
            </button>
            <a href="#completion" className="me-btn">
              {t("إلى شهادتك ↓", "Go to Your Certificate ↓")}
            </a>
          </div>
        </div>
      )}
    </Reveal>
  );
}
