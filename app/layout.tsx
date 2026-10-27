import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MotionConfig } from "framer-motion";

export const metadata: Metadata = {
    title: "MuseMap Egypt — Egyptian Museums Digital Hub",
    description:
        "Discover Egypt’s museums, artifacts, cultural journeys and intelligent learning through an immersive digital heritage experience.",
    generator: "v0.app",
    icons: {
        icon: [
            {
                url: "/icon-light-32x32.png",
                media: "(prefers-color-scheme: light)",
            },
            {
                url: "/icon-dark-32x32.png",
                media: "(prefers-color-scheme: dark)",
            },
            {
                url: "/icon.svg",
                type: "image/svg+xml",
            },
        ],
        apple: "/apple-icon.png",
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
        <html suppressHydrationWarning>
            <body className="antialiased">
                <MotionConfig reducedMotion="user">
                    {children}
                    </MotionConfig>
                {process.env.NODE_ENV === "production" && <Analytics />}
            </body>
        </html>
    );
}
