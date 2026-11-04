"use client";

import { useMemo, useState, useTransition } from "react";
import { ArrowLeft, Loader2, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";

const heroImage = "/egypt-hero.png";

type City = { name: string; image: string };

export default function TripsPage() {
    const tr = useTranslations("Trips");
    const locale = useLocale();
    const cities = tr.raw("cities") as City[];

    const router = useRouter();
    const [query, setQuery] = useState("");

    // 1. إضافة useTransition لإظهار حالة تحميل فورية عند الضغط على زر البحث
    const [isPending, startTransition] = useTransition();

    const filteredCities = useMemo(() => {
        const q = query.trim().toLowerCase();
        return cities.filter(
            ({ name }) => !q || name.toLowerCase().includes(q),
        );
    }, [cities, query]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        startTransition(() => {
            router.push(
                `/${locale}/trips/search?text=${encodeURIComponent(query.trim())}`,
            );
        });
    };

    return (
        <main
            dir={locale === "ar" ? "rtl" : "ltr"}
            className="min-h-screen bg-[#050707] text-[#E8E2D8]"
        >
            <div className="mx-auto max-w-500">
                <section className="relative min-h-120 overflow-hidden bg-[#101412] lg:min-h-135">
                    <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${heroImage})` }}
                        aria-hidden="true"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,7,7,.22)_0%,rgba(5,7,7,.32)_30%,rgba(5,7,7,1)_100%)]" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,transparent_0%,rgba(5,7,7,.2)_55%,rgba(5,7,7,.65)_100%)]" />

                    <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-5 pb-12 pt-14 text-center sm:pt-20 lg:pt-24">
                        <p className="mb-4 text-xs font-medium tracking-[.28em] text-[#E0BD86]">
                            {tr("tagline")}
                        </p>
                        <h1 className="max-w-2xl text-4xl font-semibold leading-[1.25] drop-shadow-lg sm:text-5xl lg:text-6xl">
                            {tr("heroTitle")}
                        </h1>
                        <p className="mt-5 text-sm text-[#E8E2D8]/70 sm:text-base">
                            {tr("heroSubtitle")}
                        </p>

                        <form
                            onSubmit={handleSearchSubmit}
                            className="mt-9 flex w-full max-w-2xl flex-col items-stretch gap-2 rounded-[28px] border border-white/30 bg-[#f7f2eb]/95 p-2 text-[#101412] shadow-2xl backdrop-blur-xl sm:flex-row sm:items-center sm:gap-0 sm:p-1.5"
                        >
                            <div className="flex min-h-12 flex-1 items-center gap-3 px-4">
                                <Search className="size-4 shrink-0 text-[#705337]" />
                                <input
                                    type="text"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder={tr("searchPlaceholder")}
                                    aria-label={tr("searchPlaceholder")}
                                    className="w-full bg-transparent text-sm outline-none placeholder:text-[#101412]/45"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isPending}
                                aria-label={tr("explore")}
                                className="flex size-12 shrink-0 items-center justify-center self-end rounded-full bg-[#C5A06A] text-[#050707] transition hover:bg-[#E0BD86] disabled:opacity-70 sm:self-auto cursor-pointer"
                            >
                                {isPending ? (
                                    <Loader2 className="size-5 animate-spin" />
                                ) : (
                                    <Search className="size-5" />
                                )}
                            </button>
                        </form>

                        <div className="mt-7 flex items-center gap-3 text-sm text-[#E8E2D8]/60">
                            <span className="h-px w-8 bg-[#E8E2D8]/30" />
                            {tr("filterBy")}
                            <span className="h-px w-8 bg-[#E8E2D8]/30" />
                        </div>
                    </div>
                </section>

                <section
                    id="governorates"
                    className="px-5 pb-12 pt-6 sm:px-10 lg:px-14"
                >
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-xl font-semibold">
                            {tr("popular")}
                        </h2>
                    </div>

                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5">
                        {filteredCities.map(({ name, image }) => {
                            return (
                                /* 2. استبدال button بـ Link لتفعيل التحميل المسبق السريع */
                                <Link
                                    key={name}
                                    href={`/${locale}/trips/search?text=${encodeURIComponent(name)}`}
                                    className="group relative block min-h-40 overflow-hidden rounded-xl border border-white/10 bg-[#101412]/80 text-start transition hover:-translate-y-1 hover:border-[#C5A06A]/70 sm:min-h-44"
                                >
                                    <div
                                        className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-105"
                                        style={{
                                            backgroundImage: `url(${image})`,
                                        }}
                                        aria-hidden="true"
                                    />
                                    <div className="absolute inset-0 bg-linear-to-t from-[#050707] via-[#050707]/30 to-transparent" />
                                    <div className="relative flex h-full min-h-40 flex-col justify-end p-3 sm:min-h-44">
                                        <span className="text-sm font-semibold">
                                            {name}
                                        </span>
                                        <span className="mt-2 flex size-7 items-center justify-center rounded-full border border-white/20 bg-white/10 transition group-hover:bg-[#C5A06A] group-hover:text-[#050707] ltr:rotate-180">
                                            <ArrowLeft className="size-4" />
                                        </span>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </section>
            </div>
        </main>
    );
}
