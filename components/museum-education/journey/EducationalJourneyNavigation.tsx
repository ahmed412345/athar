"use client";

import { Link, usePathname } from "@/i18n/routing";
import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { CHAPTERS, chapterFromPath } from "./routes";

/**
 * Floating chapter navigation controls shared by both chapters.
 */
export function EducationalJourneyNavigation() {
  const pathname = usePathname();
  const current = chapterFromPath(pathname);
  const [showFab, setShowFab] = useState(false);
  const { arrowNext, arrowPrev, t } = useMeLocale();

  useEffect(() => {
    const onScroll = () => {
      setShowFab(window.scrollY > window.innerHeight * 1.2);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  const other = CHAPTERS[current === 1 ? 1 : 0];

  return (
    <div className={`me-fab${showFab ? " is-on" : ""}`}>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label={t("العودة للأعلى", "Back to top")}
      >
        ↑
      </button>
      <Link href={other.href}>
        {current === 1
          ? `${t("الفصل التالي", "Next Chapter")} ${arrowNext}`
          : `${arrowPrev} ${t("الفصل السابق", "Previous Chapter")}`}
      </Link>
    </div>
  );
}
