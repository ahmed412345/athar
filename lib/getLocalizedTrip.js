export function getLocalizedTrip(tripData, lang = "ar") {
    if (!tripData) return null;

    // 1. استخراج بيانات الرحلة الرئيسية للغة المحددة
    const localizedHeader = tripData[lang] || tripData["ar"] || {};

    return {
        // البيانات العامة للرحلة (مع Fallback للغة العربية لو اللغة غير موجودة)
        eyebrow: localizedHeader.eyebrow || "",
        title: localizedHeader.title || "",
        subtitle: localizedHeader.subtitle || "",
        description: localizedHeader.description || "",

        // 2. تحويل المحطات (Stops) للشكل القديم
        stops: (tripData.stops || []).map(stop => {
            // استخراج بيانات المحطة الخاصة باللغة
            const stopLang = stop[lang] || stop["ar"] || {};

            return {
                // الحقول الثابتة غير المترجمة
                id: stop.id,
                coords: stop.coords,
                mapURL: stop.mapURL,
                _id: stop._id,

                // الحقول المترجمة للمحطة
                name: stopLang.name || "",
                governorate: stopLang.governorate || "",
                category: stopLang.category || "",
                period: stopLang.period || "",
                short: stopLang.short || "",
                description: stopLang.description || "",
                tip: stopLang.tip || "",

                // 3. تحويل الصور واستخراج الـ alt المناسب للغة
                images: (stop.images || []).map(img => ({
                    src: img.src,
                    _id: img._id,
                    alt:
                        (typeof img.alt === "object"
                            ? img.alt[lang] || img.alt["ar"]
                            : img.alt) || "",
                })),
            };
        }),
    };
}
