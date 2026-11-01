"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { C } from "@/lib/colors";

export function SiteFooter({ nextPageHref, homeHref }) {
    const t = useTranslations("ArtifactDiscovery.header");
    const Arrow = useLocale() === "ar" ? ArrowLeft : ArrowRight;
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
                <p style={{ color: C.gray }}>{t("footerMeta")}</p>
                <Link
                    href={nextPageHref}
                    className="mm-navlink inline-flex items-center gap-2"
                >
                    {t("footerNext")}
                    <Arrow aria-hidden="true" className="size-4" />
                </Link>
            </div>
        </footer>
    );
}
