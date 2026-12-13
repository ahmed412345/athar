"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/routing";
import Image from "next/image";
import {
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
                    className={`pointer-events-auto fixed inset-0 bg-black/60 ${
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
                        className={`pointer-events-auto relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0E1110] shadow-[0_20px_50px_rgba(0,0,0,0.6)] ${
                            isExpanded
                                ? "h-[85dvh] w-full max-w-4xl sm:h-[80dvh]"
                                : "h-[80dvh] w-full sm:h-[600px] sm:max-h-[calc(100dvh-5rem)] sm:w-[410px]"
                        }`}
                    >
                        {/* Header */}
                        <header className="flex items-center justify-between gap-3 border-b border-white/[0.09] bg-[#111412] px-4 py-3.5">
                            <div className="flex items-center gap-3">
                                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.09] bg-[#080A09]">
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
                                        className={`${headingFont} text-base font-semibold text-[#EAE4DA]`}
                                    >
                                        {tr("title")}
                                    </h2>
                                    <p className="text-[11px] text-[#9E9B94]">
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
                                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.09] text-[#9E9B94] transition-colors hover:border-[#C29E68]/45 hover:text-[#D9BC8E]"
                                    >
                                        <MessageSquarePlus
                                            className="h-4 w-4"
                                            strokeWidth={1.6}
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
                                    className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.09] text-[#9E9B94] transition-colors hover:border-[#C29E68]/45 hover:text-[#D9BC8E] sm:flex"
                                >
                                    {isExpanded ? (
                                        <Minimize2
                                            className="h-4 w-4"
                                            strokeWidth={1.6}
                                        />
                                    ) : (
                                        <Maximize2
                                            className="h-4 w-4"
                                            strokeWidth={1.6}
                                        />
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    title={tr("closeAria")}
                                    aria-label={tr("closeAria")}
                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.09] text-[#9E9B94] transition-colors hover:border-[#C29E68]/45 hover:text-[#EAE4DA]"
                                >
                                    <X className="h-4 w-4" strokeWidth={1.6} />
                                </button>
                            </div>
                        </header>

                        {/* Body / Messages Area */}
                        <div className="custom-sidebar-scroll flex-1 overflow-y-auto px-4 py-5">
                            {messages.length === 0 ? (
                                /* Empty State */
                                <div className="flex h-full flex-col justify-between gap-6">
                                    <div className="my-auto text-center">
                                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.09] bg-[#111412]">
                                            <Compass
                                                className="h-5 w-5 text-[#D9BC8E]"
                                                strokeWidth={1.6}
                                            />
                                        </div>

                                        <h3
                                            className={`${headingFont} text-xl font-semibold text-[#EAE4DA] sm:text-2xl`}
                                        >
                                            {tr("emptyTitle")}
                                        </h3>

                                        <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-[#9E9B94]">
                                            {tr("emptyDesc")}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="mb-2.5 text-[11px] font-medium text-[#C29E68]">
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
                                                            className="group flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/[0.09] bg-[#111412] p-3 text-start transition-colors hover:border-[#C29E68]/45 hover:bg-[#181C1A]"
                                                        >
                                                            <Icon
                                                                className="h-4 w-4 shrink-0 text-[#C29E68]"
                                                                strokeWidth={1.6}
                                                            />
                                                            <span className="line-clamp-2 text-xs text-[#EAE4DA] group-hover:text-[#D9BC8E]">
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
                                                    <div className="max-w-[85%] rounded-2xl rounded-ee-sm border border-[#C29E68]/25 bg-[#181C1A] px-4 py-2.5 text-[13.5px] leading-relaxed text-[#EAE4DA]">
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
                                                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.09] bg-[#111412]">
                                                    <BotMessageSquare
                                                        className="h-3.5 w-3.5 text-[#C29E68]"
                                                        strokeWidth={1.6}
                                                    />
                                                </div>

                                                <div className="min-w-0 flex-1 rounded-2xl rounded-ss-sm border border-white/[0.09] bg-[#111412] p-3.5">
                                                    {msg.isError ? (
                                                        <div className="flex flex-col gap-2.5 rounded-xl border border-[#C97865]/30 bg-[#C97865]/10 p-3">
                                                            <div className="flex items-center gap-2 text-xs font-medium text-[#E09B8A]">
                                                                <AlertCircle
                                                                    className="h-4 w-4 shrink-0"
                                                                    strokeWidth={1.6}
                                                                />
                                                                <span>
                                                                    {tr(
                                                                        "errorTitle",
                                                                    )}
                                                                </span>
                                                            </div>
                                                            <p className="text-xs leading-relaxed text-[#EAE4DA]/80">
                                                                {tr(
                                                                    "errorDesc",
                                                                )}
                                                            </p>
                                                            <button
                                                                type="button"
                                                                onClick={
                                                                    handleRetry
                                                                }
                                                                className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg border border-[#C29E68]/40 bg-[#C29E68]/12 px-3 py-1.5 text-xs font-medium text-[#D9BC8E] transition-colors hover:bg-[#C29E68]/20"
                                                            >
                                                                <RotateCcw
                                                                    className="h-3.5 w-3.5"
                                                                    strokeWidth={1.6}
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
                                                            <div className="flex items-center gap-2 text-xs text-[#2D8F8A]">
                                                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#2D8F8A]" />
                                                                <span>
                                                                    {tr(
                                                                        "thinking",
                                                                    )}
                                                                </span>
                                                            </div>
                                                            <div className="space-y-2">
                                                                <div className="h-2 w-4/5 animate-pulse rounded-full bg-white/[0.08]" />
                                                                <div className="h-2 w-1/2 animate-pulse rounded-full bg-white/[0.05]" />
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
                        <footer className="border-t border-white/[0.09] bg-[#111412] p-3">
                            <form
                                onSubmit={handleFormSubmit}
                                className="flex items-end gap-2 rounded-xl border border-white/[0.12] bg-[#080A09] p-1.5 ps-3 transition-colors focus-within:border-[#C29E68]/60"
                            >
                                <textarea
                                    ref={inputRef}
                                    rows={1}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder={tr("placeholder")}
                                    className="max-h-28 min-h-[36px] flex-1 resize-none bg-transparent py-1.5 text-xs leading-relaxed text-[#EAE4DA] outline-none placeholder:text-[#76736C] sm:text-sm"
                                />

                                {isLoading ? (
                                    <button
                                        type="button"
                                        onClick={handleStopStreaming}
                                        aria-label={tr("stopAria")}
                                        title={tr("stopAria")}
                                        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#C97865]/40 bg-[#C97865]/15 text-[#E09B8A] transition-colors hover:bg-[#C97865]/25"
                                    >
                                        <Square
                                            className="h-3.5 w-3.5 fill-current"
                                            strokeWidth={1.6}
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
                                            backgroundColor: C.champagne,
                                            color: C.black,
                                        }}
                                    >
                                        <Send
                                            className={`h-4 w-4 ${
                                                rtl ? "-scale-x-100" : ""
                                            }`}
                                            strokeWidth={1.6}
                                        />
                                    </button>
                                )}
                            </form>
                        </footer>
                    </section>
                ) : (
                    /* Grounded Archival Floating Launcher */
                    <button
                        type="button"
                        onClick={() => setIsOpen(true)}
                        aria-label={tr("openAria")}
                        title={tr("title")}
                        className="pointer-events-auto relative flex h-13 w-13 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#121513] text-[#D9BC8E] shadow-[0_10px_28px_rgba(0,0,0,0.55)] transition-[color,background-color,border-color,transform] duration-200 hover:border-[#C29E68]/60 hover:bg-[#191E1B] active:scale-95"
                    >
                        <BotMessageSquare
                            className="h-5 w-5"
                            strokeWidth={1.6}
                        />
                    </button>
                )}
            </div>
        </div>
    );
}
