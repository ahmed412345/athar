"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import {
    Box,
    ChevronDown,
    Compass,
    Cpu,
    Crown,
    Globe,
    Menu,
    PawPrint,
    ScrollText,
    X,
} from "lucide-react";
import { C } from "@/lib/colors";
import Logo from "./logo";

const SUBMENU_ICONS = {
    compass: Compass,
    scroll: ScrollText,
    cpu: Cpu,
    crown: Crown,
    paw: PawPrint,
};

export function Header() {
    const t = useTranslations("Header");
    const tRaw = useTranslations(); // لجلب المصفوفة الخام عبر raw
    const navItems = tRaw.raw("Nav"); // جلب مصفوفة الروابط من ملف الترجمة مباشرة

    const locale = useLocale();
    const pathname = usePathname();
    const nextLocale = locale === "en" ? "ar" : "en";

    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState(null);
    const [mobileDropdown, setMobileDropdown] = useState(null);

    const dropdownRef = useRef(null);
    const closeTimerRef = useRef(null);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // قفل قائمة الموبايل والقائمة المنسدلة عند تغيير الصفحة
    useEffect(() => {
        setOpen(false);
        setOpenDropdown(null);
    }, [pathname]);

    // قفل القائمة المنسدلة عند الضغط خارجها أو على Escape
    useEffect(() => {
        const onClickOutside = (e) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(e.target)
            ) {
                setOpenDropdown(null);
            }
        };
        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                setOpenDropdown(null);
            }
        };
        document.addEventListener("mousedown", onClickOutside);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("mousedown", onClickOutside);
            document.removeEventListener("keydown", onKeyDown);
            if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
        };
    }, []);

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

    // دالة ذكية للتحقق مما إذا كانت التبويبة نشطة (تدعم المطابقة التامة أو لو المسار يبدأ بها)
    const checkIsActive = (href) => {
        if (!pathname) return false;

        if (href === "/") {
            return pathname === "/" || pathname === `/${locale}`;
        }

        return pathname === href || pathname.startsWith(`${href}/`);
    };

    // دالة دقيقة لتحديد العنصر النشط داخل القائمة المنسدلة
    const checkChildIsActive = (child, parentHref) => {
        if (!pathname) return false;
        const patterns =
            Array.isArray(child.match) && child.match.length > 0
                ? child.match
                : [child.href];

        return patterns.some((pattern) => {
            if (pattern === parentHref) {
                return pathname === pattern;
            }
            return pathname === pattern || pathname.startsWith(`${pattern}/`);
        });
    };

    const handleDropdownEnter = (href) => {
        if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
        setOpenDropdown(href);
    };

    const handleDropdownLeave = () => {
        if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
        closeTimerRef.current = setTimeout(() => {
            setOpenDropdown(null);
        }, 140);
    };

    const isEducationSubJourney =
        checkIsActive("/museum-education/mummification") ||
        checkIsActive("/museum-education/canopic-jars") ||
        checkIsActive("/museum-education/prosthetics") ||
        checkIsActive("/museum-education/eternal-gold") ||
        checkIsActive("/museum-education/ancient-animals");

    const isImmersiveRoute =
        checkIsActive("/athari") ||
        checkIsActive("/kemet-game") ||
        checkIsActive("/map") ||
        isEducationSubJourney;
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
                                const hasChildren =
                                    Array.isArray(link.children) &&
                                    link.children.length > 0;

                                if (hasChildren) {
                                    const isMenuOpen =
                                        openDropdown === link.href;
                                    return (
                                        <li
                                            key={link.href}
                                            ref={dropdownRef}
                                            className="relative"
                                            onMouseEnter={() =>
                                                handleDropdownEnter(link.href)
                                            }
                                            onMouseLeave={handleDropdownLeave}
                                        >
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setOpenDropdown((prev) =>
                                                        prev === link.href
                                                            ? null
                                                            : link.href,
                                                    )
                                                }
                                                aria-expanded={isMenuOpen}
                                                aria-haspopup="menu"
                                                className="relative inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap py-2 text-[15px] tracking-wide transition-colors duration-300 hover:text-[#E0BD86]! 2xl:text-[16px]"
                                                style={{
                                                    color:
                                                        isActive || isMenuOpen
                                                            ? C.champagne
                                                            : C.gray,
                                                }}
                                            >
                                                <span>{link.title}</span>
                                                <ChevronDown
                                                    className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                                                        isMenuOpen
                                                            ? "rotate-180"
                                                            : ""
                                                    }`}
                                                    style={{
                                                        color:
                                                            isActive ||
                                                            isMenuOpen
                                                                ? C.turquoise
                                                                : C.gold,
                                                    }}
                                                    strokeWidth={2}
                                                    aria-hidden="true"
                                                />
                                                {isActive && (
                                                    <motion.span
                                                        layoutId="nav-underline"
                                                        className="absolute inset-x-0 -bottom-0.5 h-px"
                                                        style={{
                                                            background:
                                                                C.turquoise,
                                                        }}
                                                    />
                                                )}
                                            </button>

                                            <AnimatePresence>
                                                {isMenuOpen && (
                                                    <motion.div
                                                        role="menu"
                                                        aria-label={link.title}
                                                        initial={{
                                                            opacity: 0,
                                                            y: 6,
                                                            scale: 0.98,
                                                        }}
                                                        animate={{
                                                            opacity: 1,
                                                            y: 0,
                                                            scale: 1,
                                                        }}
                                                        exit={{
                                                            opacity: 0,
                                                            y: 4,
                                                            scale: 0.98,
                                                        }}
                                                        transition={{
                                                            duration: 0.16,
                                                            ease: "easeOut",
                                                        }}
                                                        className="absolute start-0 top-full z-1003 mt-2 w-64 overflow-hidden rounded-xl border p-1.5 shadow-[0_18px_45px_rgba(0,0,0,0.65)] backdrop-blur-xl"
                                                        style={{
                                                            background:
                                                                "rgba(9, 13, 12, 0.96)",
                                                            borderColor: `${C.bronze}75`,
                                                        }}
                                                    >
                                                        <div
                                                            className="pointer-events-none absolute inset-x-4 top-0 h-px"
                                                            style={{
                                                                background: `linear-gradient(90deg, transparent, ${C.gold}88, transparent)`,
                                                            }}
                                                        />
                                                        <ul className="flex flex-col gap-0.5">
                                                            {link.children.map(
                                                                (child) => {
                                                                    const childActive =
                                                                        checkChildIsActive(
                                                                            child,
                                                                            link.href,
                                                                        );
                                                                    const IconComp =
                                                                        SUBMENU_ICONS[
                                                                            child
                                                                                .icon
                                                                        ] ||
                                                                        Compass;
                                                                    return (
                                                                        <li
                                                                            key={
                                                                                child.href
                                                                            }
                                                                            role="none"
                                                                        >
                                                                            <Link
                                                                                role="menuitem"
                                                                                href={
                                                                                    child.href
                                                                                }
                                                                                onClick={() =>
                                                                                    setOpenDropdown(
                                                                                        null,
                                                                                    )
                                                                                }
                                                                                className="group flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[13.5px] transition-all duration-200 hover:bg-white/[0.06]"
                                                                                style={{
                                                                                    background:
                                                                                        childActive
                                                                                            ? `${C.turquoise}1c`
                                                                                            : undefined,
                                                                                    color: childActive
                                                                                        ? C.champagne
                                                                                        : C.ivory,
                                                                                }}
                                                                                aria-current={
                                                                                    childActive
                                                                                        ? "page"
                                                                                        : undefined
                                                                                }
                                                                            >
                                                                                <span className="flex min-w-0 items-center gap-2.5">
                                                                                    <IconComp
                                                                                        className="h-3.5 w-3.5 shrink-0 transition-colors"
                                                                                        strokeWidth={
                                                                                            1.75
                                                                                        }
                                                                                        style={{
                                                                                            color: childActive
                                                                                                ? C.turquoise
                                                                                                : C.gold,
                                                                                        }}
                                                                                        aria-hidden="true"
                                                                                    />
                                                                                    <span className="truncate font-medium group-hover:text-[#E0BD86]">
                                                                                        {
                                                                                            child.title
                                                                                        }
                                                                                    </span>
                                                                                </span>
                                                                                {child.badge ? (
                                                                                    <span
                                                                                        className="shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] leading-none"
                                                                                        style={{
                                                                                            borderColor: `${C.gold}55`,
                                                                                            color: C.champagne,
                                                                                            background: `${C.gold}16`,
                                                                                        }}
                                                                                    >
                                                                                        {
                                                                                            child.badge
                                                                                        }
                                                                                    </span>
                                                                                ) : childActive ? (
                                                                                    <span
                                                                                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                                                                                        style={{
                                                                                            background:
                                                                                                C.turquoise,
                                                                                        }}
                                                                                    />
                                                                                ) : null}
                                                                            </Link>
                                                                        </li>
                                                                    );
                                                                },
                                                            )}
                                                        </ul>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </li>
                                    );
                                }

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
                                    const hasChildren =
                                        Array.isArray(link.children) &&
                                        link.children.length > 0;

                                    if (hasChildren) {
                                        const isExpanded =
                                            mobileDropdown === link.href ||
                                            (mobileDropdown === null &&
                                                isActive);
                                        return (
                                            <li key={link.href}>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setMobileDropdown(
                                                            isExpanded
                                                                ? "__closed__"
                                                                : link.href,
                                                        )
                                                    }
                                                    aria-expanded={isExpanded}
                                                    className="mm-serif flex w-full cursor-pointer items-center justify-between gap-2.5 py-2.5 text-xl transition-colors hover:text-[#E0BD86] sm:text-2xl"
                                                    style={{
                                                        color: isActive
                                                            ? C.champagne
                                                            : C.ivory,
                                                    }}
                                                >
                                                    <span>{link.title}</span>
                                                    <ChevronDown
                                                        className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                                                            isExpanded
                                                                ? "rotate-180"
                                                                : ""
                                                        }`}
                                                        style={{
                                                            color: isActive
                                                                ? C.turquoise
                                                                : C.gold,
                                                        }}
                                                        strokeWidth={1.75}
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                                <AnimatePresence initial={false}>
                                                    {isExpanded && (
                                                        <motion.ul
                                                            initial={{
                                                                height: 0,
                                                                opacity: 0,
                                                            }}
                                                            animate={{
                                                                height: "auto",
                                                                opacity: 1,
                                                            }}
                                                            exit={{
                                                                height: 0,
                                                                opacity: 0,
                                                            }}
                                                            transition={{
                                                                duration: 0.2,
                                                            }}
                                                            className="ms-2 mb-2 flex flex-col gap-1 overflow-hidden border-s ps-4"
                                                            style={{
                                                                borderColor: `${C.bronze}66`,
                                                            }}
                                                        >
                                                            {link.children.map(
                                                                (child) => {
                                                                    const childActive =
                                                                        checkChildIsActive(
                                                                            child,
                                                                            link.href,
                                                                        );
                                                                    const IconComp =
                                                                        SUBMENU_ICONS[
                                                                            child
                                                                                .icon
                                                                        ] ||
                                                                        Compass;
                                                                    return (
                                                                        <li
                                                                            key={
                                                                                child.href
                                                                            }
                                                                        >
                                                                            <Link
                                                                                href={
                                                                                    child.href
                                                                                }
                                                                                onClick={() =>
                                                                                    setOpen(
                                                                                        false,
                                                                                    )
                                                                                }
                                                                                className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-base transition-colors hover:bg-white/[0.05] hover:text-[#E0BD86]"
                                                                                style={{
                                                                                    color: childActive
                                                                                        ? C.champagne
                                                                                        : C.gray,
                                                                                    background:
                                                                                        childActive
                                                                                            ? `${C.turquoise}1a`
                                                                                            : undefined,
                                                                                }}
                                                                                aria-current={
                                                                                    childActive
                                                                                        ? "page"
                                                                                        : undefined
                                                                                }
                                                                            >
                                                                                <span className="flex items-center gap-2.5">
                                                                                    <IconComp
                                                                                        className="h-4 w-4 shrink-0"
                                                                                        strokeWidth={
                                                                                            1.75
                                                                                        }
                                                                                        style={{
                                                                                            color: childActive
                                                                                                ? C.turquoise
                                                                                                : C.gold,
                                                                                        }}
                                                                                        aria-hidden="true"
                                                                                    />
                                                                                    <span>
                                                                                        {
                                                                                            child.title
                                                                                        }
                                                                                    </span>
                                                                                </span>
                                                                                {child.badge && (
                                                                                    <span
                                                                                        className="rounded-full border px-2 py-0.5 text-[11px] leading-none"
                                                                                        style={{
                                                                                            borderColor: `${C.gold}55`,
                                                                                            color: C.champagne,
                                                                                            background: `${C.gold}16`,
                                                                                        }}
                                                                                    >
                                                                                        {
                                                                                            child.badge
                                                                                        }
                                                                                    </span>
                                                                                )}
                                                                            </Link>
                                                                        </li>
                                                                    );
                                                                },
                                                            )}
                                                        </motion.ul>
                                                    )}
                                                </AnimatePresence>
                                            </li>
                                        );
                                    }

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
