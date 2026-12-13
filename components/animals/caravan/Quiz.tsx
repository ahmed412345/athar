"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getQuiz } from "../data/animals";
import { useAJourney } from "../journey/AnimalsJourney";
import { Reveal } from "../../museum-education/ui/Reveal";

/** «الربط بالمقررات الدراسية»: one question per school subject. */
export function Quiz() {
  const { locale, arrowNext, t } = useMeLocale();
  const quiz = getQuiz(locale);
  const { state, update } = useAJourney();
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
          <p className="me-eyebrow">{t("الربط بالمقررات الدراسية", "Cross-Curricular Connections")}</p>
          <h3 className="me-h3">{t("سؤال من كل مادة", "One Question Per Subject")}</h3>
        </div>
        <span className={`me-status${state.quizScore !== null ? " is-done" : ""}`}>
          {state.quizScore !== null
            ? t(`✓ أفضل نتيجة ${state.quizScore}/${quiz.length}`, `✓ Best score ${state.quizScore}/${quiz.length}`)
            : t("لم يكتمل بعد", "Not completed yet")}
        </span>
      </div>
      {!end ? (
        <div className="me-fade-swap" key={i}>
          <div className="an-subjects" aria-hidden>
            {quiz.map((x, k) => (
              <span key={x.subject} className={k === i ? "is-on" : k < i ? "is-done" : ""}>
                {x.subject}
              </span>
            ))}
          </div>
          <p className="me-quiz__q">{q.q}</p>
          <div className="me-quiz__opts">
            {q.options.map((o, k) => (
              <button
                key={o}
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
              {i < quiz.length - 1
                ? `${t("المادة التالية", "Next Subject")} ${arrowNext}`
                : t("اعرض النتيجة", "Show Results")}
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
                  "علامة كاملة في كل المواد! أنت خبير حيوانات العالم القديم.",
                  "Perfect score across every subject! You are an expert on ancient working animals."
                )
              : score >= 4
                ? t("نتيجة رائعة! راجع المادة التي أخطأت فيها.", "Great job! Review the subject you missed.")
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
              {t("إلى شهادتك ↓", "To Your Certificate ↓")}
            </a>
          </div>
        </div>
      )}
    </Reveal>
  );
}
