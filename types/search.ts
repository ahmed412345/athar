export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    pagesCount: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

export interface FilterOption {
    value: string;
    ar: string;
    en: string;
    count?: number;
}

export interface MuseumLocationOption {
    _id: string;
    ar: string;
    en: string;
    count: number;
}

export interface LocalizedMuseum {
    name: string;
    about: string;
    type?: string;
}

export interface LocalizedArtifact {
    name: string;
    about: string;
    objectType?: string;
    period?: string;
}

export interface MuseumTicketsPrice {
    egyptian?: number;
    egyptianStudent?: number;
    foreigner?: number;
    foreignerStudent?: number;
}

export interface MuseumItem {
    _id: string;
    kind?: "museum";
    ar: LocalizedMuseum;
    en: LocalizedMuseum;
    pics?: string[];
    ticketsPrice?: MuseumTicketsPrice;
    score?: number;
}

export interface ArtifactItem {
    _id: string;
    kind?: "artifact";
    ar: LocalizedArtifact;
    en: LocalizedArtifact;
    pics?: string[];
    has3D?: boolean;
    currentLocation?: string;
    score?: number;
}

export type MixedArchiveItem =
    | (MuseumItem & { kind: "museum" })
    | (ArtifactItem & { kind: "artifact" });

export interface MuseumArtifactCounts {
    all: number;
    museums: number;
    artifacts: number;
}

export interface MuseumArtifactFilterOptions {
    museumTypes: FilterOption[];
    prices: FilterOption[];
    periods: FilterOption[];
    objectTypes: FilterOption[];
    has3DCount: number;
    museumsWithArtifacts: MuseumLocationOption[];
}

export interface MuseumArtifactSearchData {
    items?: MixedArchiveItem[];
    museums?: MuseumItem[];
    artifacts?: ArtifactItem[];
}

export interface SearchResponse {
    success: boolean;
    pagesCount?: number;
    pagination?: PaginationMeta;
    counts?: MuseumArtifactCounts;
    data: MuseumArtifactSearchData;
}

// Trips
export interface LocalizedTripCopy {
    eyebrow?: string;
    title: string;
    subtitle?: string;
    description?: string;
}

export interface TripStopSummary {
    id?: string;
    ar?: {
        name?: string;
        governorate?: string;
        category?: string;
    };
    en?: {
        name?: string;
        governorate?: string;
        category?: string;
    };
    images?: Array<{
        src: string;
        alt?: { ar?: string; en?: string };
    }>;
}

export interface NormalizedGovernorate {
    value: string;
    ar: string;
    en: string;
}

export interface TripListItem {
    _id: string;
    ar?: LocalizedTripCopy;
    en?: LocalizedTripCopy;
    stopsCount?: number;
    categories?: string[];
    governorates?: NormalizedGovernorate[];
    coverImage?: string;
    stops?: TripStopSummary[];
    score?: number;
}

export interface TripFilterOptions {
    governorates: FilterOption[];
    categories: FilterOption[];
    stopsRanges: FilterOption[];
}

export interface TripSearchResponse {
    success: boolean;
    count: number;
    total?: number;
    pagesCount?: number;
    pagination?: PaginationMeta;
    data: TripListItem[];
}
