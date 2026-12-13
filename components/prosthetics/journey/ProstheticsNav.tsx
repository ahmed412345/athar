"use client";

import { Link, usePathname } from "@/i18n/routing";
import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { P_CHAPTERS, pChapterFromPath } from "./routes";
import { P_ACTIVITIES, usePJourney } from "./ProstheticsJourney";

/** Shared top bar for both prosthetics chapters (same design language as the museum journey). */
export function ProstheticsNav() {
  const pathname = usePathname();
  const { t, arrowNext, arrowPrev } = useMeLocale();
  const current = pChapterFromPath(pathname);
  const [scroll, setScroll] = useState(0);
  const [fab, setFab] = useState(false);
  const { chapterDone, chapterTotal, totalDone } = usePJourney();

  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScroll(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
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

  const fill = current === 1 ? scroll * 50 : 50 + scroll * 50;
  const other = P_CHAPTERS[current === 1 ? 1 : 0];

  return (
    <>
      <header className="me-topbar">
        <div className="me-topbar__inner">
          <Link href={P_CHAPTERS[0].href} className="me-brand" aria-label={t("بداية الرحلة", "Start of journey")}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
              <path
                d="M9 2h6v3l-1 1v5l2 2v9h-3v-7l-1-1-1 1v7H8v-9l2-2V6L9 5z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="12" r="1.4" fill="currentColor" />
            </svg>
            <span>{t("مراحل التحول", "Stages of Evolution")}</span>
          </Link>

          <nav className="me-chapters" aria-label={t("فصول الرحلة", "Journey chapters")}>
            {P_CHAPTERS.map((c, i) => {
              const active = c.n === current;
              const complete = chapterDone[c.n] === chapterTotal[c.n];
              return (
                <div className="me-chapters__item" key={c.n}>
                  <Link
                    href={c.href}
                    className={`me-chip${active ? " is-active" : ""}${complete ? " is-complete" : ""}`}
                    aria-current={active ? "page" : undefined}
                  >
                    <span className="me-chip__num">{complete ? "✓" : `0${c.n}`}</span>
                    <span className="me-chip__title">{t(c.title, c.titleEn)}</span>
                    <span className="me-chip__count">
                      {chapterDone[c.n]}/{chapterTotal[c.n]}
                    </span>
                  </Link>
                  {i === 0 && (
                    <span className="me-chapters__arrow" aria-hidden>
                      {arrowNext}
                    </span>
                  )}
                </div>
              );
            })}
            <span className="me-chapters__rail" aria-hidden>
              <span className="me-chapters__fill" style={{ width: `${fill}%` }} />
            </span>
          </nav>

          <span className="me-topbar__score">
            <b>{totalDone}</b>/{P_ACTIVITIES.length} {t("أنشطة", "activities")}
          </span>
        </div>
        <span className="me-topbar__line" style={{ transform: `scaleX(${scroll})` }} aria-hidden />
      </header>

      <div className={`me-fab${fab ? " is-on" : ""}`}>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label={t("العودة للأعلى", "Back to top")}>
          ↑
        </button>
        <Link href={other.href}>
          {current === 1 ? `${t("الفصل التالي", "Next Chapter")} ${arrowNext}` : `${arrowPrev} ${t("الفصل السابق", "Previous Chapter")}`}
        </Link>
      </div>
    </>
  );
}
