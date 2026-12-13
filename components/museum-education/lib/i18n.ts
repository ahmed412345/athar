"use client";

import { useLocale } from "next-intl";

export type MeLocale = "ar" | "en";

export function useMeLocale() {
  const raw = useLocale();
  const locale: MeLocale = raw === "en" ? "en" : "ar";
  const isEn = locale === "en";
  const isAr = !isEn;
  const dir: "rtl" | "ltr" = isEn ? "ltr" : "rtl";

  return {
    locale,
    isAr,
    isEn,
    dir,
    /** Arrow pointing forward in reading direction */
    arrowNext: isEn ? "→" : "←",
    /** Arrow pointing backward in reading direction */
    arrowPrev: isEn ? "←" : "→",
    /** Pick Arabic or English value */
    t: <T,>(ar: T, en: T): T => (isEn ? en : ar),
  };
}
