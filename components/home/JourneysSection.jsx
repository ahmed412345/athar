import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { C } from "@/lib/colors";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { MapPin, ArrowUpRight } from "lucide-react";

const MAX_STOPS = 3;
const FALLBACK_TRIP_IMAGE = "/images/ancient-hero.png";

function JourneyCard({ j, i }) {
    const t = useTranslations("Home");
    const locale = useLocale();
    const isAr = locale === "ar";

    const rawCover =
        (typeof j.coverImage === "string" && j.coverImage.trim()) ||
        (j.stops || [])
            .flatMap((s) => (Array.isArray(s?.images) ? s.images : []))
            .find((img) => typeof img?.src === "string" && img.src.trim())
            ?.src?.trim() ||
        FALLBACK_TRIP_IMAGE;
    const [coverFailed, setCoverFailed] = useState(false);
    const [failedStops, setFailedStops] = useState({});
    const cover = coverFailed ? FALLBACK_TRIP_IMAGE : rawCover;
    const shown = (j.stops || []).slice(0, MAX_STOPS);
    const extra = (j.stops || []).length - shown.length;

    return (
        <Link href={`/trips/${j.id}`}>
            <article
                className="group relative isolate flex h-128 w-full flex-col justify-between overflow-hidden rounded-[28px] border lg:h-[min(34rem,calc(100svh-17rem))] lg:min-h-104"
                style={{ borderColor: `${C.bronze}66`, background: C.black }}
            >
                {/* الخلفية */}
                <img
                    src={cover}
                    alt={j.title}
                    loading="lazy"
                    onError={() => {
                        if (cover !== FALLBACK_TRIP_IMAGE) {
                            setCoverFailed(true);
                        }
                    }}
                    className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-[1.6s] ease-out group-hover:scale-110"
                />
                <div
                    className="absolute inset-0 -z-10"
                    style={{
                        background:
                            "linear-gradient(to top, rgba(5,7,7,0.97) 8%, rgba(5,7,7,0.6) 50%, rgba(5,7,7,0.15) 100%)",
                    }}
                />
                {/* خط ذهبي علوي */}
                <span
                    className="absolute inset-x-0 top-0 h-px"
                    style={{
                        background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`,
                    }}
                />

                {/* الصف العلوي: الرقم + عدد المحطات */}
                <div className="flex items-start justify-between p-5">
                    <span
                        className="mm-serif text-6xl leading-none"
                        style={{
                            color: "transparent",
                            WebkitTextStroke: `1px ${C.gold}`,
                        }}
                    >
                        0{i + 1}
                    </span>
                    <span
                        className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] backdrop-blur-md"
                        style={{
                            color: C.ivory,
                            borderColor: `${C.gold}55`,
                            background: "rgba(5,7,7,0.45)",
                        }}
                    >
                        <MapPin
                            className="h-3.5 w-3.5"
                            style={{ color: C.gold }}
                            aria-hidden="true"
                        />
                        {t("journeys.stopsCount", { count: j.stops.length })}
                    </span>
                </div>

                {/* المحتوى السفلي */}
                <div className="flex flex-col gap-4 p-5 pt-0">
                    <div>
                        <p
                            className={`line-clamp-1 text-[10px] ${
                                isAr ? "" : "uppercase tracking-[0.26em]"
                            }`}
                            style={{ color: C.turquoise }}
                        >
                            {j.eyebrow}
                        </p>
                        <h3
                            className="mm-serif mt-2 line-clamp-2 text-2xl leading-snug transition-colors duration-500 group-hover:text-(--gold) md:text-[1.7rem]"
                            style={{ color: C.ivory, "--gold": C.gold }}
                        >
                            {j.title}
                        </h3>
                        <p
                            className="mt-2 line-clamp-2 text-[13px] leading-relaxed"
                            style={{ color: C.gray }}
                        >
                            {j.subtitle}
                        </p>
                    </div>

                    {/* لوحة المحطات */}
                    <div
                        className="rounded-2xl border p-3 backdrop-blur-md"
                        style={{
                            borderColor: `${C.gold}33`,
                            background: "rgba(5,7,7,0.55)",
                        }}
                    >
                        <ol className="relative space-y-2.5">
                            {/* الخط الرابط */}
                            <span
                                className="absolute inset-y-4 start-4.25 w-px"
                                style={{
                                    background: `linear-gradient(to bottom, ${C.gold}, ${C.turquoise}55)`,
                                }}
                                aria-hidden="true"
                            />
                            {shown.map((s) => (
                                <li
                                    key={s.id}
                                    className="relative flex items-center gap-3"
                                >
                                    <span
                                        className="relative z-10 h-9 w-9 shrink-0 overflow-hidden rounded-full border-2"
                                        style={{
                                            borderColor: C.gold,
                                            background: C.black,
                                        }}
                                    >
                                        {(() => {
                                            const rawStopSrc =
                                                s.images?.[0]?.src?.trim() ||
                                                FALLBACK_TRIP_IMAGE;
                                            const stopSrc = failedStops[s.id]
                                                ? FALLBACK_TRIP_IMAGE
                                                : rawStopSrc;
                                            return (
                                                <img
                                                    src={stopSrc}
                                                    alt={
                                                        s.images?.[0]?.alt ||
                                                        s.name ||
                                                        ""
                                                    }
                                                    loading="lazy"
                                                    onError={() => {
                                                        if (
                                                            stopSrc !==
                                                            FALLBACK_TRIP_IMAGE
                                                        ) {
                                                            setFailedStops(
                                                                (prev) => ({
                                                                    ...prev,
                                                                    [s.id]: true,
                                                                }),
                                                            );
                                                        }
                                                    }}
                                                    className="h-full w-full object-cover"
                                                />
                                            );
                                        })()}
                                    </span>
                                    <span
                                        className="line-clamp-1 flex-1 text-xs"
                                        style={{ color: C.ivory }}
                                    >
                                        {s.name}
                                    </span>
                                </li>
                            ))}
                        </ol>

                        <div className="mt-3 flex items-center justify-between">
                            {extra > 0 ? (
                                <span
                                    className="text-[11px]"
                                    style={{ color: C.turquoise }}
                                >
                                    +{extra}
                                </span>
                            ) : (
                                <span />
                            )}
                            <span
                                className="flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-500  group-hover:text-black"
                                style={{
                                    borderColor: C.gold,
                                    color: C.gold,
                                    "--gold": C.gold,
                                }}
                                aria-hidden="true"
                            >
                                <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                            </span>
                        </div>
                    </div>
                </div>
            </article>
        </Link>
    );
}

export function JourneysSection({ SectionTitle, Reveal, journeys = [] }) {
    const t = useTranslations("Home");
    const locale = useLocale();

    const outer = useRef(null);
    const track = useRef(null);
    const [dist, setDist] = useState(0);
    const [isRtl, setIsRtl] = useState(false);

    const JOURNEYS = useMemo(() => {
        const pick = (obj) => obj?.[locale] ?? obj?.en ?? obj?.ar ?? {};
        return journeys.map((j) => ({
            id: j._id,
            coverImage: j.coverImage,
            ...pick(j),
            stops: (j.stops ?? []).filter(Boolean).map((s, sIdx) => ({
                id: s.id || s._id || `${j._id}-stop-${sIdx}`,
                coords: s.coords,
                mapURL: s.mapURL,
                ...pick(s),
                images: (Array.isArray(s.images) ? s.images : [])
                    .filter(
                        (img) =>
                            img &&
                            typeof img.src === "string" &&
                            img.src.trim().length > 0,
                    )
                    .map((img, imgIdx) => ({
                        id: img._id || `${s.id || sIdx}-img-${imgIdx}`,
                        src: img.src.trim(),
                        alt:
                            (img.alt && typeof img.alt === "object"
                                ? img.alt[locale] ?? img.alt.en ?? img.alt.ar
                                : img.alt) ?? "",
                    })),
            })),
        }));
    }, [journeys, locale]);

    useEffect(() => {
        const measure = () => {
            if (!track.current) return;
            setDist(
                Math.max(0, track.current.scrollWidth - window.innerWidth + 40),
            );
            setIsRtl(getComputedStyle(track.current).direction === "rtl");
        };
        measure();
        window.addEventListener("resize", measure);
        const ro = new ResizeObserver(measure);
        if (track.current) ro.observe(track.current);
        return () => {
            window.removeEventListener("resize", measure);
            ro.disconnect();
        };
    }, [locale, JOURNEYS]);

    const { scrollYProgress } = useScroll({
        target: outer,
        offset: ["start start", "end end"],
    });
    const x = useTransform(
        scrollYProgress,
        [0.05, 0.95],
        [0, (isRtl ? 1 : -1) * dist],
    );
    const bar = useTransform(scrollYProgress, [0.05, 0.95], ["0%", "100%"]);

    return (
        <section
            id="journeys"
            className="relative scroll-mt-20"
            aria-labelledby="journeys-title"
        >
            {/* ديسكتوب: اسكرول جانبي */}
            <div
                ref={outer}
                className="relative hidden lg:block"
                style={{ height: "320vh" }}
            >
                <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-16">
                    <div className="mx-auto w-full max-w-360 px-10">
                        <div className="flex items-end justify-between gap-10">
                            <SectionTitle
                                id="journeys-title"
                                eyebrow={t("journeys.eyebrow")}
                                title={t("journeys.title")}
                                gold={t("journeys.gold")}
                            />
                            <div className="max-w-sm pb-2">
                                <p
                                    className="text-sm leading-relaxed"
                                    style={{ color: C.gray }}
                                >
                                    {t("journeys.lead")}
                                </p>
                                <div
                                    className="mt-5 h-px w-full"
                                    style={{ background: `${C.bronze}66` }}
                                >
                                    <motion.div
                                        className="h-px"
                                        style={{
                                            width: bar,
                                            background: C.turquoise,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <motion.div
                        ref={track}
                        style={{ x }}
                        className="mt-10 flex w-max gap-12 px-10 will-change-transform"
                    >
                        {JOURNEYS.map((j, i) => (
                            <div key={j.id} className="w-104 shrink-0">
                                <JourneyCard j={j} i={i} />
                            </div>
                        ))}
                    </motion.div>
                </div>
            </div>

            {/* موبايل وتابلت: اسكرول عادي */}
            <div className="px-5 py-28 md:px-10 lg:hidden">
                <SectionTitle
                    eyebrow={t("journeys.eyebrow")}
                    title={t("journeys.title")}
                    gold={t("journeys.gold")}
                    lead={t("journeys.lead")}
                />
                <ol
                    className="relative mt-14 space-y-14 border-s ps-8"
                    style={{ borderColor: `${C.gold}55` }}
                >
                    {JOURNEYS.map((j, i) => (
                        <li key={j.id} className="relative">
                            <Reveal>
                                <JourneyCard j={j} i={i} />
                            </Reveal>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
