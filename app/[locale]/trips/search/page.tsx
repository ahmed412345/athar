import TripSearch from "@/components/trip-search"; // ضبط مسار المكون حسب مشروعك

interface PageProps {
    searchParams: Promise<{
        text?: string;
    }>;
}

export default async function Page({ searchParams }: PageProps) {
    const resolvedSearchParams = await searchParams;
    const searchQuery = resolvedSearchParams?.text || "";

    let trips = [];

    try {
        // يمكنك ضبط مسار الـ Endpoint بكلمة البحث بحسب طريقة عمل الـ API لديك
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/trip?text=${encodeURIComponent(searchQuery)}`,
            {
                cache: "no-store", // لمنع التخزين المؤقت وحصول المستخدم على نتائج جديدة دائماً
            },
        );

        if (res.ok) {
            const result = await res.json();
            if (result.success && Array.isArray(result.data)) {
                trips = result.data;
            }
        }
        console.log(trips);
    } catch (e) {
        console.error("Error fetching trips:", e);
    }

    return <TripSearch initialTrips={trips} initialQuery={searchQuery} />;
}
