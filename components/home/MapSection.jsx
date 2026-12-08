"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Landmark, Images, Loader2, Map as MapIcon } from "lucide-react";
import "leaflet/dist/leaflet.css";
import { useLocale, useTranslations } from "next-intl";
import { C } from "@/lib/colors";
import { Link } from "@/i18n/routing";

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

const DEFAULT_CENTER = [30.0444, 31.2336]; // وسط القاهرة الافتراضي [lat, lng]

// استخراج البيانات المترجمة بحسب اللغة المختارة مع بدائل احتياطية
const getLocalized = (museum, locale) => {
    if (!museum) return {};
    const loc = museum[locale] ?? museum.ar ?? museum.en;
    if (loc && typeof loc === "object") {
        return {
            name: loc.name ?? museum.name ?? "",
            about: loc.about ?? museum.about ?? museum.description ?? "",
            type: loc.type ?? museum.type ?? "",
        };
    }
    return {
        name: museum.name ?? "",
        about: museum.about ?? museum.description ?? "",
        type: museum.type ?? "",
    };
};

// استخراج صور المتحف بشكل آمن
const getPics = (museum) => {
    if (!museum) return [];
    if (Array.isArray(museum.pics) && museum.pics.length > 0)
        return museum.pics;
    if (Array.isArray(museum.images) && museum.images.length > 0)
        return museum.images;
    if (typeof museum.image === "string" && museum.image) return [museum.image];
    if (typeof museum.pic === "string" && museum.pic) return [museum.pic];
    return [];
};

// في السيرفر/الداتابيز الإحداثيات بصيغة GeoJSON: [longitude, latitude]
// ومكتبة Leaflet تتطلب: [latitude, longitude]
const toLatLng = (museum) => {
    if (!museum) return null;
    const loc = museum.locationOnMap ?? museum.location;

    if (Array.isArray(loc) && loc.length >= 2) {
        const lng = Number(loc[0]);
        const lat = Number(loc[1]);
        if (!isNaN(lat) && !isNaN(lng)) {
            return [lat, lng];
        }
    }

    if (loc && typeof loc === "object") {
        const lat = Number(loc.lat ?? loc.latitude);
        const lng = Number(loc.lng ?? loc.longitude);
        if (!isNaN(lat) && !isNaN(lng)) {
            return [lat, lng];
        }
    }

    return null;
};

/* -------------------------------------------------------------------------- */
/*                               Museum details                               */
/* -------------------------------------------------------------------------- */

export function MuseumCard({ museum }) {
    const locale = useLocale();
    const tr = useTranslations("MapSection");
    const [activeImgIndex, setActiveImgIndex] = useState(0);
    const [mainLoading, setMainLoading] = useState(true);
    const [loadedThumbs, setLoadedThumbs] = useState({});

    // إعادة تعيين الحالات عند تغيير المتحف المحدد
    useEffect(() => {
        setActiveImgIndex(0);
        setMainLoading(true);
        setLoadedThumbs({});
    }, [museum?._id, museum?.id]);

    if (!museum) return null;

    const content = getLocalized(museum, locale);
    const pics = getPics(museum);
    const currentImage = pics[activeImgIndex] ?? pics[0];

    const handleSelectImage = (idx) => {
        if (idx === activeImgIndex) return;
        setMainLoading(true);
        setActiveImgIndex(idx);
    };

    const handleThumbLoad = (idx) => {
        setLoadedThumbs((prev) => ({ ...prev, [idx]: true }));
    };

    return (
        <div className="relative w-full lg:w-96 shrink-0 p-5 shadow-2xl backdrop-blur-md flex flex-col gap-5">
            {/* Main Image */}
            <div
                className="relative w-full h-64 rounded-2xl overflow-hidden group shrink-0"
                style={{ backgroundColor: `${C.black}60` }}
            >
                {currentImage ? (
                    <>
                        {/* مؤشر التحميل للصورة الرئيسية */}
                        {mainLoading && (
                            <div className="absolute inset-0 flex items-center justify-center z-10 bg-black/40 backdrop-blur-xs">
                                <Loader2
                                    className="w-8 h-8 animate-spin"
                                    style={{ color: C.turquoise }}
                                />
                            </div>
                        )}

                        <Image
                            key={currentImage}
                            src={currentImage}
                            alt={content.name || "Museum"}
                            fill
                            sizes="(max-width: 1024px) 100vw, 384px"
                            onLoad={() => setMainLoading(false)}
                            onError={() => setMainLoading(false)}
                            className={`object-cover transition-all duration-500 group-hover:scale-105 ${
                                mainLoading ? "opacity-0" : "opacity-100"
                            }`}
                        />
                    </>
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <Landmark
                            className="w-12 h-12"
                            style={{ color: `${C.gold}60` }}
                        />
                    </div>
                )}

                <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent pointer-events-none" />

                {/* Museum Type Badge */}
                {content.type && (
                    <span
                        className="absolute top-4 start-4 px-3 py-1 text-xs font-bold tracking-wider rounded-full backdrop-blur-md z-20"
                        style={{
                            backgroundColor: `${C.charcoal}99`,
                            color: C.champagne,
                            border: `1px solid ${C.gold}40`,
                        }}
                    >
                        {content.type}
                    </span>
                )}

                {/* Photos Counter Badge */}
                {pics.length > 1 && (
                    <span
                        className="absolute bottom-3 end-3 px-2.5 py-1 text-[11px] font-medium rounded-full backdrop-blur-md flex items-center gap-1.5 z-20"
                        style={{
                            backgroundColor: `${C.black}80`,
                            color: C.champagne,
                            border: `1px solid ${C.gold}30`,
                        }}
                    >
                        <Images
                            className="w-3.5 h-3.5"
                            style={{ color: C.turquoise }}
                        />
                        {activeImgIndex + 1} / {pics.length}
                    </span>
                )}
            </div>

            {/* Image Thumbnails */}
            {pics.length > 1 && (
                <div className="flex items-center gap-2 flex-wrap shrink-0">
                    {pics.map((pic, idx) => {
                        const isSelected = idx === activeImgIndex;
                        const isThumbLoaded = !!loadedThumbs[idx];

                        return (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => handleSelectImage(idx)}
                                className="relative w-16 h-12 rounded-lg overflow-hidden shrink-0 cursor-pointer transition-all duration-200"
                                style={{
                                    backgroundColor: `${C.black}60`,
                                    border: isSelected
                                        ? `2px solid ${C.turquoise}`
                                        : `1px solid ${C.gold}25`,
                                    opacity: isSelected ? 1 : 0.6,
                                }}
                            >
                                {(!isThumbLoaded ||
                                    (isSelected && mainLoading)) && (
                                    <div className="absolute inset-0 flex items-center justify-center z-10 bg-black/50">
                                        <Loader2
                                            className="w-4 h-4 animate-spin"
                                            style={{ color: C.turquoise }}
                                        />
                                    </div>
                                )}

                                <Image
                                    src={pic}
                                    alt={`${content.name || "Museum"} - ${idx + 1}`}
                                    fill
                                    sizes="64px"
                                    onLoad={() => handleThumbLoad(idx)}
                                    onError={() => handleThumbLoad(idx)}
                                    className={`object-cover transition-opacity duration-300 ${
                                        isThumbLoaded
                                            ? "opacity-100"
                                            : "opacity-0"
                                    }`}
                                />
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Title + About */}
            <div className="flex flex-col gap-3">
                <h3
                    className="text-2xl font-bold tracking-tight leading-snug"
                    style={{ color: C.champagne }}
                >
                    {content.name}
                </h3>

                <div
                    className="w-full h-px"
                    style={{ backgroundColor: `${C.gold}15` }}
                />

                {content.about && (
                    <p
                        className="text-sm leading-relaxed"
                        style={{ color: C.gray }}
                    >
                        {content.about}
                    </p>
                )}
            </div>
            <Link href={`/museums-artifacts/museums/${museum._id}`} className="px-5 py-3 bg-amber-800 rounded-md text-center hover:bg-amber-700 duration-200 active:scale-90">
                {tr("moreInfo")}
            </Link>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*                                     Map                                    */
/* -------------------------------------------------------------------------- */

// مكون خارجي للتحكم في حركة الخريطة (تم نقله هنا لكي لا يعاد إنشاؤه مع كل render)
function MapController({
    useMap,
    targetPosition,
    selectedIndex,
    flyTrigger,
    allPositions,
    hasInitialSelected,
}) {
    const map = useMap();
    const isFirstRun = useRef(true);

    // ضبط حجم الخريطة لمنع ظهور مناطق رمادية عند أول ظهور
    useEffect(() => {
        if (!map) return;
        const timer = setTimeout(() => {
            map.invalidateSize();
        }, 200);
        return () => clearTimeout(timer);
    }, [map]);

    // تحريك وتوجيه الخريطة
    useEffect(() => {
        if (!map) return;

        if (isFirstRun.current) {
            isFirstRun.current = false;
            // عند فتح الصفحة لأول مرة وبدون اختيار محدد مسبقاً، نظهر كادر يشمل كل المتاحف
            if (
                !hasInitialSelected &&
                allPositions &&
                allPositions.length > 1
            ) {
                try {
                    map.fitBounds(allPositions, {
                        padding: [50, 50],
                        maxZoom: 12,
                    });
                    return;
                } catch {
                    // في حال تعذر حساب الـ bounds
                }
            }

            if (targetPosition) {
                map.setView(targetPosition, 13);
                return;
            }
        }

        // عند تغيير المتحف المختار أو النقر عليه في القائمة أو الخريطة
        if (targetPosition) {
            map.flyTo(targetPosition, 14, {
                animate: true,
                duration: 1.2,
            });
        }
    }, [map, targetPosition, selectedIndex, flyTrigger]);

    return null;
}

function LeafletMapContent({
    museums,
    selectedIndex,
    onSelect,
    flyTrigger,
    hasInitialSelected,
}) {
    const [leafletModules, setLeafletModules] = useState(null);

    useEffect(() => {
        let isMounted = true;
        Promise.all([import("react-leaflet"), import("leaflet")]).then(
            ([reactLeafletMod, L]) => {
                if (isMounted) {
                    setLeafletModules({
                        ...reactLeafletMod,
                        L: L.default ?? L,
                    });
                }
            },
        );
        return () => {
            isMounted = false;
        };
    }, []);

    // استخراج المواقع الصالحة فقط لجميع المتاحف مع الحفاظ على الفهرس الأصلي
    const validMuseums = useMemo(() => {
        return museums
            .map((museum, index) => {
                const pos = toLatLng(museum);
                return pos ? { museum, index, position: pos } : null;
            })
            .filter(Boolean);
    }, [museums]);

    const allPositions = useMemo(() => {
        return validMuseums.map((m) => m.position);
    }, [validMuseums]);

    const selectedMuseum = museums[selectedIndex] ?? museums[0];
    const selectedPosition =
        toLatLng(selectedMuseum) || allPositions[0] || DEFAULT_CENTER;

    const icons = useMemo(() => {
        if (!leafletModules) return null;
        const { L } = leafletModules;
        const make = (size, color, glow) =>
            L.divIcon({
                className: "custom-marker",
                html: `<div style="
                    width:${size}px;height:${size}px;
                    background-color:${color};
                    border:3px solid white;
                    border-radius:50%;
                    box-shadow:0 0 ${glow}px ${color};
                    transition:all .3s;
                "></div>`,
                iconSize: [size, size],
                iconAnchor: [size / 2, size / 2],
            });
        return {
            normal: make(16, "#16a6a0", 12),
            active: make(24, "#e8c16a", 20),
        };
    }, [leafletModules]);

    if (!leafletModules || !icons) {
        return (
            <div className="w-full h-96 md:h-150 rounded-3xl bg-neutral-900/50 border border-white/5 animate-pulse" />
        );
    }

    const { MapContainer, TileLayer, Marker, useMap } = leafletModules;

    return (
        <div className="relative flex-1 min-w-0 overflow-hidden p-2 shadow-sm shadow-neutral-950/20">
            <MapContainer
                center={selectedPosition}
                zoom={6}
                scrollWheelZoom={true}
                attributionControl={false}
                className="w-full h-96 md:h-150 rounded-2xl overflow-hidden z-10"
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />

                {/* التحكم في حركة الكاميرا والزووم عند تغيير العنصر */}
                <MapController
                    useMap={useMap}
                    targetPosition={toLatLng(selectedMuseum)}
                    selectedIndex={selectedIndex}
                    flyTrigger={flyTrigger}
                    allPositions={allPositions}
                    hasInitialSelected={hasInitialSelected}
                />

                {validMuseums.map(({ museum, index, position }) => {
                    const isSelected = index === selectedIndex;
                    return (
                        <Marker
                            key={`${museum._id ?? museum.id ?? index}-${isSelected ? "active" : "normal"}`}
                            position={position}
                            icon={isSelected ? icons.active : icons.normal}
                            zIndexOffset={isSelected ? 1000 : 0}
                            eventHandlers={{
                                click: () => onSelect?.(index),
                            }}
                        />
                    );
                })}
            </MapContainer>
        </div>
    );
}

export function LeafletMap(props) {
    return <LeafletMapContent {...props} />;
}

/* -------------------------------------------------------------------------- */
/*                                   Sidebar                                  */
/* -------------------------------------------------------------------------- */

function MuseumSidebar({ museums, selectedIndex, onSelect }) {
    const locale = useLocale();
    const tr = useTranslations("MapSection");

    return (
        <aside className="w-full lg:w-80 shrink-0 rounded-3xl p-5 shadow-2xl flex flex-col gap-4 max-h-175">
            <div
                className="flex items-center justify-between pb-3 border-b"
                style={{ borderColor: `${C.gold}20` }}
            >
                <h2
                    className="font-bold text-base flex items-center gap-2.5"
                    style={{ color: C.champagne }}
                >
                    <span
                        className="w-2.5 h-2.5 rounded-full inline-block"
                        style={{
                            backgroundColor: C.turquoise,
                            boxShadow: `0 0 10px ${C.turquoise}`,
                        }}
                    />
                    {tr("museumsList")}
                </h2>
                <span className="text-xs" style={{ color: C.gray }}>
                    {museums.length}
                </span>
            </div>

            <div className="custom-sidebar-scroll flex-1 overflow-y-auto">
                <div className="p-1 space-y-2">
                    {museums.map((museum, index) => {
                        const active = selectedIndex === index;
                        const content = getLocalized(museum, locale);
                        return (
                            <button
                                key={
                                    museum._id
                                        ? `${museum._id}-${index}`
                                        : index
                                }
                                onClick={() => onSelect(index)}
                                className="w-full text-start p-3.5 rounded-sm cursor-pointer transition-all duration-300 flex items-center justify-between group border relative overflow-hidden"
                                style={{
                                    backgroundColor: active
                                        ? `${C.turquoise}15`
                                        : `${C.black}40`,
                                    borderColor: active
                                        ? C.turquoise
                                        : `${C.gold}15`,
                                    color: active ? C.champagne : C.ivory,
                                }}
                            >
                                {active && (
                                    <span
                                        className="absolute start-0 top-0 bottom-0 w-1.5"
                                        style={{ backgroundColor: C.turquoise }}
                                    />
                                )}
                                <div className="flex flex-col gap-1 ps-1.5">
                                    <span className="font-bold text-sm tracking-wide group-hover:text-amber-200 transition-colors">
                                        {content.name}
                                    </span>
                                    {content.type && (
                                        <span
                                            className="text-[11px]"
                                            style={{ color: C.gray }}
                                        >
                                            {content.type}
                                        </span>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </aside>
    );
}

/* -------------------------------------------------------------------------- */
/*                                   Section                                  */
/* -------------------------------------------------------------------------- */

export function MapSection({
    SectionTitle,
    museums = [],
    selectedId,
    setSelectedId,
}) {
    const locale = useLocale();
    const tr = useTranslations("MapSection");
    const dir = locale === "ar" ? "rtl" : "ltr";

    const safeMuseums = useMemo(
        () => (Array.isArray(museums) ? museums : []),
        [museums],
    );

    // حالة محلية للفهرس المختار لضمان الاستجابة الفورية عند النقر
    const [localIndex, setLocalIndex] = useState(0);

    // محفز تحريك الخريطة حتى لو تم النقر على نفس العنصر المختار مرة أخرى
    const [flyTrigger, setFlyTrigger] = useState(0);

    // مزامنة الفهرس عند تغيير selectedId من الخارج (مثلاً من قسم الـ Gallery)
    useEffect(() => {
        if (selectedId !== undefined && selectedId !== null) {
            const idx = safeMuseums.findIndex(
                (m) => String(m._id ?? m.id) === String(selectedId),
            );
            if (idx !== -1) {
                setLocalIndex(idx);
            }
        }
    }, [selectedId, safeMuseums]);

    const activeIndex =
        localIndex >= 0 && localIndex < safeMuseums.length ? localIndex : 0;
    const selectedMuseum = safeMuseums[activeIndex];

    const handleSelect = (index) => {
        setLocalIndex(index);
        setFlyTrigger((prev) => prev + 1);

        const target = safeMuseums[index];
        const targetId = target?._id ?? target?.id;
        if (targetId && setSelectedId) {
            setSelectedId(targetId);
        }
    };

    return (
        <section
            id="map"
            dir={dir}
            className="relative scroll-mt-20 "
            aria-labelledby="map-title"
        >
            <div
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                    background:
                        "radial-gradient(50% 50% at 50% 50%, rgba(22,166,160,0.06), transparent 70%)",
                }}
                aria-hidden="true"
            />
            <div className="mx-auto max-w-360 px-5 md:px-10">
                <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end mb-10">
                    <SectionTitle
                        id="map-title"
                        eyebrow={tr("eyebrow")}
                        title={tr("title")}
                        gold={tr("gold")}
                        lead={tr("lead")}
                    />
                    <Link
                        href="/map"
                        className="group inline-flex shrink-0 cursor-pointer items-center justify-center gap-3 self-start rounded-full px-6 py-3.5 text-sm font-medium tracking-wide transition-all duration-500 hover:shadow-[0_10px_40px_-10px_rgba(224,189,134,0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 md:self-end"
                        style={{
                            background: `linear-gradient(135deg, ${C.champagne}, ${C.gold} 55%, #9c7a48)`,
                            color: C.black,
                            outlineColor: C.champagne,
                        }}
                    >
                        <MapIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{tr("openFullMap")}</span>
                        <ArrowRight
                            className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                            aria-hidden="true"
                        />
                    </Link>
                </div>

                {safeMuseums.length === 0 ? (
                    <p
                        className="text-center py-20 text-sm"
                        style={{ color: C.gray }}
                    >
                        {tr("noMuseums")}
                    </p>
                ) : (
                    <div
                        className="flex flex-col lg:flex-row gap-2 min-h-150"
                        style={{
                            backgroundColor: `${C.charcoal}E6`,
                            borderColor: `${C.gold}22`,
                        }}
                    >
                        <MuseumSidebar
                            museums={safeMuseums}
                            selectedIndex={activeIndex}
                            onSelect={handleSelect}
                        />

                        <LeafletMap
                            museums={safeMuseums}
                            selectedIndex={activeIndex}
                            onSelect={handleSelect}
                            flyTrigger={flyTrigger}
                            hasInitialSelected={Boolean(selectedId)}
                        />

                        <MuseumCard
                            key={
                                selectedMuseum?._id
                                    ? `${selectedMuseum._id}-${activeIndex}`
                                    : activeIndex
                            }
                            museum={selectedMuseum}
                        />
                    </div>
                )}
            </div>
        </section>
    );
}
