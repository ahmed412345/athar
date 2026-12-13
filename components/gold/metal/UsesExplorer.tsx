"use client";

import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { USES } from "../data/gold";
import { addOnce, useGJourney } from "../journey/GoldJourney";
import { Reveal } from "../../museum-education/ui/Reveal";

function UseIcon({ id }: { id: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 64 64" aria-hidden>
      {id === "jewelry" && (
        <g {...p}>
          <path d="M10 14c0 18 10 30 22 30s22-12 22-30" />
          <path d="M18 30v8M26 36v10M38 36v10M46 30v8" />
          <circle cx="32" cy="50" r="5" fill="currentColor" />
        </g>
      )}
      {id === "medical" && (
        <g {...p}>
          <path d="M14 50L42 22l6 2-2 6-28 28z" />
          <path d="M44 20l8-8M12 52l-4 4" />
        </g>
      )}
      {id === "vessels" && (
        <g {...p}>
          <path d="M22 10h20M24 10v8c-8 4-12 12-12 20 0 10 8 16 20 16s20-6 20-16c0-8-4-16-12-20v-8" />
          <path d="M18 34h28" />
        </g>
      )}
      {id === "lamps" && (
        <g {...p}>
          <path d="M10 40c0-6 10-10 22-10s22 4 22 10-10 8-22 8-22-2-22-8z" />
          <path d="M54 38l6-4M32 30c-4-6 0-12 0-18 4 6 6 12 0 18z" />
        </g>
      )}
      {id === "statues" && (
        <g {...p}>
          <circle cx="32" cy="14" r="6" />
          <path d="M24 24h16l-2 18h-12zM26 42l-2 14M38 42l2 14M20 58h24" />
        </g>
      )}
      {id === "weapons" && (
        <g {...p}>
          <path d="M32 6l5 10-2 22h-6l-2-22z" />
          <path d="M22 40h20M32 40v14M28 58h8" />
        </g>
      )}
    </svg>
  );
}

const FIELDS = [
  { id: "الكل", ar: "كل الأغراض", en: "All Uses" },
  { id: "فني", ar: "غرض فني", en: "Artistic" },
  { id: "ديني", ar: "غرض ديني", en: "Religious" },
  { id: "سياسي", ar: "غرض سياسي", en: "Political" },
  { id: "علمي", ar: "غرض علمي", en: "Scientific" },
] as const;

type FieldId = (typeof FIELDS)[number]["id"];

/** Six «display cases» — one for each use listed in the activity file. */
export function UsesExplorer() {
  const { isEn, t } = useMeLocale();
  const [active, setActive] = useState(USES[0].id);
  const [field, setField] = useState<FieldId>("الكل");
  const { state, update, ready, done } = useGJourney();
  const u = USES.find((x) => x.id === active)!;

  useEffect(() => {
    if (ready) update((s) => ({ ...s, usesSeen: addOnce(s.usesSeen, active) }));
  }, [active, ready, update]);

  return (
    <Reveal className="gd-uses">
      <div className="pr-zone-chips gd-fields">
        {FIELDS.map((f) => (
          <button key={f.id} type="button" className={field === f.id ? "is-active" : ""} onClick={() => setField(f.id)}>
            {isEn ? f.en : f.ar}
          </button>
        ))}
      </div>
      <div className="gd-vitrines">
        {USES.map((x) => {
          const dim = field !== "الكل" && x.field !== field;
          return (
            <button
              key={x.id}
              type="button"
              className={`gd-vitrine${x.id === active ? " is-active" : ""}${state.usesSeen.includes(x.id) ? " is-seen" : ""}${dim ? " is-dim" : ""}`}
              onClick={() => setActive(x.id)}
            >
              <span className="gd-vitrine__glass">
                <UseIcon id={x.id} />
              </span>
              <b>{t(x.title, x.titleEn)}</b>
              <small>{isEn ? x.fieldEn : x.field}</small>
            </button>
          );
        })}
      </div>
      <div className="pr-zone-card me-fade-swap gd-use-detail" key={active} aria-live="polite">
        <small>{t(`غرض ${u.field}`, `${u.fieldEn} use`)}</small>
        <h3 className="me-h3">{t(u.title, u.titleEn)}</h3>
        <p>{t(u.body, u.bodyEn)}</p>
      </div>
      <div className="me-progress-dots">
        {USES.map((x) => (
          <i key={x.id} className={state.usesSeen.includes(x.id) ? "on" : ""} />
        ))}
        <span style={{ marginInlineStart: 8 }}>
          {done.uses ? t("استكشفت الاستخدامات كلها ✓", "All 6 uses explored ✓") : t(`${state.usesSeen.length}/6 استخدامات`, `${state.usesSeen.length}/6 uses`)}
        </span>
      </div>
    </Reveal>
  );
}
