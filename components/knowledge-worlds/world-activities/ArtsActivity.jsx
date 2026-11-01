"use client";

import { useState } from "react";

import { Feedback } from "@/components/knowledge-worlds/ui/Feedback";
import { CoinDesigner } from "@/components/knowledge-worlds/coin-designer/CoinDesigner";

export function ArtsActivity({ onDone }) {
    const [n, setN] = useState(0);
    return (
        <div className="space-y-4">
            <CoinDesigner
                onProgress={(c) => {
                    setN(c);
                    if (c === 3) onDone?.();
                }}
            />
            {n >= 3 ? (
                <Feedback ok>
                    رائع! لاحظ كيف يصنع الإطار التوازن، ويجذب الرمز المركزي
                    العين، وتمنح الأنماط إيقاعًا بصريًا. على العملات الحقيقية
                    تعكس هذه الاختيارات سياقها الثقافي والجهة المُصدِرة.
                </Feedback>
            ) : (
                <p className="text-xs text-[#AAA9A3]">{`أجرِ 3 تعديلات على التصميم على الأقل لإتمام النشاط (${n}/3).`}</p>
            )}
        </div>
    );
}
