"use client";

import { useEffect, useState } from "react";
import { Link, usePathname } from "@/i18n/routing";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { A_CHAPTERS, aChapterFromPath } from "./routes";

/** Floating chapter navigation controls for both ancient animals chapters. */
export function AnimalsNav() {
  const pathname = usePathname();
  const { arrowNext, arrowPrev, t } = useMeLocale();
  const current = aChapterFromPath(pathname);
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

  const other = A_CHAPTERS[current === 1 ? 1 : 0];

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
