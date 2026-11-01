"use client";

import { Link } from "@/i18n/routing";
import { ArrowLeft } from "lucide-react";
import { C } from "@/lib/colors";

export function SiteFooter({ nextPageHref, homeHref }) {
    return (
        <footer
            className="border-t"
            style={{ borderColor: `${C.gold}22`, background: C.black }}
        >
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm md:flex-row lg:px-10">
                <Link
                    href={homeHref}
                    dir="ltr"
                    className="font-semibold tracking-[0.28em]"
                    style={{ color: C.champagne }}
                >
                    MUSEMAP EGYPT
                </Link>
                <p style={{ color: C.gray }}>تعليم متحفي · الصفحة 01 من 02</p>
                <Link
                    href={nextPageHref}
                    className="mm-navlink inline-flex items-center gap-2"
                >
                    عملة واحدة، سبعة عوالم من المعرفة
                    <ArrowLeft aria-hidden="true" className="size-4" />
                </Link>
            </div>
        </footer>
    );
}
