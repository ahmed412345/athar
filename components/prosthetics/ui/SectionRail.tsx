"use client";

import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";

/** Floating index of the page's sections (desktop only) that lights up as you scroll. */
export function SectionRail({ items }: { items: { id: string; label: string }[] }) {
  const { t } = useMeLocale();
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (vis) setActive(vis.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.2, 0.5] }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav className="pr-rail" aria-label={t("أقسام الصفحة", "Page sections")}>
      {items.map((i) => (
        <a key={i.id} href={`#${i.id}`} className={active === i.id ? "is-active" : ""}>
          <span>{i.label}</span>
          <i />
        </a>
      ))}
    </nav>
  );
}
