import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MotionConfig } from "framer-motion";


/* ---------------- fonts & constants ---------------- */


export const metadata: Metadata = {
    title: "Kemet Eye — Digital Heritage",
    description:
        "A unified digital gateway to Egypt’s museums, artifacts, cultural journeys, and intelligent learning — mapped, connected, and brought to life.",
    applicationName: "Kemet Eye Digital Heritage",
    keywords: [
        "Kemet Eye",
        "Egypt Digital Heritage",
        "Egyptian Museums",
        "Ancient Egypt",
        "Tutankhamun",
        "Virtual Museums",
        "Cultural Journeys",
    ],
    icons: {
        icon: "/logo.png",
        shortcut: "/logo.png",
        apple: "/logo.png",
    },
    openGraph: {
        title: "Kemet Eye — Digital Heritage",
        description:
            "Egypt’s Ancient Wonders. Reimagined for the Digital Age. Discover museums, artifacts, and interactive heritage journeys.",
        siteName: "Kemet Eye Digital Heritage",
        images: [
            {
                url: "/logo.png",
                width: 800,
                height: 600,
                alt: "Kemet Eye Logo",
            },
        ],
        locale: "en_US",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Kemet Eye — Digital Heritage",
        description: "Egypt’s Ancient Wonders. Reimagined for the Digital Age.",
        images: ["/logo.png"],
    },
};

export const viewport: Viewport = {
    colorScheme: "dark",
    themeColor: "#050707",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className="antialiased">
                <MotionConfig reducedMotion="user">{children}</MotionConfig>
                {process.env.NODE_ENV === "production" && <Analytics />}
            </body>
        </html>
    );
}
