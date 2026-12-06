import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import AboutPageClient from "@/components/about-page";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo/alternates";
import { normalizeLocale, SITE_LOGO_PATH } from "@/lib/seo/config";
import { buildAboutSchema, buildBreadcrumbSchema } from "@/lib/seo/schema";

interface PageProps {
    params: Promise<{ locale: string }>;
}

export async function generateMetadata({
    params,
}: PageProps): Promise<Metadata> {
    const { locale: rawLocale } = await params;
    const locale = normalizeLocale(rawLocale);
    const t = await getTranslations({ locale, namespace: "About" });

    return buildPageMetadata({
        locale,
        pathname: "/about",
        title:
            locale === "ar"
                ? "من نحن — فريق وثائق ومكتبات"
                : "About Us — Documents & Libraries Team",
        description: t("intro"),
        keywords:
            locale === "ar"
                ? [
                      "عن عين كيمت",
                      "فريق وثائق ومكتبات",
                      "كلية الآداب",
                      "مشروع تخرج التراث الرقمي",
                      "Kemet Eye",
                  ]
                : [
                      "About Kemet Eye",
                      "Documents and Libraries Team",
                      "Faculty of Arts",
                      "Egypt Digital Heritage Graduation Project",
                  ],
        images: [
            {
                url: SITE_LOGO_PATH,
                alt: locale === "ar" ? "شعار عين كيمت" : "Kemet Eye Logo",
            },
        ],
    });
}

export default async function AboutPage({ params }: PageProps) {
    const { locale: rawLocale } = await params;
    const locale = normalizeLocale(rawLocale);
    setRequestLocale(locale);

    const t = await getTranslations({ locale, namespace: "About" });
    const members = (t.raw("members") as Array<{ name?: string }>) || [];
    const supervisors =
        (t.raw("supervisors.list") as Array<{
            prefix?: string;
            name?: string;
            role?: string;
        }>) || [];

    const schemas = [
        buildAboutSchema({
            locale,
            name:
                locale === "ar"
                    ? "من نحن — فريق وثائق ومكتبات (عين كيمت)"
                    : "About Kemet Eye — Documents & Libraries Team",
            description: t("intro"),
            members,
            supervisors,
        }),
        buildBreadcrumbSchema(locale, [
            { name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" },
            { name: locale === "ar" ? "من نحن" : "About Us", pathname: "/about" },
        ]),
    ];

    return (
        <>
            <JsonLd data={schemas} />
            <AboutPageClient />
        </>
    );
}
