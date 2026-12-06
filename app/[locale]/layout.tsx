import { Analytics } from "@vercel/analytics/next";
import { MotionConfig } from "framer-motion";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import "../globals.css";
import { AIChatWidget } from "@/components/ai-chat/ai-chat-widget";
import { Header } from "@/components/home/Header";
import NavigationLoader from "@/components/navigation-loader";
import { JsonLd } from "@/components/seo/JsonLd";
import { routing } from "@/i18n/routing";
import { buildHreflangLanguages, buildLocalizedUrl } from "@/lib/seo/alternates";
import {
    DEFAULT_OG_IMAGE_PATH,
    OG_LOCALES,
    SITE_BRAND,
    SITE_LOGO_PATH,
    getAlternateLocale,
    getSiteUrl,
    normalizeLocale,
    toAbsoluteUrl,
} from "@/lib/seo/config";
import { buildGlobalGraphSchema } from "@/lib/seo/schema";

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale: rawLocale } = await params;
    const locale = normalizeLocale(rawLocale);
    const altLocale = getAlternateLocale(locale);
    const brand = SITE_BRAND[locale];
    const homeUrl = buildLocalizedUrl(locale, "");

    return {
        metadataBase: new URL(getSiteUrl()),
        title: {
            default: brand.name,
            template: `%s | ${brand.shortName}`,
        },
        description: brand.description,
        applicationName: brand.name,
        authors: [{ name: brand.organizationName }],
        creator: brand.organizationName,
        publisher: brand.organizationName,
        keywords:
            locale === "ar"
                ? [
                      "عين كيمت",
                      "Kemet Eye",
                      "متاحف مصر",
                      "الآثار المصرية",
                      "التراث الرقمي المصري",
                      "المتحف المصري الكبير",
                      "رحلات ثقافية في مصر",
                      "التربية المتحفية",
                  ]
                : [
                      "Kemet Eye",
                      "Egypt Digital Heritage",
                      "Egyptian Museums",
                      "Ancient Egypt Artifacts",
                      "Grand Egyptian Museum",
                      "Egypt Cultural Journeys",
                      "Museum Education",
                  ],
        icons: {
            icon: SITE_LOGO_PATH,
            shortcut: SITE_LOGO_PATH,
            apple: SITE_LOGO_PATH,
        },
        alternates: {
            canonical: homeUrl,
            languages: buildHreflangLanguages(""),
        },
        robots: {
            index: true,
            follow: true,
            googleBot: {
                index: true,
                follow: true,
                "max-image-preview": "large",
                "max-snippet": -1,
                "max-video-preview": -1,
            },
        },
        openGraph: {
            title: brand.name,
            description: brand.description,
            url: homeUrl,
            siteName: brand.name,
            locale: OG_LOCALES[locale],
            alternateLocale: [OG_LOCALES[altLocale]],
            type: "website",
            images: [
                {
                    url: toAbsoluteUrl(DEFAULT_OG_IMAGE_PATH),
                    width: 1200,
                    height: 630,
                    alt: brand.name,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: brand.name,
            description: brand.description,
            images: [toAbsoluteUrl(DEFAULT_OG_IMAGE_PATH)],
        },
    };
}

export default async function LocaleLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;

    if (!routing.locales.includes(locale as "ar" | "en")) {
        notFound();
    }

    const seoLocale = normalizeLocale(locale);
    setRequestLocale(seoLocale);

    const messages = await getMessages();
    const dir = seoLocale === "ar" ? "rtl" : "ltr";
    const API_URL = process.env.NEXT_PUBLIC_API_URL;
    const globalSchema = buildGlobalGraphSchema(seoLocale);

    return (
        <html lang={seoLocale} dir={dir} suppressHydrationWarning>
            <body className="antialiased bg-[#050707] text-[#E8E2D8]">
                <JsonLd data={globalSchema} />
                <MotionConfig reducedMotion="user">
                    <div className="min-h-screen flex flex-col">
                        <Suspense fallback={null}>
                            <NavigationLoader />
                        </Suspense>
                        <NextIntlClientProvider
                            locale={seoLocale}
                            messages={messages}
                        >
                            <Header />
                            {children}
                            <AIChatWidget apiUrl={API_URL} />
                        </NextIntlClientProvider>
                    </div>
                </MotionConfig>
                {process.env.NODE_ENV === "production" && <Analytics />}
            </body>
        </html>
    );
}
