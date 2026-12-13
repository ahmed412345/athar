"use client";

import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type CSSProperties,
} from "react";
import {
    ArrowDownUp,
    ArrowLeft,
    ArrowRight,
    Check,
    ChevronDown,
    Compass,
    Landmark,
    Loader2,
    LocateFixed,
    Map as MapIcon,
    MapPinned,
    Maximize2,
    Navigation,
    RefreshCw,
    RotateCw,
    Search,
    SlidersHorizontal,
    X,
    ZoomIn,
    ZoomOut,
} from "lucide-react";
import { arabic, sans } from "@/lib/fonts";
import type {
    MapLocale,
    MuseumDetailRecord,
    MuseumMapSummary,
} from "@/lib/museum-map/types";
import {
    CATEGORY_COLORS,
    CATEGORY_KEYS,
    GOVERNORATES,
    categoryColorFor,
    isAvailableValue,
    museumCoordinates,
} from "@/lib/museum-map/data";
import "./museum-map.css";

const LeafletMap = dynamic(() => import("./leaflet-map"), {
    ssr: false,
    loading: () => <div className="map-skeleton" aria-label="Loading map" />,
});

const CATEGORY_ICONS: Record<string, string> = {
    archaeology: "◆",
    history: "◈",
    art: "✳",
    science: "⌘",
    education: "▣",
    ethnography: "✦",
    other: "•",
};

function MuseumDetailModal({
    summary,
    detail,
    loading,
    error,
    onRetry,
    locale,
    onClose,
}: {
    summary: MuseumMapSummary;
    detail: MuseumDetailRecord | null;
    loading: boolean;
    error: boolean;
    onRetry: () => void;
    locale: MapLocale;
    onClose: () => void;
}) {
    const t = useTranslations("Map");
    const altLocale: MapLocale = locale === "ar" ? "en" : "ar";
    const fields = detail?.[locale] ?? detail?.[altLocale];
    const [imageIndex, setImageIndex] = useState(0);
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    const name = fields?.name || summary.name || t("museum");
    const typeLabel = fields?.type || summary.type || t("museum");
    const ownerLabel = fields?.owner || summary.owner;
    const pics = detail?.pics ?? [];
    const prices = detail?.ticketsPrice ?? summary.ticketsPrice;
    const currency = locale === "ar" ? "ج.م" : "EGP";
    const priceRows: [string, number | undefined][] = [
        [locale === "ar" ? "مصري" : "Egyptian", prices?.egyptian],
        [
            locale === "ar" ? "طالب مصري" : "Egyptian student",
            detail?.ticketsPrice?.egyptianStudent,
        ],
        [locale === "ar" ? "أجنبي" : "International", prices?.foreigner],
        [
            locale === "ar" ? "طالب أجنبي" : "International student",
            detail?.ticketsPrice?.foreignerStudent,
        ],
    ];
    const openArrow =
        locale === "ar" ? <ArrowLeft size={16} /> : <ArrowRight size={16} />;

    return (
        <div
            className={`atlas-detail-backdrop ${locale === "ar" ? arabic.className : sans.className}`}
            dir={locale === "ar" ? "rtl" : "ltr"}
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <article
                className="atlas-detail-card"
                role="dialog"
                aria-modal="true"
                aria-label={name}
            >
                <button
                    type="button"
                    className="detail-close atlas-icon-button"
                    aria-label={t("close")}
                    onClick={onClose}
                >
                    <X size={18} />
                </button>

                <div className="detail-photo">
                    {loading && !detail ? (
                        <div className="image-fallback">
                            <Loader2 size={28} className="atlas-spin-fast" />
                            <span>{t("loadingDetails")}</span>
                        </div>
                    ) : pics[imageIndex] && !imageFailed ? (
                        <img
                            src={pics[imageIndex]}
                            alt={name}
                            onError={() => setImageFailed(true)}
                        />
                    ) : (
                        <div className="image-fallback">
                            <MapPinned size={28} />
                            <span>{t("noImage")}</span>
                        </div>
                    )}
                    <div className="photo-caption">
                        <span>{typeLabel}</span>
                        {pics.length > 1 && (
                            <div className="photo-dots">
                                {pics.slice(0, 5).map((pic, index) => (
                                    <button
                                        type="button"
                                        key={`${pic}-${index}`}
                                        aria-label={`${index + 1}`}
                                        className={
                                            imageIndex === index
                                                ? "selected"
                                                : ""
                                        }
                                        onClick={() => {
                                            setImageIndex(index);
                                            setImageFailed(false);
                                        }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="detail-content">
                    <span className="detail-kicker">
                        KEMET EYE&nbsp; / &nbsp;
                        {locale === "ar" ? "دليل المتاحف" : "MUSEUM DIRECTORY"}
                    </span>
                    <h2>{name}</h2>
                    {ownerLabel && <p className="detail-owner">{ownerLabel}</p>}

                    {loading && !detail ? (
                        <div
                            className="detail-loading-box"
                            role="status"
                            aria-live="polite"
                        >
                            <div className="detail-loading-pill">
                                <Loader2
                                    size={14}
                                    className="atlas-spin-fast"
                                />
                                <span>{t("loadingDetails")}</span>
                            </div>
                            <div
                                className="detail-shimmer"
                                style={{ width: "86%" }}
                            />
                            <div
                                className="detail-shimmer"
                                style={{ width: "68%" }}
                            />
                            <div className="detail-shimmer-grid">
                                <div className="detail-shimmer detail-shimmer-card" />
                                <div className="detail-shimmer detail-shimmer-card" />
                                <div className="detail-shimmer detail-shimmer-card" />
                                <div className="detail-shimmer detail-shimmer-card" />
                            </div>
                            <div
                                className="detail-shimmer"
                                style={{ width: "100%", height: "54px" }}
                            />
                        </div>
                    ) : error && !detail ? (
                        <div className="detail-error-box" role="alert">
                            <p>{t("detailError")}</p>
                            <button
                                type="button"
                                className="detail-retry-btn"
                                onClick={onRetry}
                            >
                                <RefreshCw size={13} />
                                <span>{t("retry")}</span>
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="detail-facts">
                                {fields?.workingDays && (
                                    <div>
                                        <span>{t("workingDays")}</span>
                                        <strong>{fields.workingDays}</strong>
                                    </div>
                                )}
                                {(detail?.workTime?.open?.time ||
                                    detail?.workTime?.close?.time) && (
                                    <div>
                                        <span>{t("hours")}</span>
                                        <strong>
                                            {detail.workTime.open?.time ?? "—"}{" "}
                                            —{" "}
                                            {detail.workTime.close?.time ?? "—"}
                                        </strong>
                                    </div>
                                )}
                                <div>
                                    <span>{t("capacity")}</span>
                                    <strong>
                                        {isAvailableValue(fields?.capacity)
                                            ? fields?.capacity
                                            : t("notAvailable")}
                                    </strong>
                                </div>
                            </div>

                            <section className="detail-section">
                                <h3>{t("tickets")}</h3>
                                <div className="price-grid">
                                    {priceRows.map(([label, value]) => (
                                        <div key={label}>
                                            <span>{label}</span>
                                            <strong>
                                                {isAvailableValue(value) ? (
                                                    <>
                                                        {value}{" "}
                                                        <small>
                                                            {currency}
                                                        </small>
                                                    </>
                                                ) : (
                                                    t("notAvailable")
                                                )}
                                            </strong>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {fields?.about && (
                                <section className="detail-section">
                                    <h3>{t("about")}</h3>
                                    <p className="detail-about">
                                        {fields.about}
                                    </p>
                                </section>
                            )}

                            {!!fields?.highlights?.length && (
                                <section className="detail-section">
                                    <h3>{t("highlights")}</h3>
                                    <div className="badge-list">
                                        {fields.highlights
                                            .slice(0, 4)
                                            .map((item) => (
                                                <span
                                                    className="detail-badge"
                                                    key={item}
                                                >
                                                    {item}
                                                </span>
                                            ))}
                                    </div>
                                </section>
                            )}

                            {!!fields?.accessibility?.length && (
                                <section className="detail-section">
                                    <h3>{t("accessibilityLabel")}</h3>
                                    <div className="badge-list">
                                        {fields.accessibility
                                            .slice(0, 3)
                                            .map((item) => (
                                                <span
                                                    className="detail-badge"
                                                    key={item}
                                                >
                                                    {item}
                                                </span>
                                            ))}
                                    </div>
                                </section>
                            )}

                            {!!fields?.collectionData?.length && (
                                <section className="detail-section">
                                    <h3>{t("collections")}</h3>
                                    <p className="detail-about">
                                        {fields.collectionData
                                            .slice(0, 3)
                                            .map((item) => item.name)
                                            .filter(Boolean)
                                            .join(" · ")}
                                    </p>
                                </section>
                            )}
                        </>
                    )}

                    <Link
                        className="museum-link"
                        href={`/museums-artifacts/museums/${summary._id}`}
                    >
                        <span>{t("open")}</span>
                        <span>{openArrow}</span>
                    </Link>
                </div>
            </article>
        </div>
    );
}

export default function MuseumMap({
    museums,
    apiUrl,
}: {
    museums: MuseumMapSummary[];
    apiUrl: string;
}) {
    const t = useTranslations("Map");
    const locale = useLocale() as MapLocale;

    const [query, setQuery] = useState("");
    const [type, setType] = useState("");
    const [governorate, setGovernorate] = useState("");
    const [owner, setOwner] = useState("");
    const [price, setPrice] = useState("");
    const [accessible, setAccessible] = useState(false);
    const [category, setCategory] = useState("");
    const [panelOpen, setPanelOpen] = useState(true);
    const [tilted, setTilted] = useState(true);
    const [tour, setTour] = useState(false);
    const [tourIndex, setTourIndex] = useState(-1);

    // Stage 2: selected lightweight summary + on-demand full details state
    const [selectedSummary, setSelectedSummary] =
        useState<MuseumMapSummary | null>(null);
    const [selectedDetail, setSelectedDetail] =
        useState<MuseumDetailRecord | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [detailError, setDetailError] = useState(false);
    const [retryTick, setRetryTick] = useState(0);
    const detailsCacheRef = useRef<Map<string, MuseumDetailRecord>>(new Map());

    const [focusId, setFocusId] = useState<string | null>(null);
    const [resetKey, setResetKey] = useState(0);
    const [locating, setLocating] = useState(false);
    const [locationMessage, setLocationMessage] = useState("");
    const [zoom, setZoom] = useState(5.6);
    const [zoomCommand, setZoomCommand] = useState({ value: 5.6, seq: 0 });

    const types = useMemo(
        () =>
            [
                ...new Set(
                    museums
                        .map((museum) => museum.type?.trim())
                        .filter((value): value is string => Boolean(value)),
                ),
            ].sort((a, b) => a.localeCompare(b, locale)),
        [museums, locale],
    );

    const owners = useMemo(
        () =>
            [
                ...new Set(
                    museums
                        .map((museum) => museum.owner?.trim())
                        .filter((value): value is string => Boolean(value)),
                ),
            ].sort((a, b) => a.localeCompare(b, locale)),
        [museums, locale],
    );

    const detectedGovernorates = useMemo(() => {
        const present = new Set(
            museums
                .map((museum) => museum.governorate?.trim())
                .filter((value): value is string => Boolean(value)),
        );
        return GOVERNORATES[locale].filter((place) => present.has(place));
    }, [locale, museums]);

    const visibleMuseums = useMemo(() => {
        const q = query.trim().toLocaleLowerCase();
        return museums.filter((museum) => {
            if (q) {
                const searchable = [
                    museum.name,
                    museum.type,
                    museum.owner,
                    museum.governorate,
                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLocaleLowerCase();
                if (!searchable.includes(q)) return false;
            }
            if (type && museum.type !== type) return false;
            if (governorate && museum.governorate !== governorate) return false;
            if (owner && museum.owner !== owner) return false;
            if (accessible && !museum.hasAccessibility) return false;

            const egyptianPrice = museum.ticketsPrice?.egyptian;
            const foreignPrice = museum.ticketsPrice?.foreigner;
            if (
                price === "free" &&
                ![egyptianPrice, foreignPrice].some(
                    (amount) =>
                        isAvailableValue(amount) && Number(amount) <= 100,
                )
            ) {
                return false;
            }
            if (price === "egyptian" && !isAvailableValue(egyptianPrice)) {
                return false;
            }
            if (price === "foreigner" && !isAvailableValue(foreignPrice)) {
                return false;
            }
            if (category && museum.category !== category) return false;
            return true;
        });
    }, [
        museums,
        query,
        type,
        governorate,
        owner,
        accessible,
        price,
        category,
    ]);

    const mappedMuseums = useMemo(
        () =>
            visibleMuseums.filter(
                (museum) => museumCoordinates(museum) !== null,
            ),
        [visibleMuseums],
    );

    const categoryCounts = useMemo(
        () =>
            Object.fromEntries(
                CATEGORY_KEYS.map((key) => [
                    key,
                    mappedMuseums.filter((museum) => museum.category === key)
                        .length,
                ]),
            ),
        [mappedMuseums],
    );

    const clearFilters = () => {
        setQuery("");
        setType("");
        setGovernorate("");
        setOwner("");
        setPrice("");
        setAccessible(false);
        setCategory("");
    };

    const closeModal = useCallback(() => {
        setSelectedSummary(null);
        setSelectedDetail(null);
        setDetailLoading(false);
        setDetailError(false);
        setFocusId(null);
    }, []);

    const resetMap = () => {
        closeModal();
        setResetKey((value) => value + 1);
        setZoom(5.6);
    };

    // Stage 2: Fetch full museum details on demand when a museum is selected
    useEffect(() => {
        if (!selectedSummary) {
            setSelectedDetail(null);
            setDetailLoading(false);
            setDetailError(false);
            return;
        }

        const museumId = selectedSummary._id;
        const cached = detailsCacheRef.current.get(museumId);
        if (cached) {
            setSelectedDetail(cached);
            setDetailLoading(false);
            setDetailError(false);
            return;
        }

        const controller = new AbortController();
        setSelectedDetail(null);
        setDetailLoading(true);
        setDetailError(false);

        const baseUrl = apiUrl.replace(/\/+$/, "");
        fetch(`${baseUrl}/museum/${encodeURIComponent(museumId)}`, {
            signal: controller.signal,
            headers: { Accept: "application/json" },
        })
            .then(async (response) => {
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }
                const payload = await response.json();
                if (!payload?.success || !payload?.data) {
                    throw new Error("Invalid museum detail response");
                }
                const record = payload.data as MuseumDetailRecord;
                detailsCacheRef.current.set(museumId, record);
                if (!controller.signal.aborted) {
                    setSelectedDetail(record);
                    setDetailLoading(false);
                }
            })
            .catch((err: unknown) => {
                if (
                    controller.signal.aborted ||
                    (err instanceof Error && err.name === "AbortError")
                ) {
                    return;
                }
                setDetailError(true);
                setDetailLoading(false);
            });

        return () => controller.abort();
    }, [selectedSummary, apiUrl, retryTick]);

    useEffect(() => {
        if (!tour || !mappedMuseums.length) return;
        const interval = window.setInterval(
            () => setTourIndex((index) => (index + 1) % mappedMuseums.length),
            4200,
        );
        return () => window.clearInterval(interval);
    }, [tour, mappedMuseums.length]);

    const focusMuseum = useCallback((museum: MuseumMapSummary) => {
        setSelectedSummary(museum);
        setFocusId(museum._id);
        setTour(false);
    }, []);

    const handleZoomStep = (delta: number) => {
        setZoomCommand((prev) => {
            const next = Math.max(4, Math.min(14, Math.round(zoom) + delta));
            setZoom(next);
            return { value: next, seq: prev.seq + 1 };
        });
    };

    const handleZoomChange = useCallback((nextZoom: number) => {
        setZoom(nextZoom);
    }, []);

    const findNearest = () => {
        setLocationMessage("");
        if (!navigator.geolocation) {
            setLocationMessage(t("locationUnavailable"));
            return;
        }
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                const nearest = mappedMuseums
                    .map((museum) => ({
                        museum,
                        position: museumCoordinates(museum),
                    }))
                    .filter(
                        (
                            item,
                        ): item is {
                            museum: MuseumMapSummary;
                            position: [number, number];
                        } => item.position !== null,
                    )
                    .sort(
                        (a, b) =>
                            Math.hypot(
                                a.position[0] - coords.latitude,
                                a.position[1] - coords.longitude,
                            ) -
                            Math.hypot(
                                b.position[0] - coords.latitude,
                                b.position[1] - coords.longitude,
                            ),
                    )[0];
                if (nearest) focusMuseum(nearest.museum);
                setLocating(false);
            },
            () => {
                setLocationMessage(t("geolocationDenied"));
                setLocating(false);
            },
            { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
        );
    };

    const allTypesLabel = t("allTypes");
    const selectIcon = <ChevronDown size={14} aria-hidden="true" />;
    const categoryLabels = CATEGORY_KEYS.map((key, index) => ({
        key,
        label: t(key),
        count: categoryCounts[key] ?? 0,
        color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
    }));

    return (
        <div
            className={`atlas-page ${locale === "ar" ? arabic.className : sans.className}`}
        >
            <main
                className={`atlas-app ${locale === "ar" ? "atlas-rtl" : "atlas-ltr"}`}
                aria-label={t("mapLabel")}
            >
                <div className="map-base">
                    <LeafletMap
                        museums={mappedMuseums}
                        locale={locale}
                        onSelect={focusMuseum}
                        selectedId={selectedSummary?._id ?? null}
                        tilted={tilted}
                        focusId={focusId}
                        tourIndex={tour ? tourIndex : -1}
                        resetKey={resetKey}
                        zoomCommand={zoomCommand}
                        onZoomChange={handleZoomChange}
                    />
                </div>

                <nav className="control-rail" aria-label={t("mapLabel")}>
                    <div className="rail-group rail-view-toggle">
                        <button
                            type="button"
                            className={`rail-button ${tilted ? "active" : ""}`}
                            onClick={() => setTilted(true)}
                            aria-pressed={tilted}
                        >
                            <Compass size={15} />
                            <span>{t("view3d")}</span>
                        </button>
                        <button
                            type="button"
                            className={`rail-button ${!tilted ? "active" : ""}`}
                            onClick={() => setTilted(false)}
                            aria-pressed={!tilted}
                        >
                            <MapIcon size={15} />
                            <span>{t("view2d")}</span>
                        </button>
                    </div>
                    <button
                        type="button"
                        className="rail-button"
                        onClick={resetMap}
                    >
                        <Maximize2 size={15} />
                        <span>{t("allEgypt")}</span>
                    </button>
                    <button
                        type="button"
                        className="rail-button"
                        onClick={findNearest}
                        disabled={locating}
                    >
                        <LocateFixed size={15} />
                        <span>{locating ? t("locating") : t("nearest")}</span>
                    </button>
                    <button
                        type="button"
                        className={`rail-button ${tour ? "active" : ""}`}
                        onClick={() => {
                            setTour((value) => !value);
                            setSelectedSummary(null);
                            setFocusId(null);
                        }}
                        aria-pressed={tour}
                    >
                        <RotateCw
                            size={15}
                            className={tour ? "tour-spinning" : ""}
                        />
                        <span>{tour ? t("tourStop") : t("tourStart")}</span>
                    </button>
                </nav>

                <div
                    className="zoom-rail"
                    aria-label={
                        locale === "ar" ? "تحكم بالتكبير" : "Zoom controls"
                    }
                >
                    <button
                        type="button"
                        aria-label={locale === "ar" ? "تكبير" : "Zoom in"}
                        onClick={() => handleZoomStep(1)}
                    >
                        <ZoomIn size={17} />
                    </button>
                    <span>{Math.round(zoom * 10)}%</span>
                    <button
                        type="button"
                        aria-label={locale === "ar" ? "تصغير" : "Zoom out"}
                        onClick={() => handleZoomStep(-1)}
                    >
                        <ZoomOut size={17} />
                    </button>
                </div>

                {locationMessage && (
                    <div className="location-toast" role="status">
                        <Navigation size={15} />
                        {locationMessage}
                        <button
                            type="button"
                            onClick={() => setLocationMessage("")}
                            aria-label={t("close")}
                        >
                            <X size={14} />
                        </button>
                    </div>
                )}

                <section
                    className={`filter-panel${panelOpen ? "" : " panel-collapsed"}`}
                    aria-label={t("filters")}
                >
                    <div className="panel-heading">
                        <div className="panel-title-wrap">
                            <span className="atlas-eyebrow">
                                {t("eyebrow")}
                            </span>
                            <h1>{t("title")}</h1>
                            <p>{t("subtitle")}</p>
                        </div>
                        <button
                            type="button"
                            className="atlas-icon-button panel-toggle"
                            onClick={() => setPanelOpen((value) => !value)}
                            aria-label={
                                panelOpen ? t("hidePanel") : t("showPanel")
                            }
                        >
                            {panelOpen ? (
                                <X size={17} />
                            ) : (
                                <SlidersHorizontal size={17} />
                            )}
                        </button>
                    </div>
                    {panelOpen && (
                        <>
                            <div className="panel-controls">
                                <label className="search-field">
                                    <Search size={17} />
                                    <input
                                        value={query}
                                        onChange={(event) =>
                                            setQuery(event.target.value)
                                        }
                                        placeholder={t("searchPlaceholder")}
                                        aria-label={t("searchPlaceholder")}
                                    />
                                    {query && (
                                        <button
                                            type="button"
                                            onClick={() => setQuery("")}
                                            aria-label={t("close")}
                                        >
                                            <X size={14} />
                                        </button>
                                    )}
                                </label>
                                <div className="filter-grid">
                                    <label className="select-wrap">
                                        <select
                                            value={type}
                                            onChange={(event) =>
                                                setType(event.target.value)
                                            }
                                            aria-label={allTypesLabel}
                                        >
                                            <option value="">
                                                {allTypesLabel}
                                            </option>
                                            {types.map((value) => (
                                                <option
                                                    key={value}
                                                    value={value}
                                                >
                                                    {value}
                                                </option>
                                            ))}
                                        </select>
                                        {selectIcon}
                                    </label>
                                    <label className="select-wrap">
                                        <select
                                            value={governorate}
                                            onChange={(event) =>
                                                setGovernorate(
                                                    event.target.value,
                                                )
                                            }
                                            aria-label={t("allGovernorates")}
                                        >
                                            <option value="">
                                                {t("allGovernorates")}
                                            </option>
                                            {detectedGovernorates.map(
                                                (value) => (
                                                    <option
                                                        key={value}
                                                        value={value}
                                                    >
                                                        {value}
                                                    </option>
                                                ),
                                            )}
                                        </select>
                                        {selectIcon}
                                    </label>
                                    <label className="select-wrap">
                                        <select
                                            value={owner}
                                            onChange={(event) =>
                                                setOwner(event.target.value)
                                            }
                                            aria-label={t("allOwners")}
                                        >
                                            <option value="">
                                                {t("allOwners")}
                                            </option>
                                            {owners.map((value) => (
                                                <option
                                                    key={value}
                                                    value={value}
                                                >
                                                    {value}
                                                </option>
                                            ))}
                                        </select>
                                        {selectIcon}
                                    </label>
                                    <label className="select-wrap">
                                        <select
                                            value={price}
                                            onChange={(event) =>
                                                setPrice(event.target.value)
                                            }
                                            aria-label={t("allPrices")}
                                        >
                                            <option value="">
                                                {t("allPrices")}
                                            </option>
                                            <option value="free">
                                                {t("free")}
                                            </option>
                                            <option value="egyptian">
                                                {t("egyptian")}
                                            </option>
                                            <option value="foreigner">
                                                {t("foreigner")}
                                            </option>
                                        </select>
                                        {selectIcon}
                                    </label>
                                </div>
                                <div className="filter-actions">
                                    <label className="accessible-filter">
                                        <input
                                            type="checkbox"
                                            checked={accessible}
                                            onChange={(event) =>
                                                setAccessible(
                                                    event.target.checked,
                                                )
                                            }
                                        />
                                        <span className="custom-check">
                                            <Check size={12} />
                                        </span>
                                        <span>{t("accessible")}</span>
                                    </label>
                                    <button
                                        type="button"
                                        className="reset-button"
                                        onClick={clearFilters}
                                    >
                                        <ArrowDownUp size={13} />
                                        {t("reset")}
                                    </button>
                                </div>
                            </div>
                            <div className="result-strip">
                                <div>
                                    <strong>{mappedMuseums.length}</strong>
                                    <span>{t("shown")}</span>
                                </div>
                                <span>
                                    {detectedGovernorates.length} / 26{" "}
                                    {t("governorates")}
                                </span>
                            </div>
                            <div
                                className="museum-list"
                                aria-label={t("shown")}
                            >
                                {visibleMuseums.length ? (
                                    visibleMuseums.map((museum) => {
                                        const color = categoryColorFor(
                                            museum.category,
                                        );
                                        return (
                                            <button
                                                type="button"
                                                className={`museum-row${selectedSummary?._id === museum._id ? " row-selected" : ""}`}
                                                key={museum._id}
                                                onClick={() =>
                                                    focusMuseum(museum)
                                                }
                                            >
                                                <span
                                                    className="row-dot"
                                                    style={
                                                        {
                                                            "--dot-color":
                                                                color,
                                                        } as CSSProperties
                                                    }
                                                >
                                                    <span />
                                                </span>
                                                <span className="row-copy">
                                                    <strong>
                                                        {museum.name ||
                                                            t("museum")}
                                                    </strong>
                                                    <small>
                                                        {museum.type ||
                                                            t("other")}
                                                    </small>
                                                </span>
                                                <ArrowLeft
                                                    size={14}
                                                    className="row-arrow"
                                                />
                                            </button>
                                        );
                                    })
                                ) : (
                                    <div className="atlas-empty-state">
                                        <Landmark size={19} strokeWidth={1.5} />
                                        <p>{t("noResults")}</p>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </section>

                {!panelOpen && (
                    <button
                        type="button"
                        className="panel-reopen"
                        onClick={() => setPanelOpen(true)}
                    >
                        <SlidersHorizontal size={16} />
                        {t("showPanel")}
                        <span>{visibleMuseums.length}</span>
                    </button>
                )}

                <section className="map-legend" aria-label={t("legend")}>
                    <div className="legend-heading">
                        <span>{t("legend")}</span>
                        <i />
                    </div>
                    <div className="legend-items">
                        {categoryLabels.map((item) => (
                            <button
                                type="button"
                                key={item.key}
                                onClick={() =>
                                    setCategory(
                                        category === item.key ? "" : item.key,
                                    )
                                }
                                className={`legend-item${category === item.key ? " legend-active" : ""}`}
                                aria-pressed={category === item.key}
                            >
                                <span
                                    className="legend-swatch"
                                    style={
                                        {
                                            "--swatch-color": item.color,
                                        } as CSSProperties
                                    }
                                >
                                    {CATEGORY_ICONS[item.key]}
                                </span>
                                <span>{item.label}</span>
                                <small>{item.count}</small>
                            </button>
                        ))}
                    </div>
                </section>

                <div className="map-attribution">
                    ©{" "}
                    <a
                        href="https://www.openstreetmap.org/copyright"
                        target="_blank"
                        rel="noreferrer"
                    >
                        OpenStreetMap contributors
                    </a>
                </div>
                <div className="map-count-chip">
                    <span className="live-dot" />
                    {mappedMuseums.length} <span>{t("museum")}</span>
                    <b>·</b> {museums.length} {t("database")}
                </div>
                {tour && mappedMuseums.length > 0 && (
                    <div className="tour-caption">
                        <span className="tour-pulse" />
                        <div>
                            <small>{t("tourStart")}</small>
                            <strong>
                                {
                                    mappedMuseums[
                                        Math.max(tourIndex, 0) %
                                            mappedMuseums.length
                                    ]?.name
                                }
                            </strong>
                        </div>
                        <span>
                            {String(
                                (Math.max(tourIndex, 0) %
                                    mappedMuseums.length) +
                                    1,
                            ).padStart(2, "0")}{" "}
                            / {mappedMuseums.length}
                        </span>
                    </div>
                )}
            </main>

            {selectedSummary && (
                <MuseumDetailModal
                    key={selectedSummary._id}
                    summary={selectedSummary}
                    detail={selectedDetail}
                    loading={detailLoading}
                    error={detailError}
                    onRetry={() => setRetryTick((v) => v + 1)}
                    locale={locale}
                    onClose={closeModal}
                />
            )}
        </div>
    );
}
