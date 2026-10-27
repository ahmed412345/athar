import { C } from "@/lib/colors";

export function BrandMark({ className = "h-9 w-9" }) {
    return (
        <svg
            viewBox="0 0 48 48"
            className={className}
            fill="none"
            stroke={C.gold}
            strokeWidth="1.6"
            aria-hidden="true"
        >
            <path d="M5 17 24 6l19 11Z" strokeLinejoin="round" />
            <path d="M8 20h32M9 41h30M6 44h36" strokeLinecap="round" />
            {[13, 20, 28, 35].map((x) => (
                <path key={x} d={`M${x} 23v15`} strokeLinecap="round" />
            ))}
            <circle
                cx="24"
                cy="13.5"
                r="1.6"
                fill={C.champagne}
                stroke="none"
            />
        </svg>
    );
}
