import {
    CATEGORY_KEYS,
    type CategoryKey,
    type MapLocale,
    type MuseumMapSummary,
    type RawApiMuseum,
} from "./types";

export { CATEGORY_KEYS };

export const CATEGORY_COLORS = [
    "#C5A06A",
    "#E0BD86",
    "#16A6A0",
    "#705337",
    "#AAA9A3",
    "#E8E2D8",
] as const;

export const GOVERNORATES_PAIRS: ReadonlyArray<{
    ar: string;
    en: string;
    aliases: readonly string[];
}> = [
    { ar: "القاهرة", en: "Cairo", aliases: ["القاهرة", "القاهره", "cairo"] },
    { ar: "الجيزة", en: "Giza", aliases: ["الجيزة", "الجيزه", "giza"] },
    {
        ar: "الإسكندرية",
        en: "Alexandria",
        aliases: [
            "الإسكندرية",
            "الاسكندرية",
            "الإسكندريه",
            "الاسكندريه",
            "alexandria",
        ],
    },
    { ar: "أسوان", en: "Aswan", aliases: ["أسوان", "اسوان", "aswan"] },
    { ar: "الأقصر", en: "Luxor", aliases: ["الأقصر", "الاقصر", "luxor"] },
    {
        ar: "البحر الأحمر",
        en: "Red Sea",
        aliases: [
            "البحر الأحمر",
            "البحر الاحمر",
            "red sea",
            "hurghada",
            "الغردقة",
        ],
    },
    { ar: "المنيا", en: "Minya", aliases: ["المنيا", "minya"] },
    { ar: "سوهاج", en: "Sohag", aliases: ["سوهاج", "sohag"] },
    { ar: "قنا", en: "Qena", aliases: ["قنا", "qena"] },
    { ar: "أسيوط", en: "Assiut", aliases: ["أسيوط", "اسيوط", "assiut", "asyut"] },
    {
        ar: "الفيوم",
        en: "Faiyum",
        aliases: ["الفيوم", "faiyum", "fayoum", "fayum"],
    },
    {
        ar: "بني سويف",
        en: "Beni Suef",
        aliases: ["بني سويف", "بنى سويف", "beni suef"],
    },
    {
        ar: "الشرقية",
        en: "Sharqia",
        aliases: ["الشرقية", "الشرقيه", "sharqia", "sharkia"],
    },
    {
        ar: "الدقهلية",
        en: "Dakahlia",
        aliases: ["الدقهلية", "الدقهليه", "dakahlia"],
    },
    { ar: "الغربية", en: "Gharbia", aliases: ["الغربية", "الغربيه", "gharbia"] },
    {
        ar: "المنوفية",
        en: "Monufia",
        aliases: ["المنوفية", "المنوفيه", "monufia", "menofia"],
    },
    {
        ar: "القليوبية",
        en: "Qalyubia",
        aliases: ["القليوبية", "القليوبيه", "qalyubia", "qaliubiya"],
    },
    { ar: "دمياط", en: "Damietta", aliases: ["دمياط", "damietta"] },
    {
        ar: "كفر الشيخ",
        en: "Kafr El Sheikh",
        aliases: ["كفر الشيخ", "kafr el sheikh", "kafr el-sheikh"],
    },
    { ar: "البحيرة", en: "Beheira", aliases: ["البحيرة", "البحيره", "beheira"] },
    {
        ar: "بورسعيد",
        en: "Port Said",
        aliases: ["بورسعيد", "بور سعيد", "port said"],
    },
    {
        ar: "الإسماعيلية",
        en: "Ismailia",
        aliases: ["الإسماعيلية", "الاسماعيلية", "الإسماعيليه", "ismailia"],
    },
    { ar: "السويس", en: "Suez", aliases: ["السويس", "suez"] },
    {
        ar: "شمال سيناء",
        en: "North Sinai",
        aliases: ["شمال سيناء", "north sinai"],
    },
    {
        ar: "جنوب سيناء",
        en: "South Sinai",
        aliases: ["جنوب سيناء", "south sinai", "sharm el sheikh", "شرم الشيخ"],
    },
    {
        ar: "الوادي الجديد",
        en: "New Valley",
        aliases: ["الوادي الجديد", "الوادى الجديد", "new valley"],
    },
];

export const GOVERNORATES: Record<MapLocale, string[]> = {
    ar: GOVERNORATES_PAIRS.map((item) => item.ar),
    en: GOVERNORATES_PAIRS.map((item) => item.en),
};

export function isAvailableValue(value: unknown): boolean {
    if (value === null || value === undefined) return false;
    if (typeof value === "number") return Number.isFinite(value) && value !== 0;
    if (typeof value === "string") {
        const normalized = value.trim();
        const numericValue = Number(normalized);
        return (
            normalized !== "" &&
            (!Number.isFinite(numericValue) || numericValue !== 0)
        );
    }
    return true;
}

export function museumCoordinates(museum: {
    locationOnMap?: number[];
}): [number, number] | null {
    const pair = museum.locationOnMap;
    if (
        !pair ||
        pair.length < 2 ||
        !Number.isFinite(Number(pair[0])) ||
        !Number.isFinite(Number(pair[1]))
    ) {
        return null;
    }
    const first = Number(pair[0]);
    const second = Number(pair[1]);
    // GeoJSON [lng, lat] in Egypt: lng ~ 24..37, lat ~ 21..32
    if (first >= 24 && first <= 37 && second >= 21 && second <= 32) {
        return [second, first];
    }
    // Fallback if stored as [lat, lng]
    if (first >= 21 && first <= 32 && second >= 24 && second <= 37) {
        return [first, second];
    }
    return null;
}

export function categoryFromType(rawType?: string): CategoryKey {
    const type = rawType?.toLowerCase() ?? "";
    if (/archae|أثري|آثار|فرعون|ancient|pharaoh/.test(type))
        return "archaeology";
    if (/histor|تاريخ/.test(type)) return "history";
    if (/art|فني|فن/.test(type)) return "art";
    if (/science|علمي|علوم/.test(type)) return "science";
    if (/educat|تعليمي|تعليم/.test(type)) return "education";
    if (/ethnograph|heritage|تراث|إثنوغرافي|عرقي|شعبي/.test(type))
        return "ethnography";
    return "other";
}

export function categoryColorFor(category: CategoryKey): string {
    const idx = CATEGORY_KEYS.indexOf(category);
    return CATEGORY_COLORS[(idx >= 0 ? idx : 0) % CATEGORY_COLORS.length];
}

function detectGovernorate(
    raw: RawApiMuseum,
    locale: MapLocale,
): string | undefined {
    const direct = raw[locale]?.governorate?.trim();
    if (direct) return direct;

    const haystack = [
        raw.ar?.name,
        raw.ar?.about,
        raw.en?.name,
        raw.en?.about,
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

    if (!haystack) return undefined;

    for (const gov of GOVERNORATES_PAIRS) {
        if (gov.aliases.some((alias) => haystack.includes(alias))) {
            return gov[locale];
        }
    }

    return undefined;
}

/**
 * Strips a raw API museum record down to the lightweight MuseumMapSummary
 * needed by the map. Works with both the optimized backend response and legacy
 * full-document responses so heavy prose/arrays never cross into the browser
 * during initial load.
 */
export function toMuseumMapSummary(
    raw: RawApiMuseum,
    locale: MapLocale,
): MuseumMapSummary | null {
    if (!raw?._id) return null;

    const altLocale: MapLocale = locale === "ar" ? "en" : "ar";
    const fields = raw[locale] ?? raw[altLocale];
    const name = fields?.name?.trim() || raw[altLocale]?.name?.trim() || "";
    const type = fields?.type?.trim() || raw[altLocale]?.type?.trim();
    const owner = fields?.owner?.trim() || raw[altLocale]?.owner?.trim();
    const governorate = detectGovernorate(raw, locale);

    const hasAccessibility =
        typeof raw.hasAccessibility === "boolean"
            ? raw.hasAccessibility
            : Boolean(
                  (Array.isArray(raw.ar?.accessibility) &&
                      raw.ar.accessibility.length > 0) ||
                      (Array.isArray(raw.en?.accessibility) &&
                          raw.en.accessibility.length > 0),
              );

    const egyptian = raw.ticketsPrice?.egyptian;
    const foreigner = raw.ticketsPrice?.foreigner;
    const ticketsPrice =
        egyptian !== undefined || foreigner !== undefined
            ? {
                  ...(egyptian !== undefined ? { egyptian } : {}),
                  ...(foreigner !== undefined ? { foreigner } : {}),
              }
            : undefined;

    const coords =
        Array.isArray(raw.locationOnMap) && raw.locationOnMap.length >= 2
            ? [Number(raw.locationOnMap[0]), Number(raw.locationOnMap[1])]
            : undefined;

    return {
        _id: String(raw._id),
        ...(coords ? { locationOnMap: coords } : {}),
        name,
        ...(type ? { type } : {}),
        ...(owner ? { owner } : {}),
        ...(governorate ? { governorate } : {}),
        category: categoryFromType(type || raw.ar?.type || raw.en?.type),
        hasAccessibility,
        ...(ticketsPrice ? { ticketsPrice } : {}),
    };
}
