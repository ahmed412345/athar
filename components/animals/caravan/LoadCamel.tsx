"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { CAMEL_LIMIT, getGoods } from "../data/animals";
import { useAJourney } from "../journey/AnimalsJourney";
import { Reveal } from "../../museum-education/ui/Reveal";
import { LoadScene } from "../Scenes3D";

/** Maths activity: load the camel for a long journey without going over its limit. */
export function LoadCamel() {
  const { locale, isEn, t } = useMeLocale();
  const goods = getGoods(locale);
  const { state, update } = useAJourney();
  const [load, setLoad] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const total = load.reduce((sum, id) => sum + goods.find((g) => g.id === id)!.kg, 0);
  const over = total > CAMEL_LIMIT;
  const good = total >= 120 && !over;
  const kgUnit = t("كجم", "kg");

  return (
    <Reveal className="me-panel an-load">
      <div className="an-load__stage">
        <LoadScene goods={load} over={over} />
        <div className={`an-gauge${over ? " is-over" : good ? " is-good" : ""}`}>
          <div className="an-gauge__bar">
            <i style={{ width: `${Math.min(100, (total / 240) * 100)}%` }} />
            <span style={{ insetInlineStart: `${(CAMEL_LIMIT / 240) * 100}%` }} />
          </div>
          <p>
            {t("الحمولة:", "Load:")}{" "}
            <b>
              {total} {kgUnit}
            </b>{" "}
            {over
              ? t("· ثقيلة جدًا! الجمل لا يستطيع النهوض", "· Too heavy! The camel cannot stand up")
              : good
                ? t("· حمولة مناسبة", "· Balanced load")
                : ""}
          </p>
        </div>
      </div>
      <div className="an-load__panel">
        <p className="me-eyebrow">{t("نشاط تفاعلي · الرياضيات", "Interactive Activity · Mathematics")}</p>
        <h3 className="me-h3">{t("حمّل الجمل للرحلة الطويلة", "Load the Camel for the Long Journey")}</h3>
        <p className="pr-small">
          {t(
            `اختر البضائع لتحمّل الجمل بين 120 و${CAMEL_LIMIT} كجم. لا تثقل عليه، فالرحلة طويلة! اضغط على البضاعة لإضافتها، واضغط عليها في القائمة لإنزالها.`,
            `Pack trade goods weighing between 120 and ${CAMEL_LIMIT} kg. Don't overload the camel—the desert crossing is long! Click an item to add it, or click it in the cargo list to unload it.`
          )}
        </p>
        <div className="an-goods">
          {goods.map((g) => (
            <button
              key={g.id}
              type="button"
              disabled={load.length >= 8}
              onClick={() => {
                setLoad((l) => [...l, g.id]);
                setSent(false);
              }}
            >
              <b>{g.name}</b>
              <small>
                {g.kg} {kgUnit} · {t("من", "from")} {g.from}
              </small>
            </button>
          ))}
        </div>
        <div className="an-cargo">
          {load.length === 0 && <span className="pr-small">{t("لم تحمّل شيئًا بعد.", "Nothing loaded yet.")}</span>}
          {load.map((id, i) => (
            <button key={i} type="button" onClick={() => setLoad((l) => l.filter((_, j) => j !== i))}>
              {goods.find((g) => g.id === id)!.name} ✕
            </button>
          ))}
        </div>
        <p className="an-sum" style={isEn ? { textAlign: "left" } : undefined}>
          {load.length ? load.map((id) => goods.find((g) => g.id === id)!.kg).join(" + ") + ` = ${total} ${kgUnit}` : "—"}
        </p>
        <div className="me-actions" style={{ marginTop: 6 }}>
          <button
            type="button"
            className="me-btn"
            disabled={!good}
            onClick={() => {
              setSent(true);
              update((s) => ({ ...s, loadDone: true }));
            }}
          >
            {t("الجمل جاهز للرحلة", "Camel Is Ready for Departure")}
          </button>
          <button type="button" className="me-btn me-btn--ghost" onClick={() => setLoad([])}>
            {t("أنزل الحمولة", "Unload All")}
          </button>
        </div>
        {(sent || state.loadDone) && (
          <p className="me-feedback ok">
            {t(
              "أحسنت! وزّعت الحمولة بحكمة، والجمل جاهز لعبور الصحراء.",
              "Well done! You balanced the cargo wisely, and the camel is ready to cross the desert."
            )}
          </p>
        )}
        <p className="pr-note">
          {t(
            "الأوزان تقريبية لأغراض النشاط. يحمل الجمل العربي عادةً بين 100 و180 كجم تقريبًا في الرحلات الطويلة.",
            "Weights are approximate for this activity. A dromedary camel typically carries around 100–180 kg on long desert journeys."
          )}
        </p>
      </div>
    </Reveal>
  );
}
