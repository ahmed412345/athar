"use client";
import { MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { AnimatePresence, motion, useSpring } from "framer-motion";

import { C } from "@/lib/colors";
import Link from "next/link";

function TiltCard({ children, className = "" }) {
    const rx = useSpring(0, { stiffness: 120, damping: 14 });
    const ry = useSpring(0, { stiffness: 120, damping: 14 });
    return (
        <motion.div
            className={className}
            style={{ rotateX: rx, rotateY: ry, transformPerspective: 1200 }}
            onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                ry.set(((e.clientX - r.left) / r.width - 0.5) * 6);
                rx.set(-((e.clientY - r.top) / r.height - 0.5) * 6);
            }}
            onMouseLeave={() => {
                rx.set(0);
                ry.set(0);
            }}
        >
            {children}
        </motion.div>
    );
}

export function GallerySection({
    onDiscover,
    DESTINATIONS = [],
    SectionTitle,
    Reveal,
    GoldButton,
    GoldRule,
    artifacts = [],
}) {
    const locale = useLocale();
    const tr = useTranslations("GallerySection");

    // اللغة اللي هتتقرا من الداتا (ar أو en)
    const lang = locale === "ar" ? "ar" : "en";

    // بيرجّع الجزء الخاص باللغة الحالية من المتحف/القطعة
    const getInfo = (item) => item?.[lang] ?? item?.en ?? {};

    // أول 3 متاحف بس: واحد كبير + اتنين صغيرين
    const [featured, ...secondary] = DESTINATIONS.slice(0, 3);
    const featuredInfo = getInfo(featured);
    const featuredImg = featured?.pics?.[0] || "/placeholder.svg";

    // العنوان الكبير: الاسم، وآخر كلمة بتتعمل لها emphasis
    const nameWords = (featuredInfo.name || "").split(" ");
    const titleLast = nameWords.length > 1 ? nameWords.pop() : "";
    const titleRest = nameWords.join(" ");

    // التاجز: أسماء أقسام المجموعات
    const featuredTags = (featuredInfo.collectionData || [])
        .map((c) => c.name)
        .join(" · ");

    return (
        <section
            id="museums"
            className="relative scroll-mt-20 py-28 md:py-36"
            aria-labelledby="gallery-title"
        >
            <div className="mx-auto max-w-360 px-5 md:px-10">
                <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-7">
                        <SectionTitle
                            id="gallery-title"
                            eyebrow={tr("eyebrow")}
                            title={tr("title")}
                            gold={tr("gold")}
                        />
                    </div>
                    <Reveal delay={0.15} className="lg:col-span-5">
                        <p
                            className="text-pretty leading-relaxed"
                            style={{ color: C.gray }}
                        >
                            {tr("lead")}
                        </p>
                    </Reveal>
                </div>

                {featured && (
                    <div className="mt-16 grid gap-5 lg:grid-cols-12">
                        {/* الكارت الكبير: أول متحف */}
                        <Reveal className="lg:col-span-8">
                            <TiltCard className="group relative h-130 overflow-hidden rounded-[28px] lg:h-175">
                                <img
                                    src={featuredImg}
                                    alt={featuredInfo.name}
                                    onError={(e) => {
                                        e.currentTarget.src =
                                            "/placeholder.svg";
                                    }}
                                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[2s] group-hover:scale-105"
                                />
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        background:
                                            "linear-gradient(to top, rgba(5,7,7,0.97) 8%, rgba(5,7,7,0.3) 55%, rgba(5,7,7,0.1))",
                                    }}
                                />
                                <div
                                    className="absolute inset-0 rounded-[28px] border"
                                    style={{ borderColor: `${C.bronze}66` }}
                                />
                                <div className="absolute inset-x-0 bottom-0 p-7 md:p-12">
                                    <p
                                        className="text-[11px] uppercase tracking-[0.3em]"
                                        style={{ color: C.turquoise }}
                                    >
                                        {featuredInfo.type}
                                    </p>
                                    <h3
                                        className="mm-serif mt-4 max-w-xl text-5xl leading-[0.95] md:text-7xl"
                                        style={{ color: C.ivory }}
                                    >
                                        {titleRest}{" "}
                                        {titleLast && (
                                            <em style={{ color: C.champagne }}>
                                                {titleLast}
                                            </em>
                                        )}
                                    </h3>
                                    <p
                                        className="mt-5 line-clamp-3 max-w-lg text-sm leading-relaxed opacity-80 transition-opacity duration-700 group-hover:opacity-100"
                                        style={{ color: C.gray }}
                                    >
                                        {featuredInfo.about}
                                    </p>
                                    <div className="mt-6 flex flex-wrap items-center gap-5">
                                        <GoldButton
                                            onClick={() =>
                                                onDiscover(featured._id)
                                            }
                                        >
                                            {tr("buttonText")}
                                        </GoldButton>
                                        {featuredTags && (
                                            <span
                                                className="text-xs"
                                                style={{ color: C.gray }}
                                            >
                                                {featuredTags}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </TiltCard>
                        </Reveal>

                        {/* الكارتين الصغيرين: تاني وتالت متحف */}
                        <div className="grid gap-5 lg:col-span-4">
                            {secondary.map((museum, i) => {
                                const info = getInfo(museum);
                                const img =
                                    museum.pics?.[0] || "/placeholder.svg";
                                return (
                                    <Reveal
                                        key={museum._id}
                                        delay={0.1 * (i + 1)}
                                    >
                                        <TiltCard className="group relative h-85 overflow-hidden rounded-[28px]">
                                            <img
                                                src={img}
                                                alt={info.name}
                                                onError={(e) => {
                                                    e.currentTarget.src =
                                                        "/placeholder.svg";
                                                }}
                                                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.6s] group-hover:scale-110"
                                            />
                                            <div
                                                className="absolute inset-0"
                                                style={{
                                                    background:
                                                        "linear-gradient(to top, rgba(5,7,7,0.95), transparent 65%)",
                                                }}
                                            />
                                            <div
                                                className="absolute inset-0 rounded-[28px] border"
                                                style={{
                                                    borderColor: `${C.bronze}66`,
                                                }}
                                            />
                                            <span
                                                className="mm-serif absolute inset-e-6 top-5 text-5xl"
                                                style={{ color: `${C.gold}66` }}
                                            >
                                                {String(i + 2).padStart(2, "0")}
                                            </span>
                                            <div className="absolute inset-x-0 bottom-0 p-6">
                                                <p
                                                    className="text-[10px] uppercase tracking-[0.28em]"
                                                    style={{ color: C.gold }}
                                                >
                                                    {info.type}
                                                </p>
                                                <h3
                                                    className="mm-serif mt-2 text-3xl leading-tight"
                                                    style={{ color: C.ivory }}
                                                >
                                                    {info.name}
                                                </h3>
                                                <p
                                                    className="mt-2 max-h-0 overflow-hidden text-xs leading-relaxed opacity-0 transition-all duration-700 group-hover:max-h-24 group-hover:opacity-100"
                                                    style={{ color: C.gray }}
                                                >
                                                    {info.about}
                                                </p>

                                                {/* زر الاكتشاف الجديد */}
                                                <button
                                                    onClick={() =>
                                                        onDiscover(museum._id)
                                                    }
                                                    className="mt-4 cursor-pointer rounded-xl px-4 py-2 text-xs font-medium transition-all duration-300"
                                                    style={{
                                                        backgroundColor: C.gold,
                                                        color: "#050707",
                                                    }}
                                                >
                                                    {tr("buttonText")}
                                                </button>
                                            </div>
                                        </TiltCard>
                                    </Reveal>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div className="mt-20">
                    <GoldRule className="w-full" />
                    <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                        <h3
                            className="mm-serif text-3xl md:text-4xl"
                            style={{ color: C.ivory }}
                        >
                            {tr("highlights")}
                        </h3>
                    </div>
                    <div className="mm-scrollbar -mx-5 mt-8 flex snap-x gap-5 overflow-x-auto px-5 pb-6 md:-mx-10 md:px-10">
                        <AnimatePresence mode="popLayout">
                            {artifacts.map((a, i) => {
                                const info = getInfo(a);
                                const img = a.pics?.[0] || "/placeholder.svg";
                                const destination = a.museumId
                                    ? DESTINATIONS.find(
                                          (x) => x._id === a.museumId,
                                      )
                                    : null;
                                const destinationName =
                                    getInfo(destination).name;

                                return (
                                    <motion.article
                                        layout
                                        key={a._id}
                                        initial={{ opacity: 0, y: 24 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{
                                            duration: 0.5,
                                            delay: Math.min(i * 0.06, 0.4),
                                        }}
                                        className="group relative w-65 shrink-0 snap-start md:w-75"
                                    >
                                        <Link
                                            href={`/${lang}/museums-artifacts/artifacts/${a._id}`}
                                        >
                                            <div className="relative h-95 overflow-hidden rounded-2xl shadow-[0_10px_30px_-10px_rgba(0,0,0,0.7)] transition-all duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.85)]">
                                                <img
                                                    src={img}
                                                    alt={info.name}
                                                    loading="lazy"
                                                    onError={(e) => {
                                                        e.currentTarget.src =
                                                            "/placeholder.svg";
                                                    }}
                                                    className="h-full w-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-105"
                                                />

                                                {/* تدرج ناعم من تحت عشان النص يتقرا */}
                                                <div
                                                    className="absolute inset-0"
                                                    style={{
                                                        background:
                                                            "linear-gradient(to top, rgba(5,7,7,0.92) 0%, rgba(5,7,7,0.45) 35%, transparent 65%)",
                                                    }}
                                                />
                                                {/* تعتيم أكتر عند الـ hover عشان الوصف يبان */}
                                                <div className="absolute inset-0 bg-[#050707]/50 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                                                {/* زر الخريطة */}
                                                {destination && (
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            // الكارت جوه Link فنمنع الانتقال
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            onDiscover(
                                                                destination._id,
                                                            );
                                                        }}
                                                        className="absolute inset-e-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-black/35 backdrop-blur-md transition-all hover:scale-110 hover:bg-[#C5A06A]/30 focus-visible:outline-2 focus-visible:outline-offset-2"
                                                        aria-label={tr(
                                                            "locateOnMap",
                                                            {
                                                                museum: destinationName,
                                                            },
                                                        )}
                                                    >
                                                        <MapPin
                                                            className="h-4 w-4"
                                                            style={{
                                                                color: C.champagne,
                                                            }}
                                                            aria-hidden="true"
                                                        />
                                                    </button>
                                                )}

                                                {/* المحتوى */}
                                                <div className="absolute inset-x-0 bottom-0 p-6">
                                                    {info.objectType && (
                                                        <p
                                                            className="mb-2 text-[10px] uppercase tracking-[0.28em]"
                                                            style={{
                                                                color: C.gold,
                                                            }}
                                                        >
                                                            {info.objectType}
                                                        </p>
                                                    )}
                                                    <h4
                                                        className="mm-serif text-2xl leading-snug"
                                                        style={{
                                                            color: C.ivory,
                                                        }}
                                                    >
                                                        {info.name}
                                                    </h4>
                                                    <div
                                                        className="mt-3 h-0.5 w-8 rounded-full transition-all duration-500 group-hover:w-14"
                                                        style={{
                                                            background: C.gold,
                                                        }}
                                                    />
                                                    <p
                                                        className="mt-3 line-clamp-3 max-h-0 text-xs leading-relaxed opacity-0 transition-all duration-500 group-hover:max-h-24 group-hover:opacity-100"
                                                        style={{
                                                            color: C.gray,
                                                        }}
                                                    >
                                                        {info.about}
                                                    </p>
                                                </div>
                                            </div>
                                        </Link>
                                    </motion.article>
                                );
                            })}
                        </AnimatePresence>
                        {artifacts.length === 0 && (
                            <p
                                className="py-10 text-sm"
                                style={{ color: C.gray }}
                            >
                                {tr("empty")}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
