"use client";
import { MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { AnimatePresence, motion } from "framer-motion";

import { C } from "@/lib/colors";
import Link from "next/link";

function TiltCard({ children, className = "" }) {
    return <div className={className}>{children}</div>;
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
                                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                                />
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        background:
                                            "linear-gradient(to top, rgba(8,10,9,0.96) 8%, rgba(8,10,9,0.32) 55%, rgba(8,10,9,0.1))",
                                    }}
                                />
                                <div className="pointer-events-none absolute inset-0 rounded-[28px] border border-[rgba(234,228,218,0.09)] transition-colors duration-300 group-hover:border-[rgba(217,188,142,0.28)]" />
                                <div className="absolute inset-x-0 bottom-0 p-7 md:p-12">
                                    <p
                                        className="text-[11px] font-medium uppercase tracking-[0.14em] rtl:tracking-normal"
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
                                            <span style={{ color: C.champagne }}>
                                                {titleLast}
                                            </span>
                                        )}
                                    </h3>
                                    <p
                                        className="mt-5 line-clamp-3 max-w-lg text-sm leading-relaxed opacity-85 transition-opacity duration-300 group-hover:opacity-100"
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
                                                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                                            />
                                            <div
                                                className="absolute inset-0"
                                                style={{
                                                    background:
                                                        "linear-gradient(to top, rgba(8,10,9,0.95), transparent 65%)",
                                                }}
                                            />
                                            <div className="pointer-events-none absolute inset-0 rounded-[28px] border border-[rgba(234,228,218,0.09)] transition-colors duration-300 group-hover:border-[rgba(217,188,142,0.28)]" />
                                            <span
                                                className="mm-serif absolute inset-e-6 top-5 text-5xl tabular-nums"
                                                style={{
                                                    color: "rgba(234, 228, 218, 0.22)",
                                                }}
                                            >
                                                {String(i + 2).padStart(2, "0")}
                                            </span>
                                            <div className="absolute inset-x-0 bottom-0 p-6">
                                                <p
                                                    className="text-[10px] font-medium uppercase tracking-[0.14em] rtl:tracking-normal"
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
                                                    className="mt-2 max-h-0 overflow-hidden text-xs leading-relaxed opacity-0 transition-[max-height,opacity] duration-300 group-hover:max-h-24 group-hover:opacity-100"
                                                    style={{ color: C.gray }}
                                                >
                                                    {info.about}
                                                </p>

                                                {/* زر الاكتشاف الجديد */}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onDiscover(museum._id)
                                                    }
                                                    className="mt-4 cursor-pointer rounded-full px-4 py-2 text-xs font-medium transition-opacity duration-200 hover:opacity-90 active:scale-[0.98]"
                                                    style={{
                                                        background: C.champagne,
                                                        color: C.black,
                                                        boxShadow:
                                                            "inset 0 1px 0 rgba(255,255,255,0.22)",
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
                                            <div
                                                className="relative h-95 overflow-hidden rounded-2xl border border-[rgba(234,228,218,0.09)] transition-colors duration-300 group-hover:border-[rgba(217,188,142,0.3)]"
                                                style={{
                                                    background: C.charcoal,
                                                }}
                                            >
                                                <img
                                                    src={img}
                                                    alt={info.name}
                                                    loading="lazy"
                                                    onError={(e) => {
                                                        e.currentTarget.src =
                                                            "/placeholder.svg";
                                                    }}
                                                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                                                />

                                                {/* تدرج ناعم من تحت عشان النص يتقرا */}
                                                <div
                                                    className="absolute inset-0"
                                                    style={{
                                                        background:
                                                            "linear-gradient(to top, rgba(8,10,9,0.92) 0%, rgba(8,10,9,0.45) 35%, transparent 65%)",
                                                    }}
                                                />
                                                {/* تعتيم أكتر عند الـ hover عشان الوصف يبان */}
                                                <div className="absolute inset-0 bg-[#080A09]/45 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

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
                                                        className="absolute inset-e-4 top-4 grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-[rgba(234,228,218,0.09)] bg-[#080A09]/65 backdrop-blur-md transition-colors duration-200 hover:border-[#C29E68] hover:bg-[#181C1A]/90 focus-visible:outline-2 focus-visible:outline-offset-2"
                                                        style={{
                                                            outlineColor:
                                                                C.champagne,
                                                        }}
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
                                                            className="mb-2 text-[10px] font-medium uppercase tracking-[0.14em] rtl:tracking-normal"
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
                                                        className="mt-3 h-px w-8"
                                                        style={{
                                                            background: C.gold,
                                                        }}
                                                    />
                                                    <p
                                                        className="mt-3 line-clamp-3 max-h-0 text-xs leading-relaxed opacity-0 transition-[max-height,opacity] duration-300 group-hover:max-h-24 group-hover:opacity-100"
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
