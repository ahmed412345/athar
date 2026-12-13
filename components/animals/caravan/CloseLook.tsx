"use client";

import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getLookSpots, getObject } from "../data/animals";
import { addOnce, useAJourney } from "../journey/AnimalsJourney";
import { ObjectScene } from "../Scenes3D";

/** «Questions for Viewing»: look closely at the 3D figurine, think, then reveal what experts see. */
export function CloseLook() {
  const { locale, t } = useMeLocale();
  const spots = getLookSpots(locale);
  const obj = getObject(locale);
  const [spot, setSpot] = useState(spots[0].id);
  const [shown, setShown] = useState<string[]>([]);
  const { state, update, done } = useAJourney();
  const s = spots.find((x) => x.id === spot)!;
  const open = shown.includes(spot);

  useEffect(() => {
    if (open) update((st) => ({ ...st, spotsSeen: addOnce(st.spotsSeen, spot) }));
  }, [open, spot, update]);

  return (
    <div className="an-look">
      <div className="an-look__stage">
        <ObjectScene spot={spot} />
        <div className="an-label" aria-label={t("بطاقة المقتني", "Artifact label")}>
          <b>{obj.title}</b>
          <span>
            {obj.culture} · {obj.date}
          </span>
          <span>
            {obj.material} · {t("الارتفاع", "Height")} {obj.height}
          </span>
          <small>
            {obj.museum} · {obj.number}
          </small>
        </div>
      </div>

      <div className="an-look__panel me-panel">
        <p className="me-eyebrow" style={{ marginBottom: 4 }}>
          {t("انظر وفكّر ثم اكتشف", "Look, Think, Then Discover")}
        </p>
        <div className="an-spots" role="tablist">
          {spots.map((x, i) => (
            <button key={x.id} role="tab" aria-selected={x.id === spot} className={`${x.id === spot ? "is-active" : ""}${state.spotsSeen.includes(x.id) ? " is-seen" : ""}`} onClick={() => setSpot(x.id)}>
              <span>{state.spotsSeen.includes(x.id) ? "✓" : i + 1}</span>
              {x.title}
            </button>
          ))}
        </div>
        <div className="me-fade-swap" key={spot}>
          <p className="an-q">{s.q}</p>
          {!open ? (
            <>
              <p className="pr-small">
                {t(
                  "انظر إلى المجسم، ودوّره، وناقش إجابتك مع زملائك أولًا.",
                  "Inspect the 3D figurine, rotate it, and discuss your ideas first."
                )}
              </p>
              <button type="button" className="me-btn me-btn--sm" onClick={() => setShown((x) => addOnce(x, spot))}>
                {t("اكشف ما يراه الخبراء", "Reveal What Experts Notice")}
              </button>
            </>
          ) : (
            <p className="me-feedback ok">{s.a}</p>
          )}
        </div>
        <p className="pr-small" style={{ marginTop: 14 }}>
          {done.look
            ? t("تأملت المقتني من كل الجوانب ✓", "You examined the figurine from every angle ✓")
            : t(`${state.spotsSeen.length} من 5 أسئلة`, `${state.spotsSeen.length} of 5 questions`)}
        </p>
      </div>
    </div>
  );
}
