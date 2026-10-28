"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Loading from "@/components/loading";

const MIN_DURATION = 700; // أقل مدة ظهور بالمللي ثانية

export default function NavigationLoader() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [loading, setLoading] = useState(false);
    const startTime = useRef(0);
    const timer = useRef(null);

    // لما الـ route يتغير: نقفل اللودنج بعد ما تعدي المدة الدنيا
    useEffect(() => {
        if (!loading) return;

        const elapsed = Date.now() - startTime.current;
        const remaining = Math.max(MIN_DURATION - elapsed, 0);

        timer.current = setTimeout(() => setLoading(false), remaining);
        return () => clearTimeout(timer.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname, searchParams]);

    // نلقط الضغط على أي link داخلي
    useEffect(() => {
        const handleClick = (e) => {
            const link = e.target.closest("a");
            if (!link) return;

            const href = link.getAttribute("href");
            if (
                !href ||
                link.target === "_blank" ||
                href.startsWith("#") ||
                href.startsWith("mailto:") ||
                href.startsWith("tel:") ||
                /^https?:\/\//.test(href) ||
                e.metaKey ||
                e.ctrlKey ||
                e.shiftKey
            )
                return;

            const current = window.location.pathname + window.location.search;
            if (href === current) return;

            startTime.current = Date.now();
            setLoading(true);
        };

        document.addEventListener("click", handleClick);
        return () => document.removeEventListener("click", handleClick);
    }, []);

    return loading ? <Loading /> : null;
}
