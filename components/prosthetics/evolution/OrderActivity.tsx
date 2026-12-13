"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getEras } from "../data/eras";
import { usePJourney } from "../journey/ProstheticsJourney";
import { Reveal } from "../../museum-education/ui/Reveal";

const SHUFFLED = ["hanger", "toe", "smart", "iron", "capua", "myo", "anglesey"];

/** Activity: rebuild the timeline — tap inventions in chronological order; years are revealed when correct. */
export function OrderActivity() {
  const { locale, t } = useMeLocale();
  const eras = getEras(locale);
  const { state, update } = usePJourney();
  const [seq, setSeq] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const ok = seq.map((id, i) => eras[i].id === id);
  const all = seq.length === eras.length && ok.every(Boolean);

  const check = () => {
    setChecked(true);
    if (all && !revealed) update((s) => ({ ...s, orderSolved: true }));
  };
  const reset = () => {
    setSeq([]);
    setChecked(false);
    setRevealed(false);
  };

  return (
    <Reveal className="me-panel me-activity">
      <div className="me-activity__head">
        <div>
          <p className="me-eyebrow">{t("نشاط تفاعلي", "Interactive Activity")}</p>
          <h3 className="me-h3">{t("أعد بناء خط الزمن", "Rebuild the Timeline")}</h3>
          <p className="me-lead" style={{ marginTop: 6 }}>
            {t(
              "اضغط على الاختراعات من الأقدم إلى الأحدث. ستظهر السنوات على الخط عندما تتحقق من إجابتك.",
              "Tap the inventions from oldest to newest. The years will appear along the timeline once you check your answer."
            )}
          </p>
        </div>
        <span className={`me-status${state.orderSolved ? " is-done" : ""}`}>
          {state.orderSolved ? t("✓ مكتمل", "✓ Completed") : t("لم يكتمل بعد", "Not completed yet")}
        </span>
      </div>

      <div className="pr-pool">
        {SHUFFLED.map((id) => {
          const e = eras.find((x) => x.id === id)!;
          return (
            <button
              key={id}
              type="button"
              className="pr-card"
              disabled={seq.includes(id) || seq.length >= eras.length}
              onClick={() => {
                setSeq([...seq, id]);
                setChecked(false);
              }}
            >
              {e.title}
            </button>
          );
        })}
      </div>

      <ol className="pr-line">
        {eras.map((_, i) => {
          const id = seq[i];
          const e = id ? eras.find((x) => x.id === id)! : null;
          const st = checked && e ? (ok[i] ? " is-right" : " is-wrong") : "";
          return (
            <li key={i} className={`pr-line__slot${e ? " is-filled" : ""}${st}`}>
              <span className="pr-line__dot" />
              <span className="pr-line__year">{checked && e && ok[i] ? e.year : t(`؟ ${i + 1}`, `? #${i + 1}`)}</span>
              <button
                type="button"
                disabled={!e}
                onClick={() => {
                  setSeq(seq.filter((_, j) => j !== i));
                  setChecked(false);
                  setRevealed(false);
                }}
              >
                {e ? e.title : "…"}
              </button>
            </li>
          );
        })}
      </ol>

      {checked && seq.length === eras.length && (
        <p className={`me-feedback ${all ? "ok" : "bad"}`} role="status">
          {revealed
            ? t(
                "هذا هو الترتيب الصحيح. اضغط «إعادة المحاولة» ورتّبه بنفسك لإكمال النشاط.",
                'Here is the correct order. Click "Try Again" and arrange them yourself to complete the activity.'
              )
            : all
              ? t(
                  "ممتاز! من إصبع القاهرة الخشبي إلى الطرف الذكي، نحو 3000 عام من الإبداع.",
                  "Excellent! From the wooden Cairo Toe to the smart prosthesis—nearly 3,000 years of innovation."
                )
              : t(
                  `${ok.filter(Boolean).length} من 7 في مكانها الصحيح. اضغط على المحطة الحمراء لإزالتها وأعد المحاولة.`,
                  `${ok.filter(Boolean).length} of 7 in the right spot. Tap any red slot to remove it and try again.`
                )}
        </p>
      )}

      <div className="me-actions">
        <button type="button" className="me-btn" onClick={check} disabled={seq.length < eras.length || revealed}>
          {t("تحقّق من الترتيب", "Check Order")}
        </button>
        <button type="button" className="me-btn me-btn--ghost" onClick={reset}>
          {t("إعادة المحاولة", "Try Again")}
        </button>
        {checked && !all && !revealed && (
          <button
            type="button"
            className="me-btn me-btn--ghost"
            onClick={() => {
              setSeq(eras.map((e) => e.id));
              setRevealed(true);
              setChecked(true);
            }}
          >
            {t("اعرض الترتيب الصحيح", "Show Correct Order")}
          </button>
        )}
      </div>
    </Reveal>
  );
}
