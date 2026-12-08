"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/routing";
import Image from "next/image";
import {
    Sparkles,
    Send,
    X,
    Maximize2,
    Minimize2,
    RotateCcw,
    Landmark,
    Gem,
    Compass,
    ScrollText,
    AlertCircle,
    Square,
    MessageSquarePlus,
    BotMessageSquare,
} from "lucide-react";
import { C } from "@/lib/colors";
import { arabic, sans, serif } from "@/lib/fonts";
import { streamAIChat, ChatHistoryTurn } from "@/lib/ai-service";
import { AIMarkdownContent } from "./ai-markdown-content";

interface ChatMessage {
    id: string;
    role: "user" | "model";
    content: string;
    isStreaming?: boolean;
    isError?: boolean;
}

interface AIChatWidgetProps {
    apiUrl?: string;
}

const SUGGESTION_ICONS = [Gem, Landmark, Compass, ScrollText];

export function AIChatWidget({ apiUrl }: AIChatWidgetProps) {
    const pathname = usePathname();
    const hideOnRoute =
        pathname === "/athari" ||
        pathname?.startsWith("/athari/") ||
        pathname === "/map" ||
        pathname?.startsWith("/map/");
    const locale = useLocale();
    const tr = useTranslations("AIChat");
    const lang = locale === "ar" ? "ar" : "en";
    const rtl = lang === "ar";

    const bodyFont = rtl ? arabic.className : sans.className;
    const headingFont = rtl ? arabic.className : serif.className;

    const [isOpen, setIsOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    // State that strictly retains the last 3 Q&A pairs for backend context
    const [recentHistory, setRecentHistory] = useState<ChatHistoryTurn[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(
        null,
    );

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    const suggestions = tr.raw("suggestions") as string[];

    const scrollToBottom = useCallback((behavior: ScrollBehavior = "auto") => {
        messagesEndRef.current?.scrollIntoView({ behavior, block: "end" });
    }, []);

    useEffect(() => {
        if (isOpen) {
            scrollToBottom("auto");
        }
    }, [messages, isOpen, scrollToBottom]);

    useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => {
                inputRef.current?.focus();
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    // Close on Escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isOpen) {
                setIsOpen(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen]);

    const handleStopStreaming = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        setIsLoading(false);
        setMessages((prev) =>
            prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m)),
        );
    }, []);

    const handleClearChat = useCallback(() => {
        handleStopStreaming();
        setMessages([]);
        setRecentHistory([]);
        setLastFailedQuestion(null);
        setInput("");
        inputRef.current?.focus();
    }, [handleStopStreaming]);

    const sendQuestion = useCallback(
        async (questionText: string) => {
            const trimmed = questionText.trim();
            if (!trimmed || isLoading) return;

            setInput("");
            inputRef.current?.focus();
            setLastFailedQuestion(null);
            setIsLoading(true);

            const userMsgId = `user-${Date.now()}`;
            const aiMsgId = `ai-${Date.now() + 1}`;

            // Snapshot of current 3-turn history before adding the new turn
            const historySnapshot = recentHistory.slice(-3);

            setMessages((prev) => [
                ...prev,
                {
                    id: userMsgId,
                    role: "user",
                    content: trimmed,
                },
                {
                    id: aiMsgId,
                    role: "model",
                    content: "",
                    isStreaming: true,
                },
            ]);

            const controller = new AbortController();
            abortControllerRef.current = controller;

            try {
                const finalAnswer = await streamAIChat({
                    apiUrl,
                    history: historySnapshot,
                    question: trimmed,
                    lang,
                    signal: controller.signal,
                    onChunk: (_chunk, accumulated) => {
                        setMessages((prev) =>
                            prev.map((msg) =>
                                msg.id === aiMsgId
                                    ? {
                                          ...msg,
                                          content: accumulated,
                                          isStreaming: true,
                                      }
                                    : msg,
                            ),
                        );
                    },
                });

                setMessages((prev) =>
                    prev.map((msg) =>
                        msg.id === aiMsgId
                            ? {
                                  ...msg,
                                  content: finalAnswer,
                                  isStreaming: false,
                              }
                            : msg,
                    ),
                );

                if (finalAnswer.trim()) {
                    // Always keep only the latest 3 Q&A turns in state
                    setRecentHistory((prev) =>
                        [...prev, { q: trimmed, a: finalAnswer.trim() }].slice(
                            -3,
                        ),
                    );
                }
            } catch (error: unknown) {
                if (error instanceof Error && error.name === "AbortError") {
                    return;
                }

                setLastFailedQuestion(trimmed);
                setMessages((prev) =>
                    prev.map((msg) =>
                        msg.id === aiMsgId
                            ? {
                                  ...msg,
                                  isStreaming: false,
                                  isError: true,
                              }
                            : msg,
                    ),
                );
            } finally {
                setIsLoading(false);
                abortControllerRef.current = null;
                inputRef.current?.focus();
            }
        },
        [apiUrl, isLoading, lang, recentHistory],
    );

    const handleRetry = useCallback(() => {
        if (!lastFailedQuestion || isLoading) return;
        const q = lastFailedQuestion;
        setMessages((prev) => prev.slice(0, -2));
        sendQuestion(q);
    }, [isLoading, lastFailedQuestion, sendQuestion]);

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        sendQuestion(input);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendQuestion(input);
        }
    };

    useEffect(() => {
        if (hideOnRoute && isOpen) {
            setIsOpen(false);
        }
    }, [hideOnRoute, isOpen]);

    if (hideOnRoute) {
        return null;
    }

    return (
        <div
            dir={rtl ? "rtl" : "ltr"}
            className={`${bodyFont} pointer-events-none fixed inset-0 z-1005 flex flex-col justify-end`}
        >
            {/* Simple Backdrop on mobile or when expanded */}
            {isOpen && (
                <div
                    onClick={() => setIsOpen(false)}
                    className={`pointer-events-auto fixed inset-0 bg-black/50 ${
                        isExpanded ? "block" : "sm:hidden"
                    }`}
                />
            )}

            {/* Chat Container */}
            <div className="relative z-10 flex w-full items-end justify-end p-3 sm:p-5">
                {isOpen ? (
                    <section
                        role="dialog"
                        aria-label={tr("title")}
                        className={`pointer-events-auto relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0c100e] shadow-2xl ${
                            isExpanded
                                ? "h-[85dvh] w-full max-w-4xl sm:h-[80dvh]"
                                : "h-[80dvh] w-full sm:h-[600px] sm:max-h-[calc(100dvh-5rem)] sm:w-[410px]"
                        }`}
                    >
                        {/* Header */}
                        <header className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#101412] px-4 py-3.5">
                            <div className="flex items-center gap-3">
                                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#050707]">
                                    <Image
                                        src="/logo.png"
                                        alt="Kemet Eye AI"
                                        width={22}
                                        height={22}
                                        className="object-contain"
                                    />
                                </div>
                                <div>
                                    <h2
                                        className={`${headingFont} text-base font-bold text-[#E8E2D8]`}
                                    >
                                        {tr("title")}
                                    </h2>
                                    <p className="text-[11px] text-[#AAA9A3]">
                                        {tr("subtitle")}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                                {messages.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={handleClearChat}
                                        title={tr("clearAria")}
                                        aria-label={tr("clearAria")}
                                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-[#AAA9A3] transition-colors hover:border-[#C5A06A]/50 hover:text-[#E0BD86]"
                                    >
                                        <MessageSquarePlus
                                            className="h-4 w-4"
                                            strokeWidth={1.75}
                                        />
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={() =>
                                        setIsExpanded((prev) => !prev)
                                    }
                                    title={
                                        isExpanded
                                            ? tr("collapseAria")
                                            : tr("expandAria")
                                    }
                                    aria-label={
                                        isExpanded
                                            ? tr("collapseAria")
                                            : tr("expandAria")
                                    }
                                    className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-[#AAA9A3] transition-colors hover:border-[#C5A06A]/50 hover:text-[#E0BD86] sm:flex"
                                >
                                    {isExpanded ? (
                                        <Minimize2
                                            className="h-4 w-4"
                                            strokeWidth={1.75}
                                        />
                                    ) : (
                                        <Maximize2
                                            className="h-4 w-4"
                                            strokeWidth={1.75}
                                        />
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    title={tr("closeAria")}
                                    aria-label={tr("closeAria")}
                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-[#AAA9A3] transition-colors hover:border-[#C5A06A]/50 hover:text-[#E8E2D8]"
                                >
                                    <X className="h-4 w-4" strokeWidth={1.75} />
                                </button>
                            </div>
                        </header>

                        {/* Body / Messages Area */}
                        <div className="custom-sidebar-scroll flex-1 overflow-y-auto px-4 py-5">
                            {messages.length === 0 ? (
                                /* Empty State */
                                <div className="flex h-full flex-col justify-between gap-6">
                                    <div className="my-auto text-center">
                                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C5A06A]/30 bg-[#101412]">
                                            <Sparkles
                                                className="h-5 w-5 text-[#E0BD86]"
                                                strokeWidth={1.75}
                                            />
                                        </div>

                                        <h3
                                            className={`${headingFont} text-xl font-bold text-[#E8E2D8] sm:text-2xl`}
                                        >
                                            {tr("emptyTitle")}
                                        </h3>

                                        <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-[#AAA9A3]">
                                            {tr("emptyDesc")}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="mb-2.5 text-[11px] font-medium text-[#C5A06A]">
                                            {tr("suggestionsLabel")}
                                        </p>

                                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                            {suggestions.map(
                                                (suggestion, idx) => {
                                                    const Icon =
                                                        SUGGESTION_ICONS[
                                                            idx %
                                                                SUGGESTION_ICONS.length
                                                        ];

                                                    return (
                                                        <button
                                                            key={suggestion}
                                                            type="button"
                                                            onClick={() =>
                                                                sendQuestion(
                                                                    suggestion,
                                                                )
                                                            }
                                                            className="group flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/10 bg-[#101412] p-3 text-start transition-colors hover:border-[#C5A06A]/50 hover:bg-white/[0.04]"
                                                        >
                                                            <Icon
                                                                className="h-4 w-4 shrink-0 text-[#C5A06A]"
                                                                strokeWidth={
                                                                    1.75
                                                                }
                                                            />
                                                            <span className="line-clamp-2 text-xs text-[#E8E2D8] group-hover:text-[#E0BD86]">
                                                                {suggestion}
                                                            </span>
                                                        </button>
                                                    );
                                                },
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                /* Conversation Messages */
                                <div className="space-y-4">
                                    {messages.map((msg) => {
                                        const isUser = msg.role === "user";

                                        if (isUser) {
                                            return (
                                                <div
                                                    key={msg.id}
                                                    className="flex justify-end"
                                                >
                                                    <div className="max-w-[85%] rounded-2xl rounded-ee-sm border border-[#C5A06A]/30 bg-[#181d1a] px-4 py-2.5 text-[13.5px] leading-relaxed text-[#E8E2D8]">
                                                        {msg.content}
                                                    </div>
                                                </div>
                                            );
                                        }

                                        return (
                                            <div
                                                key={msg.id}
                                                className="flex items-start gap-2.5"
                                            >
                                                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#101412]">
                                                    <Sparkles
                                                        className="h-3.5 w-3.5 text-[#C5A06A]"
                                                        strokeWidth={1.75}
                                                    />
                                                </div>

                                                <div className="min-w-0 flex-1 rounded-2xl rounded-ss-sm border border-white/10 bg-[#101412] p-3.5">
                                                    {msg.isError ? (
                                                        <div className="flex flex-col gap-2.5 rounded-xl border border-[#d0806a]/30 bg-[#d0806a]/10 p-3">
                                                            <div className="flex items-center gap-2 text-xs font-semibold text-[#e69a86]">
                                                                <AlertCircle
                                                                    className="h-4 w-4 shrink-0"
                                                                    strokeWidth={
                                                                        1.75
                                                                    }
                                                                />
                                                                <span>
                                                                    {tr(
                                                                        "errorTitle",
                                                                    )}
                                                                </span>
                                                            </div>
                                                            <p className="text-xs leading-relaxed text-[#E8E2D8]/80">
                                                                {tr(
                                                                    "errorDesc",
                                                                )}
                                                            </p>
                                                            <button
                                                                type="button"
                                                                onClick={
                                                                    handleRetry
                                                                }
                                                                className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg border border-[#C5A06A]/50 bg-[#C5A06A]/15 px-3 py-1.5 text-xs font-medium text-[#E0BD86] transition-colors hover:bg-[#C5A06A]/25"
                                                            >
                                                                <RotateCcw
                                                                    className="h-3.5 w-3.5"
                                                                    strokeWidth={
                                                                        1.75
                                                                    }
                                                                />
                                                                <span>
                                                                    {tr(
                                                                        "retry",
                                                                    )}
                                                                </span>
                                                            </button>
                                                        </div>
                                                    ) : msg.content === "" &&
                                                      msg.isStreaming ? (
                                                        <div
                                                            className="space-y-2.5 py-1"
                                                            aria-live="polite"
                                                        >
                                                            <div className="flex items-center gap-2 text-xs text-[#16A6A0]">
                                                                <span className="h-2 w-2 animate-pulse rounded-full bg-[#16A6A0]" />
                                                                <span>
                                                                    {tr(
                                                                        "thinking",
                                                                    )}
                                                                </span>
                                                            </div>
                                                            <div className="space-y-2">
                                                                <div className="h-2.5 w-5/6 animate-pulse rounded-full bg-white/10" />
                                                                <div className="h-2.5 w-3/6 animate-pulse rounded-full bg-white/5" />
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <AIMarkdownContent
                                                            content={
                                                                msg.content
                                                            }
                                                            isStreaming={
                                                                msg.isStreaming
                                                            }
                                                            onNavigate={() =>
                                                                setIsOpen(false)
                                                            }
                                                            headingFont={
                                                                headingFont
                                                            }
                                                            rtl={rtl}
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <div ref={messagesEndRef} />
                                </div>
                            )}
                        </div>

                        {/* Input Footer */}
                        <footer className="border-t border-white/10 bg-[#101412] p-3">
                            <form
                                onSubmit={handleFormSubmit}
                                className="flex items-end gap-2 rounded-xl border border-white/15 bg-[#050707] p-1.5 ps-3 transition-colors focus-within:border-[#C5A06A]/70"
                            >
                                <textarea
                                    ref={inputRef}
                                    rows={1}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder={tr("placeholder")}
                                    className="max-h-28 min-h-[36px] flex-1 resize-none bg-transparent py-1.5 text-xs leading-relaxed text-[#E8E2D8] outline-none placeholder:text-[#AAA9A3]/60 sm:text-sm"
                                />

                                {isLoading ? (
                                    <button
                                        type="button"
                                        onClick={handleStopStreaming}
                                        aria-label={tr("stopAria")}
                                        title={tr("stopAria")}
                                        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#d0806a]/50 bg-[#d0806a]/20 text-[#e69a86] transition-colors hover:bg-[#d0806a]/30"
                                    >
                                        <Square
                                            className="h-3.5 w-3.5 fill-current"
                                            strokeWidth={1.75}
                                        />
                                    </button>
                                ) : (
                                    <button
                                        type="submit"
                                        disabled={!input.trim()}
                                        aria-label={tr("sendAria")}
                                        title={tr("sendAria")}
                                        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-opacity enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-35"
                                        style={{
                                            backgroundColor: C.gold,
                                            color: C.black,
                                        }}
                                    >
                                        <Send
                                            className={`h-4 w-4 ${
                                                rtl ? "-scale-x-100" : ""
                                            }`}
                                            strokeWidth={1.75}
                                        />
                                    </button>
                                )}
                            </form>
                        </footer>
                    </section>
                ) : (
                    /* Clean Icon-Only Floating Button */

                    <button
                        type="button"
                        onClick={() => setIsOpen(true)}
                        aria-label={tr("openAria")}
                        title={tr("title")}
                        className="group pointer-events-auto relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border-2 border-[#E8D0A7] bg-[#2D3832] text-[#F5E6CA] shadow-[0_4px_25px_rgba(0,0,0,0.6),0_0_20px_rgba(232,208,167,0.25)] transition-all duration-300 hover:scale-105 hover:bg-[#39473F] hover:text-white hover:shadow-[0_0_30px_rgba(232,208,167,0.45)] active:scale-95"
                    >
                        {/* نقطة تنبيه متوهجة */}
                        <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F5E6CA] opacity-75"></span>
                            <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-[#F5E6CA]"></span>
                        </span>

                        <Sparkles
                            className="h-6 w-6 transition-transform duration-300 group-hover:rotate-12"
                            strokeWidth={1.75}
                        />
                    </button>
                )}
            </div>
        </div>
    );
}
