import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo/config";

/**
 * Robots & AI crawler policy for Kemet Eye.
 * - Allows traditional search engines (Googlebot, Bingbot, etc.) and AI citation/search
 *   crawlers (OAI-SearchBot, ChatGPT-User, PerplexityBot) to index public heritage content.
 * - Blocks internal Next.js/API paths from crawling.
 * - Blocks bulk open-dataset/scraper bots (Bytespider, CCBot); add GPTBot, Google-Extended,
 *   or ClaudeBot to the disallow group if you also want to opt out of model training.
 */
export default function robots(): MetadataRoute.Robots {
    const siteUrl = getSiteUrl();

    return {
        rules: [
            {
                userAgent: "*",
                allow: "/",
                disallow: ["/api/", "/_next/"],
            },
            {
                userAgent: ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot"],
                allow: "/",
                disallow: ["/api/", "/_next/"],
            },
            {
                userAgent: ["Bytespider", "CCBot"],
                disallow: "/",
            },
        ],
        sitemap: `${siteUrl}/sitemap.xml`,
        host: siteUrl,
    };
}
