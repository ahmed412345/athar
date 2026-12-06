import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Kemet Eye — Egypt Digital Heritage",
        short_name: "Kemet Eye",
        description:
            "A unified bilingual (Arabic & English) digital gateway to Egypt's museums, artifacts, cultural journeys, and museum education.",
        start_url: "/ar",
        display: "standalone",
        background_color: "#050707",
        theme_color: "#050707",
        lang: "ar",
        dir: "rtl",
        icons: [
            {
                src: "/logo.png",
                sizes: "512x512",
                type: "image/png",
            },
        ],
    };
}
