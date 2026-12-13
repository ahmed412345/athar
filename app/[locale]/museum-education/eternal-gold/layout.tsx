import "@/components/museum-education/museum-education.css";
import "@/components/prosthetics/prosthetics.css";
import "@/components/gold/gold.css";
import { ME_GOLD_FONT_CLASSES } from "@/components/museum-education/lib/fonts";
import { GoldJourneyProvider } from "@/components/gold/journey/GoldJourney";
import { GoldNav } from "@/components/gold/journey/GoldNav";
import { normalizeLocale } from "@/lib/seo/config";

export default async function GoldLayout({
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
      className={`me-root ${ME_GOLD_FONT_CLASSES}`}
      dir={isEn ? "ltr" : "rtl"}
      lang={locale}
    >
      <GoldJourneyProvider>
        <GoldNav />
        <main className="me-main">{children}</main>
        <footer className="me-footer pr-footer">
          <span>
            {isEn
              ? "Educational Activity: The Metal of Immortality & Eternity"
              : "نشاط تعليمي: معدن الخلود والأبدية"}
          </span>
          <small>
            {isEn
              ? "Prepared by: Rawan Hossam El-Etreby · Supervised by: Dr. Mohamed Gamal Rashed"
              : "إعداد الطالبة: روان حسام الأتربي · تحت إشراف: د. محمد جمال راشد"}
          </small>
        </footer>
      </GoldJourneyProvider>
    </div>
  );
}
