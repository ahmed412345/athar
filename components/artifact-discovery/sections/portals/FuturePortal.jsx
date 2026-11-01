"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { C } from "@/lib/colors";

const OPTION_IDS = ["digital", "mixed", "new"];

export function FuturePortal() {
    const t = useTranslations("ArtifactDiscovery.portals.future");
    const criteria = t.raw("criteria");
    const heads = t.raw("heads");
    const [choice, setChoice] = useState(null);
    return (
        <div className="flex flex-col gap-6">
            <div
                className="overflow-x-auto rounded-2xl border"
                style={{ borderColor: `${C.gold}22` }}
            >
                <table className="w-full min-w-[480px] text-sm">
                    <caption className="sr-only">{t("caption")}</caption>
                    <thead>
                        <tr style={{ background: `${C.black}88` }}>
                            <th
                                scope="col"
                                className="p-3 text-start font-medium"
                                style={{ color: C.gray }}
                            >
                                {t("criterionHeader")}
                            </th>
                            {heads.map((h) => (
                                <th
                                    key={h}
                                    scope="col"
                                    className="p-3 text-start font-semibold"
                                    style={{ color: C.champagne }}
                                >
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {criteria.map((c) => (
                            <tr
                                key={c.k}
                                className="border-t"
                                style={{ borderColor: `${C.gold}1a` }}
                            >
                                <th
                                    scope="row"
                                    className="p-3 text-start font-normal"
                                    style={{ color: C.gray }}
                                >
                                    {c.k}
                                </th>
                                {c.v.map((v, i) => (
                                    <td
                                        key={i}
                                        className="p-3"
                                        style={{ color: C.ivory }}
                                    >
                                        {v}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="flex flex-col gap-3">
                <p className="mm-display text-xl" style={{ color: C.ivory }}>
                    {t("question")}
                </p>
                <div
                    role="radiogroup"
                    aria-label={t("groupAria")}
                    className="grid gap-2 sm:grid-cols-3"
                >
                    {OPTION_IDS.map((id) => (
                        <button
                            key={id}
                            type="button"
                            role="radio"
                            aria-checked={choice === id}
                            onClick={() => setChoice(id)}
                            className="mm-option rounded-xl p-3 text-sm"
                            data-on={choice === id}
                            style={{ color: C.ivory }}
                        >
                            {t(`options.${id}.t`)}
                        </button>
                    ))}
                </div>
                <AnimatePresence mode="wait">
                    {choice && (
                        <motion.p
                            key={choice}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="rounded-xl p-3 text-sm leading-7"
                            style={{
                                background: `${C.turquoise}14`,
                                color: C.ivory,
                            }}
                            aria-live="polite"
                        >
                            {t(`options.${choice}.r`)}
                        </motion.p>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
