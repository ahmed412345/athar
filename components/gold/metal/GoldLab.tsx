"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { addOnce, useGJourney } from "../journey/GoldJourney";
import { Reveal } from "../../museum-education/ui/Reveal";

type Tab = "rust" | "hammer" | "density";

const DENS = [
  { id: "gold", n: "ذهب", nEn: "Gold", d: 19.3, c: "#E2B04A" },
  { id: "iron", n: "حديد", nEn: "Iron", d: 7.9, c: "#6f6a64" },
  { id: "stone", n: "حجر جيري", nEn: "Limestone", d: 2.7, c: "#d3c19b" },
  { id: "water", n: "ماء", nEn: "Water", d: 1, c: "#16A6A0" },
];

/** Science link: «ما هي خواص الذهب؟» as three hands-on experiments. */
export function GoldLab() {
  const { isEn, t } = useMeLocale();
  const { state, update } = useGJourney();
  const [tab, setTab] = useState<Tab>("rust");
  const [years, setYears] = useState(0);
  const [hits, setHits] = useState(0);
  const [left, setLeft] = useState("gold");
  const [right, setRight] = useState("iron");
  const [swing, setSwing] = useState(false);

  const mark = (id: Tab) => update((s) => ({ ...s, labDone: addOnce(s.labDone, id) }));
  const doneTab = (id: Tab) => state.labDone.includes(id);

  const rust = Math.min(1, years / 3000);
  const leafScale = 1 + hits * 0.42;
  const thick = Math.max(0.1, 1 - hits * 0.11);
  const L = DENS.find((x) => x.id === left)!;
  const R = DENS.find((x) => x.id === right)!;
  const tilt = Math.max(-22, Math.min(22, (L.d - R.d) * 2.2));
  const svgFont = isEn ? "system-ui, sans-serif" : "IBM Plex Sans Arabic";

  return (
    <Reveal className="me-panel pr-mech">
      <div className="pr-tabs" role="tablist">
        {(
          [
            ["rust", t("اختبار الزمن", "Time Test")],
            ["hammer", t("الطَّرق", "Hammering")],
            ["density", t("الميزان", "Balance Scale")],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "is-active" : ""} onClick={() => setTab(id)}>
            {doneTab(id) ? "✓ " : ""}
            {label}
          </button>
        ))}
      </div>

      {tab === "rust" && (
        <div className="pr-mech__body me-fade-swap">
          <div className="gd-rust">
            <div className="gd-bar gd-bar--iron" style={{ ["--rust" as string]: rust }}>
              <span>{t("حديد", "Iron")}</span>
              {Array.from({ length: Math.round(rust * 14) }).map((_, i) => (
                <i key={i} style={{ left: `${(i * 37) % 90}%`, top: `${(i * 23) % 80}%` }} />
              ))}
            </div>
            <div className="gd-bar gd-bar--gold">
              <span>{t("ذهب", "Gold")}</span>
            </div>
          </div>
          <div className="pr-mech__ctrl">
            <label htmlFor="gd-y">
              {t(`مرور الزمن: ${years.toLocaleString("ar-EG")} سنة`, `Time elapsed: ${years.toLocaleString("en-US")} years`)}
            </label>
            <input
              id="gd-y"
              type="range"
              min={0}
              max={3000}
              step={50}
              value={years}
              onChange={(e) => {
                const v = +e.target.value;
                setYears(v);
                if (v >= 3000) mark("rust");
              }}
            />
            <p className="pr-small">
              {years < 3000
                ? t("حرّك المؤشر حتى 3000 سنة وراقب المعدنين.", "Drag the slider to 3,000 years and watch both metals.")
                : t(
                    "بعد 3000 سنة صدأ الحديد وتآكل، أما الذهب فبقي لامعًا كما هو! الذهب لا يتفاعل مع الهواء والماء، لذلك رآه المصري القديم رمزًا للخلود.",
                    "After 3,000 years, iron has rusted and corroded, while gold remains just as radiant! Gold does not react with air or water—which is why ancient Egyptians saw it as a symbol of eternity."
                  )}
            </p>
          </div>
        </div>
      )}

      {tab === "hammer" && (
        <div className="pr-mech__body me-fade-swap">
          <div className="gd-anvil">
            <div className="gd-leaf" style={{ transform: `scale(${leafScale}, ${Math.max(0.3, 1 - hits * 0.08)})`, opacity: 0.6 + thick * 0.4 }} />
            <div className={`gd-hammer${swing ? " is-swing" : ""}`} aria-hidden>
              <i />
            </div>
            <div className="gd-anvil__base" />
          </div>
          <div className="pr-mech__ctrl">
            <p>
              {t("عدد الضربات: ", "Strikes: ")}
              <b className="me-gold">{hits}</b> / 8
            </p>
            <button
              type="button"
              className="me-btn"
              disabled={hits >= 8}
              onClick={() => {
                setSwing(true);
                setTimeout(() => setSwing(false), 260);
                const n = hits + 1;
                setHits(n);
                if (n >= 8) mark("hammer");
              }}
            >
              {t("اطرق الذهب", "Hammer the Gold")}
            </button>
            <p className="pr-small">
              {hits < 8
                ? t("الذهب لين جدًا، يتمدد تحت المطرقة دون أن يتكسر.", "Gold is remarkably malleable—it spreads smoothly beneath the hammer without cracking.")
                : t(
                    "يمكن طرق جرام واحد من الذهب حتى يصير رقيقة تغطي نحو متر مربع! بهذه الطريقة صنع الصائغ طبقتي قناع توت عنخ آمون، وصنع رقائق التذهيب.",
                    "A single gram of gold can be hammered into a sheet covering nearly one square meter! This is how goldsmiths shaped the two gold layers of Tutankhamun's mask and created gold leaf for gilding."
                  )}
            </p>
            {hits > 0 && (
              <button type="button" className="me-linkbtn" style={{ margin: 0 }} onClick={() => setHits(0)}>
                {t("أعد قطعة الذهب", "Reset gold ingot")}
              </button>
            )}
          </div>
        </div>
      )}

      {tab === "density" && (
        <div className="pr-mech__body me-fade-swap">
          <svg
            viewBox="0 0 420 260"
            role="img"
            aria-label={t("ميزان يقارن مكعبين لهما الحجم نفسه", "Balance scale comparing two equal-volume cubes")}
            style={{ direction: "ltr" }}
          >
            <path d="M210 240 v-160" stroke="#C5A06A" strokeWidth="6" />
            <path d="M170 244 h80" stroke="#C5A06A" strokeWidth="8" strokeLinecap="round" />
            <g style={{ transform: `rotate(${-tilt}deg)`, transformOrigin: "210px 80px", transition: "transform .8s cubic-bezier(.2,1.4,.4,1)" }}>
              <path d="M70 80 h280" stroke="#E0BD86" strokeWidth="5" strokeLinecap="round" />
              <circle cx="210" cy="80" r="9" fill="#101412" stroke="#E0BD86" strokeWidth="3" />
              {[
                { x: 90, m: L },
                { x: 330, m: R },
              ].map(({ x, m }) => (
                <g key={x} style={{ transform: `rotate(${tilt}deg)`, transformOrigin: `${x}px 80px`, transition: "transform .8s cubic-bezier(.2,1.4,.4,1)" }}>
                  <path d={`M${x} 80 l-34 70 h68z`} fill="none" stroke="#C5A06A" strokeWidth="1.5" />
                  <rect x={x - 44} y="150" width="88" height="8" rx="4" fill="#C5A06A" />
                  <rect x={x - 22} y="106" width="44" height="44" rx="4" fill={m.c} stroke="#2a2016" />
                  <text x={x} y="186" textAnchor="middle" fill="#E8E2D8" fontSize="14" fontFamily={svgFont}>
                    {t(m.n, m.nEn)}
                  </text>
                </g>
              ))}
            </g>
          </svg>
          <div className="pr-mech__ctrl">
            <p className="pr-small">
              {t(
                "مكعبان لهما الحجم نفسه (10 سم³). اختر مادة لكل كفة وقارن الوزن.",
                "Two cubes of the exact same volume (10 cm³). Choose a material for each pan and compare their weight."
              )}
            </p>
            {(
              [
                { side: "left", label: t("الكفة اليسرى", "Left pan"), val: left, set: setLeft },
                { side: "right", label: t("الكفة اليمنى", "Right pan"), val: right, set: setRight },
              ] as const
            ).map(({ side, label, val, set }) => (
              <div key={side}>
                <small className="pr-small">{label}</small>
                <div className="gd-chips">
                  {DENS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      className={val === d.id ? "is-active" : ""}
                      onClick={() => {
                        set(d.id);
                        const a = side === "left" ? d.id : left;
                        const b = side === "left" ? right : d.id;
                        if ((a === "gold") !== (b === "gold")) mark("density");
                      }}
                    >
                      {t(d.n, d.nEn)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <p>
              {t(L.n, L.nEn)}: <b className="me-gold">{Math.round(L.d * 10)} {t("جم", "g")}</b> · {t(R.n, R.nEn)}:{" "}
              <b className="me-gold">{Math.round(R.d * 10)} {t("جم", "g")}</b>
            </p>
            <p className="pr-small">
              {t(
                "الذهب من أثقل المعادن: كثافته 19.3 جم/سم³، أي أثقل من الماء بأكثر من 19 مرة. ولهذا يزن القناع نحو 10 كيلوجرامات رغم أن طبقته رقيقة.",
                "Gold is one of the densest metals at 19.3 g/cm³—more than 19 times heavier than water. That is why Tutankhamun's mask weighs over 10 kg even though its gold sheets are thin."
              )}
            </p>
          </div>
        </div>
      )}
      <p className="pr-small" style={{ marginTop: 16 }}>
        {state.labDone.length >= 3
          ? t("✓ أنهيت تجارب المختبر الثلاث", "✓ All 3 lab experiments completed")
          : t(`أنهيت ${state.labDone.length} من 3 تجارب`, `Completed ${state.labDone.length} of 3 experiments`)}
      </p>
    </Reveal>
  );
}
