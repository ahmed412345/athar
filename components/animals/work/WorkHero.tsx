"use client";

import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getWorkAnimals, type Kind } from "../data/animals";
import { addOnce, useAJourney } from "../journey/AnimalsJourney";
import { VitrineScene } from "../Scenes3D";

/** Hero: a turning museum vitrine of clay figures; pick one to meet the animal and its job. */
export function WorkHero() {
  const { locale, t } = useMeLocale();
  const animals = getWorkAnimals(locale);
  const [active, setActive] = useState<Kind>("camel");
  const { state, update, ready, done } = useAJourney();
  const a = animals.find((x) => x.id === active)!;

  useEffect(() => {
    if (ready) update((s) => ({ ...s, animalsSeen: addOnce(s.animalsSeen, active) }));
  }, [active, ready, update]);

  return (
    <div className="an-vitrine">
      <div className="an-vitrine__stage">
        <VitrineScene active={active} onPick={setActive} />
        <div className="an-vitrine__glass" aria-hidden />
        <div className="an-vitrine__chips" role="tablist" aria-label={t("اختر حيوانًا", "Choose an animal")}>
          {animals.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === active} className={`${x.id === active ? "is-active" : ""}${state.animalsSeen.includes(x.id) ? " is-seen" : ""}`} onClick={() => setActive(x.id)}>
              {x.name}
            </button>
          ))}
        </div>
      </div>
      <div className="an-vitrine__info me-panel">
        <div className="me-fade-swap" key={active} aria-live="polite">
          <p className="me-eyebrow" style={{ marginBottom: 2 }}>
            {t("بطاقة الحيوان العامل", "Working Animal Card")}
          </p>
          <h3 className="me-h2" style={{ fontSize: "clamp(28px,3vw,40px)" }}>
            {a.name}
          </h3>
          <div className="me-stage-view__meta">
            <span className="me-tag">
              {t("العمل:", "Job:")} {a.job}
            </span>
          </div>
          <p className="pr-tm__body">{a.body}</p>
          <div className="an-facts">
            <div>
              <small>{t("لماذا يناسب هذا العمل؟", "Why is it suited to this job?")}</small>
              <p>{a.why}</p>
            </div>
            <div>
              <small>{t("أين نراه في الفن القديم؟", "Where do we see it in ancient art?")}</small>
              <p>{a.evidence}</p>
            </div>
          </div>
        </div>
        <div className="me-progress-dots">
          {animals.map((x) => (
            <i key={x.id} className={state.animalsSeen.includes(x.id) ? "on" : ""} />
          ))}
          <span style={{ marginInlineStart: 8 }}>
            {done.animals
              ? t("تعرفت على الحيوانات كلها ✓", "You met all five animals ✓")
              : t(`${state.animalsSeen.length}/5 حيوانات`, `${state.animalsSeen.length}/5 animals`)}
          </span>
        </div>
      </div>
    </div>
  );
}
