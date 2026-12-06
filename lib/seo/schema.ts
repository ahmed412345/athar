import type { MuseumData } from "@/components/museum-details";
import { buildLocalizedUrl } from "./alternates";
import {
    DEFAULT_OG_IMAGE_PATH,
    SITE_BRAND,
    SITE_LOGO_PATH,
    cleanText,
    getAlternateLocale,
    getSiteUrl,
    toAbsoluteUrl,
    type SeoLocale,
} from "./config";
import type { ArtifactDetailRecord, TripDetailRecord } from "./fetchers";

export type JsonLdNode = Record<string, unknown>;

function compact<T>(value: T): T {
    if (Array.isArray(value)) {
        const cleaned = value
            .map((item) => compact(item))
            .filter((item) => {
                if (item === undefined || item === null || item === "") return false;
                if (Array.isArray(item) && item.length === 0) return false;
                if (
                    typeof item === "object" &&
                    !Array.isArray(item) &&
                    Object.keys(item as Record<string, unknown>).length === 0
                ) {
                    return false;
                }
                return true;
            });
        return cleaned as unknown as T;
    }

    if (value && typeof value === "object") {
        const out: Record<string, unknown> = {};
        for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
            if (raw === undefined || raw === null || raw === "") continue;
            const nextVal = compact(raw);
            if (nextVal === undefined || nextVal === null || nextVal === "") continue;
            if (Array.isArray(nextVal) && nextVal.length === 0) continue;
            if (
                typeof nextVal === "object" &&
                !Array.isArray(nextVal) &&
                Object.keys(nextVal as Record<string, unknown>).length === 0
            ) {
                continue;
            }
            out[key] = nextVal;
        }
        return out as T;
    }

    return value;
}

function isValidLatLng(lat: number, lng: number): boolean {
    return (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180 &&
        !(lat === 0 && lng === 0)
    );
}

/**
 * Converts common time strings such as "09:00 AM", "5:00 PM", or "17:00"
 * into ISO 8601 24-hour HH:MM format expected by Schema.org OpeningHoursSpecification.
 */
function parseTimeTo24h(raw?: string | null): string | undefined {
    const cleaned = cleanText(raw);
    if (!cleaned) return undefined;

    const ampmMatch = cleaned.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
    if (ampmMatch) {
        let hour = parseInt(ampmMatch[1], 10);
        const minute = ampmMatch[2] || "00";
        const meridiem = ampmMatch[3].toUpperCase();
        if (meridiem === "PM" && hour < 12) hour += 12;
        if (meridiem === "AM" && hour === 12) hour = 0;
        if (hour >= 0 && hour <= 23) {
            return `${String(hour).padStart(2, "0")}:${minute}`;
        }
    }

    const h24Match = cleaned.match(/^(\d{1,2}):(\d{2})$/);
    if (h24Match) {
        const hour = parseInt(h24Match[1], 10);
        const minute = parseInt(h24Match[2], 10);
        if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
            return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
        }
    }

    return undefined;
}

function extractYearOrIsoDate(raw?: string | null): string | undefined {
    const cleaned = cleanText(raw);
    if (!cleaned) return undefined;
    const iso = cleaned.match(/\b(\d{4}-\d{2}-\d{2})\b/);
    if (iso) return iso[1];
    const year = cleaned.match(/\b(1[0-9]{3}|20[0-9]{2})\b/);
    if (year) return year[1];
    return undefined;
}

export function getOrganizationId(): string {
    return `${getSiteUrl()}/#organization`;
}

export function getWebSiteId(locale: SeoLocale): string {
    return `${buildLocalizedUrl(locale, "")}#website`;
}

export function buildOrganizationSchema(locale: SeoLocale): JsonLdNode {
    const siteUrl = getSiteUrl();
    const brand = SITE_BRAND[locale];

    return compact({
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": getOrganizationId(),
        name: brand.name,
        alternateName: brand.shortName,
        url: siteUrl,
        description: brand.description,
        logo: {
            "@type": "ImageObject",
            url: toAbsoluteUrl(SITE_LOGO_PATH),
        },
        image: toAbsoluteUrl(DEFAULT_OG_IMAGE_PATH),
        parentOrganization: {
            "@type": "EducationalOrganization",
            name: brand.parentOrganization,
        },
    });
}

export function buildWebSiteSchema(locale: SeoLocale): JsonLdNode {
    const brand = SITE_BRAND[locale];
    const homeUrl = buildLocalizedUrl(locale, "");
    const searchBase = buildLocalizedUrl(locale, "/museums-artifacts");

    return compact({
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": getWebSiteId(locale),
        name: brand.name,
        alternateName: brand.shortName,
        description: brand.description,
        url: homeUrl,
        inLanguage: locale,
        publisher: {
            "@id": getOrganizationId(),
        },
        potentialAction: {
            "@type": "SearchAction",
            target: {
                "@type": "EntryPoint",
                urlTemplate: `${searchBase}?text={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
        },
    });
}

export function buildGlobalGraphSchema(locale: SeoLocale): JsonLdNode {
    const { "@context": _orgCtx, ...org } = buildOrganizationSchema(locale);
    const { "@context": _siteCtx, ...website } = buildWebSiteSchema(locale);

    return {
        "@context": "https://schema.org",
        "@graph": [org, website],
    };
}

export interface BreadcrumbItemInput {
    name: string;
    pathname: string;
}

export function buildBreadcrumbSchema(
    locale: SeoLocale,
    items: BreadcrumbItemInput[],
): JsonLdNode {
    return compact({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: cleanText(item.name),
            item: buildLocalizedUrl(locale, item.pathname),
        })),
    });
}

export function buildWebPageSchema({
    locale,
    pathname,
    name,
    description,
    type = "WebPage",
    image,
}: {
    locale: SeoLocale;
    pathname: string;
    name: string;
    description: string;
    type?: "WebPage" | "CollectionPage" | "AboutPage" | "SearchResultsPage";
    image?: string;
}): JsonLdNode {
    const url = buildLocalizedUrl(locale, pathname);

    return compact({
        "@context": "https://schema.org",
        "@type": type,
        "@id": `${url}#webpage`,
        url,
        name: cleanText(name),
        description: cleanText(description),
        inLanguage: locale,
        isPartOf: {
            "@id": getWebSiteId(locale),
        },
        publisher: {
            "@id": getOrganizationId(),
        },
        primaryImageOfPage: image
            ? {
                  "@type": "ImageObject",
                  url: toAbsoluteUrl(image),
              }
            : undefined,
    });
}

export function buildMuseumSchema(
    museum: MuseumData,
    locale: SeoLocale,
): JsonLdNode {
    const altLocale = getAlternateLocale(locale);
    const localized = museum[locale] || museum[altLocale] || {};
    const alternate = museum[altLocale];
    const pathname = `/museums-artifacts/museums/${museum._id}`;
    const url = buildLocalizedUrl(locale, pathname);

    // Museum.locationOnMap stores GeoJSON [longitude, latitude]
    const coords = museum.locationOnMap;
    const lng = Array.isArray(coords) && coords.length >= 2 ? Number(coords[0]) : NaN;
    const lat = Array.isArray(coords) && coords.length >= 2 ? Number(coords[1]) : NaN;

    const opens = parseTimeTo24h(museum.workTime?.open?.time);
    const closes = parseTimeTo24h(museum.workTime?.close?.time);

    const prices = museum.ticketsPrice;
    const offerEntries: JsonLdNode[] = [];
    const addTicketOffer = (amount: number | undefined, arLabel: string, enLabel: string) => {
        if (typeof amount === "number" && Number.isFinite(amount) && amount >= 0) {
            offerEntries.push({
                "@type": "Offer",
                name: locale === "ar" ? arLabel : enLabel,
                price: amount,
                priceCurrency: "EGP",
                availability: "https://schema.org/InStock",
                url,
            });
        }
    };

    addTicketOffer(prices?.egyptian, "تذكرة دخول للمصريين", "Egyptian Visitor Ticket");
    addTicketOffer(
        prices?.egyptianStudent,
        "تذكرة دخول للطلاب المصريين",
        "Egyptian Student Ticket",
    );
    addTicketOffer(prices?.foreigner, "تذكرة دخول للأجانب", "Foreign Visitor Ticket");
    addTicketOffer(
        prices?.foreignerStudent,
        "تذكرة دخول للطلاب الأجانب",
        "Foreign Student Ticket",
    );

    const isFree =
        typeof prices?.egyptian === "number" &&
        prices.egyptian === 0 &&
        (prices.foreigner == null || prices.foreigner === 0);

    const images = (museum.pics || [])
        .filter((pic) => typeof pic === "string" && pic.trim().length > 0)
        .map((pic) => toAbsoluteUrl(pic));

    const amenities = (localized.accessibility || [])
        .map((item) => cleanText(item))
        .filter(Boolean)
        .map((name) => ({
            "@type": "LocationFeatureSpecification",
            name,
            value: true,
        }));

    return compact({
        "@context": "https://schema.org",
        "@type": "Museum",
        "@id": `${url}#museum`,
        name: cleanText(localized.name),
        alternateName:
            alternate?.name && alternate.name !== localized.name
                ? cleanText(alternate.name)
                : undefined,
        description: cleanText(localized.about),
        url,
        inLanguage: locale,
        image: images.length > 0 ? images : [toAbsoluteUrl(DEFAULT_OG_IMAGE_PATH)],
        address: {
            "@type": "PostalAddress",
            addressCountry: "EG",
        },
        geo: isValidLatLng(lat, lng)
            ? {
                  "@type": "GeoCoordinates",
                  latitude: lat,
                  longitude: lng,
              }
            : undefined,
        openingHoursSpecification:
            opens && closes
                ? [
                      {
                          "@type": "OpeningHoursSpecification",
                          opens,
                          closes,
                      },
                  ]
                : undefined,
        isAccessibleForFree: isFree ? true : undefined,
        offers: offerEntries.length > 0 ? offerEntries : undefined,
        amenityFeature: amenities.length > 0 ? amenities : undefined,
        foundingDate: extractYearOrIsoDate(
            localized.openingDate || museum.openingDate,
        ),
        parentOrganization: localized.owner
            ? {
                  "@type": "Organization",
                  name: cleanText(localized.owner),
              }
            : undefined,
        keywords: localized.type ? cleanText(localized.type) : undefined,
    });
}

export function buildArtifactSchema(
    artifact: ArtifactDetailRecord,
    locale: SeoLocale,
): JsonLdNode {
    const altLocale = getAlternateLocale(locale);
    const localized = artifact[locale] || artifact[altLocale] || {};
    const alternate = artifact[altLocale];
    const pathname = `/museums-artifacts/artifacts/${artifact._id}`;
    const url = buildLocalizedUrl(locale, pathname);

    const images = (artifact.pics || [])
        .filter((pic) => typeof pic === "string" && pic.trim().length > 0)
        .map((pic) => toAbsoluteUrl(pic));

    const locationObj =
        artifact.currentLocation && typeof artifact.currentLocation === "object"
            ? artifact.currentLocation
            : null;
    const museumName =
        locationObj?.[locale]?.name || locationObj?.[altLocale]?.name || "";
    const museumUrl = locationObj?._id
        ? buildLocalizedUrl(
              locale,
              `/museums-artifacts/museums/${locationObj._id}`,
          )
        : undefined;

    const unit = cleanText(artifact.dimensions?.unit) || "cm";
    const toDimension = (val?: number) =>
        typeof val === "number" && Number.isFinite(val) && val > 0
            ? {
                  "@type": "QuantitativeValue",
                  value: val,
                  unitText: unit,
              }
            : undefined;

    const materials = (localized.materials || [])
        .map((m) => cleanText(m))
        .filter(Boolean);

    return compact({
        "@context": "https://schema.org",
        "@type": "VisualArtwork",
        "@id": `${url}#artifact`,
        name: cleanText(localized.name),
        alternateName:
            alternate?.name && alternate.name !== localized.name
                ? cleanText(alternate.name)
                : undefined,
        description: cleanText(localized.about || localized.story),
        url,
        inLanguage: locale,
        image: images.length > 0 ? images : [toAbsoluteUrl(DEFAULT_OG_IMAGE_PATH)],
        artform: cleanText(localized.objectType),
        material: materials.length > 0 ? materials : undefined,
        temporalCoverage: cleanText(localized.period),
        creator: localized.artist
            ? {
                  "@type": "Person",
                  name: cleanText(localized.artist),
              }
            : undefined,
        contentLocation: localized.excavationPlace
            ? {
                  "@type": "Place",
                  name: cleanText(localized.excavationPlace),
              }
            : undefined,
        isPartOf: museumName
            ? {
                  "@type": "Museum",
                  name: cleanText(museumName),
                  url: museumUrl,
              }
            : undefined,
        width: toDimension(artifact.dimensions?.width),
        height: toDimension(artifact.dimensions?.height),
        depth: toDimension(artifact.dimensions?.length),
        associatedMedia: artifact.model3D
            ? compact({
                  "@type": "3DModel",
                  name: cleanText(localized.name),
                  contentUrl: toAbsoluteUrl(artifact.model3D),
                  encodingFormat: "model/gltf-binary",
                  description: cleanText(artifact.model3DNote),
                  license: cleanText(artifact.model3DCredit?.license),
                  url: artifact.model3DCredit?.source
                      ? cleanText(artifact.model3DCredit.source)
                      : undefined,
                  creator: artifact.model3DCredit?.author
                      ? {
                            "@type": "Person",
                            name: cleanText(artifact.model3DCredit.author),
                        }
                      : undefined,
              })
            : undefined,
        dateModified: artifact.updatedAt,
        datePublished: artifact.createdAt,
    });
}

export function buildTripSchema(
    trip: TripDetailRecord,
    locale: SeoLocale,
): JsonLdNode {
    const altLocale = getAlternateLocale(locale);
    const localized = trip[locale] || trip[altLocale] || {};
    const alternate = trip[altLocale];
    const pathname = `/trips/${trip._id}`;
    const url = buildLocalizedUrl(locale, pathname);

    const stops = Array.isArray(trip.stops) ? trip.stops : [];

    const firstStopImage = stops
        .flatMap((s) => s.images || [])
        .find((img) => Boolean(img?.src))?.src;

    const itineraryItems = stops.map((stop, index) => {
        const stopLocalized = stop[locale] || stop[altLocale] || {};
        // Trip.stops[].coords stores [latitude, longitude]
        const lat =
            Array.isArray(stop.coords) && stop.coords.length >= 2
                ? Number(stop.coords[0])
                : NaN;
        const lng =
            Array.isArray(stop.coords) && stop.coords.length >= 2
                ? Number(stop.coords[1])
                : NaN;
        const stopImg = stop.images?.[0]?.src;

        return compact({
            "@type": "ListItem",
            position: index + 1,
            item: compact({
                "@type": "TouristAttraction",
                name: cleanText(stopLocalized.name),
                description: cleanText(
                    stopLocalized.short || stopLocalized.description,
                ),
                image: stopImg ? toAbsoluteUrl(stopImg) : undefined,
                hasMap: stop.mapURL ? cleanText(stop.mapURL) : undefined,
                geo: isValidLatLng(lat, lng)
                    ? {
                          "@type": "GeoCoordinates",
                          latitude: lat,
                          longitude: lng,
                      }
                    : undefined,
                address: stopLocalized.governorate
                    ? {
                          "@type": "PostalAddress",
                          addressRegion: cleanText(stopLocalized.governorate),
                          addressCountry: "EG",
                      }
                    : undefined,
            }),
        });
    });

    return compact({
        "@context": "https://schema.org",
        "@type": "TouristTrip",
        "@id": `${url}#trip`,
        name: cleanText(localized.title),
        alternateName:
            alternate?.title && alternate.title !== localized.title
                ? cleanText(alternate.title)
                : undefined,
        description: cleanText(localized.description || localized.subtitle),
        url,
        inLanguage: locale,
        image: toAbsoluteUrl(firstStopImage || DEFAULT_OG_IMAGE_PATH),
        touristType:
            locale === "ar"
                ? ["السياحة الثقافية", "محبو التاريخ والمتاحف"]
                : ["Cultural Tourists", "Heritage & Museum Enthusiasts"],
        provider: {
            "@id": getOrganizationId(),
        },
        itinerary:
            itineraryItems.length > 0
                ? {
                      "@type": "ItemList",
                      numberOfItems: itineraryItems.length,
                      itemListElement: itineraryItems,
                  }
                : undefined,
    });
}

export function buildLearningResourceSchema({
    locale,
    pathname,
    name,
    description,
    image,
    teaches,
    learningResourceType,
}: {
    locale: SeoLocale;
    pathname: string;
    name: string;
    description: string;
    image?: string;
    teaches: string[];
    learningResourceType: string;
}): JsonLdNode {
    const url = buildLocalizedUrl(locale, pathname);

    return compact({
        "@context": "https://schema.org",
        "@type": "LearningResource",
        "@id": `${url}#learning-resource`,
        name: cleanText(name),
        description: cleanText(description),
        url,
        inLanguage: locale,
        image: toAbsoluteUrl(image || DEFAULT_OG_IMAGE_PATH),
        isAccessibleForFree: true,
        interactivityType: "active",
        learningResourceType,
        teaches,
        provider: {
            "@id": getOrganizationId(),
        },
    });
}

export function buildVideoGameSchema({
    locale,
    pathname,
    name,
    alternateName,
    description,
    image,
}: {
    locale: SeoLocale;
    pathname: string;
    name: string;
    alternateName?: string;
    description: string;
    image?: string;
}): JsonLdNode {
    const url = buildLocalizedUrl(locale, pathname);

    return compact({
        "@context": "https://schema.org",
        "@type": "VideoGame",
        "@id": `${url}#game`,
        name: cleanText(name),
        alternateName: cleanText(alternateName),
        description: cleanText(description),
        url,
        inLanguage: locale,
        image: toAbsoluteUrl(image || DEFAULT_OG_IMAGE_PATH),
        gamePlatform: ["Web Browser"],
        applicationCategory: "Game",
        genre:
            locale === "ar"
                ? ["تعليمي", "مغامرات تاريخية", "تراث مصري"]
                : ["Educational", "Historical Adventure", "Egyptian Heritage"],
        isAccessibleForFree: true,
        offers: {
            "@type": "Offer",
            price: 0,
            priceCurrency: "EGP",
            availability: "https://schema.org/InStock",
            url,
        },
        author: {
            "@id": getOrganizationId(),
        },
        publisher: {
            "@id": getOrganizationId(),
        },
    });
}

export function buildAboutSchema({
    locale,
    name,
    description,
    members,
    supervisors,
}: {
    locale: SeoLocale;
    name: string;
    description: string;
    members: Array<{ name?: string }>;
    supervisors: Array<{ prefix?: string; name?: string; role?: string }>;
}): JsonLdNode {
    const url = buildLocalizedUrl(locale, "/about");
    const brand = SITE_BRAND[locale];

    const memberNodes = members
        .filter((m) => Boolean(m?.name?.trim()))
        .map((m) => ({
            "@type": "Person",
            name: cleanText(m.name),
        }));

    const supervisorNodes = supervisors
        .filter((s) => Boolean(s?.name?.trim()))
        .map((s) =>
            compact({
                "@type": "Person",
                honorificPrefix: cleanText(s.prefix),
                name: cleanText(s.name),
                jobTitle: cleanText(s.role),
            }),
        );

    return compact({
        "@context": "https://schema.org",
        "@type": "AboutPage",
        "@id": `${url}#aboutpage`,
        url,
        name: cleanText(name),
        description: cleanText(description),
        inLanguage: locale,
        isPartOf: {
            "@id": getWebSiteId(locale),
        },
        mainEntity: compact({
            "@type": "Organization",
            "@id": getOrganizationId(),
            name: brand.organizationName,
            url: getSiteUrl(),
            description: cleanText(description),
            member: [...supervisorNodes, ...memberNodes],
        }),
    });
}
