"use client";

import { useEffect, useRef, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getEras, type EraId } from "../data/eras";
import { addOnce, usePJourney } from "../journey/ProstheticsJourney";
import { Reveal } from "../../museum-education/ui/Reveal";
import { TimeMachineScene } from "../Scenes3D";

/** The centrepiece: a timeline of seven «محطات تحول» driving a 3D model that morphs between eras. */
export function TimeMachine() {
  const { locale, t, arrowNext, arrowPrev } = useMeLocale();
  const eras = getEras(locale);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const { state, update, ready, done } = usePJourney();
  const era = eras[idx];
  const track = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (!ready) return;
    update((s) => ({ ...s, erasSeen: addOnce(s.erasSeen, era.id) }));
  }, [era.id, ready, update]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setIdx((i) => (i + 1) % eras.length), 3800);
    return () => clearInterval(timer);
  }, [playing, eras.length]);

  // keep the active station visible inside the horizontal track
  useEffect(() => {
    const el = track.current?.children[idx] as HTMLElement | undefined;
    if (el && track.current) {
      const tr = track.current;
      const left = el.offsetLeft - tr.clientWidth / 2 + el.clientWidth / 2;
      tr.scrollTo({ left, behavior: "smooth" });
    }
  }, [idx]);

  const go = (d: number) => {
    setPlaying(false);
    setIdx((i) => Math.min(eras.length - 1, Math.max(0, i + d)));
  };

  return (
    <Reveal className="pr-tm">
      <div className="pr-tm__stage me-panel">
        <TimeMachineScene era={era.id} />
        <div className="pr-tm__year" key={era.id}>
          <span>{era.year}</span>
        </div>
        <p className="me-inspector__hint">{t("اسحب لتدوير القطعة", "Drag to rotate the artifact")}</p>
      </div>

      <div className="pr-tm__info me-panel">
        <div className="me-fade-swap" key={era.id} aria-live="polite">
          <p className="me-eyebrow" style={{ marginBottom: 6 }}>
            {t(`المحطة ${idx + 1} من 7 · ${era.place}`, `Station ${idx + 1} of 7 · ${era.place}`)}
          </p>
          <h3 className="me-h2" style={{ fontSize: "clamp(26px,2.8vw,38px)" }}>
            {era.title}
          </h3>
          <div className="me-stage-view__meta">
            <span className="me-tag">{t(`المادة: ${era.material}`, `Material: ${era.material}`)}</span>
            {era.museum && <span className="me-tag me-tag--teal">{t(`أين تراها: ${era.museum}`, `Where to see it: ${era.museum}`)}</span>}
          </div>
          <p className="pr-tm__body">{era.body}</p>
          <p className="pr-leap">
            <b>{t("التحول:", "The Leap:")}</b> {era.leap}
          </p>
        </div>
        <div className="me-stage-view__nav">
          <button type="button" className="me-btn me-btn--ghost me-btn--sm" onClick={() => go(-1)} disabled={idx === 0}>
            {`${arrowPrev} ${t("المحطة السابقة", "Previous Station")}`}
          </button>
          <button type="button" className="me-btn me-btn--sm" onClick={() => go(1)} disabled={idx === eras.length - 1}>
            {`${t("المحطة التالية", "Next Station")} ${arrowNext}`}
          </button>
        </div>
        <div className="me-progress-dots">
          {eras.map((e) => (
            <i key={e.id} className={state.erasSeen.includes(e.id as EraId) ? "on" : ""} />
          ))}
          <span style={{ marginInlineStart: 8 }}>
            {done.eras ? t("زرت المحطات كلها ✓", "All 7 stations visited ✓") : t(`${state.erasSeen.length}/7 محطات`, `${state.erasSeen.length}/7 stations`)}
          </span>
        </div>
      </div>

      <div className="pr-track">
        <button type="button" className={`pr-play${playing ? " is-on" : ""}`} onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>
          {playing ? t("❚❚ إيقاف", "❚❚ Pause") : t("▶ تشغيل الرحلة", "▶ Play Journey")}
        </button>
        <ol ref={track} className="pr-track__list" aria-label={t("خط الزمن", "Timeline")}>
          {eras.map((e, i) => (
            <li key={e.id}>
              <button
                type="button"
                className={`pr-station${i === idx ? " is-active" : ""}${state.erasSeen.includes(e.id) ? " is-seen" : ""}`}
                onClick={() => {
                  setPlaying(false);
                  setIdx(i);
                }}
                aria-current={i === idx ? "step" : undefined}
              >
                <i />
                <small>{e.year}</small>
                <b>{e.title}</b>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </Reveal>
  );
}
