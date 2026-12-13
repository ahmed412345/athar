"use client";

import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { usePJourney, type LimbDesign } from "../journey/ProstheticsJourney";
import { Reveal } from "../../museum-education/ui/Reveal";
import { DesignerScene } from "../Scenes3D";

const ACCENTS = [
  { c: "#C5A06A", ar: "ذهبي", en: "Gold" },
  { c: "#16A6A0", ar: "فيروزي", en: "Turquoise" },
  { c: "#E8E2D8", ar: "عاجي", en: "Ivory" },
  { c: "#2E4F9E", ar: "لازوردي", en: "Lapis Blue" },
  { c: "#A8432F", ar: "عقيقي", en: "Carnelian" },
];

const KIND = [
  ["arm", "ذراع", "Arm"],
  ["leg", "ساق", "Leg"],
] as const;
const MAT = [
  ["carbon", "ألياف كربون", "Carbon Fiber"],
  ["titanium", "تيتانيوم", "Titanium"],
  ["wood", "خشب", "Wood"],
] as const;
const CTRL = [
  ["body", "قوة الجسم", "Body-Powered"],
  ["myo", "كهروعضلي", "Myoelectric"],
  ["smart", "ذكي بمعالج", "Smart Processor"],
] as const;

const DEFAULT: LimbDesign = { kind: "arm", material: "carbon", control: "myo", accent: "#C5A06A", owner: "" };

export function LimbDesigner() {
  const { isEn, t } = useMeLocale();
  const { state, update, ready } = usePJourney();
  const [d, setD] = useState<LimbDesign>(DEFAULT);
  const [ownerTex, setOwnerTex] = useState("");
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (ready && state.design) {
      setD(state.design);
      setOwnerTex(state.design.owner);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    const timer = setTimeout(() => setOwnerTex(d.owner.trim()), 350);
    return () => clearTimeout(timer);
  }, [d.owner]);

  const set = <K extends keyof LimbDesign>(k: K, v: LimbDesign[K]) => setD((x) => ({ ...x, [k]: v }));

  // relative weight score 1–5 (qualitative, for comparison only)
  const weight = Math.min(5, (d.material === "carbon" ? 1 : d.material === "titanium" ? 2 : 3) + (d.control === "body" ? 0 : 1) + (d.kind === "leg" ? 1 : 0));
  const weightLabel = (isEn
    ? ["", "Ultra-light", "Light", "Medium", "Heavy", "Very Heavy"]
    : ["", "خفيف جدًا", "خفيف", "متوسط", "ثقيل", "ثقيل جدًا"])[weight];
  const note =
    d.material === "wood"
      ? t(
          "الخشب مادة تاريخية جميلة، لكنه أثقل وأقل متانة من المواد الحديثة.",
          "Wood is a beautiful historic material, though heavier and less durable than modern composites."
        )
      : d.control === "body"
        ? t(
            "بسيط ومتين ولا يحتاج إلى شحن، ويناسب المناطق البعيدة عن الصيانة.",
            "Simple, rugged, and needs no charging—ideal for areas far from repair clinics."
          )
        : d.control === "smart"
          ? t(
              "المعالج يتكيف مع كل حركة، لكنه أغلى ويحتاج إلى شحن يومي.",
              "The microprocessor adapts to every move, though it costs more and needs daily charging."
            )
          : t("يتحرك بإشارة العضلة، ويحتاج إلى تدريب وبطارية.", "Moves via muscle signals; requires training and a rechargeable battery.");

  const matEntry = MAT.find((m) => m[0] === d.material)!;
  const ctrlEntry = CTRL.find((c) => c[0] === d.control)!;
  const matLabel = isEn ? matEntry[2] : matEntry[1];
  const ctrlLabel = isEn ? ctrlEntry[2] : ctrlEntry[1];

  return (
    <Reveal className="me-panel me-designer">
      <div className="me-designer__stage">
        <DesignerScene design={{ ...d, owner: ownerTex }} />
        <p className="me-designer__plaque">
          {isEn
            ? `${matLabel} ${d.kind === "arm" ? "Arm" : "Leg"} · ${ctrlLabel}`
            : `${d.kind === "arm" ? "ذراع" : "ساق"} من ${matLabel} · ${ctrlLabel}`}
        </p>
      </div>
      <div className="me-designer__panel">
        <div>
          <p className="me-eyebrow">{t("نشاط إبداعي", "Creative Activity")}</p>
          <h3 className="me-h3">{t("صمّم طرفك الصناعي", "Design Your Own Prosthesis")}</h3>
          <p className="me-lead" style={{ marginTop: 6, fontSize: 16 }}>
            {t(
              "اختر نوع الطرف والمادة وطريقة التحكم واللون، واكتب اسمك على لوحته. فكّر كمهندس: ما الذي يحتاجه صاحب الطرف؟",
              "Choose the limb type, material, control method, and accent color, and engrave your name on its plate. Think like an engineer: what does the wearer need?"
            )}
          </p>
        </div>
        {(
          [
            ["kind", t("نوع الطرف", "Limb Type"), KIND],
            ["material", t("المادة", "Material"), MAT],
            ["control", t("طريقة التحكم", "Control System"), CTRL],
          ] as const
        ).map(([key, label, opts]) => (
          <div className="me-field" key={key}>
            <fieldset>
              <legend>{label}</legend>
              <div className={`me-seg${opts.length === 3 ? " me-seg--3" : ""}`} style={opts.length === 2 ? { gridTemplateColumns: "repeat(2,minmax(0,1fr))" } : undefined}>
                {opts.map(([v, ar, en]) => (
                  <button key={v} type="button" className={d[key] === v ? "is-active" : ""} aria-pressed={d[key] === v} onClick={() => set(key, v as never)}>
                    {isEn ? en : ar}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        ))}
        <div className="me-field">
          <fieldset>
            <legend>{t("لون التفاصيل", "Accent Color")}</legend>
            <div className="me-swatches">
              {ACCENTS.map((a) => {
                const name = t(a.ar, a.en);
                return (
                  <button
                    key={a.c}
                    type="button"
                    title={name}
                    aria-label={name}
                    aria-pressed={a.c === d.accent}
                    className={a.c === d.accent ? "is-active" : ""}
                    style={{ background: a.c }}
                    onClick={() => set("accent", a.c)}
                  />
                );
              })}
            </div>
          </fieldset>
        </div>
        <div className="me-field">
          <label htmlFor="pr-owner">{t("الاسم على اللوحة", "Name on Plate")}</label>
          <input id="pr-owner" className="me-input" maxLength={14} value={d.owner} placeholder={t("مثال: مريم", "e.g., Maya")} onChange={(e) => set("owner", e.target.value)} />
        </div>
        <div className="pr-spec">
          <div>
            <small>{t("الوزن", "Weight")}</small>
            <b>{weightLabel}</b>
            <span className="pr-meter" aria-hidden>
              {[1, 2, 3, 4, 5].map((n) => (
                <i key={n} className={n <= weight ? "on" : ""} />
              ))}
            </span>
          </div>
          <div>
            <small>{t("ملاحظة المهندس", "Engineer's Note")}</small>
            <p>{note}</p>
          </div>
        </div>
        <div className="me-actions" style={{ marginTop: 0 }}>
          <button
            type="button"
            className="me-btn"
            onClick={() => {
              update((s) => ({ ...s, design: { ...d, owner: d.owner.trim() } }));
              setFlash(true);
              setTimeout(() => setFlash(false), 2400);
            }}
          >
            {state.design ? t("تحديث تصميمي", "Update My Design") : t("احفظ تصميمي", "Save My Design")}
          </button>
        </div>
        {(flash || state.design) && (
          <p className="me-feedback ok" role="status">
            {flash
              ? t("حُفظ تصميمك! سيبقى محفوظًا عند عودتك.", "Design saved! It will stay saved when you return.")
              : t("لديك تصميم محفوظ، ويمكنك تعديله في أي وقت.", "You have a saved design, and you can edit it anytime.")}
          </p>
        )}
      </div>
    </Reveal>
  );
}
