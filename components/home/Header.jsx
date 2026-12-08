"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import { Box, Globe, Menu, X } from "lucide-react";
import { C } from "@/lib/colors";
import Logo from "./logo";

export function Header() {
    const t = useTranslations("Header");
    const tRaw = useTranslations(); // لجلب المصفوفة الخام عبر raw
    const navItems = tRaw.raw("Nav"); // جلب مصفوفة الروابط من ملف الترجمة مباشرة

    const locale = useLocale();
    const pathname = usePathname();
    const nextLocale = locale === "en" ? "ar" : "en";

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

    const isImmersiveRoute =
        checkIsActive("/athari") ||
        checkIsActive("/kemet-game") ||
        checkIsActive("/map");
    const solidHeader = scrolled || open || isImmersiveRoute;

    return (
        <>
            <div
                className={`fixed inset-0 bg-black/50 z-1001 xl:hidden ${open ? "block" : "hidden"}`}
                onClick={() => setOpen(false)}
            />
            <header
                className="fixed inset-x-0 top-0 z-1002 transition-all duration-500"
                style={{
                    background: solidHeader
                        ? "rgba(5,7,7,0.92)"
                        : "transparent",
                    backdropFilter: solidHeader ? "blur(14px)" : "none",
                    WebkitBackdropFilter: solidHeader ? "blur(14px)" : "none",
                    borderBottom: `1px solid ${solidHeader ? `${C.bronze}55` : "transparent"}`,
                }}
            >
                <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:gap-4 sm:px-5 md:h-20 md:gap-6 md:px-10">
                    <Logo />

                    {/* القائمة الرئيسية للشاشات الكبيرة */}
                    <nav
                        aria-label="Primary"
                        className="hidden min-w-0 xl:block"
                    >
                        <ul className="flex items-center gap-4 2xl:gap-7">
                            {navItems.map((link) => {
                                const isActive = checkIsActive(link.href);
                                const is3DRoute = link.href === "/athari";
                                return (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            prefetch={
                                                is3DRoute ? false : undefined
                                            }
                                            className={`relative inline-flex items-center gap-1.5 whitespace-nowrap transition-colors duration-300 hover:text-[${C.champagne}]! ${
                                                is3DRoute
                                                    ? "rounded-full border px-3 py-1.5 text-[14px] 2xl:text-[15px]"
                                                    : "py-2 text-[15px] tracking-wide 2xl:text-[16px]"
                                            }`}
                                            style={
                                                is3DRoute
                                                    ? {
                                                          color: isActive
                                                              ? C.champagne
                                                              : C.ivory,
                                                          borderColor: isActive
                                                              ? C.turquoise
                                                              : `${C.turquoise}55`,
                                                          background: isActive
                                                              ? `${C.turquoise}20`
                                                              : `${C.turquoise}0d`,
                                                      }
                                                    : {
                                                          color: isActive
                                                              ? C.champagne
                                                              : C.gray,
                                                      }
                                            }
                                            aria-current={
                                                isActive ? "page" : undefined
                                            }
                                        >
                                            {is3DRoute && (
                                                <Box
                                                    className="h-3.5 w-3.5 shrink-0"
                                                    style={{
                                                        color: C.turquoise,
                                                    }}
                                                    aria-hidden="true"
                                                />
                                            )}
                                            {link.title}
                                            {isActive && !is3DRoute && (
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
                        {/* رابط تغيير اللغة باستخدام Link ليلتقطه NavigationLoader */}
                        <Link
                            href={pathname}
                            locale={nextLocale}
                            replace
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
                                    const is3DRoute = link.href === "/athari";
                                    return (
                                        <li key={link.href}>
                                            <Link
                                                href={link.href}
                                                prefetch={
                                                    is3DRoute
                                                        ? false
                                                        : undefined
                                                }
                                                onClick={() => setOpen(false)}
                                                className="mm-serif flex items-center gap-2.5 py-2.5 text-xl transition-colors hover:text-[#E0BD86] sm:text-2xl"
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
                                                {is3DRoute && (
                                                    <Box
                                                        className="h-5 w-5 shrink-0"
                                                        style={{
                                                            color: C.turquoise,
                                                        }}
                                                        aria-hidden="true"
                                                    />
                                                )}
                                                <span>{link.title}</span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </motion.nav>
                    )}
                </AnimatePresence>
            </header>
        </>
    );
}
