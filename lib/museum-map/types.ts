export type MapLocale = "ar" | "en";

export const CATEGORY_KEYS = [
    "archaeology",
    "history",
    "art",
    "science",
    "education",
    "ethnography",
    "other",
] as const;

export type CategoryKey = (typeof CATEGORY_KEYS)[number];

/**
 * Ultra-lightweight museum record transferred on initial map load.
 * Contains only geographic coordinates and minimal display/filter metadata.
 * Full details (about, photos, hours, collections, highlights, accessibility)
 * are fetched on demand via GET /api/museum/:id when the user selects a museum.
 */
export type MuseumMapSummary = {
    _id: string;
    locationOnMap?: number[];
    name: string;
    type?: string;
    owner?: string;
    governorate?: string;
    category: CategoryKey;
    hasAccessibility: boolean;
    ticketsPrice?: {
        egyptian?: number;
        foreigner?: number;
    };
};

export type LocalizedMuseumDetails = {
    name?: string;
    about?: string;
    type?: string;
    owner?: string;
    openingDate?: string;
    renovationHistory?: string;
    capacity?: string | number;
    workingDays?: string;
    accessibility?: string[];
    highlights?: string[];
    collectionData?: {
        name?: string;
        description?: string;
        subCollection?: string[];
    }[];
    eventsAndExhibitions?: {
        title?: string;
        description?: string;
    }[];
};

export type MuseumDetailRecord = {
    _id: string;
    ar?: LocalizedMuseumDetails;
    en?: LocalizedMuseumDetails;
    locationOnMap?: number[];
    workTime?: {
        open?: { time?: string };
        close?: { time?: string };
    };
    ticketsPrice?: {
        egyptian?: number;
        egyptianStudent?: number;
        foreigner?: number;
        foreignerStudent?: number;
    };
    pics?: string[];
};

export type RawApiMuseum = {
    _id?: string;
    locationOnMap?: number[];
    hasAccessibility?: boolean;
    ticketsPrice?: {
        egyptian?: number;
        egyptianStudent?: number;
        foreigner?: number;
        foreignerStudent?: number;
    };
    ar?: LocalizedMuseumDetails & { governorate?: string };
    en?: LocalizedMuseumDetails & { governorate?: string };
};
