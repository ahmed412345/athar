"use client";

import { useLocale, useTranslations } from "next-intl";
import { ExternalLink } from "lucide-react";
import { Link } from "@/i18n/routing";
import { C } from "@/lib/colors";
import { CREDIT } from "@/lib/credits";
import Logo from "./logo";

export function Footer() {
    const navItems = useTranslations().raw("Nav");
    const locale = useLocale();
    const lang = locale === "ar" ? "ar" : "en";

    return (
        <footer
            className="relative border-t"
            style={{ borderColor: `${C.bronze}55`, background: C.black }}
        >
            <svg
                className="pointer-events-none absolute inset-x-0 top-0 h-16 w-full"
                preserveAspectRatio="none"
                viewBox="0 0 1200 60"
                aria-hidden="true"
            >
                <path
                    d="M0 30 C 200 0, 400 60, 600 30 S 1000 0, 1200 30"
                    fill="none"
                    stroke={C.turquoise}
                    strokeOpacity="0.35"
                    strokeWidth="1"
                />
            </svg>

            <div className="mx-auto flex max-w-360 flex-col gap-10 px-5 py-14 md:flex-row md:items-center md:justify-between md:px-10">
                <Logo />
                <nav aria-label="Footer">
                    <ul className="flex flex-wrap gap-x-7 gap-y-3 text-sm">
                        {Array.isArray(navItems) &&
                            navItems.map((item, index) => (
                                <li key={index}>
                                    <Link
                                        href={item.href}
                                        className="transition-colors hover:text-[#E0BD86]"
                                        style={{ color: C.gray }}
                                    >
                                        {item.title}
                                    </Link>
                                </li>
                            ))}
                    </ul>
                </nav>
            </div>

            <div
                className="mx-auto flex max-w-360 flex-col gap-3 border-t px-5 py-6 text-[11px] md:flex-row md:items-center md:justify-between md:px-10"
                style={{ borderColor: `${C.bronze}33`, color: C.gray }}
            >
                <p>
                    © 2026 MuseMap Egypt · University graduation project
                    prototype
                </p>

                <p className="flex flex-wrap items-center gap-1.5">
                    <span>{CREDIT.label[lang]}</span>
                    <Link
                        href={CREDIT.aboutHref}
                        className="group inline-flex items-center gap-1 font-medium transition-colors duration-300 hover:text-[#E0BD86]"
                        style={{ color: C.gold }}
                    >
                        {CREDIT.name[lang]}
                    </Link>
                </p>
            </div>
        </footer>
    );
}
