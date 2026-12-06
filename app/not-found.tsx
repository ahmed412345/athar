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
            <body className="antialiased bg-[#050707] text-[#E8E2D8]">
                <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C5A06A]">
                        404
                    </p>
                    <h1 className="mt-4 text-3xl font-semibold text-[#E8E2D8] sm:text-4xl">
                        الصفحة غير موجودة
                    </h1>
                    <p className="mt-3 max-w-md text-sm text-[#AAA9A3]">
                        تعذّر العثور على الصفحة المطلوبة. يمكنك العودة إلى البوابة الرئيسية باللغة العربية أو الإنجليزية.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Link
                            href="/ar"
                            className="rounded-full bg-[#C5A06A] px-6 py-2.5 text-sm font-medium text-[#050707] transition hover:bg-[#E0BD86]"
                        >
                            الرئيسية (العربية)
                        </Link>
                        <Link
                            href="/en"
                            className="rounded-full border border-[#C5A06A]/60 px-6 py-2.5 text-sm font-medium text-[#E0BD86] transition hover:border-[#E0BD86]"
                        >
                            Home (English)
                        </Link>
                    </div>
                </main>
            </body>
        </html>
    );
}
