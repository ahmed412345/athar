"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { Globe, Menu, X } from "lucide-react";
import { C } from "@/lib/colors";
import { BrandMark } from "./BrandMark";

export function Header() {
    const t = useTranslations("Header");
    const tRaw = useTranslations(); // لجلب المصفوفة الخام عبر raw
    const navItems = tRaw.raw("Nav"); // جلب مصفوفة الروابط من ملف الترجمة مباشرة

    const locale = useLocale();
    const router = useRouter();
    const pathname = usePathname();

    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const toggleLanguage = () => {
        const nextLocale = locale === "en" ? "ar" : "en";

        // تمرير الـ pathname الحالي مباشرة للـ router
        router.replace(pathname, { locale: nextLocale });
    };

    return (
        <header
            className="fixed inset-x-0 top-0 z-50 transition-all duration-500"
            style={{
                background:
                    scrolled || open ? "rgba(5,7,7,0.82)" : "transparent",
                backdropFilter: scrolled || open ? "blur(14px)" : "none",
                borderBottom: `1px solid ${scrolled ? `${C.bronze}55` : "transparent"}`,
            }}
        >
            <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-6 px-5 md:px-10">
                <Link
                    href="/"
                    className="flex items-center gap-3"
                    aria-label="MuseMap Egypt home"
                >
                    {BrandMark && <BrandMark />}
                    <span className="leading-tight">
                        <span
                            className="mm-serif block text-lg tracking-[0.2em]"
                            style={{ color: C.champagne }}
                        >
                            MuseMap Egypt
                        </span>
                        <span
                            className="block text-[9px] uppercase tracking-[0.42em]"
                            style={{ color: C.gray }}
                        >
                            Digital Heritage
                        </span>
                    </span>
                </Link>

                {/* القائمة الرئيسية للشاشات الكبيرة */}
                <nav aria-label="Primary" className="hidden xl:block">
                    <ul className="flex items-center gap-8">
                        {navItems.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="relative py-2 text-[13px] tracking-wide transition-colors hover:text-[#E0BD86]"
                                        style={{
                                            color: isActive
                                                ? C.champagne
                                                : C.gray,
                                        }}
                                        aria-current={
                                            isActive ? "true" : undefined
                                        }
                                    >
                                        {link.title}
                                        {isActive && (
                                            <motion.span
                                                layoutId="nav-underline"
                                                className="absolute inset-x-0 -bottom-0.5 h-px"
                                                style={{
                                                    background: C.turquoise,
                                                }}
                                            />
                                        )}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="flex items-center gap-3">
                    {/* زر تغيير اللغة */}
                    <button
                        type="button"
                        onClick={toggleLanguage}
                        className="flex cursor-pointer items-center gap-2 rounded-full border px-3 py-2 text-xs transition-colors hover:border-[#C5A06A]"
                        style={{ borderColor: `${C.bronze}88`, color: C.ivory }}
                        aria-label={
                            locale === "en"
                                ? "Switch to Arabic"
                                : "Switch to English"
                        }
                    >
                        <Globe
                            className="h-3.5 w-3.5"
                            style={{ color: C.gold }}
                            aria-hidden="true"
                        />
                        <span className={locale === "ar" ? "opacity-50" : ""}>
                            EN
                        </span>
                        <span aria-hidden="true" style={{ color: C.bronze }}>
                            |
                        </span>
                        <span className={locale === "en" ? "opacity-50" : ""}>
                            عربي
                        </span>
                    </button>

                    <Link
                        href="/trips"
                        className="hidden rounded-full border px-5 py-2 text-xs tracking-wide transition-colors hover:bg-[#C5A06A] hover:text-[#050707] md:inline-flex"
                        style={{ borderColor: C.gold, color: C.champagne }}
                    >
                        {t("begin")}
                    </Link>

                    {/* زر قائمة الموبايل */}
                    <button
                        type="button"
                        className="rounded-full border p-2 xl:hidden"
                        style={{ borderColor: `${C.bronze}88`, color: C.ivory }}
                        onClick={() => setOpen((v) => !v)}
                        aria-expanded={open}
                        aria-controls="mobile-nav"
                        aria-label={open ? "Close menu" : "Open menu"}
                    >
                        {open ? (
                            <X className="h-5 w-5" />
                        ) : (
                            <Menu className="h-5 w-5" />
                        )}
                    </button>
                </div>
            </div>

            {/* قائمة الموبايل المنسدلة */}
            <AnimatePresence>
                {open && (
                    <motion.nav
                        id="mobile-nav"
                        aria-label="Mobile"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="border-t px-5 pb-6 xl:hidden"
                        style={{ borderColor: `${C.bronze}55` }}
                    >
                        <ul className="grid gap-1 pt-4">
                            {navItems.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        onClick={() => setOpen(false)}
                                        className="mm-serif block py-2 text-2xl transition-colors hover:text-[#E0BD86]"
                                        style={{ color: C.ivory }}
                                    >
                                        {link.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </motion.nav>
                )}
            </AnimatePresence>
        </header>
    );
}
