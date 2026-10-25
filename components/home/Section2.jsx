"use client";

import React, { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import "leaflet/dist/leaflet.css";
import dynamic from "next/dynamic";

// 1. تحويل مكون الخط المائل (Polyline) لاستيراد ديناميكي لمنع خطأ SSR
const RoutePolylineComponent = dynamic(
    () => import("react-leaflet").then(mod => mod.Polyline),
    { ssr: false },
);

function RoutePolyline({
    coordinates,
    color = "#16A6A0",
    weight = 5,
    opacity = 0.85,
    dashArray = "8, 12",
    useRealRoads = true,
}) {
    const [routeCoordinates, setRouteCoordinates] = useState([]);

    useEffect(() => {
        if (!useRealRoads || coordinates.length < 2) {
            setRouteCoordinates(coordinates);
            return;
        }

        const coordsString = coordinates
            .map(coord => `${coord[1]},${coord[0]}`)
            .join(";");

        const url = `https://router.project-osrm.org/route/v1/driving/${coordsString}?overview=full&geometries=geojson`;

        fetch(url)
            .then(res => res.json())
            .then(data => {
                if (data.routes && data.routes[0]) {
                    const coords = data.routes[0].geometry.coordinates.map(
                        coord => [coord[1], coord[0]],
                    );
                    setRouteCoordinates(coords);
                } else {
                    setRouteCoordinates(coordinates);
                }
            })
            .catch(err => {
                console.error("Error fetching route from OSRM:", err);
                setRouteCoordinates(coordinates);
            });
    }, [coordinates, useRealRoads]);

    const positionsToRender =
        routeCoordinates.length > 0 ? routeCoordinates : coordinates;

    return (
        <RoutePolylineComponent
            positions={positionsToRender}
            pathOptions={{
                color,
                weight,
                opacity,
                dashArray,
            }}
        />
    );
}

const museums = [
    {
        name: "المتحف المصري الكبير (GEM)",
        position: [29.993296166809735, 31.124977341855708],
        Location: "الجيزة، مصر",
        description:
            "أكبر متحف في العالم مخصص للحضارة المصرية القديمة، يقع بالقرب من أهرامات الجيزة ويضم مجموعة الملك توت عنخ آمون بالكامل.",
        imageSrc: "/musemap/mask.png",
    },
    {
        name: "المتحف القومي للحضارة المصرية (NMEC)",
        position: [30.0075, 31.2483],
        Location: "الفسطاط، القاهرة، مصر",
        description:
            "يقع في الفسطاط ويضم قاعة المومياوات الملكية ومقتنيات تمثل مختلف العصور التاريخية من أسر الفراعنة حتى العصر الحديث.",
        imageSrc: "/musemap/canopic.png",
    },
    {
        name: "المتحف المصري بالتحرير",
        position: [30.0444, 31.2357],
        Location: "ميدان التحرير، القاهرة، مصر",
        description:
            "أقدم متحف أثري في الشرق الأوسط، يضم أكثر من 120 ألف قطعة أثرية نادرة من مختلف العصور الفرعونية.",
        imageSrc: "/musemap/scarab.png",
    },
    {
        name: "متحف الفن الإسلامي",
        position: [30.0436, 31.253],
        Location: "باب الخلق، القاهرة، مصر",
        description:
            "أكبر متحف إسلامي في العالم، يحتوي على تحف مجمعة من مختلف أنحاء العالم الإسلامي من مخطوطات وأقمشة وسيراميك.",
        imageSrc: "/musemap/karnak.png",
    },
    {
        name: "المتحف القبطي",
        position: [30.0061, 31.2299],
        Location: "مصر القديمة، القاهرة، مصر",
        description:
            "يقع داخل حصن بابليون بـ مصر القديمة، ويضم أكبر مجموعة من الآثار والفنون القبطية في العالم.",
        imageSrc: "/musemap/nmec.png",
    },
    {
        name: "متحف النوبة (أسوان)",
        position: [24.0818, 32.8887],
        Location: "أسوان، مصر",
        description:
            "متحف يعرض تاريخ وحضارة وثقافة بلاد النوبة القديمة والحديثة والقطع الأثرية الناجية من الغرق.",
        imageSrc: "/musemap/closing.png",
    },
    {
        name: "متحف المجوهرات الملكية",
        position: [31.2412, 30.9634],
        Location: "زيزينيا، الإسكندرية، مصر",
        description:
            "متحف يعرض مقتنيات ومجوهرات أسرة محمد علي الباشا في قصر الأميرة فاطمة حيدر.",
        imageSrc: "/musemap/corridor.png",
    },
];

export function MuseumCard({ C, isSelected }) {
    const currentMuseum = museums[isSelected];
    return (
        <div className="relative w-full lg:max-w-xs overflow-hidden p-5 shadow-2xl backdrop-blur-md flex flex-col gap-5 transition-transform duration-300 hover:scale-[1.01]">
            <div className="relative w-full h-64 rounded-2xl overflow-hidden group">
                <img
                    src={currentMuseum?.imageSrc}
                    alt={currentMuseum?.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span
                    className="absolute top-4 left-4 px-3 py-1 text-xs font-bold tracking-wider rounded-full backdrop-blur-md"
                    style={{
                        backgroundColor: `${C.charcoal}99`,
                        color: C.champagne,
                        border: `1px solid ${C.gold}40`,
                    }}
                >
                    MUSEUM
                </span>
            </div>

            <div className="flex flex-col gap-2.5">
                <div
                    className="flex items-center gap-1.5 text-xs font-medium"
                    style={{ color: C.turquoise }}
                >
                    <MapPin className="w-4 h-4" />
                    <span>{currentMuseum?.Location}</span>
                </div>

                <h3
                    className="text-2xl font-bold tracking-tight leading-snug"
                    style={{ color: C.champagne }}
                >
                    {currentMuseum?.name}
                </h3>

                <div
                    className="w-full h-px"
                    style={{ backgroundColor: `${C.gold}15` }}
                />
                <p
                    className="text-sm leading-relaxed"
                    style={{ color: C.gray }}
                >
                    {currentMuseum?.description}
                </p>
            </div>
        </div>
    );
}


function LeafletMapContent({ C, isSelected, setIsSelected }) {
    const [leafletModules, setLeafletModules] = useState(null);

    useEffect(() => {
        Promise.all([import("react-leaflet"), import("leaflet")]).then(
            ([reactLeafletMod, L]) => {
                setLeafletModules({ ...reactLeafletMod, L });
            },
        );
    }, []);

    if (!leafletModules) {
        return (
            <div className="w-full h-96 md:h-125 rounded-3xl bg-neutral-900/50 border border-white/5 animate-pulse flex items-center justify-center text-neutral-500">
                جاري تحميل الخريطة...
            </div>
        );
    }

    const { MapContainer, TileLayer, Marker, useMap } = leafletModules;
    const { L } = leafletModules;

    function MapViewController({ center }) {
        const map = useMap();
        useEffect(() => {
            if (center) {
                map.setView(center, 13, { animate: true });
            }
        }, [center, map]);
        return null;
    }

    const customIcon = L.divIcon({
        className: "custom-marker",
        html: `<div style="
            width: 16px;
            height: 16px;
            background-color: #16a6a0;
            border: 3px solid white;
            border-radius: 50%;
            box-shadow: 0 0 12px rgba(22, 166, 160, 0.8);
        "></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
    });

    const selectedMuseum = museums[isSelected] || museums[0];

    return (
        <div className="relative w-full overflow-hidden p-2 shadow-sm shadow-neutral-950/20">
            <MapContainer
                center={selectedMuseum.position}
                zoom={11}
                scrollWheelZoom={true}
                attributionControl={false}
                className="w-full h-96 md:h-150 rounded-2xl overflow-hidden z-10"
            >
                <MapViewController center={selectedMuseum.position} />
                <TileLayer url="https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png" />
                {museums.map((museum, index) => (
                    <Marker
                        key={index}
                        position={museum.position}
                        icon={customIcon}
                        eventHandlers={{
                            click: () => {
                                setIsSelected(index);
                            },
                        }}
                    />
                ))}
            </MapContainer>
        </div>
    );
}

export function LeafletMap({ C, isSelected, setIsSelected }) {
    return (
        <LeafletMapContent
            C={C}
            isSelected={isSelected}
            setIsSelected={setIsSelected}
        />
    );
}

function MuseumSidebar({ isSelected, setIsSelected, C }) {
    return (
        <aside
            dir="rtl"
            className="w-full lg:w-80 shrink-0 rounded-3xl p-5 shadow-2xl flex flex-col gap-4 max-h-125"
        >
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
                    قائمة المتاحف
                </h2>
            </div>

            <div className="pr-1 custom-sidebar-scroll">
                <div className="p-1 flex-1 overflow-y-auto space-y-2">
                    {museums.map((museum, index) => {
                        const isEleSelected = isSelected === index;
                        return (
                            <button
                                key={index}
                                onClick={() => setIsSelected(index)}
                                className="w-full text-right p-3.5 rounded-sm cursor-pointer transition-all duration-300 flex items-center justify-between group border relative overflow-hidden"
                                style={{
                                    backgroundColor: isEleSelected
                                        ? `${C.turquoise}15`
                                        : `${C.black}40`,
                                    borderColor: isEleSelected
                                        ? C.turquoise
                                        : `${C.gold}15`,
                                    color: isEleSelected
                                        ? C.champagne
                                        : C.ivory,
                                }}
                            >
                                {isEleSelected && (
                                    <span
                                        className="absolute right-0 top-0 bottom-0 w-1.5"
                                        style={{ backgroundColor: C.turquoise }}
                                    />
                                )}
                                <div className="flex flex-col gap-1 pr-1">
                                    <span className="font-bold text-sm tracking-wide group-hover:text-amber-200 transition-colors">
                                        {museum.name}
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </aside>
    );
}

export function MapSection({ SectionTitle, C, t }) {
    const [isSelected, setIsSelected] = useState(1);
    return (
        <section
            id="map"
            className="relative scroll-mt-20 py-28 md:py-36"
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
                        eyebrow={t.section2.eyebrow}
                        title={t.section2.title}
                        gold={t.section2.gold}
                        lead={t.section2.lead}
                    />
                </div>
                <div
                    className="flex flex-col lg:flex-row gap-2 min-h-150"
                    style={{
                        backgroundColor: `${C.charcoal}E6`,
                        borderColor: `${C.gold}22`,
                    }}
                >
                    <MuseumSidebar
                        C={C}
                        isSelected={isSelected}
                        setIsSelected={setIsSelected}
                    />

                    <LeafletMap
                        C={C}
                        isSelected={isSelected}
                        setIsSelected={setIsSelected}
                    />

                    <MuseumCard C={C} isSelected={isSelected} />
                </div>
            </div>
        </section>
    );
}
