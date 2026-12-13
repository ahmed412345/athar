"use client";

import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { ArrowLeft, ArrowRight } from "lucide-react";

export function PrimaryButton({
    children,
    onClick,
    href,
    disabled,
    className = "",
    icon: IconProp,
    type = "button",
}) {
    const isAr = useLocale() === "ar";
    const Icon = IconProp === undefined ? (isAr ? ArrowLeft : ArrowRight) : IconProp;
    const classes = `mm-btn-primary group inline-flex items-center justify-center gap-3 rounded-full px-7 py-3.5 text-sm font-semibold transition-[background-color,transform,opacity] duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${className}`;
    const content = (
        <>
            <span>{children}</span>
            {Icon && (
                <Icon
                    aria-hidden="true"
                    className={`size-4 transition-transform duration-300 ${
                        isAr
                            ? "group-hover:-translate-x-1"
                            : "group-hover:translate-x-1"
                    }`}
                />
            )}
        </>
    );
    if (href) {
        return (
            <Link href={href} className={classes}>
                {content}
            </Link>
        );
    }
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={classes}
        >
            {content}
        </button>
    );
}
