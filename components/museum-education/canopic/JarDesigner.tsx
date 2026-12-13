"use client";

import { useEffect, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getCanopicData, type HeadKind, type JarMaterial } from "../data/canopic";
import { useJourney } from "../journey/JourneyProvider";
import { Reveal } from "../ui/Reveal";
import { JarStageScene } from "./Scenes3D";

const ACCENTS = [
  { c: "#C5A06A", nAr: "ذهبي", nEn: "Gold" },
  { c: "#16A6A0", nAr: "فيروزي", nEn: "Turquoise" },
  { c: "#2E4F9E", nAr: "لازوردي", nEn: "Lapis Blue" },
  { c: "#A8432F", nAr: "عقيقي", nEn: "Carnelian" },
  { c: "#101412", nAr: "أسود", nEn: "Obsidian Black" },
];

export function JarDesigner() {
  const { state, update, ready } = useJourney();
  const { locale, isEn, t } = useMeLocale();
  const { jars, jarMaterials } = getCanopicData(locale);
  const [head, setHead] = useState<HeadKind>("falcon");
  const [material, setMaterial] = useState<JarMaterial>("limestone");
  const [accent, setAccent] = useState(ACCENTS[0].c);
  const [owner, setOwner] = useState("");
  const [ownerTex, setOwnerTex] = useState("");
  const [savedFlash, setSavedFlash] = useState(false);

  // Restore a previously saved design.
  useEffect(() => {
    if (!ready || !state.jarDesign) return;
    const d = state.jarDesign;
    setHead(d.head);
    setMaterial(d.material);
    setAccent(d.accent);
    setOwner(d.owner);
    setOwnerTex(d.owner);
    // only on first load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // Debounce the name so the 3D texture is not repainted on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setOwnerTex(owner.trim()), 350);
    return () => clearTimeout(timer);
  }, [owner]);

  const jar = jars.find((j) => j.id === head)!;
  const matName = jarMaterials.find((m) => m.id === material)!.name;
  const save = () => {
    update((s) => ({ ...s, jarDesign: { head, material, accent, owner: owner.trim() } }));
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2400);
  };

  return (
    <Reveal className="me-panel me-designer">
      <div className="me-designer__stage">
        <JarStageScene head={head} material={material} accent={accent} owner={ownerTex} seed={7} />
        <p className="me-designer__plaque">
          {isEn ? `${jar.god}'s Jar` : `إناء ${jar.god}`} · {matName}
          {ownerTex ? ` · ${ownerTex}` : ""}
        </p>
      </div>

      <div className="me-designer__panel">
        <div>
          <p className="me-eyebrow">{t("نشاط إبداعي", "Creative Activity")}</p>
          <h3 className="me-h3">{t("صمّم إناءك المصري الخاص", "Design Your Own Egyptian Canopic Jar")}</h3>
          <p className="me-lead" style={{ marginTop: 6, fontSize: 16 }}>
            {t(
              "اختر شكل الغطاء والمادة ولون الزخارف، واكتب اسمك ليُنقش داخل خرطوشة على جانب الإناء.",
              "Choose the lid form, material, and decorative accent color, then enter your name to engrave it inside a cartouche on the side of the jar."
            )}
          </p>
        </div>

        <div className="me-field">
          <fieldset>
            <legend>{t("رأس الغطاء", "Lid Head")}</legend>
            <div className="me-seg">
              {jars.map((j) => (
                <button
                  key={j.id}
                  type="button"
                  className={j.id === head ? "is-active" : ""}
                  onClick={() => setHead(j.id)}
                  aria-pressed={j.id === head}
                >
                  {j.headShort}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="me-field">
          <fieldset>
            <legend>{t("المادة", "Material")}</legend>
            <div className="me-seg me-seg--3">
              {jarMaterials.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={m.id === material ? "is-active" : ""}
                  onClick={() => setMaterial(m.id)}
                  aria-pressed={m.id === material}
                >
                  {m.name}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="me-field">
          <fieldset>
            <legend>{t("لون الزخارف والنقوش", "Decoration & Inscription Color")}</legend>
            <div className="me-swatches">
              {ACCENTS.map((a) => {
                const label = isEn ? a.nEn : a.nAr;
                return (
                  <button
                    key={a.c}
                    type="button"
                    title={label}
                    aria-label={label}
                    aria-pressed={a.c === accent}
                    className={a.c === accent ? "is-active" : ""}
                    style={{ background: a.c }}
                    onClick={() => setAccent(a.c)}
                  />
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="me-field">
          <label htmlFor="me-owner">{t("اسمك على الخرطوشة", "Your Name on the Cartouche")}</label>
          <input
            id="me-owner"
            className="me-input"
            value={owner}
            maxLength={14}
            placeholder={t("مثال: سارة", "e.g., Sarah")}
            onChange={(e) => setOwner(e.target.value)}
          />
        </div>

        <div className="me-actions" style={{ marginTop: 0 }}>
          <button type="button" className="me-btn" onClick={save}>
            {state.jarDesign ? t("تحديث تصميمي", "Update My Design") : t("احفظ تصميمي", "Save My Design")}
          </button>
        </div>
        {(savedFlash || state.jarDesign) && (
          <p className="me-feedback ok" role="status">
            {savedFlash
              ? t(
                  "حُفظ تصميمك! سيبقى محفوظًا عند عودتك إلى الصفحة.",
                  "Your design is saved! It will stay saved whenever you return."
                )
              : t(
                  "لديك تصميم محفوظ، ويمكنك تعديله في أي وقت.",
                  "You have a saved design—you can update it anytime."
                )}
          </p>
        )}
      </div>
    </Reveal>
  );
}
