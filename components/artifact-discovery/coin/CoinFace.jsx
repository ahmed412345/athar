"use client";

import Image from "next/image";

/* The source photographs include a dark margin around the coin; this scale crops it to the disc. */
const DISC_SCALE = 1.16;

export function CoinFace({
    src,
    alt,
    priority,
    sizes = "(max-width: 768px) 80vw, 520px",
}) {
    return (
        <div className="absolute inset-0 overflow-hidden rounded-full">
            <Image
                src={src}
                alt={alt}
                fill
                priority={priority}
                sizes={sizes}
                className="object-cover"
                style={{ transform: `scale(${DISC_SCALE})` }}
                draggable={false}
            />
        </div>
    );
}
