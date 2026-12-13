"use client";

import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { MASK_PARTS } from "../data/gold";
import { addOnce, useGJourney } from "../journey/GoldJourney";
import { Reveal } from "../../museum-education/ui/Reveal";
import { MaskScene } from "../Scenes3D";
import type { PartId } from "../three/MaskModel";

export function Inspector() {
  const { t } = useMeLocale();
  const [active, setActive] = useState<PartId>("nemes");
  const [measure, setMeasure] = useState(false);
  const { state, update, ready, done } = useGJourney();
  const part = MASK_PARTS.find((p) => p.id === active)!;

  useEffect(() => {
    if (ready) update((s) => ({ ...s, partsSeen: addOnce(s.partsSeen, active) }));
  }, [active, ready, update]);

  return (
    <Reveal className="me-panel gd-insp">
      <div className="gd-insp__stage">
        <MaskScene active={measure ? null : active} onPick={(id) => setActive(id)} measure={measure} turnTo={!measure && active === "back" ? "back" : "front"} />
        <div className="gd-insp__tools">
          <button type="button" className={measure ? "is-active" : ""} onClick={() => setMeasure((m) => !m)} aria-pressed={measure}>
            {measure ? t("إخفاء القياسات", "Hide Measurements") : t("اعرض القياسات", "Show Measurements")}
          </button>
        </div>
        <p className="me-inspector__hint">{t("اضغط على أي جزء في القناع · اسحب للتدوير", "Click any part of the mask · Drag to rotate")}</p>
      </div>
      <div className="gd-insp__info">
        <ol className="pr-parts">
          {MASK_PARTS.map((p, i) => (
            <li key={p.id}>
              <button type="button" className={active === p.id ? "is-active" : ""} onClick={() => setActive(p.id as PartId)}>
                <span>{state.partsSeen.includes(p.id) ? "✓" : i + 1}</span>
                <b>{t(p.title, p.titleEn)}</b>
                <small>{t(p.material, p.materialEn)}</small>
              </button>
            </li>
          ))}
        </ol>
        <div className="pr-zone-card me-fade-swap" key={active} aria-live="polite">
          <small>{t(part.material, part.materialEn)}</small>
          <h3 className="me-h3">{t(part.title, part.titleEn)}</h3>
          <p>{t(part.body, part.bodyEn)}</p>
        </div>
        <p className="pr-small" style={{ marginTop: 10 }}>
          {done.parts
            ? t("فحصت أجزاء القناع الستة ✓", "All 6 mask parts inspected ✓")
            : t(`فحصت ${state.partsSeen.length} من 6 أجزاء`, `Inspected ${state.partsSeen.length} of 6 parts`)}
        </p>
      </div>
    </Reveal>
  );
}
