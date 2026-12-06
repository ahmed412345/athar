import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// 1. إنشاء البلجن (لو ملف الإعدادات عندك في i18n/request.ts الأساسي، بيتعرف عليه تلقائياً)
const withNextIntl = createNextIntlPlugin();

const securityHeaders = [
    {
        key: "X-DNS-Prefetch-Control",
        value: "on",
    },
    {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
    },
    {
        key: "X-Content-Type-Options",
        value: "nosniff",
    },
    {
        key: "X-Frame-Options",
        value: "SAMEORIGIN",
    },
    {
        key: "Referrer-Policy",
        value: "strict-origin-when-cross-origin",
    },
    {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(self)",
    },
    {
        key: "Content-Security-Policy",
        value: "frame-ancestors 'self'; upgrade-insecure-requests",
    },
];

const nextConfig: NextConfig = {
    poweredByHeader: false,
    typescript: {
        ignoreBuildErrors: true,
    },
    images: {
        unoptimized: true,
    },
    allowedDevOrigins: ["192.168.1.7"],
    async headers() {
        return [
            {
                source: "/:path*",
                headers: securityHeaders,
            },
        ];
    },
};

// 2. تغليف الـ config بالبلجن قبل تصديره
export default withNextIntl(nextConfig);
