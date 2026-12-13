"use client";

import { useMemo, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { ChapterTransition } from "../../museum-education/journey/ChapterTransition";
import { Particles } from "../../museum-education/ui/Particles";
import { Reveal } from "../../museum-education/ui/Reveal";
import { SectionHeader } from "../../museum-education/ui/SectionHeader";
import { SectionRail } from "../../prosthetics/ui/SectionRail";
import { A_CHAPTERS } from "../journey/routes";
import { HabitatSort } from "./HabitatSort";
import { JobsMatch } from "./JobsMatch";
import { WorkHero } from "./WorkHero";

const RAIL_AR = [
  { id: "objects", label: "التعلم بالمقتنيات" },
  { id: "jobs", label: "الأعمال" },
  { id: "habitats", label: "البيئات" },
];

const RAIL_EN = [
  { id: "objects", label: "Object Learning" },
  { id: "jobs", label: "Jobs" },
  { id: "habitats", label: "Habitats" },
];

const CRITERIA_AR = [
  { t: "حالة حفظ جيدة", b: "مقتني سليم ومتين يمكن تداوله ودراسته بأمان." },
  { t: "تفاصيل واضحة", b: "تظهر فيه التفاصيل التي توصل الفكرة بسهولة إلى الزائر." },
  { t: "يعبّر ببساطة", b: "يحكي الهدف التعليمي دون شرح طويل، مثل جمل يحمل جرار التجارة." },
  { t: "أكثر من نسخة", b: "يُفضّل وجود مقتنيات متشابهة للتبديل بينها إذا تكرر النشاط مع فصول كثيرة." },
];

const CRITERIA_EN = [
  { t: "Good Preservation", b: "An intact, sturdy object that can be handled and studied safely." },
  { t: "Clear Details", b: "Features clear details that communicate the core idea effortlessly to visitors." },
  { t: "Speaks Simply", b: "Conveys the learning goal without lengthy explanation—like a camel carrying trade jars." },
  { t: "Multiple Examples", b: "Ideally has similar counterparts to rotate when the activity is repeated with many classes." },
];

/** Where the activity happens: in the museum (main) or at school with the «museum in a suitcase». */
function Venue() {
  const { t } = useMeLocale();
  const [v, setV] = useState<"museum" | "school">("museum");
  return (
    <Reveal className="me-panel an-venue">
      <div className="pr-tabs" role="tablist">
        <button role="tab" aria-selected={v === "museum"} className={v === "museum" ? "is-active" : ""} onClick={() => setV("museum")}>
          {t("في المتحف (أساسي)", "At the Museum (Primary)")}
        </button>
        <button role="tab" aria-selected={v === "school"} className={v === "school" ? "is-active" : ""} onClick={() => setV("school")}>
          {t("في المدرسة (محتمل)", "At School (Outreach)")}
        </button>
      </div>
      <div className="an-venue__body me-fade-swap" key={v}>
        <svg viewBox="0 0 260 180" aria-hidden className={`an-venue__art an-venue__art--${v}`}>
          {v === "museum" ? (
            <g fill="none" stroke="#C5A06A" strokeWidth="3" strokeLinejoin="round">
              <path d="M20 60L130 14l110 46z" />
              <path d="M30 64h200M30 160h200M20 170h220" />
              {[50, 90, 130, 170, 210].map((x) => (
                <path key={x} d={`M${x} 70v84`} strokeWidth="7" />
              ))}
              <rect x="105" y="110" width="50" height="40" stroke="#16A6A0" />
              <path d="M118 140c2-8 6-12 12-12s10 4 12 12" stroke="#E0BD86" />
            </g>
          ) : (
            <g fill="none" stroke="#C5A06A" strokeWidth="3" strokeLinejoin="round">
              <rect x="40" y="60" width="180" height="100" rx="12" />
              <path d="M100 60V44h60v16M40 100h180" />
              <rect x="116" y="92" width="28" height="16" rx="3" fill="#C5A06A" />
              <path className="an-suitcase-item" d="M70 130c4-10 10-14 18-14s14 4 18 14M150 120l10-20 10 20z" stroke="#16A6A0" />
            </g>
          )}
        </svg>
        <div>
          {v === "museum" ? (
            <>
              <h3 className="me-h3">{t("زيارة صالة العرض", "Gallery Visit")}</h3>
              <p className="pr-small">
                {t(
                  "يشاهد المتعلمون المقتني والنماذج المماثلة في سياق عرضها داخل صالة المتحف، ثم يُنفّذ النشاط في حجرة الأنشطة التعليمية.",
                  "Learners observe the artifact and related figurines in their museum gallery context, then carry out the hands-on activity in the education room."
                )}
              </p>
            </>
          ) : (
            <>
              <h3 className="me-h3">{t("«متحف الحقيبة»", '“Museum in a Suitcase”')}</h3>
              <p className="pr-small">
                {t(
                  "إذا تعذّر الحضور إلى المتحف، تنتقل حقيبة تحمل نماذج مقلّدة للمقتني إلى المدرسة، فيصل النشاط إلى عدد أكبر من الفصول.",
                  "When a museum visit isn't possible, a traveling suitcase with replica figurines comes to the classroom, bringing the activity to many more students."
                )}
              </p>
            </>
          )}
          <div className="an-venue__meta">
            <span className="me-tag">{t("المدة: 40 دقيقة", "Duration: 40 minutes")}</span>
            <span className="me-tag me-tag--teal">{t("المرحلة الابتدائية · 5–10 سنوات", "Primary Level · Ages 5–10")}</span>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export function WorkPage() {
  const { isEn, arrowNext, t } = useMeLocale();
  const rail = useMemo(() => (isEn ? RAIL_EN : RAIL_AR), [isEn]);
  const criteria = isEn ? CRITERIA_EN : CRITERIA_AR;

  return (
    <>
      <SectionRail items={rail} />

      <section className="me-hero gd-hero2">
        <Particles density={45} />
        <div className="pr-hero-lab">
          <Reveal className="pr-hero-lab__copy">
            <span className="me-hero__kicker">
              <i /> {t("الفصل الأول · نموذج للأنشطة التعليمية القائمة على المقتنيات", "Chapter 1 · Object-Based Museum Learning Model")}
            </span>
            <h1 className="me-h1">{t("حيوانات تعمل", "Working Animals")}</h1>
            <p className="pr-hero__sub">{t("الحيوانات في بيئة العمل بالعالم القديم", "Ancient Animals at Work")}</p>
            <p className="me-lead">
              {t(
                "قبل المحركات والسيارات، كانت الحيوانات تحرث الأرض وتنقل البضائع وتجر العربات. افتح فاترينة المتحف، ودوّر التماثيل الفخارية، وتعرّف على عمل كل حيوان.",
                "Before engines and automobiles, animals plowed the land, carried cargo, and pulled chariots. Open the museum vitrine, spin the terracotta figurines, and discover each animal's job."
              )}
            </p>
          </Reveal>
          <WorkHero />
        </div>
      </section>

      <section className="me-section me-band" id="objects">
        <div className="me-wrap">
          <SectionHeader
            index="01"
            eyebrow={t("التعلم بالمقتنيات", "Object-Based Learning")}
            title={t("كيف يختار المربي المتحفي المقتني؟", "How Does a Museum Educator Choose an Object?")}
            lead={t(
              "يقوم النشاط على مقتنيات ونماذج تصوّر الحيوانات في العالم القديم، ويُختار المقتني بما يناسب أهداف كل مرحلة تعليمية.",
              "This activity centers on artifacts and replicas depicting animals of the ancient world, selected to match the learning goals of each age group."
            )}
          />
          <div className="me-cards">
            {criteria.map((c, i) => (
              <Reveal key={c.t} delay={i * 80}>
                <article className="me-card">
                  <span className="pr-value-n">{i + 1}</span>
                  <h3 className="me-h3">{c.t}</h3>
                  <p>{c.b}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <div style={{ marginTop: 26 }}>
            <Venue />
          </div>
        </div>
      </section>

      <section className="me-section" id="jobs">
        <div className="me-wrap">
          <SectionHeader
            index="02"
            eyebrow={t("اختبر نفسك", "Test Yourself")}
            title={t("لكل حيوان عمل", "Every Animal Has a Job")}
            center
          />
          <JobsMatch />
        </div>
      </section>

      <section className="me-section me-band" id="habitats">
        <div className="me-wrap">
          <SectionHeader
            index="03"
            eyebrow={t("الجغرافيا", "Geography")}
            title={t("البيئة الصحراوية وبيئات أخرى", "The Desert and Other Habitats")}
            lead={t(
              "لكل بيئة مناخها وحيواناتها. قارن الصحراء الحارة الجافة بالريف الأخضر والمدينة والساحل، وتعرّف على الحيوانات التي تتكيف مع كل منها.",
              "Every environment has its own climate and animals. Compare the hot, dry desert with the green countryside, the city, and the coast, and see which animals thrive in each."
            )}
          />
          <HabitatSort />
        </div>
      </section>

      <ChapterTransition
        eyebrow={t("نهاية الفصل الأول", "End of Chapter 1")}
        title={t(
          "تعرفت على الحيوانات العاملة... حان وقت لقاء جمل القافلة!",
          "You've Met the Working Animals... Now Meet the Caravan Camel!"
        )}
        text={t(
          "في الفصل الثاني نتأمل تمثالًا فخاريًا صغيرًا لجمل يحمل أربع جرار، ونحمّله البضائع، ونقود قافلته عبر الصحراء، ثم تشكّل تمثالك الخاص.",
          "In Chapter 2, we take a close look at a small terracotta camel carrying four amphorae, load it with trade cargo, lead its caravan across the desert, and sculpt your own figurine."
        )}
        href={A_CHAPTERS[1].href}
        label={`${t("انطلق مع القافلة", "Set Out with the Caravan")} ${arrowNext}`}
      />
    </>
  );
}
