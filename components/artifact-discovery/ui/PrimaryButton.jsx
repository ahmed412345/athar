"use client";

import { Link } from "@/i18n/routing";
import { ArrowLeft } from "lucide-react";

export function PrimaryButton({
    children,
    onClick,
    href,
    disabled,
    className = "",
    icon: Icon = ArrowLeft,
    type = "button",
}) {
    const classes = `mm-btn-primary group inline-flex items-center justify-center gap-3 rounded-full px-7 py-3.5 text-sm font-semibold transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-40 ${className}`;
    const content = (
        <>
            <span>{children}</span>
            {Icon && (
                <Icon
                    aria-hidden="true"
                    className="size-4 transition-transform duration-300 group-hover:-translate-x-1"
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
