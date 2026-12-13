"use client";

import { useMemo, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getMuseumRoles, getMuseums, getTypes } from "../data/lab";
import { ChapterTransition } from "../../museum-education/journey/ChapterTransition";
import { Particles } from "../../museum-education/ui/Particles";
import { Reveal } from "../../museum-education/ui/Reveal";
import { SectionHeader } from "../../museum-education/ui/SectionHeader";
import { ProstheticsCompletion } from "../journey/ProstheticsCompletion";
import { P_CHAPTERS } from "../journey/routes";
import { SectionRail } from "../ui/SectionRail";
import { Anatomy } from "./Anatomy";
import { LimbDesigner } from "./LimbDesigner";
import { MathLab } from "./MathLab";
import { Mechanisms } from "./Mechanisms";
import { MyoLab } from "./MyoLab";
import { Quiz } from "./Quiz";
import { TerrainLab } from "./TerrainLab";

const VALUES_AR = [
  { t: "انظر إلى الشخص لا إلى الطرف", b: "الطرف الصناعي أداة مثل النظارة، وصاحبه هو المهم بأحلامه وهواياته." },
  { t: "اسأل قبل أن تساعد", b: "قل: «هل تحتاج مساعدة؟» واحترم الإجابة، فكثيرون يفضلون الاعتماد على أنفسهم." },
  { t: "تكلّم معه مباشرة", b: "وجّه حديثك إلى الشخص نفسه، لا إلى مرافقه، وتجنب التحديق." },
  { t: "كن صاحب حل", b: "شجّع مدرستك ومجتمعك على المنحدرات والمصاعد والأماكن التي يصل إليها الجميع." },
];

const VALUES_EN = [
  { t: "See the Person, Not the Limb", b: "A prosthesis is a tool—just like eyeglasses. What matters most is the person, their dreams, and their passions." },
  { t: "Ask Before Helping", b: 'Say "Would you like a hand?" and respect the answer—many people prefer doing things independently.' },
  { t: "Speak Directly to Them", b: "Address the person directly rather than their companion, and avoid staring." },
  { t: "Be a Problem Solver", b: "Encourage your school and community to build ramps, elevators, and spaces accessible to everyone." },
];

export function LabPage() {
  const { locale, isEn, t, arrowPrev } = useMeLocale();
  const [group, setGroup] = useState<"upper" | "lower">("upper");
  const types = getTypes(locale);
  const museums = getMuseums(locale);
  const museumRoles = getMuseumRoles(locale);
  const values = isEn ? VALUES_EN : VALUES_AR;

  const rail = useMemo(
    () => [
      { id: "types", label: isEn ? "Types" : "الأنواع" },
      { id: "anatomy", label: isEn ? "Anatomy" : "التشريح" },
      { id: "science", label: isEn ? "Science" : "العلوم" },
      { id: "math", label: isEn ? "Math" : "الرياضيات" },
      { id: "terrain", label: isEn ? "Geography" : "الجغرافيا" },
      { id: "values", label: isEn ? "Values" : "القيم" },
      { id: "museums", label: isEn ? "Museums" : "المتاحف" },
      { id: "design", label: isEn ? "Design" : "صمّم" },
      { id: "quiz", label: isEn ? "Quiz" : "الاختبار" },
    ],
    [isEn]
  );

  return (
    <>
      <SectionRail items={rail} />

      {/* Hero: live bionic hand */}
      <section className="me-hero pr-hero pr-hero--lab">
        <Particles density={50} />
        <div className="pr-hero-lab">
          <Reveal className="pr-hero-lab__copy">
            <span className="me-hero__kicker">
              <i /> {t("الفصل الثاني · مختبر الحركة", "Chapter 2 · Motion Lab")}
            </span>
            <h1 className="me-h1">{t("كيف يتحرك الطرف الصناعي؟", "How Does a Prosthesis Move?")}</h1>
            <p className="me-lead">
              {t(
                "ادخل المختبر وحرّك يدًا بيونية بإشارة عضلتك، وفكّ ساقًا ذكية إلى أجزائها، وجرّب العلوم والرياضيات والجغرافيا التي يحتاجها مهندس الأطراف.",
                "Step into the lab to drive a bionic hand with your muscle signal, explode a smart leg into its components, and explore the science, math, and geography every prosthetics engineer uses."
              )}
            </p>
          </Reveal>
          <MyoLab />
        </div>
      </section>

      {/* Types */}
      <section className="me-section me-band" id="types">
        <div className="me-wrap">
          <SectionHeader
            index="01"
            eyebrow={t("التصنيف", "Classification")}
            title={t("أنواع الأطراف الصناعية", "Types of Prostheses")}
            lead={t(
              "تختلف الأطراف حسب مكان البتر وطريقة الحركة: أطراف علوية للذراع واليد، وسفلية للساق والقدم.",
              "Prostheses vary by level of limb loss and mechanism: upper-limb designs for arms and hands, and lower-limb designs for legs and feet."
            )}
          />
          <div className="pr-tabs pr-tabs--center" role="tablist">
            <button role="tab" aria-selected={group === "upper"} className={group === "upper" ? "is-active" : ""} onClick={() => setGroup("upper")}>
              {t("أطراف علوية", "Upper Limbs")}
            </button>
            <button role="tab" aria-selected={group === "lower"} className={group === "lower" ? "is-active" : ""} onClick={() => setGroup("lower")}>
              {t("أطراف سفلية", "Lower Limbs")}
            </button>
          </div>
          <div className="pr-types me-fade-swap" key={group}>
            {types
              .filter((item) => item.group === group)
              .map((item, i) => (
                <article key={item.id} className="me-card pr-type" style={{ animationDelay: `${i * 80}ms` }}>
                  <span className="me-tag me-tag--teal">{item.how}</span>
                  <h3 className="me-h3" style={{ marginTop: 14 }}>
                    {item.title}
                  </h3>
                  <p>{item.body}</p>
                </article>
              ))}
          </div>
        </div>
      </section>

      {/* Anatomy */}
      <section className="me-section" id="anatomy">
        <div className="me-wrap">
          <SectionHeader
            index="02"
            eyebrow={t("من الداخل", "Inside the Limb")}
            title={t("تشريح الساق الذكية", "Anatomy of a Smart Leg")}
            lead={t(
              "حرّك المؤشر لتفكّ الطرف إلى أجزائه الخمسة، ثم اضغط على أي جزء لتعرف وظيفته ومادته.",
              "Drag the slider to separate the limb into its five components, then tap any part to inspect its role and material."
            )}
          />
          <Anatomy />
        </div>
      </section>

      {/* Science */}
      <section className="me-section me-band" id="science">
        <div className="me-wrap">
          <SectionHeader
            index="03"
            eyebrow={t("العلوم", "Science")}
            title={t("ثلاث طرق لتحريك الطرف", "Three Ways to Power a Prosthesis")}
            lead={t(
              "الكابل يستخدم قوة الجسم، والهيدروليكا تستخدم ضغط السوائل، والإلكترونيات تستخدم إشارة العضلة. جرّب كل طريقة بنفسك.",
              "Cables harness body strength, hydraulics use fluid pressure, and electronics read muscle signals. Try each mechanism yourself."
            )}
          />
          <Mechanisms />
        </div>
      </section>

      {/* Maths */}
      <section className="me-section" id="math">
        <div className="me-wrap">
          <SectionHeader
            index="04"
            eyebrow={t("الرياضيات", "Mathematics")}
            title={t("القياس قبل التصنيع", "Measure Before You Build")}
            lead={t(
              "يحسب مهندس الأطراف الأطوال والزوايا قبل أن يصنع الطرف. جرّب أن تحسب بنفسك.",
              "Prosthetics engineers calculate lengths and joint angles before crafting a limb. Try calculating them yourself."
            )}
          />
          <MathLab />
        </div>
      </section>

      {/* Geography */}
      <section className="me-section me-band" id="terrain">
        <div className="me-wrap">
          <SectionHeader index="05" eyebrow={t("الجغرافيا", "Geography")} title={t("الطرف المناسب للمكان المناسب", "The Right Limb for the Right Terrain")} center />
          <TerrainLab />
        </div>
      </section>

      {/* Values */}
      <section className="me-section" id="values">
        <div className="me-wrap">
          <SectionHeader
            index="06"
            eyebrow={t("القيم الإنسانية", "Human Values")}
            title={t("أكثر من مجرد جهاز", "More Than a Device")}
            lead={t(
              "الطرف الصناعي يعيد الحركة، لكن تعاطفنا وتفهّمنا هما ما يعيد الثقة. هكذا نتعامل باحترام مع مستخدمي الأطراف الصناعية.",
              "A prosthesis restores movement, but empathy and understanding restore confidence. Here is how to interact respectfully with prosthesis users."
            )}
          />
          <div className="me-cards">
            {values.map((v, i) => (
              <Reveal key={i} delay={i * 80}>
                <article className="me-card">
                  <span className="pr-value-n">{i + 1}</span>
                  <h3 className="me-h3">{v.t}</h3>
                  <p>{v.b}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Museums */}
      <section className="me-section me-band" id="museums">
        <div className="me-wrap">
          <SectionHeader
            index="07"
            eyebrow={t("المتحف ليس مخزنًا", "More Than a Storage Room")}
            title={t("لماذا تحفظ المتاحف الأطراف الصناعية؟", "Why Do Museums Preserve Prostheses?")}
            lead={t(
              "المتحف لا يجمع الآثار فقط، بل يحفظ قصة الإنسان ويدرسها ويرويها. القطع التي شاهدتها في الفصل الأول تعيش اليوم في متاحف حول العالم.",
              "Museums do more than collect relics—they preserve, study, and share the human story. The artifacts you saw in Chapter 1 live in museums around the world today."
            )}
          />
          <div className="pr-museums">
            {museums.map((m, i) => (
              <Reveal key={i} delay={i * 90}>
                <article className="pr-museum">
                  <svg viewBox="0 0 64 48" aria-hidden>
                    <path d="M4 18L32 4l28 14z M8 20h48 M8 42h48 M4 46h56" fill="none" stroke="currentColor" strokeWidth="2" />
                    {[14, 26, 38, 50].map((x) => (
                      <path key={x} d={`M${x} 22v18`} stroke="currentColor" strokeWidth="3" />
                    ))}
                  </svg>
                  <h3 className="me-h3">{m.name}</h3>
                  <p className="pr-museum__what">{m.what}</p>
                  <small>{m.city}</small>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="pr-roles">
            {museumRoles.map((r, i) => (
              <Reveal key={i} delay={i * 70}>
                <div className="pr-role">
                  <b>{r.t}</b>
                  <p>{r.b}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Designer */}
      <section className="me-section" id="design">
        <div className="me-wrap">
          <SectionHeader index="08" eyebrow={t("دورك الآن", "Your Turn")} title={t("ورشة المهندس الصغير", "Young Engineer's Workshop")} center />
          <LimbDesigner />
        </div>
      </section>

      {/* Quiz */}
      <section className="me-section me-band" id="quiz">
        <div className="me-wrap">
          <SectionHeader index="09" eyebrow={t("المحطة الأخيرة", "Final Station")} title={t("اختبار المعرفة", "Knowledge Quiz")} center />
          <Quiz />
        </div>
      </section>

      <ChapterTransition
        variant="prev"
        eyebrow={t("هل تريد المراجعة؟", "Want to Review?")}
        title={t("عُد إلى الفصل الأول: رحلة التحول", "Return to Chapter 1: Journey of Evolution")}
        text={t("تقدّمك في كل الأنشطة محفوظ، ويمكنك التنقل بين الفصلين متى شئت.", "Your progress across all activities is saved, and you can switch between chapters anytime.")}
        href={P_CHAPTERS[0].href}
        label={`${arrowPrev} ${t("الفصل السابق: رحلة التحول", "Previous Chapter: Journey of Evolution")}`}
      />
      <ProstheticsCompletion />
    </>
  );
}
