"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    MapPin,
    Clock,
    Ticket,
    Users,
    CalendarDays,
    Landmark,
    Layers,
    Sparkles,
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import { useLocale, useTranslations } from "next-intl";
import { C } from "@/lib/colors";

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

// يرجّع بيانات اللغة الحالية بناءً على الـ locale القادم من next-intl
const getLocalized = (museum, locale) => {
    return museum?.[locale] ?? museum?.ar ?? museum?.en ?? {};
};

// في الداتابيز: [longitude, latitude] — و Leaflet عاوز [latitude, longitude]
const toLatLng = (museum) => {
    const [lng, lat] = museum?.locationOnMap ?? [];
    return [lat ?? 30.0444, lng ?? 31.2336];
};

const useNumberFormat = (locale) =>
    useMemo(
        () => new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US"),
        [locale],
    );

/* -------------------------------------------------------------------------- */
/*                                Small parts                                 */
/* -------------------------------------------------------------------------- */

function InfoRow({ icon: Icon, label, value, C }) {
    if (value === undefined || value === null || value === "") return null;
    return (
        <div
            className="flex items-start gap-3 rounded-xl p-3"
            style={{
                backgroundColor: `${C.black}40`,
                border: `1px solid ${C.gold}15`,
            }}
        >
            <Icon
                className="w-4 h-4 mt-0.5 shrink-0"
                style={{ color: C.turquoise }}
            />
            <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[11px]" style={{ color: C.gray }}>
                    {label}
                </span>
                <span
                    className="text-sm font-semibold wrap-break-word"
                    style={{ color: C.champagne }}
                >
                    {value}
                </span>
            </div>
        </div>
    );
}

function SectionLabel({ icon: Icon, children, C }) {
    return (
        <div
            className="flex items-center gap-2 text-sm font-bold"
            style={{ color: C.champagne }}
        >
            <Icon className="w-4 h-4" style={{ color: C.turquoise }} />
            {children}
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*                               Museum details                               */
/* -------------------------------------------------------------------------- */

export function MuseumCard({ museum }) {
    const locale = useLocale();
    const tr = useTranslations("MapSection");
    const nf = useNumberFormat(locale);

    if (!museum) return null;

    const content = getLocalized(museum, locale);
    const image = museum.pics?.[0];
    const price = museum.ticketsPrice;
    const hasPrice =
        price && (price.egyptian !== undefined || price.else !== undefined);

    const money = (n) =>
        n === undefined || n === null
            ? null
            : `${nf.format(n)} ${tr("currency")}`;

    return (
        <div className="relative w-full lg:w-96 shrink-0 overflow-hidden p-5 shadow-2xl backdrop-blur-md flex flex-col gap-5 max-h-150 overflow-y-auto custom-sidebar-scroll">
            {/* Image */}
            <div className="relative w-full h-64 rounded-2xl overflow-hidden group shrink-0">
                {image ? (
                    <img
                        src={image}
                        alt={content.name || "Museum"}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div
                        className="w-full h-full flex items-center justify-center"
                        style={{ backgroundColor: `${C.black}60` }}
                    >
                        <Landmark
                            className="w-12 h-12"
                            style={{ color: `${C.gold}60` }}
                        />
                    </div>
                )}
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
                {content.type && (
                    <span
                        className="absolute top-4 start-4 px-3 py-1 text-xs font-bold tracking-wider rounded-full backdrop-blur-md"
                        style={{
                            backgroundColor: `${C.charcoal}99`,
                            color: C.champagne,
                            border: `1px solid ${C.gold}40`,
                        }}
                    >
                        {content.type}
                    </span>
                )}
            </div>

            {/* Title + about */}
            <div className="flex flex-col gap-2.5">
                {content.owner && (
                    <div
                        className="flex items-center gap-1.5 text-xs font-medium"
                        style={{ color: C.turquoise }}
                    >
                        <MapPin className="w-4 h-4" />
                        <span>{content.owner}</span>
                    </div>
                )}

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

                <p
                    className="text-sm leading-relaxed"
                    style={{ color: C.gray }}
                >
                    {content.about}
                </p>
            </div>

            {/* Quick info */}
            <div className="grid grid-cols-2 gap-2.5">
                <InfoRow
                    icon={Clock}
                    label={tr("opens")}
                    value={museum.workTime?.open?.time}
                    C={C}
                />
                <InfoRow
                    icon={Clock}
                    label={tr("closes")}
                    value={museum.workTime?.close?.time}
                    C={C}
                />
                <InfoRow
                    icon={CalendarDays}
                    label={tr("openingDate")}
                    value={museum.openingDate}
                    C={C}
                />
                <InfoRow
                    icon={Users}
                    label={tr("capacity")}
                    value={museum.capacity ? nf.format(museum.capacity) : null}
                    C={C}
                />
            </div>

            {/* Tickets */}
            {hasPrice && (
                <div className="flex flex-col gap-2.5">
                    <SectionLabel C={C} icon={Ticket}>
                        {tr("tickets")}
                    </SectionLabel>
                    <div className="grid grid-cols-2 gap-2.5">
                        <InfoRow
                            icon={Ticket}
                            label={tr("egyptians")}
                            value={money(price.egyptian)}
                            C={C}
                        />
                        <InfoRow
                            icon={Ticket}
                            label={tr("foreigners")}
                            value={money(price.else)}
                            C={C}
                        />
                    </div>
                </div>
            )}

            {/* Collections */}
            {content.collectionData?.length > 0 && (
                <div className="flex flex-col gap-2.5">
                    <SectionLabel C={C} icon={Layers}>
                        {tr("collections")}
                    </SectionLabel>
                    <div className="flex flex-col gap-2">
                        {content.collectionData.map((col, i) => (
                            <details
                                key={i}
                                className="group rounded-xl p-3 open:bg-white/2"
                                style={{
                                    border: `1px solid ${C.gold}15`,
                                    backgroundColor: `${C.black}30`,
                                }}
                            >
                                <summary
                                    className="cursor-pointer list-none flex items-center justify-between gap-2 text-sm font-semibold"
                                    style={{ color: C.champagne }}
                                >
                                    <span>{col.name}</span>
                                    <span
                                        className="transition-transform group-open:rotate-180 text-xs"
                                        style={{ color: C.turquoise }}
                                    >
                                        ▾
                                    </span>
                                </summary>
                                {col.description && (
                                    <p
                                        className="mt-2 text-xs leading-relaxed"
                                        style={{ color: C.gray }}
                                    >
                                        {col.description}
                                    </p>
                                )}
                                {col.subCollection?.length > 0 && (
                                    <ul className="mt-2 flex flex-wrap gap-1.5">
                                        {col.subCollection.map((sub, j) => (
                                            <li
                                                key={j}
                                                className="px-2 py-0.5 text-[11px] rounded-full"
                                                style={{
                                                    color: C.turquoise,
                                                    border: `1px solid ${C.turquoise}40`,
                                                }}
                                            >
                                                {sub}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </details>
                        ))}
                    </div>
                </div>
            )}

            {/* Events */}
            {content.eventsAndExhibitions?.length > 0 && (
                <div className="flex flex-col gap-2.5">
                    <SectionLabel C={C} icon={Sparkles}>
                        {tr("events")}
                    </SectionLabel>
                    <div className="flex flex-col gap-2">
                        {content.eventsAndExhibitions.map((ev, i) => (
                            <div
                                key={i}
                                className="ps-3 py-1"
                                style={{
                                    borderInlineStart: `2px solid ${C.turquoise}`,
                                }}
                            >
                                <p
                                    className="text-sm font-semibold"
                                    style={{ color: C.champagne }}
                                >
                                    {ev.title}
                                </p>
                                {ev.description && (
                                    <p
                                        className="text-xs leading-relaxed"
                                        style={{ color: C.gray }}
                                    >
                                        {ev.description}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*                                    Map                                     */
/* -------------------------------------------------------------------------- */

function LeafletMapContent({ museums, selectedIndex, onSelect }) {
    const [leafletModules, setLeafletModules] = useState(null);
    const mapRef = useRef(null);
    

    useEffect(() => {
        Promise.all([import("react-leaflet"), import("leaflet")]).then(
            ([reactLeafletMod, L]) => {
                setLeafletModules({ ...reactLeafletMod, L: L.default ?? L });
            },
        );
    }, []);

    const selectedMuseum = museums[selectedIndex] ?? museums[0];
    const selectedPosition = selectedMuseum ? toLatLng(selectedMuseum) : null;

    useEffect(() => {
        if (mapRef.current && selectedPosition) {
            mapRef.current.flyTo(selectedPosition, 13, { duration: 1.2 });
        }
    }, [selectedPosition?.[0], selectedPosition?.[1]]);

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

    if (!selectedPosition) return null;

    const { MapContainer, TileLayer, Marker } = leafletModules;

    return (
        <div className="relative flex-1 min-w-0 overflow-hidden p-2 shadow-sm shadow-neutral-950/20">
            <MapContainer
                ref={mapRef}
                center={selectedPosition}
                zoom={11}
                scrollWheelZoom={true}
                attributionControl={false}
                className="w-full h-96 md:h-150 rounded-2xl overflow-hidden z-10"
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                {museums.map((museum, index) => (
                    <Marker
                        key={museum._id ?? index}
                        position={toLatLng(museum)}
                        icon={
                            index === selectedIndex
                                ? icons.active
                                : icons.normal
                        }
                        zIndexOffset={index === selectedIndex ? 1000 : 0}
                        eventHandlers={{
                            click: () => onSelect(index),
                        }}
                    />
                ))}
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
                                key={museum._id ?? index}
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

// الـ state بيجي من الـ parent: selectedId = _id بتاع المتحف المحدد، و setSelectedId لتغييره.
// لو الـ selectedId مش موجود في القائمة (أو null) بنعرض أول متحف.
export function MapSection({
    SectionTitle,
    museums = [],
    selectedId,
    setSelectedId,
}) {
    const locale = useLocale();
    const tr = useTranslations("MapSection");

    const dir = locale === "ar" ? "rtl" : "ltr";

    const selectedIndex = Math.max(
        0,
        museums.findIndex((m) => m._id === selectedId),
    );
    const selectedMuseum = museums[selectedIndex];
    const selectMuseum = (index) => setSelectedId(museums[index]?._id);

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
                </div>

                {museums.length === 0 ? (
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
                            museums={museums}
                            selectedIndex={selectedIndex}
                            onSelect={selectMuseum}
                        />

                        <LeafletMap
                            museums={museums}
                            selectedIndex={selectedIndex}
                            onSelect={selectMuseum}
                        />

                        <MuseumCard museum={selectedMuseum} />
                    </div>
                )}
            </div>
        </section>
    );
}
