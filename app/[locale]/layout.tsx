import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "../../i18n/routing";
import { Header } from "@/components/home/Header";
import { Suspense } from "react";
import NavigationLoader from "@/components/navigation-loader";
import { AIChatWidget } from "@/components/ai-chat/ai-chat-widget";

export default async function LocaleLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;

    if (!routing.locales.includes(locale as any)) {
        notFound();
    }

    const messages = await getMessages();
    const dir = locale === "ar" ? "rtl" : "ltr";
    const API_URL = process.env.NEXT_PUBLIC_API_URL;

    return (
        // تم استبدال html و body بـ div يحمل الاتجاه واللغة لتطبيق الـ RTL/LTR بشكل صحيح
        <div lang={locale} dir={dir} className="min-h-screen flex flex-col">
            <Suspense fallback={null}>
                <NavigationLoader />
            </Suspense>
            <NextIntlClientProvider messages={messages}>
                <Header />
                {children}
                <AIChatWidget apiUrl={API_URL} />
            </NextIntlClientProvider>
        </div>
    );
}
