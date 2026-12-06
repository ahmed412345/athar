import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import TripDetailsPage from "@/components/trip-details-page";
import { buildPageMetadata } from "@/lib/seo/alternates";
import {
    cleanText,
    getAlternateLocale,
    normalizeLocale,
} from "@/lib/seo/config";
import { getTripById, type TripDetailRecord } from "@/lib/seo/fetchers";
import { buildBreadcrumbSchema, buildTripSchema } from "@/lib/seo/schema";

interface PageProps {
    params: Promise<{ locale: string; tripId: string }>;
}

export async function generateMetadata({
    params,
}: PageProps): Promise<Metadata> {
    const { locale: rawLocale, tripId } = await params;
    const locale = normalizeLocale(rawLocale);
    const altLocale = getAlternateLocale(locale);
    const trip = await getTripById(tripId);

    if (!trip) {
        return {
            title: locale === "ar" ? "الرحلة غير موجودة" : "Trip Not Found",
            robots: { index: false, follow: true },
        };
    }

    const localized = trip[locale] || trip[altLocale] || {};
    const alternate = trip[altLocale];
    const title =
        cleanText(localized.title) ||
        (locale === "ar" ? "رحلة ثقافية في مصر" : "Egyptian Cultural Journey");

    const stops = Array.isArray(trip.stops) ? trip.stops : [];
    const governorates = Array.from(
        new Set(
            stops
                .map((s) => cleanText(s[locale]?.governorate || s[altLocale]?.governorate))
                .filter(Boolean),
        ),
    );

    const description =
        cleanText(localized.description || localized.subtitle) ||
        (locale === "ar"
            ? `استكشف مسار رحلة "${title}" عبر ${stops.length} محطات${governorates.length ? ` في ${governorates.join("، ")}` : ""} مع خريطة تفاعلية كاملة.`
            : `Follow the "${title}" cultural itinerary across ${stops.length} curated stops${governorates.length ? ` in ${governorates.join(", ")}` : ""} with an interactive route map.`);

    const firstStopImage = stops
        .flatMap((s) => s.images || [])
        .find((img) => Boolean(img?.src))?.src;

    const keywords = [
        title,
        cleanText(alternate?.title),
        ...governorates,
        ...(trip.keywords || []).slice(0, 6).map((k) => cleanText(k)),
        locale === "ar" ? "رحلات ثقافية في مصر" : "Egypt Cultural Trips",
    ].filter(Boolean);

    return buildPageMetadata({
        locale,
        pathname: `/trips/${tripId}`,
        title,
        description,
        keywords,
        images: firstStopImage ? [{ url: firstStopImage, alt: title }] : undefined,
        ogType: "article",
        publishedTime: trip.createdAt,
        modifiedTime: trip.updatedAt,
    });
}

async function computeTripRoute(trip: TripDetailRecord): Promise<{
    legs: Array<Array<[number, number]>>;
    routeLatlngs: Array<[number, number]>;
}> {
    const stops = Array.isArray(trip.stops) ? trip.stops : [];
    const legs: Array<Array<[number, number]>> = [];

    for (let i = 0; i < stops.length - 1; i++) {
        const start = stops[i]?.coords;
        const end = stops[i + 1]?.coords;

        if (
            !Array.isArray(start) ||
            start.length < 2 ||
            !Array.isArray(end) ||
            end.length < 2
        ) {
            continue;
        }

        const startPair: [number, number] = [Number(start[0]), Number(start[1])];
        const endPair: [number, number] = [Number(end[0]), Number(end[1])];

        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 5000);
            try {
                const response = await fetch(
                    `https://router.project-osrm.org/route/v1/driving/${startPair[1]},${startPair[0]};${endPair[1]},${endPair[0]}?overview=full&geometries=geojson`,
                    {
                        next: { revalidate: 86400 },
                        signal: controller.signal,
                    },
                );
                if (response.ok) {
                    const data = await response.json();
                    if (data?.routes?.length > 0) {
                        const legCoords: Array<[number, number]> =
                            data.routes[0].geometry.coordinates.map(
                                (coord: [number, number]) => [
                                    coord[1],
                                    coord[0],
                                ],
                            );
                        legs.push(legCoords);
                        continue;
                    }
                }
            } finally {
                clearTimeout(timer);
            }
        } catch {
            // Fall back to direct segment when OSRM is unreachable
        }

        legs.push([startPair, endPair]);
    }

    const routeLatlngs =
        legs.length > 0
            ? legs.flat()
            : stops
                  .filter(
                      (s) => Array.isArray(s?.coords) && s.coords.length >= 2,
                  )
                  .map(
                      (s) =>
                          [Number(s.coords![0]), Number(s.coords![1])] as [
                              number,
                              number,
                          ],
                  );

    return { legs, routeLatlngs };
}

export default async function Page({ params }: PageProps) {
    const { locale: rawLocale, tripId } = await params;
    const locale = normalizeLocale(rawLocale);
    setRequestLocale(locale);

    const trip = await getTripById(tripId);

    // Call notFound() OUTSIDE try/catch so Next.js returns a genuine HTTP 404
    if (!trip) {
        notFound();
    }

    const { legs, routeLatlngs } = await computeTripRoute(trip);

    const altLocale = getAlternateLocale(locale);
    const localized = trip[locale] || trip[altLocale] || {};
    const tripTitle =
        cleanText(localized.title) ||
        (locale === "ar" ? "رحلة ثقافية" : "Cultural Trip");

    const schemas = [
        buildTripSchema(trip, locale),
        buildBreadcrumbSchema(locale, [
            { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
            { name: locale === "ar" ? "الرحلات" : "Trips", pathname: "/trips" },
            { name: tripTitle, pathname: `/trips/${tripId}` },
        ]),
    ];

    return (
        <>
            <JsonLd data={schemas} />
            <TripDetailsPage
                arEnTrip={trip}
                routeLatlngs={routeLatlngs}
                legs={legs}
            />
        </>
    );
}
