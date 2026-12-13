"use client";

import { useLocale, useTranslations } from "next-intl";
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
            style={{ borderColor: C.hairline, background: C.black }}
        >
            <div className="mx-auto flex max-w-360 flex-col gap-10 px-5 py-14 md:flex-row md:items-center md:justify-between md:px-10">
                <Logo />
                <nav aria-label="Footer">
                    <ul className="flex flex-wrap gap-x-7 gap-y-3 text-sm">
                        {Array.isArray(navItems) &&
                            navItems.map((item, index) => (
                                <li key={index}>
                                    <Link
                                        href={item.href}
                                        className="text-[#9E9B94] transition-colors duration-200 hover:text-[#D9BC8E]"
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
                style={{ borderColor: C.hairline, color: C.muted }}
            >
                <p>
                    © 2026 MuseMap Egypt · University graduation project
                    prototype
                </p>

                <p className="flex flex-wrap items-center gap-1.5">
                    <span>{CREDIT.label[lang]}</span>
                    <Link
                        href={CREDIT.aboutHref}
                        className="group inline-flex items-center gap-1 font-medium text-[#C29E68] transition-colors duration-200 hover:text-[#D9BC8E]"
                    >
                        {CREDIT.name[lang]}
                    </Link>
                </p>
            </div>
        </footer>
    );
}
