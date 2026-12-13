"use client";

import { Link, usePathname } from "@/i18n/routing";
import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { G_CHAPTERS, gChapterFromPath } from "./routes";

/** Floating chapter navigation controls for both eternal gold chapters. */
export function GoldNav() {
  const { arrowNext, arrowPrev, t } = useMeLocale();
  const pathname = usePathname();
  const current = gChapterFromPath(pathname);
  const [fab, setFab] = useState(false);

  useEffect(() => {
    const on = () => {
      setFab(window.scrollY > window.innerHeight * 1.2);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [pathname]);

  const other = G_CHAPTERS[current === 1 ? 1 : 0];

  return (
    <div className={`me-fab${fab ? " is-on" : ""}`}>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label={t("العودة للأعلى", "Back to top")}
      >
        ↑
      </button>
      <Link href={other.href}>
        {current === 1
          ? t(`الفصل التالي ${arrowNext}`, `Next Chapter ${arrowNext}`)
          : t(`${arrowPrev} الفصل السابق`, `${arrowPrev} Previous Chapter`)}
      </Link>
    </div>
  );
}
