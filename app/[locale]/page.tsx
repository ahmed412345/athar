import MuseMapEgypt from "@/components/musemap-egypt";

const sampleMuseum = [
    {
        // 1. المتحف المصري بالتحرير
        ar: {
            name: "المتحف المصري بالتحرير",
            about: "يُعد المتحف المصري بالتحرير من أكبر وأشهر المتاحف في العالم، ويضم أكبر مجموعة من الآثار المصرية القديمة التي تعبر عن مختلف العصور التاريخية.",
            type: "أثري / تاريخي",
            owner: "وزارة السياحة والأثار المصرية",
            collectionData: [
                {
                    name: "آثار ما قبل الأسرات وعصر الدولة القديمة",
                    description:
                        "تضم مجموعة فريدة من تماثيل الملوك العظام مثل خوفو وخفرع ومنقرع.",
                    subCollection: ["تمثال خفرع", "الكاتب المصري", "شيخ البلد"],
                },
                {
                    name: "مجموعة الملك توت عنخ آمون",
                    description:
                        "الكنوز الذهبية الشهيرة للملك الشاب والتي اكتشفت مقبرته كاملة عام 1922.",
                    subCollection: [
                        "القناع الذهبي",
                        "التابوت الذهبي",
                        "العجلات الحربية",
                    ],
                },
            ],
            eventsAndExhibitions: [
                {
                    title: "معرض الآثار المكتشفة حديثاً بسقارة",
                    description:
                        "معرض مؤقت يضم أحدث الاكتشافات الأثرية في منطقة سقارة.",
                },
            ],
            keywords: [
                "متحف",
                "آثار",
                "مصر القديمة",
                "توت عنخ آمون",
                "القاهرة",
                "فرعون",
            ],
        },
        en: {
            name: "The Egyptian Museum in Tahrir",
            about: "The Egyptian Museum in Tahrir is one of the largest and most famous museums in the world, housing the largest collection of ancient Egyptian artifacts spanning various historical eras.",
            type: "Archaeological / Historical",
            owner: "Egyptian Ministry of Tourism and Antiquities",
            collectionData: [
                {
                    name: "Prehistoric and Old Kingdom Artifacts",
                    description:
                        "Includes a unique collection of statues of great kings such as Khufu, Khafre, and Menkaure.",
                    subCollection: [
                        "Statue of Khafre",
                        "The Seated Scribe",
                        "Sheikh el-Beled",
                    ],
                },
                {
                    name: "King Tutankhamun Collection",
                    description:
                        "The famous gold treasures of the young king whose tomb was discovered intact in 1922.",
                    subCollection: [
                        "The Golden Mask",
                        "The Golden Coffin",
                        "Chariots",
                    ],
                },
            ],
            eventsAndExhibitions: [
                {
                    title: "Newly Discovered Artifacts from Saqqara Exhibition",
                    description:
                        "A temporary exhibition featuring the latest archaeological discoveries in the Saqqara region.",
                },
            ],
            keywords: [
                "museum",
                "antiquities",
                "ancient Egypt",
                "Tutankhamun",
                "Cairo",
                "pharaoh",
            ],
        },
        locationOnMap: [31.2336, 30.0444],
        openingDate: "1902-11-15",
        capacity: 5000,
        workTime: {
            open: { time: "09:00 AM" },
            close: { time: "05:00 PM" },
        },
        ticketsPrice: { egyptian: 30, else: 300 },
        pics: [
            "https://www.presidency.eg/media/129179/%D8%A7%D9%84%D9%85%D8%B5%D8%B1%D9%8Ajpg.jpg",
            "https://example.com/images/egyptian-museum-2.jpg",
        ],
    },
    {
        // 2. متحف القومية بالحضارة المصرية (NMEC)
        ar: {
            name: "المتحف القومي للحضارة المصرية",
            about: "أول متحف يتم تخصيصه لمجمل الحضارة المصرية عبر العصور المختلفة، ويتميز بعرضه الفريد لمومياوات الملوك والملكات في قاعة المومياوات الملكية.",
            type: "حضاري / تاريخي",
            owner: "وزارة السياحة والأثار المصرية",
            collectionData: [
                {
                    name: "قاعة المومياوات الملكية",
                    description:
                        "تضم 22 مومياء ملكية تم نقلها في موكب مهيب من المتحف المصري.",
                    subCollection: [
                        "مومياء رمسيس الثاني",
                        "مومياء حتشپسوت",
                        "مومياء تحتمس الثالث",
                    ],
                },
                {
                    name: "التماثيل والمقتنيات عبر العصور",
                    description:
                        "مجموعة تشمل العصور الفرعونية، اليونانية الرومانية، القبطية، والإسلامية.",
                    subCollection: [
                        "أنسجة كشميرية",
                        "أبواب خشبية أثرية",
                        "مخطوطات نادرة",
                    ],
                },
            ],
            eventsAndExhibitions: [
                {
                    title: "احتفالية موكب المومياوات الملكية",
                    description:
                        "عرض دائم يوثق تفاصيل الحدث العالمي لنقل المومياوات.",
                },
            ],
            keywords: [
                "متحف الحضارة",
                "المومياوات الملكية",
                "فسطاط",
                "تاريخ مصر",
                "آثار",
            ],
        },
        en: {
            name: "National Museum of Egyptian Civilization",
            about: "The first museum dedicated to the entirety of Egyptian civilization across different eras, featuring a unique display of royal mummies.",
            type: "Civilizational / Historical",
            owner: "Egyptian Ministry of Tourism and Antiquities",
            collectionData: [
                {
                    name: "Royal Mummies Hall",
                    description:
                        "Contains 22 royal mummies transferred in a grand royal procession.",
                    subCollection: [
                        "Ramesses II Mummy",
                        "Hatshepsut Mummy",
                        "Thutmose III Mummy",
                    ],
                },
                {
                    name: "Artifacts Across Eras",
                    description:
                        "A collection spanning Pharaonic, Greco-Roman, Coptic, and Islamic periods.",
                    subCollection: [
                        "Historical Textiles",
                        "Antique Wooden Doors",
                        "Rare Manuscripts",
                    ],
                },
            ],
            eventsAndExhibitions: [
                {
                    title: "Royal Mummies Procession Exhibition",
                    description:
                        "A permanent exhibition documenting the global relocation event.",
                },
            ],
            keywords: [
                "NMEC",
                "Royal Mummies",
                "Fustat",
                "Egyptian History",
                "Antiquities",
            ],
        },
        locationOnMap: [31.2492, 30.0104],
        openingDate: "2021-04-03",
        capacity: 4000,
        workTime: {
            open: { time: "09:00 AM" },
            close: { time: "05:00 PM" },
        },
        ticketsPrice: { egyptian: 80, else: 500 },
        pics: [
            "https://example.com/images/nmec-1.jpg",
            "https://example.com/images/nmec-2.jpg",
        ],
    },
    {
        // 3. متحف الفن الإسلامي بالقاهرة
        ar: {
            name: "متحف الفن الإسلامي",
            about: "يُعد أكبر متحف إسلامي في العالم حيث يضم تحفاً تمثل مختلف الفنون الإسلامية عبر العصور من صانعي مختلف الأقاليم.",
            type: "فني / إسلامي",
            owner: "وزارة السياحة والأثار المصرية",
            collectionData: [
                {
                    name: "مجموعة المعادن والخزف",
                    description:
                        "أواني وتحف معدنية مزخرفة بالفضة والنحاس وأطباق خزفية نادرة.",
                    subCollection: [
                        "شمعدانات مملوكية",
                        "أباريق نحاسية",
                        "خزف إسلامي",
                    ],
                },
                {
                    name: "مجموعة السجاد والمصاحف",
                    description:
                        "نماذج فريدة للسجاد الإسلامي القديم ومصاحف ومخطوطات بخطوط عربية بديعة.",
                    subCollection: [
                        "مصحف بالخط الكوفي",
                        "سجاد عجمي",
                        "مناهل خشبية",
                    ],
                },
            ],
            eventsAndExhibitions: [
                {
                    title: "معرض روائع العمارة الإسلامية",
                    description:
                        "يبرز الزخارف المعمارية والنقوش الفريدة في المساجد التاريخية.",
                },
            ],
            keywords: ["فنون إسلامية", "باب الخلق", "مخطوطات", "خزف", "مملوكي"],
        },
        en: {
            name: "Museum of Islamic Art",
            about: "Considered the largest Islamic art museum in the world, housing masterpieces representing various Islamic arts across history.",
            type: "Artistic / Islamic",
            owner: "Egyptian Ministry of Tourism and Antiquities",
            collectionData: [
                {
                    name: "Metalwork and Ceramics Collection",
                    description:
                        "Metal artifacts inlaid with silver and copper, alongside rare ceramic dishes.",
                    subCollection: [
                        "Mamluk Candlesticks",
                        "Copper Pitchers",
                        "Islamic Ceramics",
                    ],
                },
                {
                    name: "Carpets and Qurans Collection",
                    description:
                        "Unique models of ancient Islamic carpets and beautifully calligraphed Quranic manuscripts.",
                    subCollection: [
                        "Kufic Quran",
                        "Persian Carpets",
                        "Wooden Lecterns",
                    ],
                },
            ],
            eventsAndExhibitions: [
                {
                    title: "Masterpieces of Islamic Architecture Exhibition",
                    description:
                        "Highlights architectural decorations and unique inscriptions in historic mosques.",
                },
            ],
            keywords: [
                "Islamic art",
                "Bab El-Khalq",
                "Manuscripts",
                "Ceramics",
                "Mamluk",
            ],
        },
        locationOnMap: [31.2543, 30.0441],
        openingDate: "1903-12-28",
        capacity: 3000,
        workTime: {
            open: { time: "09:00 AM" },
            close: { time: "04:00 PM" },
        },
        ticketsPrice: { egyptian: 40, else: 270 },
        pics: [
            "https://example.com/images/islamic-art-1.jpg",
            "https://example.com/images/islamic-art-2.jpg",
        ],
    },
    {
        // 4. متحف الإسكندرية القومي
        ar: {
            name: "متحف الإسكندرية القومي",
            about: "يعرض تاريخ مدينة الإسكندرية عبر العصور المختلفة بدءاً من العصر الفرعوني مروراً باليوناني الروماني وحتى العصر الحديث.",
            type: "تاريخي / أثري",
            owner: "وزارة السياحة والأثار المصرية",
            collectionData: [
                {
                    name: "الآثار الغارقة واليونانية الرومانية",
                    description:
                        "مجموعة فريدة تم انتشالها من قاع البحر المتوسط قبالة سواحل الإسكندرية.",
                    subCollection: [
                        "تماثيل رخامية لآلهة يونانية",
                        "عملات معدنية قديمة",
                        "قطع أثرية غارقة",
                    ],
                },
                {
                    name: "مجموعة العصر الحديث والمعماري",
                    description:
                        "مقتنيات تخص الأسرة العوية وقصر السعداوي الذي يقع فيه المتحف.",
                    subCollection: [
                        "مجوهرات ملكية",
                        "أوسمة ونياشين",
                        "أثاث ملكي فاخر",
                    ],
                },
            ],
            eventsAndExhibitions: [
                {
                    title: "معرض آثار الإسكندرية الغارقة",
                    description:
                        "يسلط الضوء على الك้นوز المكتشفة في قاع البحر الأبيض المتوسط.",
                },
            ],
            keywords: [
                "الإسكندرية",
                "متحف قومي",
                "آثار غارقة",
                "يوناني روماني",
                "طريق الحرية",
            ],
        },
        en: {
            name: "Alexandria National Museum",
            about: "Displays the history of Alexandria across various eras, starting from the Pharaonic period through the Greco-Roman and up to modern times.",
            type: "Historical / Archaeological",
            owner: "Egyptian Ministry of Tourism and Antiquities",
            collectionData: [
                {
                    name: "Sunken and Greco-Roman Antiquities",
                    description:
                        "A unique collection salvaged from the bottom of the Mediterranean Sea off the coast of Alexandria.",
                    subCollection: [
                        "Marble Statues of Greek Gods",
                        "Ancient Coins",
                        "Sunken Artifacts",
                    ],
                },
                {
                    name: "Modern Era and Royal Collection",
                    description:
                        "Belongings related to the Muhammad Ali dynasty inside Al-Saadawi Palace.",
                    subCollection: [
                        "Royal Jewelry",
                        "Medals and Badges",
                        "Luxury Royal Furniture",
                    ],
                },
            ],
            eventsAndExhibitions: [
                {
                    title: "Alexandria Sunken Antiquities Exhibition",
                    description:
                        "Highlights the treasures discovered at the bottom of the Mediterranean Sea.",
                },
            ],
            keywords: [
                "Alexandria",
                "National Museum",
                "Sunken artifacts",
                "Greco-Roman",
                "El-Horreya Road",
            ],
        },
        locationOnMap: [29.9097, 31.2001],
        openingDate: "2003-12-31",
        capacity: 2500,
        workTime: {
            open: { time: "09:00 AM" },
            close: { time: "05:00 PM" },
        },
        ticketsPrice: { egyptian: 30, else: 250 },
        pics: [
            "https://example.com/images/alex-museum-1.jpg",
            "https://example.com/images/alex-museum-2.jpg",
        ],
    },
    {
        // 5. متحف النوبة بأسوان
        ar: {
            name: "متحف النوبة بأسوان",
            about: "متحف فريد يروي تاريخ وتراث إقليم النوبة العريق، ويعرض مراحل إنقاذ آثار النوبة إثر بناء السد العالي.",
            type: "أثري / تراث شعبي",
            owner: "وزارة السياحة والأثار المصرية",
            collectionData: [
                {
                    name: "الآثار النوبية القديمة",
                    description:
                        "تماثيل ولوحات تعود للممالك النوبية المتعاقبة ومكتشفات معبد أبو سمبل وفيلا.",
                    subCollection: [
                        "تمثال الملك ترهاقا",
                        "لوحات حجرية نوبية",
                        "فخار نوبي قديم",
                    ],
                },
                {
                    name: "التراث الشعبي النوبي",
                    description:
                        "يعكس عادات وتقاليد وأزياء وأدوات الحياة اليومية لأهل النوبة.",
                    subCollection: [
                        "الحلي النوبية التقليدية",
                        "الأدوات المنزلية",
                        "البيوت النوبية النموذجية",
                    ],
                },
            ],
            eventsAndExhibitions: [
                {
                    title: "معرض حملة إنقاذ آثار النوبة الدولية",
                    description:
                        "يوثق الدور التاريخي لمنظمة اليونسكو في نقل المعابد والمعالم الأثرية.",
                },
            ],
            keywords: [
                "النوبة",
                "أسوان",
                "آثار نوبية",
                "اليونسكو",
                "تراث شعبي",
            ],
        },
        en: {
            name: "Nubia Museum in Aswan",
            about: "A unique museum depicting the history and heritage of the ancient Nubian region, highlighting the rescue of Nubian monuments during the construction of the High Dam.",
            type: "Archaeological / Folk Heritage",
            owner: "Egyptian Ministry of Tourism and Antiquities",
            collectionData: [
                {
                    name: "Ancient Nubian Antiquities",
                    description:
                        "Statues and stelae dating back to successive Nubian kingdoms and discoveries from Abu Simbel.",
                    subCollection: [
                        "Statue of King Taharqa",
                        "Nubian Stone Stelae",
                        "Ancient Nubian Pottery",
                    ],
                },
                {
                    name: "Nubian Folk Heritage",
                    description:
                        "Reflects the customs, traditions, costumes, and daily life tools of the Nubian people.",
                    subCollection: [
                        "Traditional Nubian Jewelry",
                        "Household Tools",
                        "Nubian House Models",
                    ],
                },
            ],
            eventsAndExhibitions: [
                {
                    title: "International Nubian Monuments Rescue Campaign Exhibition",
                    description:
                        "Documents UNESCO's historical role in relocating temples and archaeological sites.",
                },
            ],
            keywords: [
                "Nubia",
                "Aswan",
                "Nubian Antiquities",
                "UNESCO",
                "Folk Heritage",
            ],
        },
        locationOnMap: [32.8899, 24.0883],
        openingDate: "1997-11-23",
        capacity: 2500,
        workTime: {
            open: { time: "09:00 AM" },
            close: { time: "09:00 PM" },
        },
        ticketsPrice: { egyptian: 40, else: 300 },
        pics: [
            "https://example.com/images/nubia-museum-1.jpg",
            "https://example.com/images/nubia-museum-2.jpg",
        ],
    },
];
export default async function Page() {
    let museums = [...sampleMuseum];

    // try {
    //     const res = await fetch(
    //         `${process.env.NEXT_PUBLIC_API_URL}/museum?count=10`,
    //         {
    //             // يمكنك إضافة cache إذا أردت: cache: 'no-store' أو next: { revalidate: 3600 }
    //         },
    //     );

    //     if (res.ok) {
    //         const data = await res.json();
    //         if (data.success) {
    //             museums = data.data; // تعديل المتغير الخارجي بدون const
    //         }
    //     }
    // } catch (e) {
    //     console.error("Error fetching museums:", e);
    // }

    return <MuseMapEgypt museums={museums} />;
}
