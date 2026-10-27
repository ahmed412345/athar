import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// 1. إنشاء البلجن (لو ملف الإعدادات عندك في i18n/request.ts الأساسي، بيتعرف عليه تلقائياً)
const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
    typescript: {
        ignoreBuildErrors: true,
    },
    images: {
        unoptimized: true,
    },
    allowedDevOrigins: ["192.168.1.7"],
};

// 2. تغليف الـ config بالبلجن قبل تصديره
export default withNextIntl(nextConfig);
