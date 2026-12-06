"use client";

import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";

export default function LocaleNotFound() {
    const locale = useLocale();
    const isAr = locale === "ar";

    return (
        <main className="flex min-h-[75vh] flex-col items-center justify-center bg-[#050707] px-6 pt-24 pb-16 text-center text-[#E8E2D8]">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C5A06A]">
                404
            </p>
            <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">
                {isAr ? "عذراً، هذه الصفحة غير موجودة" : "Page Not Found"}
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#AAA9A3]">
                {isAr
                    ? "ربما تم نقل المتحف أو القطعة الأثرية أو الرحلة التي تبحث عنها، أو أن الرابط غير صحيح."
                    : "The museum, artifact, or cultural journey you are looking for may have moved or does not exist."}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                    href="/"
                    className="rounded-full bg-[#C5A06A] px-6 py-2.5 text-sm font-medium text-[#050707] transition hover:bg-[#E0BD86]"
                >
                    {isAr ? "العودة للرئيسية" : "Back to Home"}
                </Link>
                <Link
                    href="/museums-artifacts"
                    className="rounded-full border border-[#C5A06A]/60 px-6 py-2.5 text-sm font-medium text-[#E0BD86] transition hover:border-[#E0BD86]"
                >
                    {isAr ? "استكشف المتاحف والآثار" : "Explore Museums & Artifacts"}
                </Link>
            </div>
        </main>
    );
}
