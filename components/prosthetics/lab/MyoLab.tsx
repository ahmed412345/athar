"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getGrips, type GripItem } from "../data/lab";
import { addOnce, usePJourney } from "../journey/ProstheticsJourney";
import { BionicHandScene } from "../Scenes3D";

const THRESHOLD = 0.62;
const OPEN = [0, 0, 0, 0, 0];

/**
 * Simulated myoelectric control: hold the «muscle» button to raise the EMG signal.
 * When it crosses the threshold the motor closes the hand into the selected grip.
 */
export function MyoLab() {
  const { locale, t } = useMeLocale();
  const grips = getGrips(locale);
  const { state, update } = usePJourney();
  const [grip, setGrip] = useState<GripItem["id"]>("power");
  const [signal, setSignal] = useState(0);
  const [closed, setClosed] = useState(false);
  const holding = useRef(false);
  const sig = useRef(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hist = useRef<number[]>([]);

  const g = grips.find((x) => x.id === grip)!;
  const target = closed ? [...g.curl] : OPEN;

  // signal envelope + waveform drawing
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (tNow: number) => {
      const dt = Math.min(0.05, (tNow - last) / 1000);
      last = tNow;
      const goal = holding.current ? 0.95 : 0.05;
      sig.current += (goal - sig.current) * Math.min(1, dt * (holding.current ? 3.2 : 5));
      setSignal(sig.current);
      const noise = (Math.random() - 0.5) * (0.15 + sig.current * 1.6);
      hist.current.push(noise);
      if (hist.current.length > 160) hist.current.shift();
      const cv = canvas.current;
      if (cv) {
        const ctx = cv.getContext("2d")!;
        const w = (cv.width = cv.clientWidth * 2);
        const h = (cv.height = cv.clientHeight * 2);
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = "rgba(197,160,106,.35)";
        ctx.setLineDash([6, 8]);
        ctx.beginPath();
        const ty = h / 2 - THRESHOLD * h * 0.45;
        ctx.moveTo(0, ty);
        ctx.lineTo(w, ty);
        ctx.moveTo(0, h - ty);
        ctx.lineTo(w, h - ty);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = sig.current > THRESHOLD ? "#16A6A0" : "#E0BD86";
        ctx.lineWidth = 3;
        ctx.beginPath();
        hist.current.forEach((v, i) => {
          const x = (i / 160) * w;
          const y = h / 2 + v * h * 0.45;
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        });
        ctx.stroke();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // motor logic
  useEffect(() => {
    if (signal > THRESHOLD && !closed) {
      setClosed(true);
      if (grip !== "open") update((s) => ({ ...s, gripsDone: addOnce(s.gripsDone, grip) }));
    }
    if (signal < 0.2 && closed && !holding.current) setClosed(false);
  }, [signal, closed, grip, update]);

  const down = useCallback(() => {
    holding.current = true;
  }, []);
  const up = useCallback(() => {
    holding.current = false;
  }, []);

  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (e.code === "Space" && (e.target as HTMLElement)?.dataset?.muscle) {
        e.preventDefault();
        down();
      }
    };
    const ku = (e: KeyboardEvent) => e.code === "Space" && up();
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, [down, up]);

  const done = state.gripsDone.filter((x) => x !== "open");

  return (
    <div className="pr-myo">
      <div className="pr-myo__stage">
        <BionicHandScene target={target} signal={signal} />
        <span className={`pr-myo__state${closed ? " is-on" : ""}`}>
          {closed ? t(`المحرك يعمل: ${g.label}`, `Motor active: ${g.label}`) : t("اليد في وضع الراحة", "Hand at rest")}
        </span>
      </div>

      <div className="pr-myo__panel me-panel">
        <p className="me-eyebrow" style={{ marginBottom: 4 }}>
          {t("جرّب بنفسك", "Try It Yourself")}
        </p>
        <h3 className="me-h3">{t("حرّك اليد بإشارة عضلتك", "Move the Hand with Your Muscle Signal")}</h3>
        <p className="pr-small">
          {t(
            "اختر نوع القبضة، ثم اضغط مطولًا على زر العضلة. عندما تتجاوز الإشارة الخط المتقطع يشغّل المعالج المحرك فتنغلق اليد.",
            "Choose a grip, then press and hold the muscle button. Once the signal crosses the dashed threshold, the processor activates the motor and closes the hand."
          )}
        </p>

        <div className="me-seg" role="radiogroup" aria-label={t("نوع القبضة", "Grip type")}>
          {grips
            .filter((x) => x.id !== "open")
            .map((x) => (
              <button
                key={x.id}
                type="button"
                role="radio"
                aria-checked={grip === x.id}
                className={grip === x.id ? "is-active" : ""}
                onClick={() => {
                  setGrip(x.id);
                  setClosed(false);
                }}
              >
                {state.gripsDone.includes(x.id) ? "✓ " : ""}
                {x.label}
              </button>
            ))}
        </div>
        <p className="pr-small" style={{ marginTop: 8 }}>
          {t(`تُستخدم ${g.label} ${g.use}.`, `${g.label} is used ${g.use}.`)}
        </p>

        <div className="pr-emg">
          <div className="pr-emg__head">
            <span>{t("إشارة العضلة (EMG)", "Muscle Signal (EMG)")}</span>
            <b className={signal > THRESHOLD ? "is-hot" : ""}>
              {Math.round(signal * 100)}
              {t("٪", "%")}
            </b>
          </div>
          <canvas ref={canvas} aria-hidden />
          <div className="pr-emg__bar">
            <i style={{ width: `${signal * 100}%` }} />
            <span style={{ insetInlineStart: `${THRESHOLD * 100}%` }} />
          </div>
        </div>

        <button
          type="button"
          data-muscle="1"
          className={`pr-muscle${signal > THRESHOLD ? " is-hot" : ""}`}
          onPointerDown={(e) => {
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
            down();
          }}
          onPointerUp={up}
          onPointerCancel={up}
          onContextMenu={(e) => e.preventDefault()}
        >
          <span>{t("اضغط مطولًا لتنقبض العضلة", "Press & hold to contract muscle")}</span>
          <small>{t("أو اضغط مسافة على لوحة المفاتيح", "Or hold Spacebar on your keyboard")}</small>
        </button>

        <p className="pr-small" aria-live="polite">
          {done.length >= 3 ? t("أحسنت! نفّذت القبضات الثلاث ✓", "Great job! All 3 grips completed ✓") : t(`نفّذت ${done.length} من 3 قبضات`, `Completed ${done.length} of 3 grips`)}
        </p>
      </div>
    </div>
  );
}
