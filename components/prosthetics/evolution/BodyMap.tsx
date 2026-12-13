"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { Reveal } from "../../museum-education/ui/Reveal";

type Z = "hand" | "forearm" | "upper" | "thigh" | "shin" | "toe";

type ZoneItem = {
  readonly id: Z;
  readonly title: string;
  readonly level: string;
  readonly note: string;
};

const ZONES_AR: readonly ZoneItem[] = [
  { id: "hand", title: "طرف جزئي لليد", level: "فقدان أصابع أو جزء من الكف", note: "أصابع صناعية قد تتحرك بحركة المعصم نفسه." },
  { id: "forearm", title: "طرف تحت المرفق", level: "بتر أسفل المرفق", note: "يحتفظ صاحبه بالمرفق، فيسهل التحكم في اليد الصناعية." },
  { id: "upper", title: "طرف فوق المرفق", level: "بتر أعلى المرفق", note: "يحتاج إلى مرفق صناعي إضافة إلى اليد." },
  { id: "thigh", title: "طرف فوق الركبة", level: "بتر في الفخذ", note: "يحتاج إلى ركبة صناعية تتحكم في الانثناء." },
  { id: "shin", title: "طرف تحت الركبة", level: "بتر أسفل الركبة", note: "الركبة الطبيعية باقية، فيكون المشي أسهل وأسرع تعلمًا." },
  { id: "toe", title: "طرف جزئي للقدم", level: "فقدان إصبع أو جزء من القدم", note: "مثل إصبع القاهرة الذي صنعه المصري القديم قبل نحو 3000 عام." },
];

const ZONES_EN: readonly ZoneItem[] = [
  { id: "hand", title: "Partial Hand", level: "Loss of fingers or part of the palm", note: "Prosthetic fingers can sometimes move using the motion of the wrist itself." },
  { id: "forearm", title: "Below-Elbow", level: "Amputation below the elbow", note: "Keeping the natural elbow makes controlling the prosthetic hand much easier." },
  { id: "upper", title: "Above-Elbow", level: "Amputation above the elbow", note: "Requires an artificial elbow joint in addition to the prosthetic hand." },
  { id: "thigh", title: "Above-Knee", level: "Amputation through the thigh", note: "Requires a prosthetic knee unit to control bending and stability." },
  { id: "shin", title: "Below-Knee", level: "Amputation below the knee", note: "With the natural knee intact, walking is easier and faster to learn." },
  { id: "toe", title: "Partial Foot", level: "Loss of a toe or part of the foot", note: "Like the Cairo Toe crafted in ancient Egypt nearly 3,000 years ago." },
];

/** Tap a body region to see which kind of prosthesis replaces it (the file's definition, made visual). */
export function BodyMap() {
  const { isEn, t } = useMeLocale();
  const zones = isEn ? ZONES_EN : ZONES_AR;
  const [z, setZ] = useState<Z>("shin");
  const zone = zones.find((x) => x.id === z)!;
  const cls = (id: Z) => `pr-zone${z === id ? " is-active" : ""}`;
  const pick = (id: Z) => ({
    onClick: () => setZ(id),
    role: "button",
    tabIndex: 0,
    "aria-label": zones.find((x) => x.id === id)!.title,
    onKeyDown: (e: React.KeyboardEvent) => (e.key === "Enter" || e.key === " ") && setZ(id),
  });

  return (
    <div className="pr-define">
      <Reveal className="pr-define__copy">
        <p className="me-eyebrow">
          <span className="me-eyebrow__idx">01</span>
          {t("التعريف", "Definition")}
        </p>
        <h2 className="me-h2">{t("ما الطرف الصناعي؟", "What Is a Prosthesis?")}</h2>
        <p className="me-lead">
          {t(
            "الأطراف الصناعية أعضاء صناعية تُستخدم بديلًا عن الأعضاء المفقودة مثل الأيدي والأرجل. ويُحدد نوع الطرف المستخدم وفقًا لمكان البتر وطبيعة الجزء المفقود من الطرف.",
            "Prostheses are artificial limbs used to replace missing body parts such as hands, arms, legs, or feet. The type of prosthesis is chosen according to the level of limb loss and the missing anatomy."
          )}
        </p>
        <div className="pr-zone-card me-fade-swap" key={z} aria-live="polite">
          <small>{zone.level}</small>
          <h3 className="me-h3">{zone.title}</h3>
          <p>{zone.note}</p>
        </div>
        <div className="pr-zone-chips">
          {zones.map((x) => (
            <button key={x.id} type="button" className={z === x.id ? "is-active" : ""} onClick={() => setZ(x.id)}>
              {x.title}
            </button>
          ))}
        </div>
      </Reveal>

      <Reveal className="pr-define__fig" delay={150}>
        <svg viewBox="0 0 300 520" role="img" aria-label={t("مخطط لجسم الإنسان: اختر منطقة لترى نوع الطرف المناسب", "Human body diagram: select a region to see the matching prosthesis")}>
          <defs>
            <linearGradient id="pr-body" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#1d1a14" />
              <stop offset="1" stopColor="#0f0e0b" />
            </linearGradient>
          </defs>
          <g fill="url(#pr-body)" stroke="#C5A06A" strokeOpacity=".45" strokeWidth="1.5">
            <circle cx="150" cy="52" r="32" />
            <path d="M112 92h76l26 12 14 80-18 4-14-60v92l6 110-30 0-8-100-8 100h-30l6-110v-92l-14 60-18-4 14-80z" />
          </g>
          {/* zones */}
          <g className={cls("upper")} {...pick("upper")}>
            <path d="M214 104l10 56 -18 6 -10-48z" />
            <path d="M86 104l-10 56 18 6 10-48z" />
          </g>
          <g className={cls("forearm")} {...pick("forearm")}>
            <path d="M206 168l18-6 12 66-18 4z" />
          </g>
          <g className={cls("hand")} {...pick("hand")}>
            <path d="M218 234l18-4 8 30c2 10-10 16-16 8z" />
          </g>
          <g className={cls("thigh")} {...pick("thigh")}>
            <path d="M120 252h28l-4 88h-26z" />
          </g>
          <g className={cls("shin")} {...pick("shin")}>
            <path d="M156 342h26l-4 108h-22z" />
          </g>
          <g className={cls("toe")} {...pick("toe")}>
            <path d="M154 454h26l14 22h-44z" />
          </g>
          <g fill="none" stroke="#C5A06A" strokeOpacity=".35">
            <path d="M118 340h28M118 450h26M154 340h28" strokeDasharray="3 4" />
          </g>
        </svg>
        <p className="pr-hint">{t("اضغط على أي منطقة في الجسم", "Tap any region on the body")}</p>
      </Reveal>
    </div>
  );
}
