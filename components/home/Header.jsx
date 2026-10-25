// "use client";
// import { useEffect, useState } from "react";
// import { AnimatePresence, motion } from "framer-motion";

// import { Globe, Menu, Sparkles as SparklesIcon, X } from "lucide-react";
// export function Header({ t, lang, setLang, active, BrandMark, C }) {
//     const [scrolled, setScrolled] = useState(false);
//     const [open, setOpen] = useState(false);
//     useEffect(() => {
//         const onScroll = () => setScrolled(window.scrollY > 24);
//         onScroll();
//         window.addEventListener("scroll", onScroll, { passive: true });
//         return () => window.removeEventListener("scroll", onScroll);
//     }, []);
//     return (
//         <header
//             className="fixed inset-x-0 top-0 z-50 transition-all duration-500"
//             style={{
//                 background:
//                     scrolled || open ? "rgba(5,7,7,0.82)" : "transparent",
//                 backdropFilter: scrolled || open ? "blur(14px)" : "none",
//                 borderBottom: `1px solid ${scrolled ? `${C.bronze}55` : "transparent"}`,
//             }}
//         >
//             <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-6 px-5 md:px-10">
//                 <a
//                     href="#top"
//                     className="flex items-center gap-3"
//                     aria-label="MuseMap Egypt home"
//                 >
//                     <BrandMark />
//                     <span className="leading-tight">
//                         <span
//                             className="mm-serif block text-lg tracking-[0.2em]"
//                             style={{ color: C.champagne }}
//                         >
//                             MUSEMAP EGYPT
//                         </span>
//                         <span
//                             className="block text-[9px] uppercase tracking-[0.42em]"
//                             style={{ color: C.gray }}
//                         >
//                             Museums Digital Hub
//                         </span>
//                     </span>
//                 </a>
//                 <nav aria-label="Primary" className="hidden xl:block">
//                     <ul className="flex items-center gap-8">
//                         {t.nav.map(([id, label]) => (
//                             <li key={id}>
//                                 <a
//                                     href={`#${id}`}
//                                     className="relative py-2 text-[13px] tracking-wide transition-colors hover:text-[#E0BD86]"
//                                     style={{
//                                         color:
//                                             active === id
//                                                 ? C.champagne
//                                                 : C.gray,
//                                     }}
//                                     aria-current={
//                                         active === id ? "true" : undefined
//                                     }
//                                 >
//                                     {label}
//                                     {active === id && (
//                                         <motion.span
//                                             layoutId="nav-underline"
//                                             className="absolute inset-x-0 -bottom-0.5 h-px"
//                                             style={{ background: C.turquoise }}
//                                         />
//                                     )}
//                                 </a>
//                             </li>
//                         ))}
//                     </ul>
//                 </nav>
//                 <div className="flex items-center gap-3">
//                     <button
//                         type="button"
//                         onClick={() => setLang(lang === "en" ? "ar" : "en")}
//                         className="flex cursor-pointer items-center gap-2 rounded-full border px-3 py-2 text-xs transition-colors hover:border-[#C5A06A]"
//                         style={{ borderColor: `${C.bronze}88`, color: C.ivory }}
//                         aria-label={
//                             lang === "en"
//                                 ? "Switch to Arabic"
//                                 : "Switch to English"
//                         }
//                     >
//                         <Globe
//                             className="h-3.5 w-3.5"
//                             style={{ color: C.gold }}
//                             aria-hidden="true"
//                         />
//                         <span className={lang === "ar" ? "opacity-50" : ""}>
//                             EN
//                         </span>
//                         <span aria-hidden="true" style={{ color: C.bronze }}>
//                             |
//                         </span>
//                         <span className={lang === "en" ? "opacity-50" : ""}>
//                             عربي
//                         </span>
//                     </button>
//                     <a
//                         href="#map"
//                         className="hidden rounded-full border px-5 py-2 text-xs tracking-wide transition-colors hover:bg-[#C5A06A] hover:text-[#050707] md:inline-flex"
//                         style={{ borderColor: C.gold, color: C.champagne }}
//                     >
//                         {t.begin}
//                     </a>
//                     <button
//                         type="button"
//                         className="rounded-full border p-2 xl:hidden"
//                         style={{ borderColor: `${C.bronze}88`, color: C.ivory }}
//                         onClick={() => setOpen(v => !v)}
//                         aria-expanded={open}
//                         aria-controls="mobile-nav"
//                         aria-label={open ? "Close menu" : "Open menu"}
//                     >
//                         {open ? (
//                             <X className="h-5 w-5" />
//                         ) : (
//                             <Menu className="h-5 w-5" />
//                         )}
//                     </button>
//                 </div>
//             </div>
//             <AnimatePresence>
//                 {open && (
//                     <motion.nav
//                         id="mobile-nav"
//                         aria-label="Mobile"
//                         initial={{ opacity: 0, y: -10 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         exit={{ opacity: 0, y: -10 }}
//                         className="border-t px-5 pb-6 xl:hidden"
//                         style={{ borderColor: `${C.bronze}55` }}
//                     >
//                         <ul className="grid gap-1 pt-4">
//                             {t.nav.map(([id, label]) => (
//                                 <li key={id}>
//                                     <a
//                                         href={`#${id}`}
//                                         onClick={() => setOpen(false)}
//                                         className="mm-serif block py-2 text-2xl"
//                                         style={{ color: C.ivory }}
//                                     >
//                                         {label}
//                                     </a>
//                                 </li>
//                             ))}
//                         </ul>
//                     </motion.nav>
//                 )}
//             </AnimatePresence>
//         </header>
//     );
// }

"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { Globe, Menu, X } from "lucide-react";
import Link from "next/link";

export function Header() {
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <header
            className="fixed inset-x-0 top-0 z-50 transition-all duration-500"
            style={{
                background:
                    scrolled || open ? "rgba(5,7,7,0.82)" : "transparent",
                backdropFilter: scrolled || open ? "blur(14px)" : "none",
            }}
        >
            <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-6 px-5 md:px-10">
                {/* Brand Logo / Title */}
                <a
                    href="#top"
                    className="flex items-center gap-3"
                    aria-label="MuseMap Egypt home"
                >
                    <span className="leading-tight">
                        <span className="mm-serif block text-lg tracking-[0.2em] text-[#E0BD86]">
                            MUSEMAP EGYPT
                        </span>
                        <span className="block text-[9px] uppercase tracking-[0.42em] text-gray-400">
                            Museums Digital Hub
                        </span>
                    </span>
                </a>

                {/* Desktop Navigation (Can be added statically if needed) */}
                <nav aria-label="Primary" className="hidden xl:block">
                    <ul className="flex items-center gap-8">
                        <Link className="relative py-2 text-[13px] tracking-wide transition-colors hover:text-[#E0BD86]" href="/">الرئيسية</Link>
                        <Link className="relative py-2 text-[13px] tracking-wide transition-colors hover:text-[#E0BD86]" href="/trips">الرحلات</Link>
                    </ul>
                </nav>

                <div className="flex items-center gap-3">
                    <a
                        href="#map"
                        className="hidden rounded-full border border-[#C5A06A] px-5 py-2 text-xs tracking-wide text-[#E0BD86] transition-colors hover:bg-[#C5A06A] hover:text-[#050707] md:inline-flex"
                    >
                        Begin
                    </a>

                    {/* Mobile Menu Toggle Button */}
                    <button
                        type="button"
                        className="rounded-full border border-[#C5A06A]/50 p-2 text-white xl:hidden"
                        onClick={() => setOpen(v => !v)}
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

            {/* Mobile Navigation Drawer */}
            <AnimatePresence>
                {open && (
                    <motion.nav
                        id="mobile-nav"
                        aria-label="Mobile"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="border-t border-[#C5A06A]/35 px-5 pb-6 xl:hidden"
                    >
                        <ul className="grid gap-1 pt-4">
                            {/* أضف روابط الموبايل الثابتة هنا إن رغبت */}
                        </ul>
                    </motion.nav>
                )}
            </AnimatePresence>
        </header>
    );
}
