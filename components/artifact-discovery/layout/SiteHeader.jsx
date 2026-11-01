"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { C } from "@/lib/colors";

import { scrollToId } from "@/components/artifact-discovery/utils/scrollToId";

export function SiteHeader({ nextPageHref, homeHref }) {
    const t = useTranslations("ArtifactDiscovery.header");
    const links = [
        { id: "education", label: t("links.education") },
        { id: "journey", label: t("links.journey") },
        { id: "portals", label: t("links.portals") },
    ];
    return (
        <header
            className="sticky top-0 z-50 border-b backdrop-blur-xl"
            style={{ borderColor: `${C.gold}22`, background: `${C.black}cc` }}
        >
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 lg:px-10">
                <Link
                    href={homeHref}
                    className="flex items-center gap-3"
                    aria-label={t("homeAria")}
                >
                    <span
                        aria-hidden="true"
                        className="grid size-9 place-items-center rounded-full border"
                        style={{ borderColor: `${C.gold}66` }}
                    >
                        <span
                            className="size-3 rotate-45 border"
                            style={{ borderColor: C.champagne }}
                        />
                    </span>
                    <span
                        dir="ltr"
                        className="text-sm font-semibold tracking-[0.28em]"
                        style={{ color: C.champagne }}
                    >
                        MUSEMAP <span style={{ color: C.ivory }}>EGYPT</span>
                    </span>
                </Link>
                <nav
                    aria-label={t("sectionsNavAria")}
                    className="hidden items-center gap-7 md:flex"
                >
                    {links.map((l) => (
                        <button
                            key={l.id}
                            type="button"
                            onClick={() => scrollToId(l.id)}
                            className="mm-navlink text-sm transition-colors"
                        >
                            {l.label}
                        </button>
                    ))}
                </nav>
                <div
                    className="flex items-center gap-1 rounded-full border p-1 text-xs"
                    style={{ borderColor: `${C.gold}33` }}
                >
                    <span
                        aria-current="page"
                        className="rounded-full px-3 py-1.5 font-semibold"
                        style={{
                            background: `${C.gold}22`,
                            color: C.champagne,
                        }}
                    >
                        {t("page1")}
                    </span>
                    <Link
                        href={nextPageHref}
                        className="mm-navlink hidden rounded-full px-3 py-1.5 sm:inline"
                    >
                        {t("page2")}
                    </Link>
                </div>
            </div>
        </header>
    );
}
