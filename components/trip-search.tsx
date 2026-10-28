"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams, useRouter } from "next/navigation";

import { C } from "@/lib/colors";

interface TripSearchProps {
    initialTrips: any[];
    initialQuery: string;
}

export default function TripSearch({
    initialTrips,
    initialQuery,
}: TripSearchProps) {
    const searchParams = useSearchParams();
    const router = useRouter();
    const searchQuery = searchParams.get("text") || initialQuery;

    const locale = useLocale();
    const tr = useTranslations("Trips");
    const isRtl = locale === "ar";
    const ExploreArrow = isRtl ? ArrowLeft : ArrowRight;

    const [query, setQuery] = useState(searchQuery);

    useEffect(() => {
        setQuery(searchQuery);
    }, [searchQuery]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (query.trim() !== searchQuery.trim()) {
                const newUrl = query.trim()
                    ? `/${locale}/trips/search?text=${encodeURIComponent(query)}`
                    : `/${locale}/trips/search`;

                router.replace(newUrl, { scroll: false });
            }
        }, 400);

        return () => clearTimeout(timer);
    }, [query, locale, router, searchQuery]);

    // كل بطاقة فيها ar و en، فبنختار حسب الـ locale الحالي
    const trips = initialTrips.map((trip) => {
        const content = trip[locale] || trip.ar || trip.en || {};
        const firstStop = trip.stops?.[0];
        const stopContent =
            firstStop?.[locale] || firstStop?.ar || firstStop?.en || {};

        return {
            id: trip._id,
            title: (content.title || "").trim(),
            eyebrow: (content.eyebrow || "").trim(),
            subtitle: (content.subtitle || "").trim(),
            governorate: (stopContent.governorate || "").trim(),
            image: firstStop?.images?.[0]?.src || "/images/placeholder.png",
        };
    });

    const displayedQuery = query.trim();

    return (
        <main
            dir={isRtl ? "rtl" : "ltr"}
            style={
                {
                    "--gold": C.gold,
                    "--champagne": C.champagne,
                    "--ivory": C.ivory,
                    "--gray": C.gray,
                    "--turquoise": C.turquoise,
                } as React.CSSProperties
            }
            className="min-h-screen bg-[#050707] text-[#E8E2D8]"
        >
            <div className="mx-auto w-full max-w-500 px-5 pb-20 sm:px-8 lg:px-12">
                <section className="relative isolate flex min-h-120 items-end overflow-hidden rounded-[28px] bg-[#101412] px-6 pb-8 pt-24 shadow-2xl shadow-black/30 sm:min-h-107.5 sm:px-12 sm:pb-12">
                    <img
                        src="/images/ancient-hero.png"
                        alt={tr("heroImageAlt")}
                        className="absolute inset-0 -z-20 size-full object-cover"
                    />
                    <div
                        className={`absolute inset-0 -z-10 from-[#050707]/95 via-[#050707]/60 to-[#050707]/15 ${
                            isRtl ? "bg-linear-to-l" : "bg-linear-to-r"
                        }`}
                    />
                    <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#050707]/75 via-transparent to-transparent" />
                    <div className="max-w-xl">
                        <p className="mb-4 text-[11px] font-medium tracking-[0.28em] text-[#16A6A0]">
                            {tr("heroEyebrow")}
                        </p>
                        <h1 className="font-serif text-4xl font-medium leading-[1.2] text-[#E8E2D8] sm:text-6xl">
                            {tr("heroTitleLine1")}
                            <br />
                            <span className="text-[#E0BD86]">
                                {tr("heroTitleHighlight")}
                            </span>
                        </h1>
                        <p className="mt-5 max-w-md text-sm leading-7 text-[#E8E2D8]/75">
                            {tr("heroSubtitle")}
                        </p>
                    </div>
                </section>

                <section className="relative z-10 mx-auto -mt-7 max-w-3xl">
                    <div className="flex items-center gap-3 rounded-2xl border border-[#C5A06A]/30 bg-[#101412] px-4 py-4 shadow-2xl shadow-black/40 focus-within:border-[#C5A06A]">
                        <Search className="size-5 shrink-0 text-[#C5A06A]" />
                        <input
                            aria-label={tr("searchPlaceholder")}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={tr("searchPlaceholder")}
                            className="w-full bg-transparent text-sm text-[#E8E2D8] outline-none placeholder:text-[#AAA9A3]/60"
                        />
                    </div>
                    {displayedQuery && (
                        <p className="mt-5 text-center text-sm text-[#AAA9A3]">
                            {tr("resultsFor")}{" "}
                            <span className="text-[#E0BD86]">
                                &quot;{displayedQuery}&quot;
                            </span>
                        </p>
                    )}
                </section>

                <section
                    aria-label={tr("listLabel")}
                    className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3"
                >
                    {trips.map((trip) => (
                        <Link
                            href={`/${locale}/trips/${trip.id}`}
                            key={trip.id}
                            className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101412] transition duration-300 hover:-translate-y-1 hover:border-[#C5A06A]/60 hover:shadow-xl hover:shadow-black/50"
                        >
                            {/* إضاءة ذهبية ناعمة عند الـ hover */}
                            <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-[#C5A06A]/0 blur-3xl transition duration-500 group-hover:bg-[#C5A06A]/15" />

                            <div className="relative aspect-[1.35] overflow-hidden">
                                <img
                                    src={trip.image}
                                    alt={trip.title}
                                    className="size-full object-cover transition duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-linear-to-t from-[#050707]/80 via-transparent to-transparent" />
                                <div className="absolute inset-e-4 top-4 rounded-full border border-white/15 bg-[#050707]/60 px-3 py-1.5 text-[10px] text-[#E0BD86] backdrop-blur">
                                    {tr("featuredBadge")}
                                </div>
                            </div>

                            <div className="relative p-5">
                                <div className="mb-3 flex items-center justify-between gap-3">
                                    <p className="text-[10px] tracking-[0.13em] text-[#16A6A0]">
                                        {trip.eyebrow}
                                    </p>
                                    {trip.governorate && (
                                        <span className="rounded-full border border-[#C5A06A]/30 px-3 py-1 text-[10px] text-[#E0BD86]">
                                            {trip.governorate}
                                        </span>
                                    )}
                                </div>

                                <h2 className="text-lg font-medium leading-7 text-[#E8E2D8] transition group-hover:text-[#E0BD86]">
                                    {trip.title}
                                </h2>

                                {/* فاصل ذهبي بيتمدد مع الـ hover */}
                                <div className="mt-3 h-px w-8 bg-linear-to-r from-[#C5A06A] to-transparent transition-all duration-500 group-hover:w-20" />

                                {trip.subtitle && (
                                    <p className="mt-3 line-clamp-2 min-h-11 text-[13px] leading-[22px] text-[#E8E2D8]/55 transition group-hover:text-[#E8E2D8]/75">
                                        {trip.subtitle}
                                    </p>
                                )}

                                <div className="mt-5 flex justify-end border-t border-white/[0.07] pt-4">
                                    <span className="flex items-center gap-2 rounded-full bg-[#E0BD86] px-4 py-2 text-xs font-semibold text-[#050707] transition group-hover:bg-[#C5A06A]">
                                        {tr("explore")}
                                        <ExploreArrow className="size-3.5 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </section>

                {trips.length === 0 && (
                    <p className="py-20 text-center text-[#AAA9A3]">
                        {tr("noResults")}
                    </p>
                )}
            </div>
        </main>
    );
}
