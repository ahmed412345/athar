"use client";

import { useMemo, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getMummificationData } from "../data/mummification";
import { useJourney } from "../journey/JourneyProvider";
import { Reveal } from "../ui/Reveal";

// Fixed shuffle so server and client render the same list.
const SHUFFLED = [4, 7, 2, 5, 1, 6, 3];

export function OrderingActivity() {
  const { state, update } = useJourney();
  const { locale, t } = useMeLocale();
  const { stages } = getMummificationData(locale);
  const [seq, setSeq] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const solved = state.orderSolved;

  const results = useMemo(() => seq.map((id, i) => id === i + 1), [seq]);
  const allRight = seq.length === 7 && results.every(Boolean);

  const add = (id: number) => {
    if (seq.includes(id) || seq.length >= 7) return;
    setChecked(false);
    setSeq([...seq, id]);
  };
  const removeAt = (i: number) => {
    setChecked(false);
    setSeq(seq.filter((_, j) => j !== i));
  };
  const check = () => {
    setChecked(true);
    if (allRight && !revealed) update((s) => ({ ...s, orderSolved: true }));
  };
  const resetAll = () => {
    setSeq([]);
    setChecked(false);
    setRevealed(false);
  };
  const showAnswer = () => {
    setSeq([1, 2, 3, 4, 5, 6, 7]);
    setChecked(true);
    setRevealed(true);
  };

  const correctCount = results.filter(Boolean).length;

  return (
    <Reveal className="me-panel me-activity">
      <div className="me-activity__head">
        <div>
          <p className="me-eyebrow">{t("نشاط تفاعلي", "Interactive Activity")}</p>
          <h3 className="me-h3">{t("رتّب مراحل التحنيط السبع", "Put the Seven Mummification Stages in Order")}</h3>
          <p className="me-lead" style={{ marginTop: 6 }}>
            {t(
              "اضغط على المراحل بالترتيب الصحيح من البداية حتى النهاية. للتراجع اضغط على أي خانة لإزالتها.",
              "Click the stages in the correct order from start to finish. Click any filled slot to remove it."
            )}
          </p>
        </div>
        <span className={`me-status${solved ? " is-done" : ""}`}>
          {solved ? t("✓ مكتمل", "✓ Completed") : t("لم يكتمل بعد", "Not completed yet")}
        </span>
      </div>

      <div className="me-order">
        <div>
          <h4>{t("المراحل المبعثرة", "Shuffled Stages")}</h4>
          <ul className="me-pool">
            {SHUFFLED.map((id) => {
              const s = stages[id - 1];
              return (
                <li key={id}>
                  <button type="button" onClick={() => add(id)} disabled={seq.includes(id)}>
                    <span className="me-slot__n">{t("؟", "?")}</span>
                    {s.title}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <h4>{t("ترتيبك", "Your Order")}</h4>
          <ol className="me-slots">
            {Array.from({ length: 7 }).map((_, i) => {
              const id = seq[i];
              const filled = id !== undefined;
              const cls = checked && filled ? (results[i] ? " is-right" : " is-wrong") : "";
              return (
                <li key={i}>
                  <button
                    type="button"
                    className={`me-slot${filled ? " is-filled" : ""}${cls}`}
                    onClick={() => filled && removeAt(i)}
                    aria-label={
                      filled
                        ? t(`إزالة ${stages[id - 1].title} من الخانة ${i + 1}`, `Remove ${stages[id - 1].title} from slot ${i + 1}`)
                        : t(`الخانة ${i + 1} فارغة`, `Slot ${i + 1} empty`)
                    }
                  >
                    <span className="me-slot__n">{i + 1}</span>
                    {filled ? stages[id - 1].title : "…"}
                    {filled && <span className="me-slot__x">✕</span>}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {checked && seq.length === 7 && (
        <p className={`me-feedback ${allRight ? "ok" : "bad"}`} role="status">
          {revealed
            ? t(
                "هذا هو الترتيب الصحيح. اضغط «إعادة المحاولة» ورتّبه بنفسك لإكمال النشاط.",
                'Here is the correct order. Click "Try Again" and arrange them yourself to complete the activity.'
              )
            : allRight
            ? t(
                "أحسنت! رتّبت المراحل كما كان يفعل المحنّطون تمامًا، من التطهير حتى القناع والتابوت.",
                "Well done! You arranged the stages just as ancient embalmers performed them, from purification to the mask and coffin."
              )
            : t(
                `${correctCount} من 7 في مكانها الصحيح. المراحل الحمراء تحتاج إلى مراجعة، أزلها وأعد المحاولة.`,
                `${correctCount} of 7 in the right spot. Review the red slots, remove them, and try again.`
              )}
        </p>
      )}

      <div className="me-actions">
        <button type="button" className="me-btn" onClick={check} disabled={seq.length < 7 || revealed}>
          {t("تحقّق من الترتيب", "Check Order")}
        </button>
        <button type="button" className="me-btn me-btn--ghost" onClick={resetAll}>
          {t("إعادة المحاولة", "Try Again")}
        </button>
        {checked && !allRight && !revealed && (
          <button type="button" className="me-btn me-btn--ghost" onClick={showAnswer}>
            {t("اعرض الترتيب الصحيح", "Show Correct Order")}
          </button>
        )}
      </div>
    </Reveal>
  );
}
