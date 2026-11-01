"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";

export function Modal({ open, onClose, title, subtitle, children }) {
    const t = useTranslations("KnowledgeWorlds.ui");
    const closeRef = useRef(null);
    useEffect(() => {
        if (!open) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        closeRef.current?.focus();
        return () => {
            document.body.style.overflow = prev;
            window.removeEventListener("keydown", onKey);
        };
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <button
                        type="button"
                        aria-label={t("closeModalAria")}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        onClick={onClose}
                    />
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-label={title}
                        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-t-3xl border border-[#C5A06A]/25 bg-[#0b0e0d] shadow-2xl sm:rounded-3xl"
                        initial={{ y: 60, opacity: 0, scale: 0.97 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: 40, opacity: 0, scale: 0.98 }}
                        transition={{
                            duration: 0.45,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                    >
                        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/5 bg-[#0b0e0d]/95 px-6 py-5 backdrop-blur">
                            <div>
                                <p
                                    className="text-[11px] tracking-[0.3em] text-[#16A6A0]"
                                    dir="ltr"
                                >
                                    {subtitle}
                                </p>
                                <h3 className="mt-1 font-display text-2xl text-[#E0BD86]">
                                    {title}
                                </h3>
                            </div>
                            <button
                                ref={closeRef}
                                type="button"
                                onClick={onClose}
                                aria-label={t("closeAria")}
                                className="rounded-full border border-white/10 p-2 text-[#E8E2D8] transition hover:border-[#16A6A0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="p-6">{children}</div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
