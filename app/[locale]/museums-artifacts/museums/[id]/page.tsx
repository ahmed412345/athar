// import MuseumPage from "@/components/museum-page";
import { notFound } from "next/navigation";

export default async function MuseumDetail({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    let museum = null;

    try {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/museum/${id}`,
            {
                cache: "no-store", // أو يمكنك استخدام next: { revalidate: 3600 }
            },
        );

        if (res.ok) {
            const data = await res.json();
            if (data.success) {
                museum = data.data;
            }
        }
    } catch (e) {
        console.error("Error fetching museum:", e);
    }

    // إذا لم يتم العثور على المتحف، يتم توجيه المستخدم لصفحة 404
    if (!museum) {
        notFound();
    }
    console.log(museum);

    // تمرير بيانات المتحف للمكون
    return null;
    <MuseumPage museum={museum} />;
}
