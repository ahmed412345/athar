"use client";

import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getCanopicData, type HeadKind, type JarMaterial } from "../data/canopic";
import { useJourney } from "../journey/JourneyProvider";
import { Reveal } from "../ui/Reveal";
import { JarStageScene } from "./Scenes3D";

export function JarInspector({ selected, onSelect }: { selected: HeadKind; onSelect: (h: HeadKind) => void }) {
  const [material, setMaterial] = useState<JarMaterial>("alabaster");
  const { state, update, ready, done } = useJourney();
  const { locale, t } = useMeLocale();
  const { jars, jarMaterials } = getCanopicData(locale);
  const jar = jars.find((j) => j.id === selected)!;
  const seed = jars.findIndex((j) => j.id === selected) + 1;

  useEffect(() => {
    if (!ready) return;
    update((s) => (s.jarsInspected.includes(selected) ? s : { ...s, jarsInspected: [...s.jarsInspected, selected] }));
  }, [selected, ready, update]);

  return (
    <Reveal className="me-panel me-inspector">
      <div className="me-inspector__stage">
        <div className="me-inspector__tabs" role="tablist" aria-label={t("اختر الإناء", "Choose a jar")}>
          {jars.map((j) => (
            <button
              key={j.id}
              role="tab"
              aria-selected={j.id === selected}
              className={`me-jar-tab${j.id === selected ? " is-active" : ""}${state.jarsInspected.includes(j.id) ? " is-seen" : ""}`}
              onClick={() => onSelect(j.id)}
            >
              {j.god}
            </button>
          ))}
        </div>
        <JarStageScene head={selected} material={material} seed={seed} />
        <p className="me-inspector__hint">
          {t("اسحب لتدوير الإناء · مرّر أو اقرص للتكبير", "Drag to rotate the jar · Scroll or pinch to zoom")}
        </p>
      </div>

      <div className="me-inspector__info me-fade-swap" key={selected} aria-live="polite">
        <p className="me-inspector__latin">{jar.latin}</p>
        <h3 className="me-h2" style={{ marginTop: 2 }}>
          {jar.god}
        </h3>
        <dl className="me-dl">
          <div>
            <dt>{t("هيئة الغطاء", "Lid Form")}</dt>
            <dd>{jar.headLabel}</dd>
          </div>
          <div>
            <dt>{t("العضو المحفوظ", "Preserved Organ")}</dt>
            <dd className="teal">{jar.organ}</dd>
          </div>
          <div>
            <dt>{t("الإلهة الحامية", "Guardian Goddess")}</dt>
            <dd>{jar.goddess}</dd>
          </div>
          <div>
            <dt>{t("الاتجاه", "Direction")}</dt>
            <dd>{jar.direction}</dd>
          </div>
        </dl>
        <p>{jar.desc}</p>

        <p className="me-eyebrow" style={{ marginTop: 24, marginBottom: 0 }}>
          {t("جرّب مادة الصنع", "Try Crafting Material")}
        </p>
        <div className="me-matbar">
          {jarMaterials.map((m) => (
            <button key={m.id} type="button" className={m.id === material ? "is-active" : ""} onClick={() => setMaterial(m.id)}>
              <i style={{ background: m.tone }} />
              {m.name}
            </button>
          ))}
        </div>
        <div className="me-progress-dots">
          {jars.map((j) => (
            <i key={j.id} className={state.jarsInspected.includes(j.id) ? "on" : ""} />
          ))}
          <span style={{ marginInlineStart: 8 }}>
            {done.jars
              ? t("فحصت الأواني الأربعة ✓", "All four jars inspected ✓")
              : t(`${state.jarsInspected.length}/4 أوانٍ`, `${state.jarsInspected.length}/4 jars`)}
          </span>
        </div>
      </div>
    </Reveal>
  );
}
