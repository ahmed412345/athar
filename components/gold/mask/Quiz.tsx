"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { QUIZ } from "../data/gold";
import { useGJourney } from "../journey/GoldJourney";
import { Reveal } from "../../museum-education/ui/Reveal";

/** «الربط بالمقررات الدراسية»: one question per school subject. */
export function Quiz() {
  const { isEn, arrowNext, t } = useMeLocale();
  const { state, update } = useGJourney();
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [end, setEnd] = useState(false);
  const q = QUIZ[i];
  const opts = isEn ? q.optionsEn : q.options;
  const answered = pick !== null;

  return (
    <Reveal className="me-panel me-activity me-quiz">
      <div className="me-activity__head">
        <div>
          <p className="me-eyebrow">{t("الربط بالمقررات الدراسية", "Cross-Curricular Challenge")}</p>
          <h3 className="me-h3">{t("سؤال من كل مادة", "One Question per Subject")}</h3>
        </div>
        <span className={`me-status${state.quizScore !== null ? " is-done" : ""}`}>
          {state.quizScore !== null
            ? t(`✓ أفضل نتيجة ${state.quizScore}/${QUIZ.length}`, `✓ Best score ${state.quizScore}/${QUIZ.length}`)
            : t("لم يكتمل بعد", "Not completed yet")}
        </span>
      </div>
      {!end ? (
        <div className="me-fade-swap" key={i}>
          <div className="gd-subjects" aria-hidden>
            {QUIZ.map((x, k) => (
              <span key={x.subject} className={k === i ? "is-on" : k < i ? "is-done" : ""}>
                {t(x.subject, x.subjectEn)}
              </span>
            ))}
          </div>
          <p className="me-quiz__q">{t(q.q, q.qEn)}</p>
          <div className="me-quiz__opts">
            {opts.map((o, k) => (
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
              {t(q.why, q.whyEn)}
            </p>
          )}
          <div className="me-actions">
            <button
              type="button"
              className="me-btn"
              disabled={!answered}
              onClick={() => {
                if (i < QUIZ.length - 1) {
                  setI(i + 1);
                  setPick(null);
                } else {
                  setEnd(true);
                  update((s) => ({ ...s, quizScore: Math.max(s.quizScore ?? 0, score) }));
                }
              }}
            >
              {i < QUIZ.length - 1 ? t(`المادة التالية ${arrowNext}`, `Next Subject ${arrowNext}`) : t("اعرض النتيجة", "Show Score")}
            </button>
          </div>
        </div>
      ) : (
        <div className="me-score me-fade-swap">
          <b>
            {score}/{QUIZ.length}
          </b>
          <p className="me-lead me-center">
            {score === QUIZ.length
              ? t("علامة كاملة في كل المواد! أنت خبير الذهب المصري.", "A perfect score in every subject! You are an Egyptian gold expert.")
              : score >= 4
                ? t("نتيجة رائعة! راجع المادة التي أخطأت فيها.", "Great job! Review the subject you missed to reach a perfect score.")
                : t("بداية جيدة! راجع الفصلين وحاول مرة أخرى.", "Good start! Review both chapters and give it another try.")}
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
              {t("إلى برديتك ↓", "Go to Your Papyrus ↓")}
            </a>
          </div>
        </div>
      )}
    </Reveal>
  );
}
