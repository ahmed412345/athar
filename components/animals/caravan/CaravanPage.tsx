"use client";

import { useMemo } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { ChapterTransition } from "../../museum-education/journey/ChapterTransition";
import { Particles } from "../../museum-education/ui/Particles";
import { Reveal } from "../../museum-education/ui/Reveal";
import { SectionHeader } from "../../museum-education/ui/SectionHeader";
import { SectionRail } from "../../prosthetics/ui/SectionRail";
import { AnimalsCompletion } from "../journey/AnimalsCompletion";
import { A_CHAPTERS } from "../journey/routes";
import { Caravan } from "./Caravan";
import { ClayWorkshop } from "./ClayWorkshop";
import { CloseLook } from "./CloseLook";
import { DesertScience } from "./DesertScience";
import { Language } from "./Language";
import { LoadCamel } from "./LoadCamel";
import { Quiz } from "./Quiz";

const RAIL_AR = [
  { id: "look", label: "تأمّل المقتني" },
  { id: "load", label: "حمّل الجمل" },
  { id: "route", label: "طريق القافلة" },
  { id: "science", label: "العلوم" },
  { id: "language", label: "اللغة" },
  { id: "workshop", label: "ورشة الفخار" },
  { id: "quiz", label: "الاختبار" },
];

const RAIL_EN = [
  { id: "look", label: "Close Look" },
  { id: "load", label: "Load the Camel" },
  { id: "route", label: "Caravan Route" },
  { id: "science", label: "Science" },
  { id: "language", label: "Language" },
  { id: "workshop", label: "Clay Workshop" },
  { id: "quiz", label: "Quiz" },
];

export function CaravanPage() {
  const { isEn, arrowPrev, t } = useMeLocale();
  const rail = useMemo(() => (isEn ? RAIL_EN : RAIL_AR), [isEn]);

  return (
    <>
      <SectionRail items={rail} />

      <section className="me-hero an-hero2" id="look">
        <Particles density={40} />
        <div className="me-wrap">
          <Reveal className="an-hero2__copy">
            <span className="me-hero__kicker">
              <i /> {t("الفصل الثاني · المقتنى المختار", "Chapter 2 · Featured Artifact")}
            </span>
            <h1 className="me-h1">{t("جمل القافلة", "The Caravan Camel")}</h1>
            <p className="me-lead">
              {t(
                "تمثال صغير من الفخار لا يتجاوز طوله كف اليد، صنعه فنان في مصر الرومانية لجمل يحمل أربع جرار. اقترب منه، ودوّره، وأجب عن أسئلة المشاهدة كما يفعل المربي المتحفي مع طلابه.",
                "A small terracotta figurine no bigger than the palm of your hand, crafted in Roman Egypt, showing a camel carrying four transport jars. Look closely, rotate it, and answer the observation questions just as a museum educator guides students."
              )}
            </p>
          </Reveal>
          <CloseLook />
          <p className="pr-note an-correction">
            {t(
              "تصحيح علمي: ورد في ملف النشاط أن التمثال يعود إلى ما قبل الميلاد، والصحيح وفق بطاقة متحف المتروبوليتان أنه من أواخر القرن الثاني إلى أوائل القرن الثالث الميلادي.",
              "Scholarly Note: The original activity sheet dated this figurine to BCE, whereas The Metropolitan Museum of Art's catalog confirms it dates to the late 2nd–early 3rd century CE."
            )}
          </p>
        </div>
      </section>

      <section className="me-section me-band" id="load">
        <div className="me-wrap">
          <SectionHeader
            index="01"
            eyebrow={t("الرياضيات", "Mathematics")}
            title={t("ماذا يحمل الجمل؟", "What Does the Camel Carry?")}
            lead={t(
              "جرار التمثال كانت تحمل النبيذ والزيت، وكانت القوافل تنقل أيضًا التوابل والبخور القادمة من الشرق. جرّب أن تكون تاجرًا يجهّز جمله.",
              "The figurine's jars carried wine and olive oil, while desert caravans also transported spices and incense from the East. Step into a merchant's shoes and pack your camel."
            )}
          />
          <LoadCamel />
        </div>
      </section>

      <section className="me-section" id="route">
        <div className="me-wrap">
          <SectionHeader
            index="02"
            eyebrow={t("التاريخ والجغرافيا", "History & Geography")}
            title={t("طريق القافلة", "The Caravan Route")}
            lead={t(
              "في العصر الروماني كانت السفن القادمة من الهند تصل إلى موانئ البحر الأحمر، ثم تعبر الجمال الصحراء الشرقية إلى قفط على النيل، ومنها تبحر البضائع إلى الإسكندرية.",
              "In Roman times, ships from India docked at Red Sea ports; camel caravans then crossed the Eastern Desert to Coptos on the Nile, where cargo sailed north to Alexandria."
            )}
          />
          <Caravan />
        </div>
      </section>

      <section className="me-section me-band" id="science">
        <div className="me-wrap">
          <SectionHeader
            index="03"
            eyebrow={t("العلوم", "Science")}
            title={t("سفينة الصحراء", "Ship of the Desert")}
            lead={t(
              "لماذا اختار التجار الجمل دون غيره لعبور الصحراء؟ الإجابة في جسمه.",
              "Why did ancient merchants rely on the camel above all other animals to cross the desert? The answer lies in its anatomy."
            )}
          />
          <DesertScience />
        </div>
      </section>

      <section className="me-section" id="language">
        <div className="me-wrap">
          <SectionHeader
            index="04"
            eyebrow={t("اللغة والدراسات الإنسانية", "Language & Humanities")}
            title={t("الجمل في لغتنا وثقافتنا", "The Camel in Arabic Language & Culture")}
            lead={t(
              "اقلب البطاقات لتعرف معنى كل كلمة، ثم اكتشف أسماء الإبل والأمثال والآيات التي ذكرتها.",
              "Flip each card to discover the meaning of key Arabic camel terms, then explore traditional camel names, a classic proverb, and Quranic verses."
            )}
          />
          <Language />
        </div>
      </section>

      <section className="me-section me-band" id="workshop">
        <div className="me-wrap">
          <SectionHeader
            index="05"
            eyebrow={t("الفن", "Art")}
            title={t("ورشة الفخار", "Terracotta Workshop")}
            center
          />
          <ClayWorkshop />
        </div>
      </section>

      <section className="me-section" id="quiz">
        <div className="me-wrap">
          <SectionHeader
            index="06"
            eyebrow={t("المحطة الأخيرة", "Final Stop")}
            title={t("اختبار المواد الدراسية", "Cross-Curricular Quiz")}
            center
          />
          <Quiz />
        </div>
      </section>

      <ChapterTransition
        variant="prev"
        eyebrow={t("هل تريد المراجعة؟", "Want to Review?")}
        title={t("عُد إلى الفصل الأول: حيوانات تعمل", "Return to Chapter 1: Working Animals")}
        text={t(
          "تقدّمك محفوظ، ويمكنك التنقل بين الفصلين متى شئت.",
          "Your progress is saved, and you can switch between both chapters anytime."
        )}
        href={A_CHAPTERS[0].href}
        label={`${arrowPrev} ${t("الفصل السابق: حيوانات تعمل", "Previous Chapter: Working Animals")}`}
      />
      <AnimalsCompletion />
    </>
  );
}
