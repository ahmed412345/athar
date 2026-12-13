"use client";

import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";

export default function LocaleNotFound() {
    const locale = useLocale();
    const isAr = locale === "ar";

    return (
        <main className="flex min-h-[75vh] flex-col items-center justify-center bg-[#080A09] px-6 pt-24 pb-16 text-center text-[#EAE4DA]">
            <p className="font-mono text-xs font-medium tracking-[0.14em] text-[#C29E68]">
                404
            </p>
            <h1 className="mt-4 text-3xl font-medium sm:text-4xl">
                {isAr ? "عذراً، هذه الصفحة غير موجودة" : "Page Not Found"}
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#9E9B94]">
                {isAr
                    ? "ربما تم نقل المتحف أو القطعة الأثرية أو الرحلة التي تبحث عنها، أو أن الرابط غير صحيح."
                    : "The museum, artifact, or cultural journey you are looking for may have moved or does not exist."}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                    href="/"
                    className="rounded-lg bg-[#D9BC8E] px-6 py-2.5 text-sm font-medium text-[#080A09] transition-colors hover:bg-[#E4CCA4]"
                >
                    {isAr ? "العودة للرئيسية" : "Back to Home"}
                </Link>
                <Link
                    href="/museums-artifacts"
                    className="rounded-lg border border-white/12 bg-[#111412] px-6 py-2.5 text-sm font-medium text-[#EAE4DA] transition-colors hover:border-white/25"
                >
                    {isAr ? "استكشف المتاحف والآثار" : "Explore Museums & Artifacts"}
                </Link>
            </div>
        </main>
    );
}
