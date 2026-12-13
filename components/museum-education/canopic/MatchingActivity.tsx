"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getCanopicData, type Jar } from "../data/canopic";
import { useJourney } from "../journey/JourneyProvider";
import { Reveal } from "../ui/Reveal";
import { MiniJar } from "./JarIcons";
import { ORGAN_COLORS } from "./OrganMap";

type OrganKey = Jar["organKey"];

/** Tap an organ, then tap a jar (or drag and drop on desktop). */
export function MatchingActivity() {
  const { state, update } = useJourney();
  const { locale, t } = useMeLocale();
  const { jars } = getCanopicData(locale);
  const [picked, setPicked] = useState<OrganKey | null>(null);
  const [placed, setPlaced] = useState<Partial<Record<Jar["id"], OrganKey>>>({});
  const [checked, setChecked] = useState(false);
  const [over, setOver] = useState<Jar["id"] | null>(null);

  const organs: { key: OrganKey; label: string }[] = [
    { key: "stomach", label: t("المعدة", "Stomach") },
    { key: "lungs", label: t("الرئتان", "Lungs") },
    { key: "intestines", label: t("الأمعاء", "Intestines") },
    { key: "liver", label: t("الكبد", "Liver") },
  ];

  const used = new Set(Object.values(placed));
  const complete = Object.keys(placed).length === 4;
  const rightCount = jars.filter((j) => placed[j.id] === j.organKey).length;

  const place = (jar: Jar["id"], organ: OrganKey | null) => {
    setChecked(false);
    setPlaced((p) => {
      const next = { ...p };
      // remove organ from any other jar
      for (const k of Object.keys(next) as Jar["id"][]) if (next[k] === organ) delete next[k];
      if (organ) next[jar] = organ;
      else delete next[jar];
      return next;
    });
    setPicked(null);
  };

  const onTarget = (jar: Jar["id"]) => {
    if (picked) place(jar, picked);
    else if (placed[jar]) place(jar, null); // tap a filled jar to empty it
  };

  const check = () => {
    setChecked(true);
    if (rightCount === 4) update((s) => ({ ...s, matchSolved: true }));
  };

  return (
    <Reveal className="me-panel me-activity">
      <div className="me-activity__head">
        <div>
          <p className="me-eyebrow">{t("نشاط تفاعلي", "Interactive Activity")}</p>
          <h3 className="me-h3">{t("طابق كل إناء بالعضو الذي يحرسه", "Match Each Jar to the Organ It Guards")}</h3>
          <p className="me-lead" style={{ marginTop: 6 }}>
            {t(
              "اختر عضوًا ثم اضغط على الإناء المناسب. ويمكنك أيضًا سحب العضو وإفلاته على الإناء.",
              "Select an organ, then click the matching jar. You can also drag and drop an organ onto a jar."
            )}
          </p>
        </div>
        <span className={`me-status${state.matchSolved ? " is-done" : ""}`}>
          {state.matchSolved ? t("✓ مكتمل", "✓ Completed") : t("لم يكتمل بعد", "Not completed yet")}
        </span>
      </div>

      <div className="me-match">
        <div>
          <h4 className="me-h3" style={{ fontSize: 16, color: "var(--me-gray)", marginBottom: 12 }}>
            {t("الأعضاء", "Organs")}
          </h4>
          <div className="me-organ-chips">
            {organs.map((o) => (
              <button
                key={o.key}
                type="button"
                draggable={!used.has(o.key)}
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/plain", o.key);
                  setPicked(o.key);
                }}
                className={`me-organ-chip${picked === o.key ? " is-picked" : ""}`}
                disabled={used.has(o.key)}
                onClick={() => setPicked(picked === o.key ? null : o.key)}
                aria-pressed={picked === o.key}
              >
                <span className="me-organ-dot" style={{ background: ORGAN_COLORS[o.key] }} />
                {o.label}
              </button>
            ))}
          </div>
          {picked && (
            <p className="me-lead" style={{ fontSize: 15, marginTop: 14 }}>
              {t(
                `اخترت «${organs.find((o) => o.key === picked)!.label}». اضغط الآن على الإناء المناسب.`,
                `You selected "${organs.find((o) => o.key === picked)!.label}". Now click the matching jar.`
              )}
            </p>
          )}
        </div>

        <div className="me-targets">
          {jars.map((j) => {
            const organ = placed[j.id];
            const status = checked && organ ? (organ === j.organKey ? " is-right" : " is-wrong") : "";
            return (
              <button
                key={j.id}
                type="button"
                className={`me-target${over === j.id ? " is-over" : ""}${status}`}
                onClick={() => onTarget(j.id)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(j.id);
                }}
                onDragLeave={() => setOver(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setOver(null);
                  const k = e.dataTransfer.getData("text/plain") as OrganKey;
                  if (k) place(j.id, k);
                }}
              >
                <MiniJar head={j.id} />
                <b>{j.god}</b>
                {organ ? (
                  <span className="placed">{organs.find((o) => o.key === organ)!.label}</span>
                ) : (
                  <small style={{ color: "var(--me-gray)" }}>{t("أفلت العضو هنا", "Drop organ here")}</small>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {checked && complete && (
        <p className={`me-feedback ${rightCount === 4 ? "ok" : "bad"}`} role="status">
          {rightCount === 4
            ? t(
                "ممتاز! إمستي للكبد، وحابي للرئتين، ودواموتف للمعدة، وقبحسنوف للأمعاء.",
                "Excellent! Imsety guards the liver, Hapy the lungs, Duamutef the stomach, and Qebehsenuef the intestines."
              )
            : t(
                `${rightCount} من 4 صحيحة. اضغط على الإناء الأحمر لإفراغه، ثم جرّب مرة أخرى.`,
                `${rightCount} of 4 correct. Click any red jar to clear it, then try again.`
              )}
        </p>
      )}

      <div className="me-actions">
        <button type="button" className="me-btn" onClick={check} disabled={!complete}>
          {t("تحقّق من المطابقة", "Check Matches")}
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
