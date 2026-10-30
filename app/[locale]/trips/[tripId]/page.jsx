import TripDetailsPage from "@/components/trip-details-page";

import { notFound } from "next/navigation";

export default async function Page({ params }) {
    const { tripId } = await params;
    let TRIP;
    try {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/trip/${tripId}`,
        );

        const data = await res.json();

        if (!data?.success) {
            notFound();
        }
        const TRIP = data.data;

        const legs = [];

        // جلب مسار الشارع لكل مرحلة على حده لضمان الدقة المطلقة
        for (let i = 0; i < TRIP.stops.length - 1; i++) {
            const start = TRIP.stops[i].coords; // [lat, lng]
            const end = TRIP.stops[i + 1].coords; // [lat, lng]

            const response = await fetch(
                `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`,
            );
            const data = await response.json();

            if (data.routes && data.routes.length > 0) {
                // تخزين نقاط هذه المرحلة فقط
                const legCoords = data.routes[0].geometry.coordinates.map(
                    (coord) => [coord[1], coord[0]],
                );
                legs.push(legCoords);
            } else {
                // قيمة احتياطية في حال الفشل (خط مستقيم بين النقطتين)
                legs.push([start, end]);
            }
        }

        // دمج كل النقاط لعرض الخط الذهبي كاملاً على الخريطة
        const routeLatlngs = legs.flat();

        return (
            <TripDetailsPage
                arEnTrip={TRIP}
                routeLatlngs={routeLatlngs}
                legs={legs}
            />
        );
    } catch (error) {
        console.error("Failed to fetch route legs:", error);
        const fallbackLatlngs = TRIP?.stops?.map((s) => s.coords);
        return (
            <TripDetailsPage
                arEnTrip={TRIP}
                routeLatlngs={fallbackLatlngs}
                legs={[]}
            />
        );
    }
}
