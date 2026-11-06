import SearchPage from "@/components/museums-artifacts/search-page";

interface PageProps {
    searchParams: Promise<{
        text?: string;
    }>;
}

export default async function Page({ searchParams }: PageProps) {
    const resolvedSearchParams = await searchParams;

    const searchQuery = resolvedSearchParams?.text || "";

    let data = null;

    try {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/museum-artifact?text=${encodeURIComponent(searchQuery)}`,
            {
                cache: "no-store", // لمنع التخزين المؤقت وحصول المستخدم على نتائج جديدة دائماً
            },
        );

        if (res.ok) {
            const result = await res.json();
            if (result.success) {
                data = result.data;
            }
        }
    } catch (e) {
        console.error("Error fetching result:", e);
    }

    console.log(data);

    return <SearchPage data={data} />;
}
