"use client";

import { useEffect, useId, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { C } from "@/lib/colors";

import { EASE } from "@/components/artifact-discovery/constants/ease";

export function Modal({ open, onClose, title, image, children }) {
    const t = useTranslations("ArtifactDiscovery.portals");
    const isAr = useLocale() === "ar";
    const closeRef = useRef(null);
    const titleId = useId();
    useEffect(() => {
        if (!open) return undefined;
        const previous = document.activeElement;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        closeRef.current?.focus();
        const onKey = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", onKey);
            previous?.focus?.();
        };
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    dir={isAr ? "rtl" : "ltr"}
                >
                    <button
                        type="button"
                        aria-label={t("closeBackdropAria")}
                        tabIndex={-1}
                        onClick={onClose}
                        className="absolute inset-0 cursor-default backdrop-blur-md"
                        style={{ background: `${C.black}cc` }}
                    />
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby={titleId}
                        initial={{ opacity: 0, y: 40, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 30, scale: 0.98 }}
                        transition={{ duration: 0.5, ease: EASE }}
                        className="relative flex max-h-[92svh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border sm:rounded-3xl"
                        style={{
                            borderColor: `${C.gold}33`,
                            background: C.charcoal,
                        }}
                    >
                        <div className="relative h-28 shrink-0 sm:h-36">
                            {image && (
                                <Image
                                    src={image}
                                    alt=""
                                    fill
                                    sizes="768px"
                                    className="object-cover opacity-60"
                                />
                            )}
                            <div
                                className="absolute inset-0"
                                style={{
                                    background: `linear-gradient(to top, ${C.charcoal}, transparent)`,
                                }}
                            />
                            <h2
                                id={titleId}
                                className="mm-display absolute bottom-3 inset-s-6 text-3xl"
                                style={{ color: C.champagne }}
                            >
                                {title}
                            </h2>
                            <button
                                ref={closeRef}
                                type="button"
                                onClick={onClose}
                                aria-label={t("closeAria")}
                                className="mm-icon-btn absolute top-4 inset-e-4 grid size-10 place-items-center rounded-full"
                            >
                                <X aria-hidden="true" className="size-5" />
                            </button>
                        </div>
                        <div className="overflow-y-auto p-6 pt-4">
                            {children}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
