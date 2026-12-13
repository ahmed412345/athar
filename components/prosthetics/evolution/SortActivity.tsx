"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getSortItems } from "../data/eras";
import { usePJourney } from "../journey/ProstheticsJourney";
import { Reveal } from "../../museum-education/ui/Reveal";

type Bin = "old" | "new";

/** Activity: sort materials/technologies into «قديمًا» and «حديثًا» (tap a card, then a bin; or drag). */
export function SortActivity() {
  const { locale, t } = useMeLocale();
  const items = getSortItems(locale);
  const { state, update } = usePJourney();
  const [placed, setPlaced] = useState<Record<string, Bin>>({});
  const [picked, setPicked] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [over, setOver] = useState<Bin | null>(null);

  const pool = items.filter((i) => !placed[i.id]);
  const right = items.filter((i) => placed[i.id] === i.age).length;
  const complete = Object.keys(placed).length === items.length;

  const drop = (bin: Bin, id = picked) => {
    if (!id) return;
    setPlaced((p) => ({ ...p, [id]: bin }));
    setPicked(null);
    setChecked(false);
  };
  const back = (id: string) => {
    setPlaced((p) => {
      const n = { ...p };
      delete n[id];
      return n;
    });
    setChecked(false);
  };
  const check = () => {
    setChecked(true);
    if (right === items.length) update((s) => ({ ...s, sortSolved: true }));
  };

  const binView = (bin: Bin, title: string, sub: string) => (
    <div
      className={`pr-bin pr-bin--${bin}${over === bin ? " is-over" : ""}${picked ? " is-ready" : ""}`}
      onClick={() => drop(bin)}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(bin);
      }}
      onDragLeave={() => setOver(null)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(null);
        drop(bin, e.dataTransfer.getData("text/plain"));
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && drop(bin)}
      aria-label={t(`ضع البطاقة في ${title}`, `Place card in ${title}`)}
    >
      <div className="pr-bin__head">
        <b>{title}</b>
        <small>{sub}</small>
      </div>
      <div className="pr-bin__items">
        {items
          .filter((i) => placed[i.id] === bin)
          .map((i) => (
            <button
              key={i.id}
              type="button"
              className={`pr-card${checked ? (i.age === bin ? " is-right" : " is-wrong") : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                if (picked) drop(bin);
                else back(i.id);
              }}
            >
              {i.label}
              <span aria-hidden>✕</span>
            </button>
          ))}
        {items.every((i) => placed[i.id] !== bin) && <span className="pr-bin__empty">{t("أفلت البطاقات هنا", "Drop cards here")}</span>}
      </div>
    </div>
  );

  return (
    <Reveal className="me-panel me-activity">
      <div className="me-activity__head">
        <div>
          <p className="me-eyebrow">{t("نشاط تفاعلي", "Interactive Activity")}</p>
          <h3 className="me-h3">{t("قديمًا أم حديثًا؟", "Past or Present?")}</h3>
          <p className="me-lead" style={{ marginTop: 6 }}>
            {t(
              "صنّف كل مادة أو تقنية في المكان الصحيح. اختر بطاقة ثم اضغط على الصندوق، أو اسحبها إليه.",
              "Sort each material or technology into the right era. Select a card and tap a bin, or drag and drop it."
            )}
          </p>
        </div>
        <span className={`me-status${state.sortSolved ? " is-done" : ""}`}>
          {state.sortSolved ? t("✓ مكتمل", "✓ Completed") : t("لم يكتمل بعد", "Not completed yet")}
        </span>
      </div>

      <div className="pr-pool">
        {pool.map((i) => (
          <button
            key={i.id}
            type="button"
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData("text/plain", i.id);
              setPicked(i.id);
            }}
            className={`pr-card${picked === i.id ? " is-picked" : ""}`}
            onClick={() => setPicked(picked === i.id ? null : i.id)}
            aria-pressed={picked === i.id}
          >
            {i.label}
          </button>
        ))}
        {pool.length === 0 && <span className="pr-bin__empty">{t("صنّفت كل البطاقات. تحقّق من إجاباتك.", "All cards sorted! Check your answers.")}</span>}
      </div>

      <div className="pr-bins">
        {binView("old", t("قديمًا", "Past"), t("من مصر القديمة حتى القرن التاسع عشر", "Ancient Egypt to the 19th century"))}
        {binView("new", t("حديثًا", "Present"), t("من القرن العشرين حتى اليوم", "20th century to today"))}
      </div>

      {checked && complete && (
        <p className={`me-feedback ${right === items.length ? "ok" : "bad"}`} role="status">
          {right === items.length
            ? t(
                "رائع! الخشب والبرونز والجلد والنوابض من الماضي، والكربون والمعالجات والأقطاب والطباعة ثلاثية الأبعاد من الحاضر.",
                "Awesome! Wood, bronze, leather, and iron springs belong to the past, while carbon fiber, microprocessors, electrodes, and 3D printing belong to today."
              )
            : t(
                `${right} من ${items.length} صحيحة. اضغط على البطاقات الحمراء لإعادتها ثم جرّب مرة أخرى.`,
                `${right} of ${items.length} correct. Tap any red card to return it and try again.`
              )}
        </p>
      )}
      <div className="me-actions">
        <button type="button" className="me-btn" onClick={check} disabled={!complete}>
          {t("تحقّق من التصنيف", "Check Sorting")}
        </button>
        <button
          type="button"
          className="me-btn me-btn--ghost"
          onClick={() => {
            setPlaced({});
            setChecked(false);
            setPicked(null);
          }}
        >
          {t("إعادة المحاولة", "Try Again")}
        </button>
      </div>
    </Reveal>
  );
}
