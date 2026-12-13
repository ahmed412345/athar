"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";

const heroImage = "/egypt-hero.png";

type City = { name: string; image: string };

const CITY_SLUG_MAP: Record<string, string> = {
    القاهرة: "cairo",
    cairo: "cairo",
    الجيزة: "giza",
    giza: "giza",
    الإسكندرية: "alexandria",
    alexandria: "alexandria",
    بورسعيد: "port_said",
    "port said": "port_said",
    السويس: "suez",
    suez: "suez",
    دمياط: "damietta",
    damietta: "damietta",
    الدقهلية: "dakahlia",
    dakahlia: "dakahlia",
    الشرقية: "sharqia",
    sharqia: "sharqia",
    القليوبية: "qalyubia",
    qalyubia: "qalyubia",
    "كفر الشيخ": "kafr_el_sheikh",
    "kafr el sheikh": "kafr_el_sheikh",
    الغربية: "gharbia",
    gharbia: "gharbia",
    المنوفية: "monufia",
    monufia: "monufia",
    البحيرة: "beheira",
    beheira: "beheira",
    الإسماعيلية: "ismailia",
    ismailia: "ismailia",
    "بني سويف": "beni_suef",
    "beni suef": "beni_suef",
    الفيوم: "fayoum",
    fayoum: "fayoum",
    faiyum: "fayoum",
    المنيا: "minya",
    minya: "minya",
    أسيوط: "assiut",
    assiut: "assiut",
    asyut: "assiut",
    سوهاج: "sohag",
    sohag: "sohag",
    قنا: "qena",
    qena: "qena",
    الأقصر: "luxor",
    luxor: "luxor",
    أسوان: "aswan",
    aswan: "aswan",
    "البحر الأحمر": "red_sea",
    "red sea": "red_sea",
    "الوادي الجديد": "new_valley",
    "new valley": "new_valley",
    مطروح: "matrouh",
    matrouh: "matrouh",
    "شمال سيناء": "north_sinai",
    "north sinai": "north_sinai",
    "جنوب سيناء": "south_sinai",
    "south sinai": "south_sinai",
};

const getGovernorateSlug = (name: string) =>
    CITY_SLUG_MAP[name.trim()] || CITY_SLUG_MAP[name.trim().toLowerCase()] || name.trim();

export default function TripsPage() {
    const tr = useTranslations("Trips");
    const locale = useLocale();
    const cities = tr.raw("cities") as City[];

    const [query, setQuery] = useState("");
    const searchLinkRef = useRef<HTMLAnchorElement>(null);

    const filteredCities = useMemo(() => {
        const q = query.trim().toLowerCase();
        return cities.filter(
            ({ name }) => !q || name.toLowerCase().includes(q),
        );
    }, [cities, query]);

    // تجهيز رابط البحث ديناميكياً
    const trimmedQuery = query.trim();
    const searchHref = trimmedQuery
        ? `/${locale}/trips/search?text=${encodeURIComponent(trimmedQuery)}`
        : `/${locale}/trips/search`;

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // محاكاة الضغط على اللينك عند ضغط Enter ليلتقطه NavigationLoader فوراً
        searchLinkRef.current?.click();
    };

    return (
        <main
            dir={locale === "ar" ? "rtl" : "ltr"}
            className="min-h-screen bg-[#080A09] text-[#EAE4DA]"
        >
            <div className="mx-auto max-w-500">
                <section className="relative min-h-120 overflow-hidden bg-[#111412] lg:min-h-135">
                    <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${heroImage})` }}
                        aria-hidden="true"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,10,9,0.32)_0%,rgba(8,10,9,0.48)_42%,rgba(8,10,9,1)_100%)]" />

                    <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-5 pb-12 pt-14 text-center sm:pt-20 lg:pt-24">
                        <p
                            className={`mb-4 text-xs font-medium text-[#C29E68] ${
                                locale === "ar"
                                    ? "tracking-normal"
                                    : "tracking-[0.12em]"
                            }`}
                        >
                            {tr("tagline")}
                        </p>
                        <h1 className="max-w-2xl text-4xl font-semibold leading-[1.25] text-[#EAE4DA] sm:text-5xl lg:text-6xl">
                            {tr("heroTitle")}
                        </h1>
                        <p className="mt-5 text-sm text-[#EAE4DA]/75 sm:text-base">
                            {tr("heroSubtitle")}
                        </p>

                        <form
                            onSubmit={handleSearchSubmit}
                            className="mt-9 flex w-full max-w-2xl flex-col items-stretch gap-2 rounded-2xl border border-[#EAE4DA]/[0.14] bg-[#111412]/95 p-2 text-[#EAE4DA] shadow-[0_16px_40px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors duration-200 focus-within:border-[#C29E68]/55 sm:flex-row sm:items-center sm:gap-0 sm:p-1.5"
                        >
                            <div className="flex min-h-12 flex-1 items-center gap-3 px-4">
                                <Search
                                    className="size-4 shrink-0 text-[#C29E68]"
                                    strokeWidth={1.5}
                                />
                                <input
                                    type="text"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder={tr("searchPlaceholder")}
                                    aria-label={tr("searchPlaceholder")}
                                    className="w-full bg-transparent text-sm text-[#EAE4DA] outline-none placeholder:text-[#9E9B94]"
                                />
                            </div>

                            {/* استبدال زر الـ submit بمكون Link مربوط بـ ref */}
                            <Link
                                ref={searchLinkRef}
                                href={searchHref}
                                aria-label={tr("explore")}
                                className="flex size-11 shrink-0 items-center justify-center self-end rounded-xl bg-[#D9BC8E] text-[#080A09] transition-colors duration-200 hover:bg-[#C29E68] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9BC8E] sm:self-auto cursor-pointer"
                            >
                                <Search className="size-4" strokeWidth={1.75} />
                            </Link>
                        </form>

                        <div className="mt-7 flex items-center gap-3 text-sm text-[#9E9B94]">
                            <span className="h-px w-8 bg-[#EAE4DA]/[0.12]" />
                            {tr("filterBy")}
                            <span className="h-px w-8 bg-[#EAE4DA]/[0.12]" />
                        </div>
                    </div>
                </section>

                <section
                    id="governorates"
                    className="px-5 pb-12 pt-6 sm:px-10 lg:px-14"
                >
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-xl font-medium text-[#EAE4DA]">
                            {tr("popular")}
                        </h2>
                    </div>

                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5">
                        {filteredCities.map(({ name, image }) => {
                            const govSlug = getGovernorateSlug(name);
                            return (
                                <Link
                                    key={name}
                                    href={`/${locale}/trips/search?governorate=${encodeURIComponent(govSlug)}`}
                                    className="group relative block min-h-40 overflow-hidden rounded-xl border border-[#EAE4DA]/[0.09] bg-[#111412] text-start transition-colors duration-200 hover:border-[#C29E68]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9BC8E] sm:min-h-44"
                                >
                                    <div
                                        className="absolute inset-0 bg-cover bg-center"
                                        style={{
                                            backgroundImage: `url(${image || heroImage})`,
                                        }}
                                        aria-hidden="true"
                                    />
                                    <div className="absolute inset-0 bg-linear-to-t from-[#080A09] via-[#080A09]/35 to-transparent" />
                                    <div className="relative flex h-full min-h-40 flex-col justify-end p-3 sm:min-h-44">
                                        <span className="text-sm font-medium text-[#EAE4DA]">
                                            {name}
                                        </span>
                                        <span className="mt-2 flex size-7 items-center justify-center rounded-full border border-[#EAE4DA]/15 bg-[#080A09]/70 text-[#EAE4DA] transition-colors duration-200 group-hover:border-[#D9BC8E] group-hover:bg-[#D9BC8E] group-hover:text-[#080A09] ltr:rotate-180">
                                            <ArrowLeft
                                                className="size-4"
                                                strokeWidth={1.5}
                                            />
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
