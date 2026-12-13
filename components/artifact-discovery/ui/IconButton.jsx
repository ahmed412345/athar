"use client";

export function IconButton({ label, onClick, children, pressed }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            title={label}
            aria-pressed={pressed}
            className="mm-icon-btn grid size-11 place-items-center rounded-full transition-colors duration-200"
        >
            {children}
        </button>
    );
}
