import "@/components/museum-education/museum-education.css";
import { ME_FONT_CLASSES } from "@/components/museum-education/lib/fonts";
import { JourneyProvider } from "@/components/museum-education/journey/JourneyProvider";
import { EducationalJourneyNavigation } from "@/components/museum-education/journey/EducationalJourneyNavigation";
import { normalizeLocale } from "@/lib/seo/config";

export default async function MummificationJourneyLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const isEn = locale === "en";

  return (
    <div
      className={`me-root ${ME_FONT_CLASSES}`}
      dir={isEn ? "ltr" : "rtl"}
      lang={locale}
    >
      <JourneyProvider>
        <EducationalJourneyNavigation />
        <main className="me-main">{children}</main>
        <footer className="me-footer">
          <span>
            {isEn
              ? "Museum Educational Journey · Mummification & Canopic Jars"
              : "رحلة المتحف التعليمية · التحنيط وأواني الأحشاء"}
          </span>
        </footer>
      </JourneyProvider>
    </div>
  );
}
