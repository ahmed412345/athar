"use client";

import { Amiri, IBM_Plex_Sans_Arabic } from "next/font/google";
import { MotionConfig } from "framer-motion";
import { C } from "@/lib/colors";

import { Hero } from "@/components/artifact-discovery/sections/hero/Hero";
import { EducationPrinciples } from "@/components/artifact-discovery/sections/EducationPrinciples";
import { Journey } from "@/components/artifact-discovery/sections/journey/Journey";
import { DiscoveryPortals } from "@/components/artifact-discovery/sections/portals/DiscoveryPortals";
import { Closing } from "@/components/artifact-discovery/sections/Closing";
import { GLOBAL_CSS } from "@/components/artifact-discovery/styles/globalCss";

const displayFont = Amiri({
    subsets: ["arabic", "latin"],
    weight: ["400", "700"],
    variable: "--font-mm-display",
    display: "swap",
});

const bodyFont = IBM_Plex_Sans_Arabic({
    subsets: ["arabic", "latin"],
    weight: ["300", "400", "500", "600"],
    variable: "--font-mm-body",
    display: "swap",
});

export default function ArtifactDiscoveryJourney({
    nextPageHref = "/museum-education/one-coin-seven-worlds",
    homeHref = "/",
}) {
    return (
        <MotionConfig reducedMotion="user">
            <div
                dir="rtl"
                lang="ar"
                className={`${displayFont.variable} ${bodyFont.variable} mm-root relative min-h-screen overflow-x-clip antialiased`}
                style={{ background: C.black, color: C.ivory }}
            >
                {/* Raw HTML keeps server & client CSS text identical (no hydration mismatch). */}
                <style dangerouslySetInnerHTML={{ __html: GLOBAL_CSS }} />
                <main>
                    <div className="w-full h-30"></div>
                    <Hero />
                    <EducationPrinciples />
                    <Journey nextPageHref={nextPageHref} />
                    <DiscoveryPortals />
                    <Closing nextPageHref={nextPageHref} />
                </main>
            </div>
        </MotionConfig>
    );
}
