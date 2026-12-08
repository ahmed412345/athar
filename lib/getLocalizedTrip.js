export const FALLBACK_TRIP_IMAGE = "/images/ancient-hero.png";
export const FALLBACK_HERO_IMAGE = "/images/trips/hero-luxor.png";

export function getLocalizedTrip(tripData, lang = "ar") {
    if (!tripData) return null;

    // 1. استخراج بيانات الرحلة الرئيسية للغة المحددة
    const localizedHeader =
        tripData[lang] || tripData["ar"] || tripData["en"] || {};

    const rawStops = Array.isArray(tripData.stops) ? tripData.stops : [];

    return {
        // البيانات العامة للرحلة (مع Fallback للغة العربية أو الإنجليزية لو اللغة غير موجودة)
        eyebrow: localizedHeader.eyebrow || "",
        title: localizedHeader.title || "",
        subtitle: localizedHeader.subtitle || "",
        description: localizedHeader.description || "",

        // 2. تحويل المحطات (Stops) للشكل القديم
        stops: rawStops.filter(Boolean).map((stop, stopIndex) => {
            // استخراج بيانات المحطة الخاصة باللغة
            const stopLang = stop[lang] || stop["ar"] || stop["en"] || {};
            const stopId = stop.id || stop._id || `stop-${stopIndex}`;
            const rawImages = Array.isArray(stop.images) ? stop.images : [];

            return {
                // الحقول الثابتة غير المترجمة
                id: stopId,
                coords: stop.coords,
                mapURL: stop.mapURL || "",
                _id: stop._id,

                // الحقول المترجمة للمحطة
                name: stopLang.name || "",
                governorate: stopLang.governorate || "",
                category: stopLang.category || "",
                period: stopLang.period || "",
                short: stopLang.short || "",
                description: stopLang.description || "",
                tip: stopLang.tip || "",

                // 3. تحويل الصور واستخراج الـ alt المناسب للغة مع تجاهل العناصر الفارغة أو غير الصالحة
                images: rawImages
                    .filter(Boolean)
                    .map((img, imgIndex) => {
                        const src =
                            typeof img === "string"
                                ? img.trim()
                                : typeof img?.src === "string"
                                  ? img.src.trim()
                                  : "";
                        const rawAlt =
                            typeof img === "object" && img !== null
                                ? img.alt
                                : "";
                        const alt =
                            (rawAlt && typeof rawAlt === "object"
                                ? rawAlt[lang] || rawAlt["ar"] || rawAlt["en"]
                                : typeof rawAlt === "string"
                                  ? rawAlt
                                  : "") || "";

                        return {
                            src,
                            _id:
                                (typeof img === "object" &&
                                    img !== null &&
                                    img._id) ||
                                `${stopId}-img-${imgIndex}`,
                            alt,
                        };
                    })
                    .filter((img) => Boolean(img.src)),
            };
        }),
    };
}
