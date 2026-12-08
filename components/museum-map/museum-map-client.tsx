"use client";

import dynamic from "next/dynamic";
import type { MuseumMapSummary } from "@/lib/museum-map/types";

const MuseumMap = dynamic(() => import("./museum-map"), {
    ssr: false,
    loading: () => (
        <div
            className="atlas-page"
            style={{
                paddingTop: 80,
                minHeight: "100svh",
                background: "#050707",
            }}
        >
            <div
                className="map-skeleton"
                style={{
                    width: "100%",
                    height: "calc(100svh - 80px)",
                    background: "linear-gradient(145deg, #101412, #050707)",
                }}
                aria-label="Loading map"
            />
        </div>
    ),
});

export default function MuseumMapClient({
    museums,
    apiUrl,
}: {
    museums: MuseumMapSummary[];
    apiUrl: string;
}) {
    return <MuseumMap museums={museums} apiUrl={apiUrl} />;
}
