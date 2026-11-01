"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, RotateCcw } from "lucide-react";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Reveal } from "@/components/knowledge-worlds/ui/Reveal";
import { Eyebrow } from "@/components/knowledge-worlds/ui/Eyebrow";
import { Btn } from "@/components/knowledge-worlds/ui/Btn";
import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";
import { Coin } from "@/components/knowledge-worlds/ui/Coin";

const QUIZ = [
    {
        world: "التاريخ",
        q: "لماذا تُعدّ الصور والنقوش على العملات دليلًا تاريخيًا مهمًا؟",
        a: [
            "لأنها تحدد سعر العملة اليوم في السوق",
            "لأنها قد تكشف عن الجهة المُصدِرة والرموز السائدة إذا قُرئت ضمن سياق موثّق",
            "لأنها تثبت دائمًا مكان صناعة المعدن",
            "لأنها مجرد زخرفة بلا معنى",
        ],
        c: 1,
        e: "النقوش والصور مصدر معلومات، لكن تفسيرها يحتاج إلى قراءة متخصصة وسياق موثّق.",
    },
    {
        world: "الجغرافيا",
        q: "مدينة تقع عند التقاء نهر صالح للملاحة بساحل بحري. ما المتوقع غالبًا؟",
        a: [
            "أن تبتعد عنها التجارة لصعوبة الوصول",
            "أن تصبح مركزًا تجاريًا لسهولة وصول السلع إليها ومنها",
            "ألا يكون لموقعها أي أثر في التجارة",
            "أن تعتمد على المقايضة فقط",
        ],
        c: 1,
        e: "سهولة الوصول البري والنهري والبحري تجذب التجار وتنوّع السلع.",
    },
    {
        world: "الاقتصاد",
        q: "ما المشكلة الأساسية في المقايضة التي ساعدت النقود على حلّها؟",
        a: [
            "أن السلع كانت قليلة جدًا",
            "صعوبة إيجاد شخص يريد ما تملكه ويملك ما تريده في الوقت نفسه",
            "أن الناس لم يحتاجوا إلى التبادل",
            "أن المقايضة كانت ممنوعة",
        ],
        c: 1,
        e: "هذه مشكلة «توافق الرغبات»؛ النقود وسيط يقبله الجميع فيختصر سلسلة المبادلات.",
    },
    {
        world: "الرياضيات",
        q: "اشتريت سلعتين بسعر 7 و 8 وحدات، ودفعت ورقة بقيمة 20. كم الباقي؟",
        a: ["3", "15", "5", "13"],
        c: 2,
        e: "المجموع 7 + 8 = 15، والباقي 20 − 15 = 5.",
    },
    {
        world: "العلوم",
        q: "وجدت عملة ذات لون ذهبي لامع. ما الاستنتاج الأدق؟",
        a: [
            "أنها من الذهب الخالص بالتأكيد",
            "أنها مزيّفة",
            "أن اللون ملاحظة أولية، وتحديد المعدن يحتاج إلى فحص علمي متخصص",
            "أنها حديثة الصنع",
        ],
        c: 2,
        e: "المظهر وحده لا يحدد التركيب ولا يثبت الأصالة؛ فسبائك كثيرة قد تبدو ذهبية.",
    },
    {
        world: "الجيولوجيا",
        q: "ما الفرق بين الخام المعدني والسبيكة؟",
        a: [
            "لا فرق بينهما",
            "الخام مادة طبيعية تحتوي على فلز، والسبيكة خليط فلزات يصنعه الإنسان",
            "السبيكة مادة طبيعية والخام مصنوع",
            "الخام هو الذهب فقط",
        ],
        c: 1,
        e: "يُستخلص الفلز من الخام، ثم قد يُمزج مع فلز آخر لتكوين سبيكة بخصائص أفضل.",
    },
    {
        world: "الفنون",
        q: "لماذا يختار مصممو العملات رموزًا وصورًا معيّنة؟",
        a: [
            "لملء الفراغ فقط",
            "لأن الرموز تحمل معاني ثقافية وتعبّر عن الجهة المُصدِرة وقيمها",
            "لتقليل وزن العملة",
            "لأن كل العملات يجب أن تتشابه",
        ],
        c: 1,
        e: "التصميم رسالة بصرية مرتبطة بسياقها الثقافي والتاريخي.",
    },
];

export function Quiz() {
    const [i, setI] = useState(0);
    const [picked, setPicked] = useState(null);
    const [score, setScore] = useState(0);
    const [finished, setFinished] = useState(false);
    const q = QUIZ[i];
    const choose = (k) => {
        if (picked !== null) return;
        setPicked(k);
        if (k === q.c) setScore((s) => s + 1);
    };
    const next = () => {
        if (i === QUIZ.length - 1) setFinished(true);
        else {
            setI(i + 1);
            setPicked(null);
        }
    };
    const restart = () => {
        setI(0);
        setPicked(null);
        setScore(0);
        setFinished(false);
    };
    return (
        <section id="quiz" className="scroll-mt-24 px-5 py-24 sm:px-8">
            <div className="mx-auto max-w-3xl">
                <Reveal className="mb-10 flex flex-col items-center text-center">
                    <Eyebrow>KNOWLEDGE CHECK</Eyebrow>
                    <h2 className="mt-4 font-display text-4xl text-[#E0BD86] sm:text-5xl">
                        اختبر ما اكتشفته
                    </h2>
                </Reveal>
                <Reveal>
                    <div className="rounded-[2rem] border border-[#C5A06A]/25 bg-[#0b0e0d] p-6 sm:p-10">
                        {!finished ? (
                            <>
                                <div className="mb-6 flex items-center justify-between text-xs text-[#AAA9A3]">
                                    <span className="rounded-full border border-[#16A6A0]/40 px-3 py-1 text-[#16A6A0]">
                                        {q.world}
                                    </span>
                                    <span>{`السؤال ${i + 1} من ${QUIZ.length}`}</span>
                                </div>
                                <div
                                    className="mb-8 h-1 overflow-hidden rounded-full bg-white/10"
                                    role="progressbar"
                                    aria-valuemin={0}
                                    aria-valuemax={QUIZ.length}
                                    aria-valuenow={i + 1}
                                    aria-label="تقدّم الاختبار"
                                >
                                    <motion.div
                                        className="h-full bg-gradient-to-l from-[#16A6A0] to-[#E0BD86]"
                                        animate={{
                                            width: `${((i + (picked !== null ? 1 : 0)) / QUIZ.length) * 100}%`,
                                        }}
                                    />
                                </div>
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: -30 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 30 }}
                                        transition={{ duration: 0.35 }}
                                    >
                                        <h3 className="font-display text-2xl leading-relaxed text-[#E8E2D8]">
                                            {q.q}
                                        </h3>
                                        <div className="mt-6 space-y-2.5">
                                            {q.a.map((a, k) => {
                                                const isC =
                                                    picked !== null &&
                                                    k === q.c;
                                                const isW =
                                                    picked === k && k !== q.c;
                                                return (
                                                    <button
                                                        key={k}
                                                        type="button"
                                                        onClick={() =>
                                                            choose(k)
                                                        }
                                                        disabled={
                                                            picked !== null
                                                        }
                                                        className={cx(
                                                            "flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-right leading-relaxed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                                                            isC &&
                                                                "border-[#16A6A0] bg-[#16A6A0]/10 text-[#E8E2D8]",
                                                            isW &&
                                                                "border-[#D07A5E] bg-[#D07A5E]/10 text-[#E8E2D8]",
                                                            !isC &&
                                                                !isW &&
                                                                "border-white/10 text-[#AAA9A3] enabled:hover:border-[#C5A06A]/60 enabled:hover:text-[#E8E2D8]",
                                                        )}
                                                    >
                                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current text-xs">
                                                            {
                                                                [
                                                                    "أ",
                                                                    "ب",
                                                                    "ج",
                                                                    "د",
                                                                ][k]
                                                            }
                                                        </span>
                                                        {a}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {picked !== null && (
                                            <div className="mt-5 space-y-4">
                                                <Feedback
                                                    ok={picked === q.c}
                                                >{`${picked === q.c ? "إجابة صحيحة." : "ليست الإجابة الأدق."} ${q.e}`}</Feedback>
                                                <Btn onClick={next}>
                                                    {i === QUIZ.length - 1
                                                        ? "اعرض النتيجة"
                                                        : "السؤال التالي"}{" "}
                                                    <ArrowLeft className="h-4 w-4" />
                                                </Btn>
                                            </div>
                                        )}
                                    </motion.div>
                                </AnimatePresence>
                            </>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex flex-col items-center text-center"
                            >
                                <div className="w-28">
                                    <Coin />
                                </div>
                                <p
                                    className="mt-6 font-display text-6xl text-[#E0BD86]"
                                    dir="ltr"
                                >{`${score}/${QUIZ.length}`}</p>
                                <p className="mt-3 max-w-md leading-relaxed text-[#E8E2D8]">
                                    {score === QUIZ.length
                                        ? "نتيجة كاملة! ربطت بين العوالم السبعة بفهم عميق."
                                        : score >= 5
                                          ? "نتيجة رائعة! لديك فهم جيد للصلات بين العملة والمعرفة."
                                          : "بداية جيدة. عُد إلى العوالم لتكتشف المزيد ثم أعد المحاولة."}
                                </p>
                                <Btn
                                    className="mt-6"
                                    variant="ghost"
                                    onClick={restart}
                                >
                                    <RotateCcw className="h-4 w-4" /> أعد
                                    الاختبار
                                </Btn>
                            </motion.div>
                        )}
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
