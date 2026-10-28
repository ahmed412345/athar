import MuseMapEgypt from "@/components/musemap-egypt";


export default async function Page() {
    let museums = [];
    let artifacts = [];

    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/example`, {
            // يمكنك إضافة cache إذا أردت: cache: 'no-store' أو next: { revalidate: 3600 }
        });

        if (res.ok) {
            const data = await res.json();
            if (data.success) {
                museums = data.data.museums;
                artifacts = data.data.artifacts;
                console.log(artifacts);
            }
        }
    } catch (e) {
        console.error("Error fetching museums:", e);
    }

    return <MuseMapEgypt museums={museums} artifacts={artifacts} />;
}
