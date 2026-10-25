import TripDetailsPage from "@/components/trip-details-page";

const TRIP = {
    eyebrow: "رحلة استكشافية",
    title: "أسرار الحضارة القديمة",
    subtitle: "رحلة الأقصر الأثرية — طيبة القديمة",
    description:
        "من معابد البر الشرقي حيث تُشرق الشمس، إلى جبانات البر الغربي حيث ترقد الملوك؛ رحلة بين ست محطات تحكي ألفي عام من تاريخ طيبة.",
    stops: [
        {
            id: "karnak",
            name: "معبد الكرنك",
            governorate: "محافظة الأقصر",
            mapURL: "https://www.google.com/maps/place/%D9%85%D8%B9%D8%A8%D8%AF+%D8%B1%D9%85%D8%B3%D9%8A%D8%B3+%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB%E2%80%AD/@25.7187412,32.6573905,18.25z/data=!4m12!1m5!3m4!2zMjXCsDQzJzA3LjciTiAzMsKwMzknMjYuMyJF!8m2!3d25.7188!4d32.6573!3m5!1s0x14491591a0669a2b:0x974b7134bb3cb7a5!8m2!3d25.7182846!4d32.6569872!16s%2Fg%2F119x4f1n8?entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",

            coords: [25.7188, 32.6573],
            category: "temple",
            // period: "من الدولة الوسطى حتى العصر البطلمي",
            short: "أكبر مجمّع ديني في العالم القديم، توسّع على مدى نحو ألفي عام.",
            description:
                "مجمّع معابد مكرّس لثالوث طيبة: آمون رع وموت وخونسو. أضاف إليه ملوك مصر على مدى قرون متتالية، ويضم بهو الأعمدة الكبير بأعمدته الـ134 الشاهقة، أحد أبرز إنجازات العمارة في الدولة الحديثة.",
            tip: "يُنصح بالزيارة في الصباح الباكر لتجنّب حرارة الظهيرة.",
            images: [
                {
                    src: "/images/trips/karnak.png",
                    alt: "بهو الأعمدة الكبير في معبد الكرنك",
                },
                {
                    src: "/images/trips/karnak-2.png",
                    alt: "طريق الكباش أمام صرح معبد الكرنك",
                },
            ],
        },
        {
            id: "luxor-temple",
            name: "معبد الأقصر",
            governorate: "محافظة الأقصر",
            mapURL: "https://www.google.com/maps/place/%D9%85%D8%B5%D9%86%D8%B9+%D9%85%D9%8A%D8%AA%D8%A7%D9%84+%D9%83%D9%88%D9%8A%D9%86+%D8%A7%D9%84%D8%A3%D9%84%D9%85%D9%88%D9%86%D9%8A%D9%88%D9%85+%D9%88%D8%A7%D9%86%D8%B8%D9%85%D9%87+%D8%A7%D9%84+B.+V.+C%E2%80%AD/@31.407215,31.9843946,11.46z/data=!4m6!3m5!1s0x14f9dfef44fcc3a7:0x2f5a1508e164a62e!8m2!3d31.3013266!4d31.7030896!16s%2Fg%2F11zx18c22p?entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
            coords: [25.69967599313351, 32.639040175173456],
            category: "temple",
            period: "الدولة الحديثة — أمنحتب الثالث ورمسيس الثاني",
            short: "معبد عيد الأوبت، يربطه بالكرنك طريق الكباش.",
            description:
                "شُيّد أساسًا في عهد أمنحتب الثالث، وأضاف إليه رمسيس الثاني الصرح والتماثيل الضخمة والمسلة التي تقف توأمتها اليوم في ميدان الكونكورد بباريس. ارتبط المعبد بعيد الأوبت، ويصله بمعبد الكرنك طريق الكباش.",
            tip: "يكتسب المعبد طابعًا مميزًا عند الغروب مع الإضاءة المسائية.",
            images: [
                {
                    src: "/images/trips/luxor-temple.png",
                    alt: "صرح معبد الأقصر والمسلة وتماثيل رمسيس الثاني",
                },
                {
                    src: "/images/trips/luxor-temple-2.png",
                    alt: "رواق أعمدة أمنحتب الثالث في معبد الأقصر",
                },
            ],
        },
        {
            id: "memnon",
            name: "تمثالا ممنون",
            governorate: "محافظة الأقصر",
            mapURL: "https://www.google.com/maps/place/%D9%85%D8%B5%D9%86%D8%B9+%D9%85%D9%8A%D8%AA%D8%A7%D9%84+%D9%83%D9%88%D9%8A%D9%86+%D8%A7%D9%84%D8%A3%D9%84%D9%85%D9%88%D9%86%D9%8A%D9%88%D9%85+%D9%88%D8%A7%D9%86%D8%B8%D9%85%D9%87+%D8%A7%D9%84+B.+V.+C%E2%80%AD/@31.407215,31.9843946,11.46z/data=!4m6!3m5!1s0x14f9dfef44fcc3a7:0x2f5a1508e164a62e!8m2!3d31.3013266!4d31.7030896!16s%2Fg%2F11zx18c22p?entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
            coords: [25.7206, 32.6105],
            category: "monument",
            period: "الدولة الحديثة — الأسرة الثامنة عشرة",
            short: "تمثالان عملاقان لأمنحتب الثالث يحرسان بوابة البر الغربي.",
            description:
                "تمثالان جالسان ضخمان للملك أمنحتب الثالث يبلغ ارتفاع كل منهما نحو 18 مترًا، كانا يحرسان مدخل معبده الجنائزي الذي لم يتبقَّ منه إلا القليل. أطلق عليهما الإغريق اسم ممنون نسبةً إلى بطل أسطوري.",
            tip: "محطة قصيرة في الهواء الطلق في طريقك إلى معابد البر الغربي.",
            images: [
                {
                    src: "/images/trips/memnon.png",
                    alt: "تمثالا ممنون في البر الغربي بالأقصر",
                },
                {
                    src: "/images/trips/memnon-2.png",
                    alt: "تفاصيل قاعدة أحد تمثالي ممنون",
                },
            ],
        },
        {
            id: "medinet-habu",
            name: "معبد مدينة هابو",
            governorate: "محافظة الأقصر",
            mapURL: "https://www.google.com/maps/place/%D9%85%D8%B5%D9%86%D8%B9+%D9%85%D9%8A%D8%AA%D8%A7%D9%84+%D9%83%D9%88%D9%8A%D9%86+%D8%A7%D9%84%D8%A3%D9%84%D9%85%D9%88%D9%86%D9%8A%D9%88%D9%85+%D9%88%D8%A7%D9%86%D8%B8%D9%85%D9%87+%D8%A7%D9%84+B.+V.+C%E2%80%AD/@31.407215,31.9843946,11.46z/data=!4m6!3m5!1s0x14f9dfef44fcc3a7:0x2f5a1508e164a62e!8m2!3d31.3013266!4d31.7030896!16s%2Fg%2F11zx18c22p?entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
            coords: [25.7195, 32.601],
            category: "temple",
            period: "الدولة الحديثة — الأسرة العشرون",
            short: "المعبد الجنائزي لرمسيس الثالث بنقوشه وألوانه المحفوظة.",
            description:
                "المعبد الجنائزي للملك رمسيس الثالث، ومن أفضل المعابد حفظًا في طيبة. تسجّل نقوشه البارزة العميقة انتصارات الملك، ومنها معاركه مع شعوب البحر، ولا تزال بعض ألوانه الأصلية واضحة على الجدران والأسقف.",
            tip: "خصّص وقتًا لتأمّل الألوان الأصلية في الأروقة الداخلية.",
            images: [
                { src: "/images/trips/habu.png", alt: "صرح معبد مدينة هابو" },
                {
                    src: "/images/trips/habu-2.png",
                    alt: "نقوش ملوّنة في معبد مدينة هابو",
                },
            ],
        },
        {
            id: "hatshepsut",
            name: "معبد حتشبسوت",
            governorate: "محافظة الأقصر",
            mapURL: "https://www.google.com/maps/place/%D9%85%D8%B5%D9%86%D8%B9+%D9%85%D9%8A%D8%AA%D8%A7%D9%84+%D9%83%D9%88%D9%8A%D9%86+%D8%A7%D9%84%D8%A3%D9%84%D9%85%D9%88%D9%86%D9%8A%D9%88%D9%85+%D9%88%D8%A7%D9%86%D8%B8%D9%85%D9%87+%D8%A7%D9%84+B.+V.+C%E2%80%AD/@31.407215,31.9843946,11.46z/data=!4m6!3m5!1s0x14f9dfef44fcc3a7:0x2f5a1508e164a62e!8m2!3d31.3013266!4d31.7030896!16s%2Fg%2F11zx18c22p?entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
            coords: [25.738, 32.6065],
            category: "temple",
            period: "الدولة الحديثة — الأسرة الثامنة عشرة",
            short: "مدرّجات معمارية فريدة تندمج مع منحدرات الدير البحري.",
            description:
                "المعبد الجنائزي للملكة حتشبسوت، صمّمه المعماري سننموت على هيئة مدرّجات متتالية تندمج مع منحدرات الدير البحري الصخرية. توثّق نقوشه البعثة التجارية الشهيرة إلى بلاد بونت.",
            tip: "المسافة بين البوابة والمعبد مكشوفة للشمس؛ احمل ماءً وغطاءً للرأس.",
            images: [
                {
                    src: "/images/trips/hatshepsut.png",
                    alt: "معبد حتشبسوت في الدير البحري",
                },
                {
                    src: "/images/trips/hatshepsut-2.png",
                    alt: "تماثيل أوزيرية لحتشبسوت على الشرفة العليا",
                },
            ],
        },
        {
            id: "valley-of-the-kings",
            name: "وادي الملوك",
            governorate: "محافظة الأقصر",
            mapURL: "https://www.google.com/maps/place/%D9%85%D8%B5%D9%86%D8%B9+%D9%85%D9%8A%D8%AA%D8%A7%D9%84+%D9%83%D9%88%D9%8A%D9%86+%D8%A7%D9%84%D8%A3%D9%84%D9%85%D9%88%D9%86%D9%8A%D9%88%D9%85+%D9%88%D8%A7%D9%86%D8%B8%D9%85%D9%87+%D8%A7%D9%84+B.+V.+C%E2%80%AD/@31.407215,31.9843946,11.46z/data=!4m6!3m5!1s0x14f9dfef44fcc3a7:0x2f5a1508e164a62e!8m2!3d31.3013266!4d31.7030896!16s%2Fg%2F11zx18c22p?entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
            coords: [25.7402, 32.6014],
            category: "necropolis",
            period: "الدولة الحديثة (نحو 1550–1070 ق.م)",
            short: "جبانة ملوك الدولة الحديثة ومقبرة توت عنخ آمون.",
            description:
                "جبانة ملوك الدولة الحديثة، وتضم أكثر من ستين مقبرة منحوتة في الصخر تزيّن جدرانها نصوص دينية تصف رحلة الملك في العالم الآخر. فيها اكتشف هوارد كارتر مقبرة توت عنخ آمون عام 1922.",
            tip: "يختلف عدد المقابر المفتوحة للزيارة من وقت لآخر؛ تحقّق من المصدر الرسمي قبل الزيارة.",
            images: [
                {
                    src: "/images/trips/valley-kings.png",
                    alt: "وادي الملوك وقمة القرن",
                },
                {
                    src: "/images/trips/valley-kings-2.png",
                    alt: "ممر مقبرة ملكية بنقوش ملوّنة",
                },
            ],
        },
    ],
};

export default async function Page() {
    try {
        const legs = [];

        // جلب مسار الشارع لكل مرحلة على حده لضمان الدقة المطلقة
        for (let i = 0; i < TRIP.stops.length - 1; i++) {
            const start = TRIP.stops[i].coords; // [lat, lng]
            const end = TRIP.stops[i + 1].coords; // [lat, lng]

            const response = await fetch(
                `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`,
            );
            const data = await response.json();

            if (data.routes && data.routes.length > 0) {
                // تخزين نقاط هذه المرحلة فقط
                const legCoords = data.routes[0].geometry.coordinates.map(
                    coord => [coord[1], coord[0]],
                );
                legs.push(legCoords);
            } else {
                // قيمة احتياطية في حال الفشل (خط مستقيم بين النقطتين)
                legs.push([start, end]);
            }
        }

        // دمج كل النقاط لعرض الخط الذهبي كاملاً على الخريطة
        const routeLatlngs = legs.flat();

        return (
            <TripDetailsPage
                TRIP={TRIP}
                routeLatlngs={routeLatlngs}
                legs={legs}
            />
        );
    } catch (error) {
        console.error("Failed to fetch route legs:", error);
        const fallbackLatlngs = TRIP.stops.map(s => s.coords);
        return (
            <TripDetailsPage
                TRIP={TRIP}
                routeLatlngs={fallbackLatlngs}
                legs={[]}
            />
        );
    }
}
