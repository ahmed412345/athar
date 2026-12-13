import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
    title: "404 — Page Not Found | Kemet Eye",
    description: "The requested page could not be found on Kemet Eye.",
    robots: {
        index: false,
        follow: true,
    },
};

export default function RootNotFound() {
    return (
        <html lang="ar" dir="rtl">
            <body className="antialiased bg-[#080A09] text-[#EAE4DA]">
                <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
                    <p className="font-mono text-xs font-medium tracking-[0.14em] text-[#C29E68]">
                        404
                    </p>
                    <h1 className="mt-4 text-3xl font-medium text-[#EAE4DA] sm:text-4xl">
                        الصفحة غير موجودة
                    </h1>
                    <p className="mt-3 max-w-md text-sm text-[#9E9B94]">
                        تعذّر العثور على الصفحة المطلوبة. يمكنك العودة إلى البوابة الرئيسية باللغة العربية أو الإنجليزية.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Link
                            href="/ar"
                            className="rounded-lg bg-[#D9BC8E] px-6 py-2.5 text-sm font-medium text-[#080A09] transition-colors hover:bg-[#E4CCA4]"
                        >
                            الرئيسية (العربية)
                        </Link>
                        <Link
                            href="/en"
                            className="rounded-lg border border-white/12 bg-[#111412] px-6 py-2.5 text-sm font-medium text-[#EAE4DA] transition-colors hover:border-white/25"
                        >
                            Home (English)
                        </Link>
                    </div>
                </main>
            </body>
        </html>
    );
}
