"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
// @ts-expect-error leaflet lacks type declarations in this project
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import type { MapLocale, MuseumMapSummary } from "@/lib/museum-map/types";
import { categoryColorFor, museumCoordinates } from "@/lib/museum-map/data";

type ZoomCommand = {
    value: number;
    seq: number;
};

function FocusMap({
    focus,
    tourIndex,
    museums,
    resetKey,
    zoomCommand,
    onZoomChange,
}: {
    focus: string | null;
    tourIndex: number;
    museums: MuseumMapSummary[];
    resetKey: number;
    zoomCommand: ZoomCommand;
    onZoomChange: (nextZoom: number) => void;
}) {
    const map = useMap();

    useEffect(() => {
        const timer = window.setTimeout(() => {
            map.invalidateSize();
        }, 160);
        return () => window.clearTimeout(timer);
    }, [map]);

    useEffect(() => {
        const syncZoom = () => {
            const current = map.getZoom();
            if (Number.isFinite(current)) {
                onZoomChange(current);
            }
        };
        map.on("zoomend", syncZoom);
        return () => {
            map.off("zoomend", syncZoom);
        };
    }, [map, onZoomChange]);

    useEffect(() => {
        if (resetKey > 0) {
            map.flyTo([26.5, 29.7], 5.6, { duration: 1.2 });
        }
    }, [map, resetKey]);

    useEffect(() => {
        if (zoomCommand.seq > 0) {
            map.setZoom(zoomCommand.value, { animate: true });
        }
    }, [map, zoomCommand]);

    useEffect(() => {
        if (focus) {
            const museum = museums.find((item) => item._id === focus);
            const position = museum && museumCoordinates(museum);
            if (position) {
                map.flyTo(position, 10, { duration: 1.25 });
            }
            return;
        }
        if (tourIndex >= 0 && museums.length > 0) {
            const position = museumCoordinates(
                museums[tourIndex % museums.length],
            );
            if (position) {
                map.flyTo(position, 8, { duration: 1.5 });
            }
        }
    }, [focus, map, museums, tourIndex]);

    return null;
}

export default function LeafletMap({
    museums,
    locale,
    onSelect,
    selectedId,
    tilted,
    focusId,
    tourIndex,
    resetKey,
    zoomCommand,
    onZoomChange,
}: {
    museums: MuseumMapSummary[];
    locale: MapLocale;
    onSelect: (museum: MuseumMapSummary) => void;
    selectedId: string | null;
    tilted: boolean;
    focusId: string | null;
    tourIndex: number;
    resetKey: number;
    zoomCommand: ZoomCommand;
    onZoomChange: (nextZoom: number) => void;
}) {
    const iconCache = useMemo(() => new Map<string, ReturnType<typeof L.divIcon>>(), []);

    return (
        <div
            className={`leaflet-stage${tilted ? " leaflet-stage-tilted" : ""}`}
        >
            <MapContainer
                center={[26.5, 29.7]}
                zoom={5.6}
                minZoom={4}
                maxZoom={14}
                zoomControl={false}
                scrollWheelZoom
                zoomSnap={0.25}
                className="leaflet-map"
                aria-label={
                    locale === "ar"
                        ? "خريطة متاحف مصر"
                        : "Map of Egyptian museums"
                }
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <FocusMap
                    focus={focusId}
                    tourIndex={tourIndex}
                    museums={museums}
                    resetKey={resetKey}
                    zoomCommand={zoomCommand}
                    onZoomChange={onZoomChange}
                />
                {museums.map((museum) => {
                    const position = museumCoordinates(museum);
                    if (!position) return null;
                    const color = categoryColorFor(museum.category);
                    const active = selectedId === museum._id;
                    const cacheKey = `${color}-${active}`;
                    let icon = iconCache.get(cacheKey);
                    if (!icon) {
                        icon = L.divIcon({
                            className: "museum-marker-icon",
                            html: `<span class="museum-marker${active ? " is-active" : ""}" style="--marker-color:${color}"><i></i></span>`,
                            iconSize: [30, 38],
                            iconAnchor: [15, 19],
                        });
                        iconCache.set(cacheKey, icon);
                    }
                    return (
                        <Marker
                            key={museum._id}
                            position={position}
                            icon={icon}
                            eventHandlers={{ click: () => onSelect(museum) }}
                            title={museum.name || museum._id}
                            alt={museum.name || "Museum"}
                        />
                    );
                })}
            </MapContainer>
            <div className="map-grain" aria-hidden="true" />
            <div className="map-coordinate" aria-hidden="true">
                EGYPT&nbsp; · &nbsp;26°49′N&nbsp; 30°48′E
            </div>
        </div>
    );
}
