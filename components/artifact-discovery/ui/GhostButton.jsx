"use client";

export function GhostButton({
    children,
    onClick,
    icon: Icon,
    className = "",
    pressed,
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={pressed}
            className={`mm-btn-ghost inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-colors duration-200 ${className}`}
        >
            {Icon && <Icon aria-hidden="true" className="size-4" />}
            <span>{children}</span>
        </button>
    );
}
