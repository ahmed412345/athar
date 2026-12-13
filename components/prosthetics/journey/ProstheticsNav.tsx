"use client";

import { Link, usePathname } from "@/i18n/routing";
import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { P_CHAPTERS, pChapterFromPath } from "./routes";

/** Floating chapter navigation controls for both prosthetics chapters. */
export function ProstheticsNav() {
  const pathname = usePathname();
  const { t, arrowNext, arrowPrev } = useMeLocale();
  const current = pChapterFromPath(pathname);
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

  const other = P_CHAPTERS[current === 1 ? 1 : 0];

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
          ? `${t("الفصل التالي", "Next Chapter")} ${arrowNext}`
          : `${arrowPrev} ${t("الفصل السابق", "Previous Chapter")}`}
      </Link>
    </div>
  );
}
