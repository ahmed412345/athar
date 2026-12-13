import "@/components/museum-education/museum-education.css";
import "@/components/prosthetics/prosthetics.css";
import { ME_FONT_CLASSES } from "@/components/museum-education/lib/fonts";
import { ProstheticsJourneyProvider } from "@/components/prosthetics/journey/ProstheticsJourney";
import { ProstheticsNav } from "@/components/prosthetics/journey/ProstheticsNav";
import { normalizeLocale } from "@/lib/seo/config";

export default async function ProstheticsLayout({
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
      <ProstheticsJourneyProvider>
        <ProstheticsNav />
        <main className="me-main">{children}</main>
        <footer className="me-footer pr-footer">
          <span>
            {isEn
              ? "Stages of Transformation: A Journey of Innovation in Prosthetics"
              : "مراحل التحول: رحلة الإبداع في الأطراف الصناعية"}
          </span>
          <small>
            {isEn
              ? "Prepared by: Ahmed Abdellatif El-Badawy · Museums & Education Course · Faculty of Archaeology, Damietta University · Supervised by Dr. Mohamed Gamal"
              : "إعداد: أحمد عبداللطيف البدوي · مادة المتاحف والتعليم · كلية الآثار، جامعة دمياط · إشراف د. محمد جمال"}
          </small>
        </footer>
      </ProstheticsJourneyProvider>
    </div>
  );
}
