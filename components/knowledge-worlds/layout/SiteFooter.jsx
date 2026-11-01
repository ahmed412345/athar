"use client";

import { BookOpen } from "lucide-react";

import { PAGE_ONE_HREF } from "@/components/knowledge-worlds/constants/pageOneHref";
import { NAV } from "@/components/knowledge-worlds/constants/nav";
import { Logo } from "@/components/knowledge-worlds/layout/Logo";

export function SiteFooter() {
    return (
        <footer className="border-t border-white/5 px-5 py-12 sm:px-8">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
                <Logo />
                <nav
                    aria-label="روابط التذييل"
                    className="flex flex-wrap justify-center gap-6 text-sm text-[#AAA9A3]"
                >
                    <a href={PAGE_ONE_HREF} className="hover:text-[#E0BD86]">
                        رحلة اكتشاف القطعة
                    </a>
                    {NAV.map((n) => (
                        <a
                            key={n.href}
                            href={n.href}
                            className="hover:text-[#E0BD86]"
                        >
                            {n.label}
                        </a>
                    ))}
                </nav>
                <p className="flex items-center gap-2 text-xs text-[#AAA9A3]">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    {"التربية المتحفية — MUSEMAP EGYPT"}
                </p>
            </div>
            <p className="mx-auto mt-8 max-w-3xl text-center text-[11px] leading-relaxed text-[#AAA9A3]/70">
                المحتوى التعليمي مستند إلى نشاط «العملة: قيمتها وتأثيرها في
                حياتنا» من دليل التربية المتحفية. الصور المرافقة والأسعار
                والعينات نماذج توضيحية، ولا تمثّل قطعًا موثّقة من مجموعة المتحف.
            </p>
        </footer>
    );
}
