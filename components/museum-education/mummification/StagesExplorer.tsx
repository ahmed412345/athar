"use client";

import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getMummificationData } from "../data/mummification";
import { useJourney } from "../journey/JourneyProvider";
import { StageIllustration } from "./Illustrations";
import { Reveal } from "../ui/Reveal";

export function StagesExplorer() {
  const [active, setActive] = useState(1);
  const { state, update, ready, done } = useJourney();
  const { locale, arrowNext, arrowPrev, t } = useMeLocale();
  const { stages } = getMummificationData(locale);
  const stage = stages[active - 1];

  // Every stage the student opens counts toward the "explore all seven" activity.
  useEffect(() => {
    if (!ready) return;
    update((s) => (s.stagesViewed.includes(active) ? s : { ...s, stagesViewed: [...s.stagesViewed, active] }));
  }, [active, ready, update]);

  return (
    <Reveal className="me-stages">
      <ol className="me-stage-list" aria-label={t("مراحل التحنيط", "Mummification stages")}>
        {stages.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              className={`me-stage-btn${s.id === active ? " is-active" : ""}${state.stagesViewed.includes(s.id) ? " is-seen" : ""}`}
              onClick={() => setActive(s.id)}
              aria-pressed={s.id === active}
            >
              <span className="me-stage-btn__n">{s.id}</span>
              <span>
                <b>{s.title}</b>
                <small>{s.short}</small>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <article className="me-panel me-stage-view" aria-live="polite">
        <div className="me-stage-view__art" key={`art-${active}`}>
          <div className="me-fade-swap" style={{ position: "absolute", inset: 0 }}>
            <StageIllustration id={active} />
          </div>
          <span className="me-stage-view__badge">0{active}</span>
        </div>
        <div className="me-stage-view__body me-fade-swap" key={`body-${active}`}>
          <p className="me-eyebrow">
            {t(`المرحلة ${active} من 7`, `Stage ${active} of 7`)}
          </p>
          <h3 className="me-h2" style={{ fontSize: "clamp(26px,2.8vw,36px)" }}>
            {stage.title}
          </h3>
          <div className="me-stage-view__meta">
            <span className="me-tag">⏳ {stage.duration}</span>
            <span className="me-tag me-tag--teal">{stage.tool}</span>
          </div>
          <p>{stage.body}</p>
          <div className="me-stage-view__nav">
            <button
              type="button"
              className="me-btn me-btn--ghost me-btn--sm"
              onClick={() => setActive((a) => Math.max(1, a - 1))}
              disabled={active === 1}
            >
              {arrowPrev} {t("السابقة", "Previous")}
            </button>
            <button
              type="button"
              className="me-btn me-btn--sm"
              onClick={() => setActive((a) => Math.min(7, a + 1))}
              disabled={active === 7}
            >
              {t("التالية", "Next")} {arrowNext}
            </button>
          </div>
          <div className="me-progress-dots">
            {stages.map((s) => (
              <i key={s.id} className={state.stagesViewed.includes(s.id) ? "on" : ""} />
            ))}
            <span style={{ marginInlineStart: 8 }}>
              {done.stages
                ? t("استكشفت المراحل كلها ✓", "All stages explored ✓")
                : t(`${state.stagesViewed.length}/7 مراحل`, `${state.stagesViewed.length}/7 stages`)}
            </span>
          </div>
        </div>
      </article>
    </Reveal>
  );
}
