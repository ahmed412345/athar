"use client";

import { useState } from "react";
import { useMeLocale } from "@/components/museum-education/lib/i18n";
import { getCanopicData, type HeadKind } from "../data/canopic";
import { useMarkVisited } from "../journey/JourneyProvider";
import { ChapterTransition } from "../journey/ChapterTransition";
import { ChapterCompletion } from "../journey/ChapterCompletion";
import { CHAPTERS } from "../journey/routes";
import { Particles } from "../ui/Particles";
import { Reveal } from "../ui/Reveal";
import { SectionHeader } from "../ui/SectionHeader";
import { JarDesigner } from "./JarDesigner";
import { JarInspector } from "./JarInspector";
import { MiniJar } from "./JarIcons";
import { KnowledgeCheck } from "./KnowledgeCheck";
import { MatchingActivity } from "./MatchingActivity";
import { OrganMap } from "./OrganMap";
import { JarLineupScene } from "./Scenes3D";

export function CanopicJarsPage() {
  useMarkVisited("canopic");
  const [selected, setSelected] = useState<HeadKind>("human");
  const { locale, arrowPrev, t } = useMeLocale();
  const { jars, jarMaterials, jarFacts, artPoints } = getCanopicData(locale);

  const inspect = (h: HeadKind) => {
    setSelected(h);
    document.getElementById("jars")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      {/* 1 — Hero with the four jars in 3D */}
      <section className="me-hero">
        <Particles density={60} />
        <div className="me-hero__grid">
          <Reveal className="me-hero__copy">
            <span className="me-hero__kicker">
              <i /> {t("الفصل الثاني من رحلة المتحف", "Chapter Two of the Museum Journey")}
            </span>
            <h1 className="me-h1">{t("أسرار أواني الأحشاء", "Secrets of the Canopic Jars")}</h1>
            <p className="me-lead">
              {t(
                "بعد استخراج الأحشاء وتجفيفها، وُضعت في أربع أوانٍ مقدسة يحرس كلًّا منها أحد أبناء حورس الأربعة. تعرّف على الحراس الأربعة، ودوّر كل إناء بين يديك، ثم صمّم إناءك الخاص.",
                "After the internal organs were removed and dried, they were placed inside four sacred jars, each guarded by one of the four sons of Horus. Meet the four guardians, rotate every vessel in 3D, and design your own jar."
              )}
            </p>
            <div className="me-hero__actions">
              <a href="#jars" className="me-btn">
                {t("افحص الأواني الأربعة", "Inspect the Four Jars")}
              </a>
              <a href="#sons" className="me-btn me-btn--ghost">
                {t("من هم أبناء حورس؟", "Who Are the Sons of Horus?")}
              </a>
            </div>
            <div className="me-hero__stats">
              <div>
                <b>4</b>
                <span>{t("أوانٍ وحراس", "Jars & Guardians")}</span>
              </div>
              <div>
                <b>3</b>
                <span>{t("مواد للصناعة", "Crafting Materials")}</span>
              </div>
              <div>
                <b>4</b>
                <span>{t("أنشطة تفاعلية", "Interactive Activities")}</span>
              </div>
            </div>
          </Reveal>
          <Reveal className="me-hero__art" delay={200}>
            <div className="me-hero__halo" />
            <div className="me-lineup">
              <JarLineupScene active={selected} onPick={inspect} />
              <div className="me-lineup__labels">
                {jars.map((j) => (
                  <button key={j.id} type="button" onClick={() => inspect(j.id)}>
                    <b>{j.god}</b>
                    <small>{j.organ}</small>
                  </button>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
        <a href="#jars" className="me-hero__scroll">
          {t("اكتشف", "Explore")} <i />
        </a>
      </section>

      {/* 2 — 3D inspector */}
      <section className="me-section me-band" id="jars">
        <div className="me-wrap">
          <SectionHeader
            index="01"
            eyebrow={t("قاعة العرض ثلاثية الأبعاد", "3D Exhibition Hall")}
            title={t("الأواني الأربعة بين يديك", "The Four Jars in Your Hands")}
            lead={t(
              "اختر إناءً، ودوّره من كل الجهات، وقرّب الصورة لترى النقوش. افحص الأواني الأربعة كلها لتكمل النشاط.",
              "Choose a jar, rotate it from every angle, and zoom in to study the inscriptions. Inspect all four jars to complete the activity."
            )}
          />
          <JarInspector selected={selected} onSelect={setSelected} />
        </div>
      </section>

      {/* 3 — Four sons of Horus */}
      <section className="me-section" id="sons">
        <div className="me-wrap">
          <SectionHeader
            index="02"
            eyebrow={t("الحراس الأربعة", "The Four Guardians")}
            title={t("أبناء حورس الأربعة", "The Four Sons of Horus")}
            lead={t(
              "ارتبط كل ابن من أبناء حورس بعضو من الأعضاء، وبإلهة تحميه، وباتجاه من الجهات الأربع.",
              "Each son of Horus was linked to a specific organ, a protective goddess, and one of the four cardinal directions."
            )}
          />
          <div className="me-sons">
            {jars.map((j, i) => (
              <Reveal key={j.id} delay={i * 90}>
                <button type="button" className="me-son" onClick={() => inspect(j.id)}>
                  <MiniJar head={j.id} />
                  <h3>{j.god}</h3>
                  <span className="latin">{j.latin}</span>
                  <ul>
                    <li>
                      {t("الهيئة:", "Form:")} <b>{j.headLabel}</b>
                    </li>
                    <li>
                      {t("العضو:", "Organ:")} <b>{j.organ}</b>
                    </li>
                    <li>
                      {t("الحامية:", "Protector:")} <b>{j.goddess}</b>
                    </li>
                  </ul>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4 — Organ-to-jar map */}
      <section className="me-section me-band" id="organs">
        <div className="me-wrap">
          <SectionHeader
            index="03"
            eyebrow={t("من الجسد إلى الإناء", "From Body to Vessel")}
            title={t("أين ذهب كل عضو؟", "Where Did Each Organ Go?")}
            lead={t(
              "اضغط على أي عضو في المخطط أو في القائمة لتعرف الإناء الذي حُفظ فيه والإله الذي يحرسه.",
              "Click any organ in the diagram or list to learn which jar held it and which deity guarded it."
            )}
          />
          <OrganMap onJar={inspect} />
        </div>
      </section>

      {/* 5 — Materials */}
      <section className="me-section" id="materials">
        <div className="me-wrap">
          <SectionHeader
            index="04"
            eyebrow={t("من المحجر إلى الورشة", "From Quarry to Workshop")}
            title={t("مواد صناعة الأواني", "Canopic Jar Materials")}
            lead={t(
              "اختلفت مادة الإناء باختلاف العصر ومكانة صاحبه وثروته.",
              "The material of a jar varied by era and by the owner's status and wealth."
            )}
          />
          <div className="me-materials">
            {jarMaterials.map((m, i) => (
              <Reveal key={m.id} delay={i * 80}>
                <div className="me-material">
                  <span className="me-material__swatch" style={{ background: m.tone }} />
                  <div>
                    <h3 className="me-h3">{m.name}</h3>
                    <p>{m.note}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6 — Art, decoration, inscriptions */}
      <section className="me-section me-band" id="art">
        <div className="me-wrap">
          <SectionHeader
            index="05"
            eyebrow={t("الفن في خدمة العقيدة", "Art in Service of Belief")}
            title={t("التصميم والزخارف والنقوش", "Design, Decoration & Inscriptions")}
          />
          <div className="me-art">
            <Reveal className="me-art__plate">
              <ArtPlate />
            </Reveal>
            <div className="me-art__list">
              {artPoints.map((a, i) => (
                <Reveal key={i} delay={i * 80}>
                  <div className="me-art__item">
                    <h3 className="me-h3" style={{ fontSize: 19 }}>
                      <span className="me-gold">{i + 1}.</span> {a.t}
                    </h3>
                    <p>{a.b}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7 — Facts */}
      <section className="me-section" id="facts">
        <div className="me-wrap">
          <SectionHeader
            index="06"
            eyebrow={t("هل تعلم؟", "Did You Know?")}
            title={t("حقائق تاريخية مدهشة", "Fascinating Historical Facts")}
          />
          <div className="me-facts">
            {jarFacts.map((f, i) => (
              <Reveal key={i} delay={i * 80}>
                <div className="me-fact">
                  <h3>{f.t}</h3>
                  <p>{f.b}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8 — Matching */}
      <section className="me-section me-band" id="match">
        <div className="me-wrap">
          <SectionHeader
            index="07"
            eyebrow={t("اختبر نفسك", "Test Yourself")}
            title={t("من يحرس ماذا؟", "Who Guards What?")}
            center
          />
          <MatchingActivity />
        </div>
      </section>

      {/* 9 — Designer */}
      <section className="me-section" id="design">
        <div className="me-wrap">
          <SectionHeader
            index="08"
            eyebrow={t("دورك الآن", "Your Turn")}
            title={t("ورشة تصميم الأواني", "Canopic Jar Design Workshop")}
            center
          />
          <JarDesigner />
        </div>
      </section>

      {/* 10 — Knowledge check */}
      <section className="me-section me-band" id="quiz">
        <div className="me-wrap">
          <SectionHeader
            index="09"
            eyebrow={t("المحطة الأخيرة", "Final Stop")}
            title={t("اختبار المعرفة", "Knowledge Check")}
            center
          />
          <KnowledgeCheck />
        </div>
      </section>

      <ChapterTransition
        variant="prev"
        eyebrow={t("هل تريد المراجعة؟", "Want to Review?")}
        title={t("عُد إلى الفصل الأول: أسرار التحنيط", "Return to Chapter One: Secrets of Mummification")}
        text={t(
          "تقدّمك في كل الأنشطة محفوظ، ويمكنك التنقل بين الفصلين متى شئت.",
          "Your progress across all activities is saved, and you can switch between chapters anytime."
        )}
        href={CHAPTERS[0].href}
        label={`${arrowPrev} ${t("الفصل السابق: أسرار التحنيط", "Previous Chapter: Secrets of Mummification")}`}
      />

      <ChapterCompletion />
    </>
  );
}

/* Annotated elevation of a canopic jar */
function ArtPlate() {
  const G = "#C5A06A";
  const { isEn, t } = useMeLocale();
  return (
    <svg
      viewBox="0 0 520 460"
      style={{ direction: "ltr" }}
      role="img"
      aria-label={t("رسم توضيحي لأجزاء إناء الأحشاء", "Annotated diagram of a canopic jar's parts")}
    >
      <defs>
        <linearGradient id="me-art-stone" x1="0" x2="1">
          <stop offset="0" stopColor="#8f7f60" />
          <stop offset=".45" stopColor="#efe4cc" />
          <stop offset="1" stopColor="#7d6d50" />
        </linearGradient>
      </defs>
      <ellipse cx="260" cy="430" rx="120" ry="12" fill="#000" opacity=".5" />
      {/* body */}
      <path d="M200 206 C164 250 166 360 196 426 L324 426 C354 360 356 250 320 206 Z" fill="url(#me-art-stone)" />
      <rect x="194" y="194" width="132" height="14" rx="5" fill="url(#me-art-stone)" />
      {/* bands */}
      <path d="M182 238 Q260 250 338 238" stroke={G} strokeWidth="4" fill="none" />
      <path d="M176 396 Q260 408 344 396" stroke={G} strokeWidth="4" fill="none" />
      {/* inscription column */}
      <rect x="244" y="256" width="32" height="128" fill="none" stroke="#2a2016" strokeWidth="2" />
      {[270, 292, 314, 336, 358].map((y, i) => (
        <g key={y} stroke="#2a2016" strokeWidth="2.4" fill="none" strokeLinecap="round">
          {i % 3 === 0 && <path d={`M250 ${y} q5 -6 10 0 t10 0`} />}
          {i % 3 === 1 && <circle cx="260" cy={y} r="5" />}
          {i % 3 === 2 && <path d={`M260 ${y - 8} v16 M253 ${y - 2} h14`} />}
        </g>
      ))}
      {/* falcon head lid */}
      <path d="M210 194 C206 150 226 112 262 110 C298 112 316 150 312 194 Z" fill="url(#me-art-stone)" />
      <path d="M226 150 L204 160 Q212 172 228 168 Z" fill="url(#me-art-stone)" />
      <circle cx="240" cy="146" r="5" fill="#111" />
      <path d="M240 152 q-2 14 -8 20" stroke="#111" strokeWidth="3" fill="none" />
      <path d="M268 120 C300 130 312 170 308 194 L286 194 Z" fill="#1b2129" opacity=".85" />

      {/* callouts */}
      <g fill="#E8E2D8" fontSize={isEn ? "14" : "15"} fontFamily="IBM Plex Sans Arabic, sans-serif">
        <path d={isEn ? "M312 150 H380" : "M312 150 H392"} stroke={G} />
        <circle cx="312" cy="150" r="4" fill={G} />
        {isEn ? (
          <text x="386" y="155">
            Falcon-head lid
          </text>
        ) : (
          <text x="398" y="155">غطاء برأس صقر</text>
        )}

        <path d={isEn ? "M276 300 H380" : "M276 300 H392"} stroke={G} />
        <circle cx="276" cy="300" r="4" fill={G} />
        {isEn ? (
          <text x="386" y="297">
            Inscription
            <tspan x="386" dy="18">
              column
            </tspan>
          </text>
        ) : (
          <text x="398" y="305">عمود النقوش</text>
        )}

        <path d="M180 240 H118" stroke={G} />
        <circle cx="182" cy="240" r="4" fill={G} />
        {isEn ? (
          <text x="112" y="237" textAnchor="end">
            Decorative
            <tspan x="112" dy="18">
              band
            </tspan>
          </text>
        ) : (
          <text x="112" y="245" textAnchor="end">
            شريط زخرفي
          </text>
        )}

        <path d="M196 360 H118" stroke={G} />
        <circle cx="196" cy="360" r="4" fill={G} />
        <text x="112" y="365" textAnchor="end">
          {t("جسم من الحجر", "Stone body")}
        </text>
      </g>
      <text x="260" y="40" textAnchor="middle" fill={G} fontSize="20" fontFamily="Reem Kufi, sans-serif">
        {t("تشريح إناء الأحشاء", "Anatomy of a Canopic Jar")}
      </text>
    </svg>
  );
}
