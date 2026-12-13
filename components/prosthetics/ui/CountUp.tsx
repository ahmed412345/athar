"use client";

import { useEffect, useRef, useState } from "react";

/** Animates a number up from 0 when it scrolls into view. Non-numeric text is shown as is. */
export function CountUp({ value, ms = 1400 }: { value: string; ms?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const animatedTargetRef = useRef<number | null>(null);
  const digits = value.replace(/[^\d]/g, "");
  const target = digits ? parseInt(digits, 10) : NaN;
  const fmt = (n: number) => value.replace(/[\d,]+/, value.includes(",") ? n.toLocaleString("en-US") : String(n));
  const [shown, setShown] = useState(isNaN(target) ? value : fmt(0));

  useEffect(() => {
    if (isNaN(target)) {
      animatedTargetRef.current = null;
      setShown(value);
      return;
    }
    if (animatedTargetRef.current === target) {
      setShown(value);
      return;
    }
    if (!ref.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      animatedTargetRef.current = target;
      setShown(value);
      return;
    }
    setShown(fmt(0));
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / ms);
        const eased = 1 - Math.pow(1 - p, 3);
        if (p >= 1) {
          animatedTargetRef.current = target;
          setShown(value);
        } else {
          setShown(fmt(Math.round(target * eased)));
          raf = requestAnimationFrame(tick);
        }
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, value, ms]);

  return <span ref={ref}>{shown}</span>;
}
