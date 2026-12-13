import "@/components/museum-education/museum-education.css";
import "@/components/prosthetics/prosthetics.css";
import "@/components/gold/gold.css";
import "@/components/animals/animals.css";
import { ME_FONT_CLASSES } from "@/components/museum-education/lib/fonts";
import { AnimalsJourneyProvider } from "@/components/animals/journey/AnimalsJourney";
import { AnimalsNav } from "@/components/animals/journey/AnimalsNav";
import { normalizeLocale } from "@/lib/seo/config";

export default async function AnimalsLayout({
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
      <AnimalsJourneyProvider>
        <AnimalsNav />
        <main className="me-main">{children}</main>
        <footer className="me-footer pr-footer">
          <span>
            {isEn
              ? "Ancient Animals at Work · Object-Based Museum Learning Model"
              : "الحيوانات في بيئة العمل بالعالم القديم · نموذج للأنشطة التعليمية القائمة على المقتنيات"}
          </span>
          <small>
            {isEn
              ? "Assoc. Prof. Dr. Mohamed Gamal Rashed · Archaeology & Museum Studies · Inspired by The Met's 'Ancient Animals at Work' lesson plan"
              : "أ.م.د. محمد جمال راشد · أستاذ الآثار والدراسات المتحفية · مستوحى من خطة درس «Ancient Animals at Work» بمتحف المتروبوليتان"}
          </small>
        </footer>
      </AnimalsJourneyProvider>
    </div>
  );
}
