"use client";

import { useEffect, useMemo, useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getCauses, getEras, getFacts } from "../data/eras";
import { ChapterTransition } from "../../museum-education/journey/ChapterTransition";
import { Particles } from "../../museum-education/ui/Particles";
import { Reveal } from "../../museum-education/ui/Reveal";
import { SectionHeader } from "../../museum-education/ui/SectionHeader";
import { P_CHAPTERS } from "../journey/routes";
import { TimeMachineScene } from "../Scenes3D";
import { CountUp } from "../ui/CountUp";
import { SectionRail } from "../ui/SectionRail";
import { BodyMap } from "./BodyMap";
import { OrderActivity } from "./OrderActivity";
import { SortActivity } from "./SortActivity";
import { TimeMachine } from "./TimeMachine";

function CauseIcon({ name }: { name: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden>
      {name === "bolt" && <path {...p} d="M18 3L7 18h8l-2 11 12-16h-8z" />}
      {name === "pulse" && <path {...p} d="M3 17h6l3-8 5 15 3-9h9" />}
      {name === "shield" && <path {...p} d="M16 3l11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7z" />}
      {name === "seed" && (
        <g {...p}>
          <path d="M16 29V15" />
          <path d="M16 15c0-6 5-10 11-10 0 6-5 10-11 10zM16 19c0-5-4-8-9-8 0 5 4 8 9 8z" />
        </g>
      )}
    </svg>
  );
}

/** Hero picture: the time machine playing through the eras on its own. */
function HeroMachine() {
  const { locale } = useMeLocale();
  const eras = getEras(locale);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % eras.length), 3200);
    return () => clearInterval(t);
  }, [eras.length]);
  const e = eras[i];
  return (
    <div className="pr-hero-machine">
      <TimeMachineScene era={e.id} />
      <div className="pr-hero-machine__label" key={e.id}>
        <small>{e.year}</small>
        <b>{e.title}</b>
      </div>
    </div>
  );
}

export function EvolutionPage() {
  const { locale, isEn, t, arrowNext } = useMeLocale();
  const causes = getCauses(locale);
  const facts = getFacts(locale);

  const rail = useMemo(
    () => [
      { id: "define", label: isEn ? "Definition" : "التعريف" },
      { id: "causes", label: isEn ? "Causes" : "الأسباب" },
      { id: "timeline", label: isEn ? "Time Machine" : "آلة الزمن" },
      { id: "facts", label: isEn ? "Facts" : "حقائق" },
      { id: "sort", label: isEn ? "Past & Present" : "قديمًا وحديثًا" },
      { id: "order", label: isEn ? "Timeline" : "خط الزمن" },
    ],
    [isEn]
  );

  return (
    <>
      <SectionRail items={rail} />

      {/* Hero */}
      <section className="me-hero pr-hero">
        <Particles density={60} />
        <div className="me-hero__grid">
          <Reveal className="me-hero__copy">
            <span className="me-hero__kicker">
              <i /> {t("الفصل الأول · نشاط تعليمي لطلاب المرحلة الإعدادية", "Chapter 1 · Interactive Museum & STEM Activity")}
            </span>
            <h1 className="me-h1">{t("مراحل التحول", "Stages of Evolution")}</h1>
            <p className="pr-hero__sub">{t("رحلة الإبداع في الأطراف الصناعية", "The Journey of Prosthetic Innovation")}</p>
            <p className="me-lead">
              {t(
                "من إصبع خشبي صنعه حرفي مصري قبل نحو 3000 عام، إلى ركبة ذكية تفكر مع كل خطوة. اركب آلة الزمن وشاهد كيف تحوّل الطرف الصناعي من قطعة خشب إلى تقنية تغيّر حياة الملايين.",
                "From a wooden toe crafted in ancient Egypt nearly 3,000 years ago to a smart knee that thinks with every step. Board the time machine and see how prostheses evolved from carved wood into life-changing technology."
              )}
            </p>
            <div className="me-hero__actions">
              <a href="#timeline" className="me-btn">
                {t("شغّل آلة الزمن", "Launch Time Machine")}
              </a>
              <a href="#define" className="me-btn me-btn--ghost">
                {t("ما الطرف الصناعي؟", "What Is a Prosthesis?")}
              </a>
            </div>
            <div className="me-hero__stats">
              <div>
                <b>
                  <CountUp value="3000" />
                </b>
                <span>{t("عام من الابتكار", "Years of innovation")}</span>
              </div>
              <div>
                <b>7</b>
                <span>{t("محطات تحوّل", "Evolution milestones")}</span>
              </div>
              <div>
                <b>3</b>
                <span>{t("أنشطة تفاعلية", "Interactive activities")}</span>
              </div>
            </div>
          </Reveal>
          <Reveal className="me-hero__art" delay={200}>
            <div className="me-hero__halo" />
            <HeroMachine />
          </Reveal>
        </div>
        <a href="#define" className="me-hero__scroll">
          {t("اكتشف", "Explore")} <i />
        </a>
      </section>

      {/* 1 — Definition */}
      <section className="me-section" id="define">
        <div className="me-wrap">
          <BodyMap />
        </div>
      </section>

      {/* 2 — Causes */}
      <section className="me-section me-band" id="causes">
        <div className="me-wrap">
          <SectionHeader
            index="02"
            eyebrow={t("لماذا نحتاجها؟", "Why Do We Need Them?")}
            title={t("لماذا يفقد الإنسان أحد أطرافه؟", "Why Do People Lose a Limb?")}
            lead={t(
              "منذ القدم كان تعويض الأطراف المفقودة حاجة إنسانية، فقد يفقد الإنسان طرفه بسبب الأمراض أو الإصابات الحادة أو الحروب.",
              "Replacing lost limbs has been a human need since antiquity—caused by medical conditions, severe injuries, wars, or congenital differences."
            )}
          />
          <div className="me-cards">
            {causes.map((c, i) => (
              <Reveal key={c.icon} delay={i * 90}>
                <article className="me-card">
                  <span className="me-card__icon">
                    <CauseIcon name={c.icon} />
                  </span>
                  <h3 className="me-h3">{c.t}</h3>
                  <p>{c.b}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3 — Time machine */}
      <section className="me-section" id="timeline">
        <div className="me-wrap">
          <SectionHeader
            index="03"
            eyebrow={t("آلة الزمن", "Time Machine")}
            title={t("سبع محطات غيّرت تاريخ الأطراف الصناعية", "Seven Milestones That Shaped Prosthetics History")}
            lead={t(
              "انتقل بين المحطات، أو اضغط «تشغيل الرحلة» لتشاهد القطعة تتحول أمامك. زر المحطات السبع كلها لتكمل النشاط الأول.",
              'Step through each station, or press "Play Journey" to watch the artifact morph before you. Visit all 7 stations to complete the first activity.'
            )}
          />
          <TimeMachine />
        </div>
      </section>

      {/* 4 — Facts */}
      <section className="me-section me-band" id="facts">
        <div className="me-wrap">
          <SectionHeader index="04" eyebrow={t("هل تعلم؟", "Did You Know?")} title={t("أرقام من رحلة التحول", "Numbers from the Journey")} />
          <div className="me-facts">
            {facts.map((f, i) => (
              <Reveal key={i} delay={i * 80}>
                <div className="me-fact">
                  <div className="me-fact__k">
                    <CountUp value={f.k} />
                    {f.unit && <small>{f.unit}</small>}
                  </div>
                  <p>{f.t}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5 — Sort activity */}
      <section className="me-section" id="sort">
        <div className="me-wrap">
          <SectionHeader index="05" eyebrow={t("اختبر نفسك", "Test Yourself")} title={t("الأطراف الصناعية قديمًا وحديثًا", "Prostheses: Past vs. Present")} center />
          <SortActivity />
        </div>
      </section>

      {/* 6 — Order activity */}
      <section className="me-section me-band" id="order">
        <div className="me-wrap">
          <SectionHeader index="06" eyebrow={t("تحدّي الذاكرة", "Memory Challenge")} title={t("هل تتذكر خط الزمن؟", "Can You Recall the Timeline?")} center />
          <OrderActivity />
        </div>
      </section>

      <ChapterTransition
        eyebrow={t("نهاية الفصل الأول", "End of Chapter 1")}
        title={t("عرفت كيف تحوّل الطرف الصناعي... حان وقت دخول المختبر!", "You've seen how prostheses evolved—now step into the Lab!")}
        text={t(
          "بعد أن شاهدت رحلة الأطراف عبر 3000 عام، ادخل مختبر الحركة لتعرف كيف تعمل من الداخل، وحرّك يدًا بيونية، وصمّم طرفك الخاص.",
          "After exploring 3,000 years of prosthetic history, enter the Motion Lab to see how limbs work inside, control a bionic hand, and design your own."
        )}
        href={P_CHAPTERS[1].href}
        label={`${t("ادخل مختبر الحركة", "Enter the Motion Lab")} ${arrowNext}`}
      />
    </>
  );
}
