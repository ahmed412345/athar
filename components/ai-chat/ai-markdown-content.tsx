"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Image from "next/image";
import Link from "next/link";
import {
    ExternalLink,
    Landmark,
    Gem,
    Compass,
    ArrowUpRight,
} from "lucide-react";
import { C } from "@/lib/colors";
import { normalizeAIUrl } from "@/lib/ai-service";

interface AIMarkdownContentProps {
    content: string;
    isStreaming?: boolean;
    onNavigate?: () => void;
    headingFont: string;
    rtl: boolean;
}

function MarkdownImage({ src, alt }: { src?: string; alt?: string }) {
    const [failed, setFailed] = useState(false);

    if (!src || typeof src !== "string" || failed) {
        return null;
    }

    return (
        <span className="my-3.5 block overflow-hidden rounded-2xl border border-white/10 bg-[#050707] shadow-lg transition-all duration-300 hover:border-[#C5A06A]/50">
            <span className="relative block aspect-16/10 w-full overflow-hidden bg-[#050707]">
                <Image
                    src={src}
                    alt={alt || "Kemet Eye Heritage"}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 90vw, 420px"
                    className="object-cover transition-transform duration-700 hover:scale-105"
                    onError={() => setFailed(true)}
                />
                <span
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background:
                            "linear-gradient(to top, rgba(5,7,7,0.85) 0%, transparent 45%)",
                    }}
                />
                {alt && (
                    <span
                        className="absolute inset-x-3 bottom-2.5 flex items-center gap-1.5 text-[11px] font-medium tracking-wide drop-shadow"
                        style={{ color: C.champagne }}
                    >
                        <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: C.turquoise }}
                        />
                        <span className="line-clamp-1">{alt}</span>
                    </span>
                )}
            </span>
        </span>
    );
}

export function AIMarkdownContent({
    content,
    isStreaming = false,
    onNavigate,
    headingFont,
    rtl,
}: AIMarkdownContentProps) {
    return (
        <div className="ai-markdown-body space-y-2.5 text-[13.5px] leading-relaxed text-[#E8E2D8]">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    h1: ({ children }) => (
                        <h3
                            className={`${headingFont} mt-4 mb-2 text-lg font-bold tracking-tight text-[#E0BD86] first:mt-0`}
                        >
                            {children}
                        </h3>
                    ),
                    h2: ({ children }) => (
                        <h4
                            className={`${headingFont} mt-3.5 mb-1.5 text-base font-semibold tracking-tight text-[#E0BD86] first:mt-0`}
                        >
                            {children}
                        </h4>
                    ),
                    h3: ({ children }) => (
                        <h5
                            className={`${headingFont} mt-3 mb-1.5 flex items-center gap-2 text-sm font-semibold text-[#C5A06A] first:mt-0`}
                        >
                            <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: C.turquoise }}
                            />
                            <span>{children}</span>
                        </h5>
                    ),
                    p: ({ children }) => (
                        <p className="leading-[1.75] text-[#E8E2D8]/95 last:mb-0">
                            {children}
                        </p>
                    ),
                    ul: ({ children }) => (
                        <ul className="my-2 space-y-1.5 ps-4">{children}</ul>
                    ),
                    ol: ({ children }) => (
                        <ol className="my-2 list-decimal space-y-1.5 ps-5 marker:text-[#C5A06A]">
                            {children}
                        </ol>
                    ),
                    li: ({ children }) => (
                        <li className="relative ps-2 text-[#E8E2D8]/90 before:absolute before:-start-2.5 before:top-2.5 before:h-1.5 before:w-1.5 before:rounded-full before:bg-[#C5A06A]/80">
                            {children}
                        </li>
                    ),
                    strong: ({ children }) => (
                        <strong className="font-semibold text-[#E0BD86]">
                            {children}
                        </strong>
                    ),
                    em: ({ children }) => (
                        <em className="italic text-[#16A6A0]">{children}</em>
                    ),
                    hr: () => (
                        <hr className="my-3 border-white/10" />
                    ),
                    blockquote: ({ children }) => (
                        <blockquote
                            className="my-2.5 rounded-e-xl border-s-2 bg-white/[0.03] px-3.5 py-2 text-xs italic text-[#AAA9A3]"
                            style={{ borderColor: C.gold }}
                        >
                            {children}
                        </blockquote>
                    ),
                    img: ({ src, alt }) => (
                        <MarkdownImage
                            src={typeof src === "string" ? src : undefined}
                            alt={typeof alt === "string" ? alt : undefined}
                        />
                    ),
                    a: ({ href, children }) => {
                        const rawHref = href || "#";
                        const isInternal = rawHref.startsWith("/");
                        const finalHref = isInternal
                            ? normalizeAIUrl(rawHref)
                            : rawHref;

                        const isMuseum = finalHref.includes("/museums/");
                        const isArtifact = finalHref.includes("/artifacts/");
                        const isTrip = finalHref.includes("/trips/");

                        const LinkIcon = isMuseum
                            ? Landmark
                            : isArtifact
                              ? Gem
                              : isTrip
                                ? Compass
                                : ExternalLink;

                        const accentColor = isArtifact ? C.turquoise : C.gold;

                        if (isInternal) {
                            return (
                                <Link
                                    href={finalHref}
                                    onClick={onNavigate}
                                    className="my-1 mx-0.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-medium transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C5A06A] hover:bg-[#C5A06A]/15 hover:shadow-md active:scale-95"
                                    style={{ color: C.champagne }}
                                >
                                    <LinkIcon
                                        className="h-3.5 w-3.5 shrink-0"
                                        strokeWidth={1.75}
                                        style={{ color: accentColor }}
                                    />
                                    <span className="underline decoration-[#C5A06A]/40 underline-offset-4">
                                        {children}
                                    </span>
                                    <ArrowUpRight
                                        className={`h-3 w-3 shrink-0 opacity-75 ${
                                            rtl ? "-scale-x-100" : ""
                                        }`}
                                        strokeWidth={1.75}
                                    />
                                </Link>
                            );
                        }

                        return (
                            <a
                                href={finalHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="my-1 mx-0.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs font-medium text-[#E0BD86] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C5A06A] hover:shadow-md active:scale-95"
                            >
                                <span>{children}</span>
                                <ExternalLink
                                    className="h-3 w-3 shrink-0"
                                    strokeWidth={1.75}
                                />
                            </a>
                        );
                    },
                }}
            >
                {content}
            </ReactMarkdown>

            {isStreaming && (
                <span
                    className="ms-1 inline-block h-4 w-1.5 animate-pulse rounded-full align-middle"
                    style={{ backgroundColor: C.turquoise }}
                    aria-hidden="true"
                />
            )}
        </div>
    );
}
