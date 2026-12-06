import type { Metadata, Viewport } from "next";
import { getSiteUrl, SITE_LOGO_PATH } from "@/lib/seo/config";

const googleVerificationToken =
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
    metadataBase: new URL(getSiteUrl()),
    applicationName: "Kemet Eye — Digital Heritage",
    icons: {
        icon: SITE_LOGO_PATH,
        shortcut: SITE_LOGO_PATH,
        apple: SITE_LOGO_PATH,
    },
    ...(googleVerificationToken
        ? {
              verification: {
                  google: googleVerificationToken,
              },
          }
        : {}),
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    colorScheme: "dark",
    themeColor: "#050707",
};

/**
 * Pass-through root layout so `app/[locale]/layout.tsx` owns `<html lang dir>`
 * dynamically per locale (Arabic RTL / English LTR) without nested `<html>` tags.
 */
export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return children;
}
