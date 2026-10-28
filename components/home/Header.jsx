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

    // قفل قائمة الموبايل عند تغيير الصفحة
    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    // قفل القائمة تلقائياً لو الشاشة كبرت لحجم الديسكتوب (xl = 1280px)
    useEffect(() => {
        const mq = window.matchMedia("(min-width: 1280px)");
        const onChange = (e) => {
            if (e.matches) setOpen(false);
        };
        mq.addEventListener("change", onChange);
        return () => mq.removeEventListener("change", onChange);
    }, []);

    // منع سكرول الصفحة والقائمة مفتوحة
    useEffect(() => {
        const prev = document.body.style.overflow;
        document.body.style.overflow = open ? "hidden" : prev;
        return () => {
            document.body.style.overflow = prev;
        };
    }, [open]);

    const toggleLanguage = () => {
        const nextLocale = locale === "en" ? "ar" : "en";
        router.replace(pathname, { locale: nextLocale });
    };

    // دالة ذكية للتحقق مما إذا كانت التبويبة نشطة (تتدعم المطابقة التامة أو لو المسار يبدأ بها)
    const checkIsActive = (href) => {
        if (!pathname) return false;

        // لو الـ href هي الرئيسية فقط
        if (href === "/") {
            return pathname === "/" || pathname === `/${locale}`;
        }

        // لو المسار يبدأ برابط التبويبة (مثلا /trips/123 تطابق /trips)
        return pathname === href || pathname.startsWith(`${href}/`);
    };

    return (
        <>
            <div
                className={`fixed inset-0 bg-black/50 z-1001 xl:hidden ${open ? "block" : "hidden"}`}
                onClick={() => setOpen(false)}
            />
            <header
                className="fixed inset-x-0 top-0 z-1002 transition-all duration-500"
                style={{
                    background:
                        scrolled || open ? "rgba(5,7,7,0.92)" : "transparent",
                    backdropFilter: scrolled || open ? "blur(14px)" : "none",
                    WebkitBackdropFilter:
                        scrolled || open ? "blur(14px)" : "none",
                    borderBottom: `1px solid ${scrolled || open ? `${C.bronze}55` : "transparent"}`,
                }}
            >
                <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:gap-4 sm:px-5 md:h-20 md:gap-6 md:px-10">
                    <Link
                        href="/"
                        className="flex min-w-0 shrink items-center gap-2 sm:gap-3"
                        aria-label="MuseMap Egypt home"
                    >
                        {BrandMark && (
                            <span className="shrink-0">
                                <BrandMark />
                            </span>
                        )}
                        <span className="min-w-0 leading-tight">
                            <span
                                className="mm-serif block truncate text-base tracking-[0.12em] sm:text-lg sm:tracking-[0.2em]"
                                style={{ color: C.champagne }}
                            >
                                MuseMap Egypt
                            </span>
                            <span
                                className="hidden text-[9px] uppercase tracking-[0.42em] sm:block"
                                style={{ color: C.gray }}
                            >
                                Digital Heritage
                            </span>
                        </span>
                    </Link>

                    {/* القائمة الرئيسية للشاشات الكبيرة */}
                    <nav
                        aria-label="Primary"
                        className="hidden min-w-0 xl:block"
                    >
                        <ul className="flex items-center gap-5 2xl:gap-8">
                            {navItems.map((link) => {
                                const isActive = checkIsActive(link.href);
                                return (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className={`relative whitespace-nowrap py-2 text-[16px] tracking-wide transition-colors duration-300 hover:text-[${C.champagne}]!`}
                                            style={{
                                                color: isActive
                                                    ? C.champagne
                                                    : C.gray,
                                            }}
                                            aria-current={
                                                isActive ? "page" : undefined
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

                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                        {/* زر تغيير اللغة */}
                        <button
                            type="button"
                            onClick={toggleLanguage}
                            className="flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-2 text-xs transition-colors hover:border-[#C5A06A] sm:gap-2 sm:px-3"
                            style={{
                                borderColor: `${C.bronze}88`,
                                color: C.ivory,
                            }}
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
                            <span
                                className={`${locale === "ar" ? "opacity-50" : ""} ${locale === "en" ? "hidden sm:inline" : ""}`}
                            >
                                EN
                            </span>
                            <span
                                aria-hidden="true"
                                className="hidden sm:inline"
                                style={{ color: C.bronze }}
                            >
                                |
                            </span>
                            <span
                                className={`${locale === "en" ? "opacity-50" : ""} ${locale === "ar" ? "hidden sm:inline" : ""}`}
                            >
                                عربي
                            </span>
                        </button>

                        <Link
                            href="/trips"
                            className="hidden whitespace-nowrap rounded-full border px-4 py-2 text-xs tracking-wide transition-colors hover:bg-[#C5A06A] hover:text-[#050707] md:inline-flex lg:px-5"
                            style={{ borderColor: C.gold, color: C.champagne }}
                        >
                            {t("begin")}
                        </Link>

                        {/* زر قائمة الموبايل */}
                        <button
                            type="button"
                            className="flex h-9 w-9 items-center justify-center rounded-full border xl:hidden"
                            style={{
                                borderColor: `${C.bronze}88`,
                                color: C.ivory,
                            }}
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
                            className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t px-5 pb-8 md:max-h-[calc(100dvh-5rem)] xl:hidden"
                            style={{ borderColor: `${C.bronze}55` }}
                        >
                            <ul className="grid gap-1 pt-4">
                                {navItems.map((link) => {
                                    const isActive = checkIsActive(link.href);
                                    return (
                                        <li key={link.href}>
                                            <Link
                                                href={link.href}
                                                onClick={() => setOpen(false)}
                                                className="mm-serif block py-2.5 text-xl transition-colors hover:text-[#E0BD86] sm:text-2xl"
                                                style={{
                                                    color: isActive
                                                        ? C.champagne
                                                        : C.ivory,
                                                }}
                                                aria-current={
                                                    isActive
                                                        ? "page"
                                                        : undefined
                                                }
                                            >
                                                {link.title}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>

                            <Link
                                href="/trips"
                                onClick={() => setOpen(false)}
                                className="mt-5 inline-flex w-full items-center justify-center rounded-full border px-5 py-3 text-sm tracking-wide transition-colors hover:bg-[#C5A06A] hover:text-[#050707] md:hidden"
                                style={{
                                    borderColor: C.gold,
                                    color: C.champagne,
                                }}
                            >
                                {t("begin")}
                            </Link>
                        </motion.nav>
                    )}
                </AnimatePresence>
            </header>
        </>
    );
}
