import MuseMapEgypt from "@/components/musemap-egypt";

export default async function Page() {
    let museums = [];
    let artifacts = [];
    let homeTrip = [];

    try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;

        // تنفيذ الـ fetch للطلبين معاً في نفس الوقت لتحقيق أقصى سرعة أداء
        const [res, res2] = await Promise.all([
            fetch(`${API_URL}/example`, { next: { revalidate: 3600 } }),
            fetch(`${API_URL}/hometrip`, { next: { revalidate: 3600 } }),
        ]);

        // معالجة استجابة الطلب الأول (museums & artifacts)
        if (res.ok) {
            const data = await res.json();
            if (data.success && data.data) {
                museums = data.data.museums || [];
                artifacts = data.data.artifacts || [];
            }
        } else {
            console.error("Failed to fetch example data:", res.statusText);
        }

        // معالجة استجابة الطلب الثاني (hometrip)
        if (res2.ok) {
            const data2 = await res2.json();
            if (data2.success) {
                homeTrip = data2.data || [];
            }
        } else {
            console.error("Failed to fetch hometrip data:", res2.statusText);
        }
    } catch (e) {
        console.error("Error during data fetching:", e);
    }

    return (
        <MuseMapEgypt
            museums={museums}
            artifacts={artifacts}
            homeTrip={homeTrip}
            
        />
    );
}
