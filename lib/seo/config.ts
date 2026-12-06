export type SeoLocale = "ar" | "en";

export const SEO_LOCALES: readonly SeoLocale[] = ["ar", "en"] as const;
export const DEFAULT_LOCALE: SeoLocale = "ar";

export const OG_LOCALES: Record<SeoLocale, string> = {
    ar: "ar_EG",
    en: "en_US",
};

export const SITE_BRAND: Record<
    SeoLocale,
    {
        name: string;
        shortName: string;
        tagline: string;
        description: string;
        organizationName: string;
        parentOrganization: string;
    }
> = {
    ar: {
        name: "عين كيمت — Kemet Eye",
        shortName: "Kemet Eye",
        tagline: "بوابة التراث الرقمي المصري",
        description:
            "بوابة رقمية موحدة لاستكشاف المتاحف المصرية والقطع الأثرية والرحلات الثقافية والتربية المتحفية — موثّقة ومربوطة بذكاء لتعود إلى الحياة.",
        organizationName: "فريق وثائق ومكتبات — كلية الآداب (عين كيمت)",
        parentOrganization: "قسم الوثائق والمكتبات — كلية الآداب",
    },
    en: {
        name: "Kemet Eye — Digital Heritage",
        shortName: "Kemet Eye",
        tagline: "Egypt Digital Heritage Gateway",
        description:
            "A unified digital gateway to Egypt’s museums, artifacts, cultural journeys, and museum education — mapped, connected, and brought to life.",
        organizationName: "Documents & Libraries Team, Faculty of Arts (Kemet Eye)",
        parentOrganization: "Department of Documents & Libraries, Faculty of Arts",
    },
};

export const DEFAULT_OG_IMAGE_PATH = "/egypt-hero.png";
export const SITE_LOGO_PATH = "/logo.png";

const FALLBACK_SITE_URL = "https://kemet-eye.vercel.app";
const FALLBACK_API_URL = "https://atharapi.vercel.app/api";

export function normalizeLocale(locale?: string | null): SeoLocale {
    return locale === "en" ? "en" : "ar";
}

export function getAlternateLocale(locale: SeoLocale): SeoLocale {
    return locale === "ar" ? "en" : "ar";
}

function normalizeOrigin(rawUrl: string): string {
    const trimmed = rawUrl.trim().replace(/\/+$/, "");
    if (!trimmed) return FALLBACK_SITE_URL;

    const withProtocol = /^https?:\/\//i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`;

    try {
        const parsed = new URL(withProtocol);
        const isLocal =
            parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
        if (!isLocal && parsed.protocol === "http:") {
            parsed.protocol = "https:";
        }
        return parsed.origin;
    } catch {
        return FALLBACK_SITE_URL;
    }
}

export function getSiteUrl(): string {
    const envUrl =
        process.env.NEXT_PUBLIC_SITE_URL ||
        process.env.SITE_URL ||
        process.env.VERCEL_PROJECT_PRODUCTION_URL ||
        process.env.VERCEL_URL ||
        FALLBACK_SITE_URL;

    return normalizeOrigin(envUrl);
}

export function getApiBaseUrl(): string {
    const raw = process.env.NEXT_PUBLIC_API_URL || FALLBACK_API_URL;
    return raw.trim().replace(/\/+$/, "");
}

export function toAbsoluteUrl(pathOrUrl?: string | null): string {
    const siteUrl = getSiteUrl();
    if (!pathOrUrl || typeof pathOrUrl !== "string") {
        return `${siteUrl}${DEFAULT_OG_IMAGE_PATH}`;
    }

    const trimmed = pathOrUrl.trim();
    if (!trimmed) {
        return `${siteUrl}${DEFAULT_OG_IMAGE_PATH}`;
    }

    if (/^https?:\/\//i.test(trimmed)) {
        try {
            const parsed = new URL(trimmed);
            const isLocal =
                parsed.hostname === "localhost" ||
                parsed.hostname === "127.0.0.1";
            if (!isLocal && parsed.protocol === "http:") {
                parsed.protocol = "https:";
            }
            return parsed.toString();
        } catch {
            return `${siteUrl}${DEFAULT_OG_IMAGE_PATH}`;
        }
    }

    const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    return `${siteUrl}${normalizedPath}`;
}

export function cleanText(value?: string | null): string {
    if (!value || typeof value !== "string") return "";
    return value.replace(/\s+/g, " ").trim();
}

export function truncateDescription(
    value?: string | null,
    maxLength = 160,
): string {
    const cleaned = cleanText(value);
    if (!cleaned) return "";
    if (cleaned.length <= maxLength) return cleaned;

    const sliced = cleaned.slice(0, maxLength - 1);
    const lastSpace = sliced.lastIndexOf(" ");
    const safeCut = lastSpace > maxLength * 0.65 ? sliced.slice(0, lastSpace) : sliced;
    return `${safeCut.trimEnd()}…`;
}
