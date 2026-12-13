"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { REGIONS } from "../data/gold";
import { addOnce, useGJourney } from "../journey/GoldJourney";
import { Reveal } from "../../museum-education/ui/Reveal";

type RId = (typeof REGIONS)[number]["id"];

/** Geography link: «أين توجد مناجم الذهب في مصر؟» — find the gold regions on a simplified map. */
export function MinesMap() {
  const { isEn, t } = useMeLocale();
  const { state, update } = useGJourney();
  const [last, setLast] = useState<RId | null>(null);
  const r = REGIONS.find((x) => x.id === last);
  const found = (id: string) => state.minesFound.includes(id);
  const svgFont = isEn ? "system-ui, sans-serif" : "IBM Plex Sans Arabic";

  const pick = (id: RId) => {
    setLast(id);
    if (REGIONS.find((x) => x.id === id)!.correct) update((s) => ({ ...s, minesFound: addOnce(s.minesFound, id) }));
  };
  const cls = (id: RId) => {
    const reg = REGIONS.find((x) => x.id === id)!;
    if (found(id)) return "gd-reg is-gold";
    if (last === id && !reg.correct) return "gd-reg is-wrong";
    return "gd-reg";
  };
  const props = (id: RId) => {
    const reg = REGIONS.find((x) => x.id === id)!;
    return {
      className: cls(id),
      onClick: () => pick(id),
      role: "button",
      tabIndex: 0,
      "aria-label": isEn ? reg.titleEn : reg.title,
      onKeyDown: (e: React.KeyboardEvent) => (e.key === "Enter" || e.key === " ") && pick(id),
    };
  };

  return (
    <Reveal className="me-panel me-activity gd-map">
      <div className="gd-map__fig">
        <svg viewBox="0 0 420 460" role="img" aria-label={t("خريطة مبسطة لمصر والنوبة", "Simplified map of Egypt and Nubia")} style={{ direction: "ltr" }}>
          <rect width="420" height="460" fill="#0b0d0c" />
          {/* Mediterranean & Red Sea */}
          <path d="M0 0h420v40c-60 10-120 14-200 8S40 40 0 50z" fill="#12333a" />
          <path d="M300 60 L340 60 L420 260 L420 300 L370 300 Z" fill="#12333a" />
          <text x="190" y="26" fill="#16A6A0" fontSize={isEn ? 11 : 12} fontFamily={svgFont} textAnchor="middle">
            {t("البحر المتوسط", "Mediterranean Sea")}
          </text>
          <text x="388" y="200" fill="#16A6A0" fontSize={isEn ? 11 : 12} fontFamily={svgFont} transform="rotate(64 388 200)">
            {t("البحر الأحمر", "Red Sea")}
          </text>
          {/* regions */}
          <path d="M20 60 L180 56 L196 120 L190 330 L20 330Z" {...props("west")} />
          <path d="M150 50 L230 48 L220 100 L196 120 L176 100Z" {...props("delta")} />
          <path d="M214 104 L300 62 L366 298 L220 330 Z" {...props("east")} />
          <path d="M70 334 L366 304 L380 450 L60 450Z" {...props("nubia")} />
          {/* Sinai (not selectable) */}
          <path d="M300 56 L360 44 L336 120Z" fill="#1a1813" stroke="#705337" />
          {/* Nile */}
          <path d="M196 46 C204 90 192 120 204 170 S196 260 212 320 S190 380 230 450" fill="none" stroke="#16A6A0" strokeWidth="4" strokeLinecap="round" />
          {/* gold veins & mines once found */}
          {found("east") && (
            <g className="gd-mine">
              <path d="M240 150 l20 10 l10 30 M270 210 l18 -6" stroke="#E0BD86" strokeWidth="2" fill="none" />
              <circle cx="266" cy="186" r="7" fill="#E0BD86" />
              <text x="276" y="176" fill="#E0BD86" fontSize={isEn ? 10 : 11} fontFamily={svgFont}>
                {t("وادي الحمامات", "Wadi Hammamat")}
              </text>
            </g>
          )}
          {found("nubia") && (
            <g className="gd-mine">
              <circle cx="250" cy="390" r="7" fill="#E0BD86" />
              <path d="M220 370 l26 20 l26 -8" stroke="#E0BD86" strokeWidth="2" fill="none" />
            </g>
          )}
          <g fontFamily={svgFont} fontSize={isEn ? 12 : 13} fill="#E8E2D8" textAnchor="middle" pointerEvents="none">
            <text x="100" y="200">{t("الصحراء الغربية", "Western Desert")}</text>
            <text x="196" y="84">{t("الدلتا", "Delta")}</text>
            <text x="272" y="250">{t("الصحراء الشرقية", "Eastern Desert")}</text>
            <text x="210" y="425">{t("النوبة", "Nubia")}</text>
          </g>
        </svg>
        <p className="pr-note" style={{ marginTop: 8 }}>
          {t("خريطة مبسطة للتوضيح وليست بمقياس رسم.", "Simplified illustrative map, not to scale.")}
        </p>
      </div>

      <div className="gd-map__side">
        <p className="me-eyebrow">{t("نشاط تفاعلي · الجغرافيا", "Interactive Activity · Geography")}</p>
        <h3 className="me-h3">{t("أين توجد مناجم الذهب؟", "Where Are the Gold Mines?")}</h3>
        <p className="pr-small">
          {t(
            "اضغط على المنطقتين اللتين استخرج منهما المصري القديم معظم ذهبه.",
            "Click the two regions where ancient Egyptians mined most of their gold."
          )}
        </p>
        {r ? (
          <div className={`me-feedback ${r.correct ? "ok" : "bad"} me-fade-swap`} key={r.id}>
            <b>{r.correct ? t("أصبت! ", "Correct! ") : t("ليست هنا. ", "Not here. ")}</b>
            {isEn ? r.titleEn : r.title}: {isEn ? r.noteEn : r.note}
          </div>
        ) : (
          <div className="me-feedback">{t("ابدأ بالضغط على منطقة في الخريطة.", "Click a region on the map to begin.")}</div>
        )}
        <p className="pr-small" style={{ marginTop: 12 }}>
          {state.minesFound.length >= 2
            ? t("✓ وجدت منطقتي الذهب", "✓ Both gold-mining regions found")
            : t(`وجدت ${state.minesFound.length} من 2`, `Found ${state.minesFound.length} of 2`)}
        </p>
        <div className="gd-papyrus-map">
          <b>{t("هل تعلم؟", "Did You Know?")}</b>
          <p>
            {t(
              "رسم كاتب مصري يُدعى «أمون نخت» نحو عام 1150 ق.م خريطة على البردي لوادي الحمامات تُظهر منجم ذهب ومحجرًا. تُعد أقدم خريطة جيولوجية معروفة، وتُحفظ اليوم في المتحف المصري بتورين في إيطاليا.",
              "Around 1150 BCE, an Egyptian scribe named Amennakhte drew a papyrus map of Wadi Hammamat showing a gold mine and quarry. It is the oldest known geological map and is preserved today at the Museo Egizio in Turin, Italy."
            )}
          </p>
        </div>
      </div>
    </Reveal>
  );
}
