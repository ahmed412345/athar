"use client";

import { Link } from "@/i18n/routing";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { CHAPTERS } from "./routes";
import { useJourney } from "./JourneyProvider";

type Props = { current: 1 | 2; scroll: number };

/** Compact "01 أسرار التحنيط → 02 أواني الأحشاء" indicator with an animated progress rail. */
export function ChapterProgress({ current, scroll }: Props) {
  const { chapterDone, chapterTotal } = useJourney();
  const { isEn, arrowNext, t } = useMeLocale();
  // Rail runs from chapter 1 (0%) to chapter 2 (100%). Reading chapter 1 fills the first half.
  const fill = current === 1 ? scroll * 50 : 50 + scroll * 50;

  return (
    <nav className="me-chapters" aria-label={t("فصول الرحلة التعليمية", "Educational journey chapters")}>
      {CHAPTERS.map((c, i) => {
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
              <span className="me-chip__title">{isEn ? c.titleEn : c.title}</span>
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
        <span
          className="me-chapters__fill"
          style={
            isEn
              ? {
                  width: `${fill}%`,
                  right: "auto",
                  left: 0,
                  background: "linear-gradient(90deg, var(--me-champagne), var(--me-turquoise))",
                }
              : { width: `${fill}%` }
          }
        />
      </span>
    </nav>
  );
}
