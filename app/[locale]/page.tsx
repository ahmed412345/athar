import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import MuseMapEgypt from "@/components/musemap-egypt";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo/alternates";
import { getApiBaseUrl, normalizeLocale } from "@/lib/seo/config";
import { buildWebPageSchema } from "@/lib/seo/schema";

interface PageProps {
    params: Promise<{ locale: string }>;
}

export async function generateMetadata({
    params,
}: PageProps): Promise<Metadata> {
    const { locale: rawLocale } = await params;
    const locale = normalizeLocale(rawLocale);

    return buildPageMetadata({
        locale,
        pathname: "",
        absoluteTitle: true,
        title:
            locale === "ar"
                ? "عين كيمت — بوابة المتاحف والآثار والتراث الرقمي المصري"
                : "Kemet Eye — Egypt’s Digital Heritage, Museums & Artifacts",
        description:
            locale === "ar"
                ? "استكشف متاحف مصر والقطع الأثرية والخريطة التفاعلية والرحلات الثقافية وبرامج التربية المتحفية عبر بوابة عين كيمت الرقمية."
                : "Explore Egypt’s museums, ancient artifacts, interactive heritage map, curated cultural journeys, and museum education on Kemet Eye.",
        keywords:
            locale === "ar"
                ? [
                      "عين كيمت",
                      "متاحف مصر",
                      "المتحف المصري الكبير",
                      "الآثار المصرية",
                      "خريطة المتاحف المصرية",
                      "رحلات سياحية ثقافية في مصر",
                      "التربية المتحفية",
                  ]
                : [
                      "Kemet Eye",
                      "Egyptian Museums",
                      "Grand Egyptian Museum",
                      "Ancient Egyptian Artifacts",
                      "Egypt Heritage Map",
                      "Egypt Cultural Journeys",
                      "Museum Education",
                  ],
        images: [
            {
                url: "/musemap/hero-pharaoh.png",
                width: 1200,
                height: 630,
                alt:
                    locale === "ar"
                        ? "عين كيمت — التراث الرقمي المصري"
                        : "Kemet Eye — Egypt Digital Heritage",
            },
        ],
    });
}

export default async function Page({ params }: PageProps) {
    const { locale: rawLocale } = await params;
    const locale = normalizeLocale(rawLocale);
    setRequestLocale(locale);

    let museums = [];
    let artifacts = [];
    let homeTrip = [];

    try {
        const apiUrl = getApiBaseUrl();

        const [res, res2] = await Promise.all([
            fetch(`${apiUrl}/example`, { next: { revalidate: 300 } }),
            fetch(`${apiUrl}/hometrip`, { next: { revalidate: 300 } }),
        ]);

        if (res.ok) {
            const data = await res.json();
            if (data.success && data.data) {
                museums = data.data.museums || [];
                artifacts = data.data.artifacts || [];
            }
        } else {
            console.error("Failed to fetch example data:", res.statusText);
        }

        if (res2.ok) {
            const data2 = await res2.json();
            if (data2.success) {
                homeTrip = data2.data || [];
            }
        } else {
            console.error("Failed to fetch hometrip data:", res2.statusText);
        }
    } catch (e) {
        console.error("Error during data fetching:", e);
    }

    const pageSchema = buildWebPageSchema({
        locale,
        pathname: "",
        name:
            locale === "ar"
                ? "عين كيمت — بوابة المتاحف والآثار والتراث الرقمي المصري"
                : "Kemet Eye — Egypt’s Digital Heritage, Museums & Artifacts",
        description:
            locale === "ar"
                ? "بوابة رقمية موحدة لاستكشاف المتاحف والقطع الأثرية والرحلات الثقافية والتربية المتحفية في مصر."
                : "A unified digital gateway to Egypt’s museums, artifacts, cultural journeys, and museum education.",
        image: "/musemap/hero-pharaoh.png",
    });

    return (
        <>
            <JsonLd data={pageSchema} />
            <MuseMapEgypt
                museums={museums}
                artifacts={artifacts}
                homeTrip={homeTrip}
            />
        </>
    );
}
