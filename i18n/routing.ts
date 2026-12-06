import { defineRouting } from "next-intl/routing";
import { createNavigation } from "next-intl/navigation";

export const routing = defineRouting({
    locales: ["en", "ar"],
    defaultLocale: "ar",
    // Managed explicitly via generateMetadata() and sitemap.ts so canonical,
    // noindex filtered URLs, and x-default remain 100% consistent.
    alternateLinks: false,
});

export const { Link, redirect, usePathname, useRouter } =
    createNavigation(routing);
