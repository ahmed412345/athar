"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getWorkAnimals, type Kind } from "../data/animals";
import { useAJourney } from "../journey/AnimalsJourney";
import { Reveal } from "../../museum-education/ui/Reveal";

function Tool({ id }: { id: Kind }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 48 48" aria-hidden>
      {id === "ox" && <path {...p} d="M6 12h14M13 12v8l20 18M30 30l6 12 6-2-8-14z" />}
      {id === "donkey" && (
        <g {...p}>
          <path d="M10 18c0-6 6-8 8-4M30 18c0-6 6-8 8-4" />
          <path d="M8 20h14v18H8zM26 20h14v18H26z" />
        </g>
      )}
      {id === "horse" && (
        <g {...p}>
          <circle cx="16" cy="34" r="9" />
          <path d="M16 25v18M7 34h18M25 30h16l-4-10" />
        </g>
      )}
      {id === "sheep" && <path {...p} d="M10 28c-4 0-4-8 2-8 0-6 8-8 10-2 4-4 12-2 12 4 6 0 6 8 0 8 0 6-8 8-12 4-4 4-12 2-12-6z" />}
      {id === "camel" && <path {...p} d="M18 8h12v6l-2 2v4c6 2 8 10 6 18-2 4-14 4-16 0-2-8 0-16 6-18v-4l-2-2zM16 26h16" />}
    </svg>
  );
}

// fixed shuffle for the job cards
const JOB_ORDER: Kind[] = ["camel", "sheep", "ox", "horse", "donkey"];

/** Activity: match each animal with its job (tap the animal, then its tool card). */
export function JobsMatch() {
  const { locale, t } = useMeLocale();
  const animals = getWorkAnimals(locale);
  const { state, update } = useAJourney();
  const [picked, setPicked] = useState<Kind | null>(null);
  const [pairs, setPairs] = useState<Partial<Record<Kind, Kind>>>({}); // job card id → animal
  const [checked, setChecked] = useState(false);

  const used = new Set(Object.values(pairs).filter(Boolean));
  const complete = JOB_ORDER.every((j) => pairs[j]);
  const right = JOB_ORDER.filter((j) => pairs[j] === j).length;

  const place = (job: Kind) => {
    setChecked(false);
    if (!picked) {
      if (pairs[job])
        setPairs((p) => {
          const n = { ...p };
          delete n[job];
          return n;
        });
      return;
    }
    setPairs((p) => {
      const n: Partial<Record<Kind, Kind>> = {};
      for (const [k, v] of Object.entries(p)) if (v && v !== picked) n[k as Kind] = v;
      n[job] = picked;
      return n;
    });
    setPicked(null);
  };

  return (
    <Reveal className="me-panel me-activity">
      <div className="me-activity__head">
        <div>
          <p className="me-eyebrow">{t("نشاط تفاعلي", "Interactive Activity")}</p>
          <h3 className="me-h3">{t("من يقوم بهذا العمل؟", "Who Does This Job?")}</h3>
          <p className="me-lead" style={{ marginTop: 6 }}>
            {t("اختر حيوانًا، ثم اضغط على بطاقة العمل المناسبة له.", "Select an animal, then click the matching job card.")}
          </p>
        </div>
        <span className={`me-status${state.jobsSolved ? " is-done" : ""}`}>
          {state.jobsSolved ? t("✓ مكتمل", "✓ Completed") : t("لم يكتمل بعد", "Not completed yet")}
        </span>
      </div>

      <div className="an-tokens">
        {animals.map((a) => (
          <button key={a.id} type="button" className={`an-token${picked === a.id ? " is-picked" : ""}`} disabled={used.has(a.id)} onClick={() => setPicked(picked === a.id ? null : a.id)} aria-pressed={picked === a.id}>
            {a.name}
          </button>
        ))}
      </div>

      <div className="an-jobs">
        {JOB_ORDER.map((j) => {
          const job = animals.find((a) => a.id === j)!;
          const who = pairs[j];
          const st = checked && who ? (who === j ? " is-right" : " is-wrong") : "";
          return (
            <button key={j} type="button" className={`an-job${picked ? " is-ready" : ""}${st}`} onClick={() => place(j)}>
              <span className="an-job__tool">
                <Tool id={j} />
              </span>
              <b>{job.job}</b>
              <span className="an-job__slot">{who ? animals.find((a) => a.id === who)!.name : "…"}</span>
            </button>
          );
        })}
      </div>

      {checked && complete && (
        <p className={`me-feedback ${right === 5 ? "ok" : "bad"}`} role="status">
          {right === 5
            ? t("ممتاز! لكل حيوان عمل يناسب جسمه وقدراته.", "Excellent! Every animal has a job suited to its body and strengths.")
            : t(
                `${right} من 5 صحيحة. اضغط على البطاقة الحمراء لإفراغها، وجرّب مرة أخرى.`,
                `${right} of 5 correct. Click any red card to clear it and try again.`
              )}
        </p>
      )}
      <div className="me-actions">
        <button
          type="button"
          className="me-btn"
          disabled={!complete}
          onClick={() => {
            setChecked(true);
            if (right === 5) update((s) => ({ ...s, jobsSolved: true }));
          }}
        >
          {t("تحقّق من المطابقة", "Check Matches")}
        </button>
        <button
          type="button"
          className="me-btn me-btn--ghost"
          onClick={() => {
            setPairs({});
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
