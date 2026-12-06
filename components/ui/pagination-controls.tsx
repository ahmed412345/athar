"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { C } from "@/lib/colors";
import type { PaginationMeta } from "@/types/search";

interface PaginationControlsProps {
    pagination: PaginationMeta;
    onPageChange: (page: number) => void;
    rtl?: boolean;
    isPending?: boolean;
    labels: {
        previous: string;
        next: string;
        pageOf: string;
        showingRange: string;
        navAria: string;
    };
}

const a = (hex: string, alpha: number) =>
    hex +
    Math.round(alpha * 255)
        .toString(16)
        .padStart(2, "0");

function buildPageList(current: number, total: number): Array<number | "ellipsis"> {
    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages: Array<number | "ellipsis"> = [1];

    if (current > 3) {
        pages.push("ellipsis");
    }

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    for (let p = start; p <= end; p++) {
        pages.push(p);
    }

    if (current < total - 2) {
        pages.push("ellipsis");
    }

    pages.push(total);
    return pages;
}

export default function PaginationControls({
    pagination,
    onPageChange,
    rtl = false,
    isPending = false,
    labels,
}: PaginationControlsProps) {
    const { page, pagesCount, total, hasPrevPage, hasNextPage } = pagination;

    if (pagesCount <= 1 || total === 0) {
        return null;
    }

    const pages = buildPageList(page, pagesCount);
    const PrevIcon = rtl ? ChevronRight : ChevronLeft;
    const NextIcon = rtl ? ChevronLeft : ChevronRight;

    return (
        <div className="mt-12 flex flex-col items-center gap-4 border-t pt-8" style={{ borderColor: a(C.bronze, 0.35) }}>
            <p className="text-xs tracking-wide" style={{ color: C.gray }}>
                {labels.showingRange}
            </p>

            <nav
                aria-label={labels.navAria}
                className="flex flex-wrap items-center justify-center gap-2"
            >
                <button
                    type="button"
                    disabled={!hasPrevPage || isPending}
                    onClick={() => onPageChange(page - 1)}
                    aria-label={labels.previous}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-95 disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
                    style={{
                        borderColor: a(C.bronze, 0.7),
                        backgroundColor: a(C.charcoal, 0.9),
                        color: C.ivory,
                    }}
                >
                    <PrevIcon className="h-4 w-4" strokeWidth={1.75} style={{ color: C.gold }} />
                    <span className="hidden sm:inline">{labels.previous}</span>
                </button>

                {/* Desktop & tablet page numbers */}
                <div className="hidden items-center gap-1.5 sm:flex">
                    {pages.map((entry, idx) =>
                        entry === "ellipsis" ? (
                            <span
                                key={`ellipsis-${idx}`}
                                className="flex h-10 w-8 items-center justify-center text-xs select-none"
                                style={{ color: C.gray }}
                                aria-hidden="true"
                            >
                                …
                            </span>
                        ) : (
                            <button
                                key={entry}
                                type="button"
                                disabled={isPending}
                                onClick={() => {
                                    if (entry !== page) onPageChange(entry);
                                }}
                                aria-current={entry === page ? "page" : undefined}
                                className="flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-xs font-medium transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-95 disabled:opacity-60 cursor-pointer"
                                style={
                                    entry === page
                                        ? {
                                              borderColor: C.champagne,
                                              background: `linear-gradient(135deg, ${C.champagne}, ${C.gold})`,
                                              color: C.black,
                                              fontWeight: 700,
                                              boxShadow: `0 0 20px ${a(C.gold, 0.35)}`,
                                          }
                                        : {
                                              borderColor: a(C.bronze, 0.5),
                                              backgroundColor: a(C.charcoal, 0.7),
                                              color: C.ivory,
                                          }
                                }
                            >
                                {entry}
                            </button>
                        ),
                    )}
                </div>

                {/* Compact mobile indicator */}
                <span
                    className="inline-flex h-10 items-center rounded-full border px-4 text-xs font-medium sm:hidden"
                    style={{
                        borderColor: a(C.gold, 0.5),
                        backgroundColor: a(C.charcoal, 0.9),
                        color: C.champagne,
                    }}
                >
                    {labels.pageOf}
                </span>

                <button
                    type="button"
                    disabled={!hasNextPage || isPending}
                    onClick={() => onPageChange(page + 1)}
                    aria-label={labels.next}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-95 disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
                    style={{
                        borderColor: a(C.bronze, 0.7),
                        backgroundColor: a(C.charcoal, 0.9),
                        color: C.ivory,
                    }}
                >
                    <span className="hidden sm:inline">{labels.next}</span>
                    <NextIcon className="h-4 w-4" strokeWidth={1.75} style={{ color: C.gold }} />
                </button>
            </nav>
        </div>
    );
}
