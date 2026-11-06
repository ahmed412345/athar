import ArtifactPage from "@/components/artifact-page";
import { notFound } from "next/navigation";

export default async function Page({ params }: { params: any }) {
    // في Next.js الحديث، قد تحتاج إلى await للـ params
    const { id } = await params;

    let artifact = null;

    try {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/artifact/${id}`,
            {
                cache: "no-store", // أو يمكنك استخدام next: { revalidate: 3600 }
            },
        );

        if (res.ok) {
            const data = await res.json();
            if (data.success) {
                artifact = data.data;
            }
        }

    } catch (e) {
        console.error("Error fetching artifact:", e);
    }

    // إذا لم يتم العثور على الأثر، يتم توجيه المستخدم لصفحة غير موجودة 404
    if (!artifact) {
        notFound();
    }

    // تمرير البيانات للمكون
    return <ArtifactPage artifact={artifact} />;
}
