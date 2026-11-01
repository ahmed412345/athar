"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { cx } from "@/components/knowledge-worlds/utils/cx";
import { Btn } from "@/components/knowledge-worlds/ui/Btn";
import { Note } from "@/components/knowledge-worlds/ui/Note";
import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";

const TRADERS = [
    { id: "potter", has: "jar", wants: "fish" },
    { id: "fisher", has: "fish", wants: "wheat" },
    { id: "weaver", has: "linen", wants: "dates" },
];

const WALLET = [
    { id: "w1", v: 10 },
    { id: "w2", v: 5 },
    { id: "w3", v: 5 },
    { id: "w4", v: 1 },
    { id: "w5", v: 1 },
];

const JAR_PRICE = 12;

export function EconomyActivity({ onDone }) {
    const locale = useLocale();
    const isAr = locale === "ar";
    const ArrowIcon = isAr ? ArrowLeft : ArrowRight;
    const t = useTranslations("KnowledgeWorlds.economy");
    const [phase, setPhase] = useState("barter");
    const [holding, setHolding] = useState("wheat");
    const [log, setLog] = useState([]);
    const [attempts, setAttempts] = useState(0);
    const [picked, setPicked] = useState([]);
    const [payResult, setPayResult] = useState(null);

    const offer = (tr) => {
        const a = attempts + 1;
        setAttempts(a);
        if (tr.wants === holding) {
            const got = tr.has;
            setLog((l) => [
                ...l,
                { ok: true, traderId: tr.id, holding, got },
            ]);
            setHolding(got);
            if (got === "jar") setPhase("barter-done");
        } else {
            setLog((l) => [
                ...l,
                {
                    ok: false,
                    traderId: tr.id,
                    wants: tr.wants,
                    holding,
                },
            ]);
        }
    };

    const sum = picked.reduce(
        (s, id) => s + WALLET.find((w) => w.id === id).v,
        0,
    );
    const toggle = (id) => {
        setPayResult(null);
        setPicked((p) =>
            p.includes(id) ? p.filter((x) => x !== id) : [...p, id],
        );
    };
    const pay = () => {
        if (sum < JAR_PRICE)
            setPayResult({
                ok: false,
                type: "under",
                sum,
                price: JAR_PRICE,
                diff: JAR_PRICE - sum,
            });
        else {
            const change = sum - JAR_PRICE;
            setPayResult({
                ok: true,
                type: change === 0 ? "exact" : "change",
                sum,
                price: JAR_PRICE,
                change,
            });
            onDone?.();
        }
    };
    const restart = () => {
        setPhase("barter");
        setHolding("wheat");
        setLog([]);
        setAttempts(0);
        setPicked([]);
        setPayResult(null);
    };

    const holdingName = t(`goods.${holding}`);
    const jarName = t("goods.jar");

    const renderPayResult = () => {
        if (!payResult) return null;
        if (payResult.type === "under")
            return t("payUnder", {
                sum: payResult.sum,
                price: payResult.price,
                diff: payResult.diff,
            });
        if (payResult.type === "exact") return t("payExact");
        return t("payChange", {
            sum: payResult.sum,
            price: payResult.price,
            change: payResult.change,
        });
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
                {["barter", "money"].map((s, i) => {
                    const on =
                        i === 0
                            ? phase.startsWith("barter")
                            : phase === "money";
                    return (
                        <span
                            key={s}
                            className={cx(
                                "rounded-full border px-3 py-1",
                                on
                                    ? "border-[#16A6A0] text-[#16A6A0]"
                                    : "border-white/10 text-[#AAA9A3]",
                            )}
                        >
                            {`${i + 1}. ${t(`phases.${s}`)}`}
                        </span>
                    );
                })}
            </div>

            {phase !== "money" ? (
                <div className="space-y-3">
                    <p className="text-sm leading-relaxed text-[#AAA9A3]">
                        {t("barterHoldingPrefix")}{" "}
                        <strong className="text-[#E0BD86]">{holdingName}</strong>{" "}
                        {t("barterNeedConnector")}{" "}
                        <strong className="text-[#E0BD86]">{jarName}</strong>
                        {t("barterPromptSuffix")}
                    </p>
                    <div className="grid gap-2 sm:grid-cols-3">
                        {TRADERS.map((tr) => (
                            <button
                                key={tr.id}
                                type="button"
                                disabled={phase === "barter-done"}
                                onClick={() => offer(tr)}
                                className="rounded-2xl border border-white/10 bg-[#101412] p-3 text-start transition hover:border-[#C5A06A]/60 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]"
                            >
                                <p className="font-medium text-[#E8E2D8]">
                                    {t(`traders.${tr.id}`)}
                                </p>
                                <p className="mt-1 text-xs text-[#AAA9A3]">
                                    {t("hasLabel", {
                                        has: t(`goods.${tr.has}`),
                                    })}
                                </p>
                                <p className="mt-2 text-xs text-[#16A6A0]">
                                    {t("offerLabel", { holding: holdingName })}
                                </p>
                            </button>
                        ))}
                    </div>
                    <ul className="space-y-1.5" aria-live="polite">
                        {log.map((l, i) => (
                            <li
                                key={i}
                                className={cx(
                                    "text-xs",
                                    l.ok ? "text-[#16A6A0]" : "text-[#D07A5E]",
                                )}
                            >
                                {l.ok
                                    ? `✓ ${t("acceptedLog", {
                                          name: t(`traders.${l.traderId}`),
                                          holding: t(`goods.${l.holding}`),
                                          got: t(`goods.${l.got}`),
                                      })}`
                                    : `✕ ${t("rejectedLog", {
                                          name: t(`traders.${l.traderId}`),
                                          wants: t(`goods.${l.wants}`),
                                          holding: t(`goods.${l.holding}`),
                                      })}`}
                            </li>
                        ))}
                    </ul>
                    {phase === "barter-done" && (
                        <>
                            <Feedback ok>
                                {t("barterDoneFeedback", { attempts })}
                            </Feedback>
                            <Btn onClick={() => setPhase("money")}>
                                {t("tryMoneyBtn")}{" "}
                                <ArrowIcon className="h-4 w-4" />
                            </Btn>
                        </>
                    )}
                </div>
            ) : (
                <div className="space-y-3">
                    <p className="text-sm text-[#AAA9A3]">
                        {t("moneyPrompt", { price: JAR_PRICE })}
                    </p>
                    <div className="flex flex-wrap gap-3">
                        {WALLET.map((w) => (
                            <button
                                key={w.id}
                                type="button"
                                onClick={() => toggle(w.id)}
                                aria-pressed={picked.includes(w.id)}
                                className={cx(
                                    "flex h-14 w-14 items-center justify-center rounded-full border-2 font-display text-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A6A0]",
                                    picked.includes(w.id)
                                        ? "-translate-y-1 border-[#16A6A0] bg-gradient-to-br from-[#E0BD86] to-[#705337] text-[#050707]"
                                        : "border-[#C5A06A]/50 bg-gradient-to-br from-[#2a241b] to-[#101412] text-[#E0BD86]",
                                )}
                            >
                                {w.v}
                                <span className="sr-only">
                                    {t("unitSrOnly")}
                                </span>
                            </button>
                        ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm text-[#E8E2D8]">
                            {t("selectedAmount", { sum })}
                        </span>
                        <Btn onClick={pay} disabled={picked.length === 0}>
                            {t("payBtn")}
                        </Btn>
                    </div>
                    {payResult && (
                        <Feedback ok={payResult.ok}>
                            {renderPayResult()}
                        </Feedback>
                    )}
                    {payResult?.ok && (
                        <Note tone="gold">
                            {t("noteIntro")}{" "}
                            <strong>{t("noteTerm1")}</strong>{" "}
                            {t("noteDesc1")}{" "}
                            <strong>{t("noteTerm2")}</strong>{" "}
                            {t("noteDesc2")}{" "}
                            <strong>{t("noteTerm3")}</strong>{" "}
                            {t("noteDesc3")}
                        </Note>
                    )}
                </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-[#AAA9A3]">
                    {t("disclaimer")}
                </span>
                <Btn variant="subtle" onClick={restart}>
                    <RotateCcw className="h-4 w-4" /> {t("restartBtn")}
                </Btn>
            </div>
        </div>
    );
}
