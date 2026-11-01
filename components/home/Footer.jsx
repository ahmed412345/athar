"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { C } from "@/lib/colors";
import { BrandMark } from "./BrandMark";

export function Footer() {
    const navItems = useTranslations().raw("Nav");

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
                <div className="flex items-center gap-3">
                    <BrandMark className="h-10 w-10" />
                    <div>
                        <p
                            className="mm-serif tracking-[0.24em]"
                            style={{ color: C.champagne }}
                        >
                            MUSEMAP EGYPT
                        </p>
                        <p
                            className="text-[10px] uppercase tracking-[0.36em]"
                            style={{ color: C.gray }}
                        >
                            Egyptian Museums Digital Hub
                        </p>
                    </div>
                </div>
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
                className="mx-auto flex max-w-360 flex-col gap-2 border-t px-5 py-6 text-[11px] md:flex-row md:justify-between md:px-10"
                style={{ borderColor: `${C.bronze}33`, color: C.gray }}
            >
                <p>
                    © 2026 MuseMap Egypt · University graduation project
                    prototype
                </p>
            </div>
        </footer>
    );
}
