import type { JsonLdNode } from "@/lib/seo/schema";

interface JsonLdProps {
    data: JsonLdNode | JsonLdNode[];
}

/**
 * Server Component that embeds Schema.org JSON-LD directly in the initial
 * server-rendered HTML with XSS-safe `<` escaping per Next.js guidance.
 */
export function JsonLd({ data }: JsonLdProps) {
    const items = Array.isArray(data) ? data : [data];

    return (
        <>
            {items.map((node, index) => {
                const serialized = JSON.stringify(node).replace(/</g, "\\u003c");
                return (
                    <script
                        key={index}
                        type="application/ld+json"
                        dangerouslySetInnerHTML={{ __html: serialized }}
                    />
                );
            })}
        </>
    );
}
