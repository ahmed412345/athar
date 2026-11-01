"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";

import { PAGE_ONE_HREF } from "@/components/knowledge-worlds/constants/pageOneHref";
import { NAV } from "@/components/knowledge-worlds/constants/nav";
import { Logo } from "@/components/knowledge-worlds/layout/Logo";

export function SiteHeader() {
    const [open, setOpen] = useState(false);
    return (
        <header className="sticky top-0 z-40 border-b border-white/5 bg-[#050707]/80 backdrop-blur-xl">
            <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 py-4 sm:px-8">
                <Logo />
                <nav
                    aria-label="التنقل الرئيسي"
                    className="hidden items-center gap-8 lg:flex"
                >
                    {NAV.map((n) => (
                        <a
                            key={n.href}
                            href={n.href}
                            className="text-sm text-[#AAA9A3] transition hover:text-[#E0BD86]"
                        >
                            {n.label}
                        </a>
                    ))}
                </nav>
                <div className="flex items-center gap-3">
                    <a
                        href={PAGE_ONE_HREF}
                        className="hidden items-center gap-2 rounded-full border border-[#C5A06A]/40 px-4 py-2 text-sm text-[#E0BD86] transition hover:bg-[#C5A06A]/10 sm:inline-flex"
                    >
                        <ArrowRight className="h-4 w-4" /> العودة إلى رحلة
                        اكتشاف القطعة
                    </a>
                    <button
                        type="button"
                        className="rounded-full border border-white/10 p-2 text-[#E8E2D8] lg:hidden"
                        aria-expanded={open}
                        aria-controls="mobile-nav"
                        aria-label="القائمة"
                        onClick={() => setOpen((o) => !o)}
                    >
                        {open ? (
                            <X className="h-5 w-5" />
                        ) : (
                            <Menu className="h-5 w-5" />
                        )}
                    </button>
                </div>
            </div>
            <AnimatePresence>
                {open && (
                    <motion.nav
                        id="mobile-nav"
                        aria-label="التنقل في الجوال"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-t border-white/5 lg:hidden"
                    >
                        <div className="flex flex-col gap-1 px-5 py-4">
                            {NAV.map((n) => (
                                <a
                                    key={n.href}
                                    href={n.href}
                                    onClick={() => setOpen(false)}
                                    className="rounded-xl px-3 py-3 text-[#E8E2D8] hover:bg-white/5"
                                >
                                    {n.label}
                                </a>
                            ))}
                            <a
                                href={PAGE_ONE_HREF}
                                className="rounded-xl px-3 py-3 text-[#E0BD86] hover:bg-white/5"
                            >
                                العودة إلى رحلة اكتشاف القطعة
                            </a>
                        </div>
                    </motion.nav>
                )}
            </AnimatePresence>
        </header>
    );
}
