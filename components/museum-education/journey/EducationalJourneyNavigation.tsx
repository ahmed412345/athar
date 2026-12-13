"use client";

import { Link, usePathname } from "@/i18n/routing";
import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { ChapterProgress } from "./ChapterProgress";
import { CHAPTERS, chapterFromPath } from "./routes";
import { useJourney } from "./JourneyProvider";

/**
 * Shared top bar used by both chapters. Lives in the museum-education layout,
 * so it stays mounted (and animates) while moving between the two pages.
 */
export function EducationalJourneyNavigation() {
  const pathname = usePathname();
  const current = chapterFromPath(pathname);
  const [scroll, setScroll] = useState(0);
  const [showFab, setShowFab] = useState(false);
  const { totalDone } = useJourney();
  const { isEn, arrowNext, arrowPrev, t } = useMeLocale();

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setScroll(p);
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
    <>
      <header className="me-topbar">
        <div className="me-topbar__inner">
          <Link href={CHAPTERS[0].href} className="me-brand" aria-label={t("بداية الرحلة", "Start of the journey")}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
              <path
                d="M12 2a4 4 0 0 1 4 4c0 1.7-1 3.1-2.3 3.7H19v2.6h-5.7V22h-2.6v-9.7H5V9.7h5.3A4 4 0 0 1 12 2Zm0 2.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z"
                fill="currentColor"
              />
            </svg>
            <span>{t("رحلة المتحف", "Museum Journey")}</span>
          </Link>
          <ChapterProgress current={current} scroll={scroll} />
          <span className="me-topbar__score" title={t("الأنشطة المكتملة", "Completed activities")}>
            <b>{totalDone}</b>/6 {t("أنشطة", "activities")}
          </span>
        </div>
        <span
          className="me-topbar__line"
          style={{ transform: `scaleX(${scroll})`, transformOrigin: isEn ? "left" : "right" }}
          aria-hidden
        />
      </header>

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
    </>
  );
}
