import TripDetailsPage from "@/components/trip-details-page";

const TRIP = {
    ar: {
        eyebrow: "رحلة تجمع بين عبق التاريخ وجمال الطبيعة ومتعة الاستكشاف",
        title: "رحلة القناطر الخيرية وقصر محمد علي باشا",
        subtitle:
            " يومان من الاستكشاف الثقافي والاستمتاع بالحدائق والتجارب الترفيهية في أجواء تجمع بين المعرفة والترفيه.",
        description:
            "انطلقوا معنا في رحلة مميزة لمدة يومين، تجمع بين سحر التاريخ وجمال الطبيعة ومتعة قضاء الوقت مع الأصدقاء. تبدأ رحلتنا بزيارة قصر محمد علي باشا بشبرا، حيث نتعرف على جانب مهم من تاريخ مصر وعمارتها المميزة، ثم نتوجه لتناول الغداء والاستمتاع ببقية اليوم، قبل التوجه إلى الفندق للاستراحة والاستعداد لمغامرات اليوم التالي.\n\nوفي اليوم الثاني، نواصل رحلتنا في أجواء القناطر الخيرية، حيث نزور متحف الري للتعرف على تاريخ الري وأهمية المياه في حياة المصريين، ثم نستمتع بجمال الحدائق والمساحات الخضراء في حديقتي عفلة والياسمين. وبعد جولة مليئة بالمشاهد الجميلة والتجارب المتنوعة، نتوقف لتناول وجبة الغداء في فطاطري القليوبي، ونختتم يومنا بأجواء مميزة في كوفي شوب ليالي، ثم تكون محطتنا الأخيرة سموزي برادايس للاستمتاع بالمشروبات المنعشة والحلويات.\n\nإنها رحلة تجمع بين الثقافة والترفيه والطبيعة، وتمنحنا فرصة لصنع ذكريات جميلة، واكتشاف أماكن جديدة، والاستمتاع بكل لحظة من لحظات الرحلة.",
    },
    en: {
        eyebrow: " A Journey Through History, Nature, and Discovery",
        title: " A Trip to Qanater El Khayreya and Muhammad Ali Pasha",
        subtitle:
            "Two days of cultural exploration, beautiful gardens, and enjoyable recreational experiences, combining learning and entertainment.",
        description:
            "Join us on a special two-day trip that combines the charm of history, the beauty of nature, and the joy of spending time with friends. Our journey begins with a visit to Muhammad Ali Pasha Palace in Shubra, where we explore an important part of Egypt’s history and distinctive architecture. We then enjoy lunch and spend the rest of the day before heading to the hotel to relax and prepare for the next day.\n\nOn the second day, we continue our journey in Qanater El Khayreya, visiting the Irrigation Museum to discover the history of irrigation and the importance of water in Egyptian life. We then enjoy the green spaces and natural beauty of Affla Garden and Al Yasmin Garden. After a day full of beautiful views and diverse experiences, we stop for lunch at Fatatry El Qalyouby, enjoy the evening atmosphere at Layali Coffee Shop, and finish our trip at Smoothie Paradise with refreshing drinks and delicious desserts.\n\nThis trip brings together culture, entertainment, and nature, offering us the opportunity to create wonderful memories, discover new places, and enjoy every moment of the journey.\n",
    },
    stops: [
        {
            id: "1793010632964",
            coords: [30.111508, 31.243635],
            mapURL: "https://www.google.com/maps/place/%D9%82%D8%B5%D8%B1+%D9%85%D8%AD%D9%85%D8%AF+%D8%B9%D9%84%D9%8A%E2%80%AD/@30.1114523,31.2441041,20.5z/data=!4m6!3m5!1s0x145841911cc1654f:0x1fbdb9c17918af11!8m2!3d30.1114958!4d31.243639!16s%2Fg%2F11nx1djwdj?hl=ar&entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
            ar: {
                name: "قصر محمد علي",
                governorate: "شبرا الخيمه,محافظه القليوبيه",
                category: "landmark",
                period: "العصر الحديث",
                short: "قصر تاريخي أثري شُيّد في عصر محمد علي باشا في القرن التاسع عشر الميلادي، ويتميز بطرازه المعماري الفريد وحدائقه الجميلة.",
                description:
                    "قصر محمد علي باشا بشبرا من القصور التاريخية المميزة في مصر، شُيّد في عهد محمد علي باشا خلال القرن التاسع عشر الميلادي، ليكون مقرًا للاستجمام واستقبال الضيوف. يتميز القصر بطرازه المعماري الذي يجمع بين التأثيرات الأوروبية والفنون الإسلامية، إلى جانب الزخارف الجميلة والحدائق والعناصر المائية التي تضفي عليه طابعًا خاصًا. ويُعد القصر شاهدًا على جانب مهم من تاريخ مصر الحديث، ويعكس تطور العمارة والحياة الملكية في عصر محمد علي باشا.",
                tip: "يُفضَّل زيارة قصر محمد علي باشا في الفترة الصباحية للاستمتاع بالجولة والتعرّف على تفاصيل القصر التاريخية والمعمارية. مواعيد الزيارة من الساعة 9 صباحًا حتى 5 مساءً، مع العلم أن شباك التذاكر يُغلق الساعة 4 عصرًا، لذلك يُفضَّل الوصول قبل موعد الإغلاق بوقت كافٍ.",
            },
            en: {
                name: "Muhammad Ali Palace",
                governorate: " Shubra El Kheima, Qalyubia Governorate",
                category: "landmark",
                period: "Modern Era (19th Century)",
                short: "A historic palace built during the era of Muhammad Ali Pasha in the 19th century. It is known for its distinctive architectural style and beautiful gardens.",
                description:
                    "Muhammad Ali Pasha Palace in Shubra is one of Egypt’s notable historic palaces. Built during the 19th century, it was designed as a place for relaxation and receiving guests. The palace combines European architectural influences with Islamic artistic elements, featuring elegant decorations, gardens, and water features. It reflects an important period in modern Egyptian history and showcases the architectural development of Muhammad Ali Pasha’s era.",
                tip: "It is recommended to visit the palace in the morning to enjoy the tour and explore its historical and architectural details. Visiting hours are from 9:00 AM to 5:00 PM, while ticket sales close at 4:00 PM. Visitors should arrive early enough to purchase tickets before the ticket office closes.",
            },
            images: [
                {
                    src: "https://lh3.googleusercontent.com/grass-cs/AABkmLetqAhEYywbcNPuGdsjOmi7Yn_AjMlgiXTy53QDAhfnQz3B04boOP7pNWvahbqhxkyrA_Dd9hyxrNRj7MtLTs1_uwDTMKZL3YjADlTqRGG920lKjILeTOAFQKNv7QBbDqCv2L6T=w408-h612-k-no",
                    alt: {
                        ar: "يظهر قصر محمد علي باشا بتصميم معماري مميز يجمع بين الطراز الأوروبي والزخارف الإسلامية، وتحيط به المساحات الخضراء والحدائق الجميلة، مما يمنحه مظهرًا تاريخيًا جذابًا يعكس روعة العمارة في عصر محمد علي باشا.",
                        en: "The palace features distinctive architecture that combines European design with Islamic decorative elements. Surrounded by green spaces and beautiful gardens, it reflects the elegance of architecture during the era of Muhammad Ali Pasha.",
                    },
                    _id: {
                        $oid: "6adf512b53b785a35dd520b8",
                    },
                },
            ],
            _id: {
                $oid: "6adf512b53b785a35dd520b7",
            },
        },
        {
            id: "1793012444161",
            coords: [30.112552, 31.242637],
            mapURL: "https://www.google.com/maps/place/Frango+5/@30.1115004,31.2485099,17z/data=!4m14!1m7!3m6!1s0x145841911cc1654f:0x1fbdb9c17918af11!2z2YLYtdixINmF2K3ZhdivINi52YTZig!8m2!3d30.1114958!4d31.243639!16s%2Fg%2F11nx1djwdj!3m5!1s0x145841004954b375:0x535ed60c03bf4d1a!8m2!3d30.112406!4d31.242706!16s%2Fg%2F11w86lpnlb?hl=ar&entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
            ar: {
                name: "مطعم فرانجو 5",
                governorate: "شبرا الخيمة، محافظة القليوبية.",
                category: "restaurant",
                period: " مطعم حديث",
                short: "مطعم وجبات سريعة في شبرا الخيمة، يشتهر بتقديم الدجاج المقلي ووجبات الدجاج",
                description:
                    "يُعد مطعم فرانجو 5 من مطاعم الوجبات السريعة الموجودة في شبرا الخيمة بمحافظة القليوبية، ويقدم وجبات تعتمد بشكل أساسي على الدجاج المقلي. ويُعد مناسبًا للتوقف خلال الرحلة لتناول الغداء والاستراحة قبل استكمال زيارة باقي الأماكن",
                tip: "يُفضَّل زيارة المطعم وقت الغداء، والتواصل معه مسبقًا للتأكد من الأسعار والوجبات المتاحة وإمكانية استقبال مجموعة كبيرة",
            },
            en: {
                name: "Frango 5",
                governorate: "Shubra El Kheima, Qalyubia Governorate.",
                category: "restaurant",
                period: " modern restaurant ",
                short: "Frango 5 is a fast-food restaurant in Shubra El Kheima, known for serving fried chicken and chicken meals.",
                description:
                    "Frango 5 is a fast-food restaurant located in Shubra El Kheima, Qalyubia Governorate. It mainly serves fried chicken meals and is a suitable stop during a trip for lunch and a short break before continuing to other destinations.",
                tip: "t is recommended to visit the restaurant around lunchtime and contact the restaurant in advance to confirm prices, available meals, and its ability to accommodate a large group.",
            },
            images: [
                {
                    src: "https://lh3.googleusercontent.com/grass-cs/AABkmLdoYTOo-vHropTlWFY-ulgJ7qTxT9wYvejBvXnYQVUvB4Yi5FKaLn4Av6GNWMnAeNAOTObElqz8qG0wP9ITUuPC0uoq_dqg1YNzyXUJkRdDbcl0fgOpZ9HJr1Zy-uqHUHOTM9al=w430-h240-k-no",
                    alt: {
                        ar: " يقدم وجبات الدجاج المقلي، ويمكن أن تُظهر الوجبات المقدمة أو واجهة المطعم.",
                        en: "A picture of a fast-food restaurant serving fried chicken meals, showing the food served or the restaurant's exterior.",
                    },
                    _id: {
                        $oid: "6adf512b53b785a35dd520ba",
                    },
                },
            ],
            _id: {
                $oid: "6adf512b53b785a35dd520b9",
            },
        },
        {
            id: "1793013442671",
            coords: [30.194199, 31.126513],
            mapURL: "https://www.google.com/maps/place/%D8%AD%D8%AF%D9%8A%D9%82%D8%A9+%D8%B9%D9%81%D9%84%D8%A9%E2%80%AD/@30.1920709,31.1448606,15.75z/data=!4m17!1m9!2m8!1z2K3Yr9mK2YLZhyDYp9mE2YLZhtin2LfYsSDYp9mE2K7Zitix2YrZhw!3m6!1z2K3Yr9mK2YLZhyDYp9mE2YLZhtin2LfYsSDYp9mE2K7Zitix2YrZhw!2z2K3Yr9mK2YLYqSDYtNio2LHYpyDYp9mE2K7ZitmF2Kkg2KfZhNi52KfZhdip!3s0x1458401ef6beefdd:0x924d2f851546efa7!4m2!1d31.2436038!2d30.1115824!3m6!1s0x14586900055672f3:0x3ee7813dd9daa46a!8m2!3d30.1939295!4d31.1265518!15sCijYrdiv2YrZgtmHINin2YTZgtmG2KfYt9ixINin2YTYrtmK2LHZitmHWioiKNit2K_ZitmC2Ycg2KfZhNmC2YbYp9i32LEg2KfZhNiu2YrYsdmK2YeSAQZnYXJkZW6aASNDaFpEU1VoTk1HOW5TMFZKUTBGblRVUkJkVzk2TFVsM0VBReABAPoBBAgAEE0!16s%2Fg%2F11vzcjj2mw?hl=ar&entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
            ar: {
                name: "حديقة عفلة",
                governorate: "القناطر الخيرية، محافظة القليوبية",
                category: "park",
                period: "ترجع نشأة حدائق القناطر الخيرية إلى القرن التاسع عشر الميلادي، في عهد محمد علي باشا وخلفائه، وتضم المنطقة أشجارًا معمرة ومعالم مرتبطة بتاريخها",
                short: "حديقة طبيعية في القناطر الخيرية، تتميز بالأشجار الكبيرة والمساحات الخضراء والإطلالات على نهر النيل",
                description:
                    "تُعد حديقة عفلة من الأماكن الطبيعية المعروفة في القناطر الخيرية بمحافظة القليوبية. تتميز بالمساحات الخضراء والأشجار المعمرة، وتوفر أجواء هادئة مناسبة للتنزه والاسترخاء والتقاط الصور التذكارية. كما ترتبط المنطقة بتاريخ حدائق القناطر الخيرية التي تطورت خلال القرن التاسع عشر، وتمنح الزوار فرصة للاستمتاع بالطبيعة والمناظر المطلة على النيل",
                tip: " يُفضَّل زيارة الحديقة في الصباح أو قبل الغروب للاستمتاع بالأجواء والمناظر الطبيعية، مع التأكد من مواعيد الدخول ورسوم التذاكر قبل الزيارة.",
            },
            en: {
                name: "Affla Garden",
                governorate: "Qanater El Khayreya, Qalyubia Governorate.",
                category: "park",
                period: "The gardens of Qanater El Khayreya date back to the 19th century, during the era of Muhammad Ali Pasha and his successors. The area contains mature trees and landmarks connected to its history.",
                short: "Affla Garden is a natural park in Qanater El Khayreya, known for its large trees, green spaces, and views of the Nile River.",
                description:
                    "Affla Garden is one of the well-known natural attractions in Qanater El Khayreya, Qalyubia Governorate. It features green spaces and mature trees, offering a peaceful atmosphere for walking, relaxing, and taking photographs. The area is also connected to the history of the Qanater El Khayreya gardens, which developed during the 19th century, allowing visitors to enjoy nature and scenic views of the Nile.",
                tip: "It is recommended to visit the garden in the morning or before sunset to enjoy the scenery and pleasant atmosphere. Visitors should confirm opening hours and ticket prices before their visit.",
            },
            images: [
                {
                    src: "https://lh3.googleusercontent.com/grass-cs/AABkmLdw0x-utfRaWQb9-3VjZRVruIfvCrEL_r-o4O4pT3oKpPmbHCJytCabrDf-aQ1oWSDWVvJaBxbRL9QyW_4BwCcWkGRyF_bbIO4HfNNC93F3gH6I_b62XBej_cndM5nvF1bKl2CwfPkTSdig=w408-h544-k-no",
                    alt: {
                        ar: "تظهر الحديقة بمساحاتها الخضراء وأشجارها الكبيرة، مع مناظر طبيعية جميلة وأماكن مناسبة للتمشية والتقاط الصور التذكارية",
                        en: "The garden features green spaces and large trees, with beautiful natural scenery and suitable areas for walking and taking memorable photographs.",
                    },
                    _id: {
                        $oid: "6adf512b53b785a35dd520bc",
                    },
                },
            ],
            _id: {
                $oid: "6adf512b53b785a35dd520bb",
            },
        },
        {
            id: "1793014473825",
            coords: [30.104513, 31.245778],
            mapURL: "https://www.google.com/maps/place/%D9%83%D9%88%D9%81%D9%89+%D8%B4%D9%88%D8%A8+%D9%84%D9%8A%D8%A7%D9%84%D9%89%E2%80%AD/@30.1051093,31.262109,14.75z/data=!4m16!1m8!2m7!1z2YPYp9mB2YrZh9in2Ko!3m5!2z2YLYtdixINmF2K3ZhdivINi52YTZig!3s0x145841911cc1654f:0x1fbdb9c17918af11!4m2!1d31.243639!2d30.1114958!3m6!1s0x14584152c2309e55:0x3cc3e00ed61261f5!8m2!3d30.104163!4d31.2457402!15sCg7Zg9in2YHZitmH2KfYqpIBC2NvZmZlZV9zaG9w4AEA!16s%2Fg%2F11r4cbbvkc?hl=ar&entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
            ar: {
                name: "كوفى شوب ليالى",
                governorate: "القناطر الخيرية، محافظة القليوبية",
                category: "cafe",
                period: "العصر الحديث؛ مكان تجاري معاصر، وليس موقعًا تاريخيًا أو أثريًا",
                short: "كوفي شوب مخصص لتقديم المشروبات وتوفير مكان للجلوس والاستراحة خلال زيارة القناطر الخيرية",
                description:
                    "يُعد كوفي شوب ليالي محطة للاستراحة خلال الرحلة إلى القناطر الخيرية، حيث يمكن للزوار الجلوس معًا وتناول المشروبات بعد زيارة الأماكن السياحية والحدائق، وقضاء بعض الوقت في أجواء مناسبة للتجمعات والراحة قبل استكمال البرنامج",
                tip: "يُفضَّل زيارة كوفي شوب ليالي في الفترة المسائية للاستمتاع بالأجواء الليلية وقضاء وقت ممتع مع الأصدقاء، حيث يظل مفتوحًا حتى الساعة الثانية صباحًا",
            },
            en: {
                name: "Layali Coffee Shop",
                governorate: "Qanater El Khayreya, Qalyubia Governorate.",
                category: "cafe",
                period: "Modern Era; a contemporary commercial establishment, not a historical or archaeological site.",
                short: "Layali Coffee Shop is a place to enjoy beverages and relax during a visit to Qanater El Khayreya.",
                description:
                    "Layali Coffee Shop can serve as a relaxing stop during a trip to Qanater El Khayreya. Visitors can sit together, enjoy beverages after exploring tourist attractions and gardens, and spend some time relaxing before continuing the trip itinerary.",
                tip: "It is recommended to visit Layali Coffee Shop in the evening to enjoy the nighttime atmosphere and spend a pleasant time with friends. The coffee shop stays open until 2:00 AM.",
            },
            images: [
                {
                    src: "https://lh3.googleusercontent.com/grass-cs/AABkmLdH-HjRtk7UT-Nzc__8pmJG84QkF3lYJ_DSqBq-QdyJ7U2fi67lrRExarjLnIT6nGlYI-mLW7CRveWKlYNzh1Xt8BetNoUqFsEot3aUy4lnW2Dv9LMkrM8QUVrUGCZf0r5bO4k=w408-h306-k-no",
                    alt: {
                        ar: "صورة لكوفي شوب يضم أماكن للجلوس وتناول المشروبات، ويوفر مساحة للاسترخاء والتجمع مع الأصدقاء خلال الرحلة.",
                        en: "A coffee shop with seating areas for enjoying beverages and relaxing with friends during a trip.",
                    },
                    _id: {
                        $oid: "6adf512b53b785a35dd520be",
                    },
                },
            ],
            _id: {
                $oid: "6adf512b53b785a35dd520bd",
            },
        },
        {
            id: "1793015967474",
            coords: [30.113858, 31.242194],
            mapURL: "https://www.google.com/maps/place/Nile+Transport+Hotel/@30.1138336,31.244582,17z/data=!3m1!4b1!4m9!3m8!1s0x1458401ee8c16b01:0x33227b4864109a6e!5m2!4m1!1i2!8m2!3d30.113829!4d31.2420071!16s%2Fg%2F11t437k66n?hl=ar&entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
            ar: {
                name: "فندق نايل ترانسبورت",
                governorate: "شبرا الخيمة، محافظة القليوبية، مصر.",
                category: "hotel",
                period: "العصر الحديث؛ منشأة فندقية معاصرة وليست موقعًا تاريخيًا أو أثريًا",
                short: "فندق يقع على كورنيش النيل بشبرا الخيمة، ويتميز بإطلالته على النيل وتوفير خدمات الإقامة والاستراحة للزوار",
                description:
                    "يقع فندق نايل ترانسبورت على كورنيش النيل بمنطقة شبرا الخيمة في محافظة القليوبية، أمام قصر محمد علي باشا. يتميز بموقعه المطل على النيل، ويوفر غرفًا للإقامة، ومطعمًا، وحديقة، ومسبحًا خارجيًا، إلى جانب بعض الخدمات التي تساعد الزوار على الاسترخاء والاستمتاع بإقامتهم. ويُعد مكانًا مناسبًا للمبيت خلال الرحلة والاستراحة قبل استكمال البرنامج السياحي في اليوم التالي",
                tip: "يُفضَّل الحجز مسبقًا، والتأكد من أسعار الغرف وتوافرها، والخدمات المتاحة للمجموعة، وموعد تسجيل الدخول والخروج قبل موعد الرحلة.",
            },
            en: {
                name: "Nile Transport Hotel",
                governorate: "Shubra El Kheima, Qalyubia Governorate, Egypt.",
                category: "hotel",
                period: "Modern Era; a contemporary hotel establishment, not a historical or archaeological site.",
                short: "Nile Transport Hotel is located on the Nile Corniche in Shubra El Kheima. It is known for its Nile views and accommodation services.",
                description:
                    "Nile Transport Hotel is located on the Nile Corniche in Shubra El Kheima, Qalyubia Governorate, opposite Muhammad Ali Pasha Palace. The hotel offers Nile views, accommodation rooms, a restaurant, a garden, an outdoor swimming pool, and other facilities for guests. It can serve as a place to stay overnight during a trip and relax before continuing the sightseeing program the following day.",
                tip: "It is recommended to book in advance and confirm room rates, availability, group accommodation arrangements, and check-in and check-out times before the trip.",
            },
            images: [
                {
                    src: "https://lh3.googleusercontent.com/grass-cs/AABkmLdPYyeJeIz2QtVj6BWBMsEWfmaekOEfx2TAqz8Q_iWmMIpfvP4-CNzXt5rHxesKLJJTSuMNbkt9ape6MmZYXn84mxBedcGX2CVm0V1B9fxPeCH_Uzf-8hEAOfTnHjAKJlyjW0Hv1cbFT0kE=w408-h268-k-no",
                    alt: {
                        ar: "يظهر الفندق بإطلالة على نهر النيل، مع غرف للإقامة وشرفات تطل على النهر، ومساحات مخصصة للاسترخاء والاستمتاع بالمناظر الطبيعية.",
                        en: "The hotel overlooks the Nile River and features accommodation rooms, balconies with river views, and spaces for relaxation and enjoying the surrounding scenery.",
                    },
                    _id: {
                        $oid: "6adf512b53b785a35dd520c0",
                    },
                },
            ],
            _id: {
                $oid: "6adf512b53b785a35dd520bf",
            },
        },
        {
            id: "1793016736666",
            coords: [30.192147, 31.11633],
            mapURL: "https://www.google.com/maps/place/%D9%85%D8%AA%D8%AD%D9%81+%D8%A7%D9%84%D8%B1%D9%8A%E2%80%AD/@30.1902334,31.1189325,16.75z/data=!4m12!1m5!3m4!2zMzDCsDExJzMzLjQiTiAzMcKwMDYnNTkuNSJF!8m2!3d30.192621!4d31.116529!3m5!1s0x145868f9ab43e2a3:0xa177dd7e585f3719!8m2!3d30.192136!4d31.1163282!16s%2Fg%2F1z264lrv5?hl=ar&entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
            ar: {
                name: "متحف الري",
                governorate: "القناطر الخيرية، محافظة القليوبية، مصر.",
                category: "museum",
                period: "تعود بدايات المتحف إلى حوالي عام 1878م، في العصر الحديث، ويعرض تاريخ الري في مصر عبر عصور مختلفة، من العصر الفرعوني حتى العصر الحديث.",
                short: "متحف تعليمي يعرض تاريخ الري في مصر وتطور وسائل إدارة المياه، ويضم نماذج ومجسمات توضح مشروعات الري والمنشآت المائية",
                description:
                    "يُعد متحف الري بالقناطر الخيرية من الأماكن الثقافية والتعليمية المهمة التي توضح تطور أنظمة الري وإدارة الموارد المائية في مصر. يضم المتحف نماذج ومجسمات هندسية وأجهزة ومقتنيات مرتبطة بمشروعات الري، تساعد الزوار على فهم طرق رفع المياه وتوزيعها وأهمية نهر النيل في الزراعة والتنمية. وتمنح زيارته فرصة للتعرف على تاريخ الهندسة المائية المصرية بأسلوب يجمع بين المعرفة والمشاهدة.",
                tip: "يُفضَّل زيارة المتحف في الفترة الصباحية لتخصيص وقت كافٍ لمشاهدة المعروضات والتعرف على تاريخ الري في مصر. ويُفضَّل الاتصال بالمتحف قبل الرحلة للتأكد من مواعيد الزيارة ورسوم الدخول، خاصةً عند تنظيم زيارة جماعية",
            },
            en: {
                name: "Irrigation Museum",
                governorate:
                    "Qanater El Khayreya, Qalyubia Governorate, Egypt.",
                category: "museum",
                period: "The museum dates back to around 1878, during the Modern Era. It presents the history of irrigation in Egypt from the Pharaonic period to the modern era.",
                short: "An educational museum showcasing the history of irrigation in Egypt and the development of water management systems through models and exhibits.",
                description:
                    "The Irrigation Museum in Qanater El Khayreya is an important cultural and educational destination that illustrates the development of irrigation systems and water resource management in Egypt. It features engineering models, scientific instruments, and exhibits related to irrigation projects. These displays help visitors understand traditional water-lifting methods, water distribution systems, and the importance of the Nile River in agriculture and development. The museum offers an opportunity to explore the history of Egyptian hydraulic engineering through educational exhibits.",
                tip: "It is recommended to visit the museum in the morning to allow enough time to explore the exhibits and learn about the history of irrigation in Egypt. Visitors should contact the museum before their trip to confirm opening hours and ticket prices, especially for group visits.",
            },
            images: [
                {
                    src: "https://lh3.googleusercontent.com/grass-cs/AABkmLdJEeaJ8KY2O08iHw4grkxqgCyKcDAC06PwiPwlk9Qv0qWQnvLvyTt6NZmUNgAJE9dH_pycEQClHFwXyxZdjKEu54Mrs8G8GHzOnwN0VAPhLslorLQ94YAZGQuRZHg0zdiO6zLV-NU1eKIe=w426-h240-k-no",
                    alt: {
                        ar: "تُظهر الصور نماذج ومجسمات توضح تطور أنظمة الري والمنشآت المائية في مصر، إلى جانب المعروضات التي تعكس تاريخ إدارة المياه وأهميتها في الزراعة",
                        en: "The images show models illustrating the development of irrigation systems and water structures in Egypt, along with exhibits reflecting the history of water management and its importance in agriculture.",
                    },
                    _id: {
                        $oid: "6adf512b53b785a35dd520c2",
                    },
                },
            ],
            _id: {
                $oid: "6adf512b53b785a35dd520c1",
            },
        },
        {
            id: "1793016737098",
            coords: [30.18822, 31.121563],
            mapURL: "https://www.google.com/maps/place/%D8%AD%D8%AF%D9%8A%D9%82%D8%A9+%D8%A7%D9%84%D9%8A%D8%A7%D8%B3%D9%85%D9%8A%D9%86%E2%80%AD/@30.1926089,31.1221754,14.75z/data=!4m6!3m5!1s0x145869791593f11f:0xfedccda7b9166cf1!8m2!3d30.1877589!4d31.1215455!16s%2Fg%2F11jt3k8jv6?hl=ar&entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
            ar: {
                name: "حديقة الياسمين ",
                governorate: "القناطر الخيرية، محافظة القليوبية، مصر",
                category: "park",
                period: "العصر الحديث؛ تم تطوير الحديقة وافتتاحها في بداية عام 2022، وهي ليست موقعًا أثريًا مستقلًا",
                short: "حديقة عامة بالقناطر الخيرية، تتميز بالمساحات الخضراء وأحواض الزهور والنافورة والشلال الصناعي، وتوفر مكانًا مناسبًا للتنزه والتصوير",
                description:
                    "تُعد حديقة الياسمين من الحدائق المميزة بمدينة القناطر الخيرية بمحافظة القليوبية، وتمتد على مساحة واسعة تضم مسطحات خضراء وأشجارًا متنوعة ونخيلًا وأحواضًا للزهور. كما تضم شلالًا صناعيًا ونافورة ومشايات ومقاعد للجلوس، إلى جانب أماكن مخصصة للتصوير ومنطقة لألعاب الأطفال. وتتميز بموقعها بالقرب من كورنيش الرياح المنوفي، مما يجعلها وجهة مناسبة للاستمتاع بالطبيعة وقضاء وقت ممتع مع الأصدقاء",
                tip: "يُفضَّل زيارة الحديقة في الصباح أو قبل الغروب للاستمتاع بالمساحات الخضراء والتقاط الصور",
            },
            en: {
                name: "Al Yasmin Garden",
                governorate:
                    "Qanater El Khayreya, Qalyubia Governorate, Egypt.",
                category: "park",
                period: "Modern Era; the garden was developed and opened in early 2022. It is not an independent archaeological site.",
                short: "Al Yasmin Garden is a public park in Qanater El Khayreya, featuring green spaces, flower beds, a fountain, and an artificial waterfall. It is suitable for walking and photography.",
                description:
                    "Al Yasmin Garden is one of the notable gardens in Qanater El Khayreya, Qalyubia Governorate. It covers a large area with green lawns, various trees, palm trees, and flower beds. The garden also features an artificial waterfall, a fountain, walking paths, seating areas, photography spots, and a children's play area. Located near the El Rayah El Menoufi Corniche, it offers visitors a pleasant place to enjoy nature and spend time with friends.",
                tip: "It is recommended to visit the garden in the morning or before sunset to enjoy the green spaces and take photographs.",
            },
            images: [
                {
                    src: "https://lh3.googleusercontent.com/grass-cs/AABkmLcflqfHKKpGoZYB9omZLnkndHRiXL5kJr7FKYkMfL_hmsPCRfJCc_hctyqrXiQltIRF31OwnjTQGIQ6eLlWmK_zQIRel2AWJAh86LUtPpzQKXkFj83R6MghrU8gIr9iRIsXTFwNoKEFy0iy=w426-h240-k-no",
                    alt: {
                        ar: "تظهر الحديقة بمساحاتها الخضراء وأحواض الزهور والمشايات، إلى جانب الشلال الصناعي والنافورة وأماكن الجلوس، مما يمنحها مظهرًا طبيعيًا جذابًا.",
                        en: "The garden features green spaces, flower beds, walking paths, an artificial waterfall, a fountain, and seating areas, creating an attractive natural setting for visitors.",
                    },
                    _id: {
                        $oid: "6adf512b53b785a35dd520c4",
                    },
                },
            ],
            _id: {
                $oid: "6adf512b53b785a35dd520c3",
            },
        },
        {
            id: "1793016737675",
            coords: [30.192232578932124, 31.133222105863894],
            mapURL: "https://www.google.com/maps/place/%D9%81%D8%B7%D8%A7%D8%B7%D8%B1%D9%8A+%D8%A7%D9%84%D9%82%D9%84%D9%8A%D9%88%D8%A8%D9%8A%E2%80%AD/@30.1921468,31.1353035,18.5z/data=!4m10!1m2!2m1!1z2YXYt9in2LnZhQ!3m6!1s0x145869044f953973:0xf3ec2553e478421e!8m2!3d30.1921244!4d31.1332189!15sCgrZhdi32KfYudmFWgwiCtmF2LfYp9i52YWSARBwaXp6YV9yZXN0YXVyYW50mgFEQ2k5RFFVbFJRVU52WkVOb2RIbGpSamx2VDI1WmRGZEZaRU5QVkVKdlQwZFNabU51VWs5WmJVWnFVa1V4V0Zrd1JSQULgAQD6AQQIABAT!16s%2Fg%2F11cs3vd03r?hl=ar&entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
            ar: {
                name: "فطاطري القليوبي",
                governorate: "القناطر الخيرية، محافظة القليوبية، مصر",
                category: "other",
                period: " العصر الحديث؛ منشأة تجارية معاصرة، وليست موقعًا تاريخيًا أو أثريًا",
                short: "مطعم في القناطر الخيرية يقدم مجموعة متنوعة من الفطائر الشرقية الحلوة والحادقة، بالإضافة إلى البيتزا والكريب",
                description:
                    "يُعد فطاطري القليوبي من المطاعم الموجودة في القناطر الخيرية بمحافظة القليوبية، ويقدم مجموعة متنوعة من الفطائر الشرقية بحشوات مختلفة، سواء الحلوة أو الحادقة، إلى جانب البيتزا والكريب. ويُعد خيارًا مناسبًا لتناول وجبة خلال الرحلة، خاصةً بعد زيارة متحف الري والحدائق، كما يقع فرعه بالقناطر على كورنيش النيل بالقرب من متجر باتا، وفقًا للأدلة المنشورة.",
                tip: "يُفضَّل زيارة مطعم فطاطري القليوبي في وقت الغداء للاستمتاع بتناول وجبة لذيذة خلال الرحلة، مع إمكانية اختيار أنواع مختلفة من الفطائر الحلوة والحادقة. ويُنصح بالتواصل مع المطعم مسبقًا للتأكد من الأسعار وتجهيز الطلبات، خاصةً في حالة زيارة مجموعة من الأصدقاء.",
            },
            en: {
                name: "Fatatry El Qalyouby",
                governorate:
                    "Restaurant specializing in traditional Egyptian pies, pizza, and crepes.",
                category: "other",
                period: "Modern Era; a contemporary commercial establishment, not a historical or archaeological site.",
                short: "Fatatry El Qalyouby is a restaurant in Qanater El Khayreya serving a variety of sweet and savory Egyptian pies, pizza, and crepes.",
                description:
                    "Fatatry El Qalyouby is a restaurant located in Qanater El Khayreya, Qalyubia Governorate. It offers a variety of traditional Egyptian pies with different sweet and savory fillings, along with pizza and crepes. It is a suitable option for having a meal during the trip, especially after visiting the Irrigation Museum and local gardens. The Qanater branch is listed on the Nile Corniche, near the Bata store.",
                tip: "It is recommended to visit Fatatry El Qalyouby at lunchtime to enjoy a delicious meal during the trip. Visitors can choose from a variety of sweet and savory Egyptian pies. It is also advisable to contact the restaurant in advance to confirm prices and arrange orders, especially for a group visit.",
            },
            images: [
                {
                    src: "https://lh3.googleusercontent.com/grass-cs/AABkmLdcnSh16anBQsQ0dT2w579D9bjS5cavvhWuCQfuqU0CrogPvQK-kHL4KtSPIy2-yyatX3SxLwtOHeCp5fWgqhju0Ygwreq0MuEXID08Yy-I2Rbq1vDC1QxRRXZRYr97MafB_QIr=w408-h272-k-no",
                    alt: {
                        ar: "تُظهر الصورة مجموعة من الفطائر الشرقية المحشوة بحشوات متنوعة، إلى جانب البيتزا والكريب، وهي من الأصناف التي يقدمها المطعم",
                        en: "The image shows a selection of traditional Egyptian pies with different fillings, along with pizza and crepes, which are among the restaurant's offerings.",
                    },
                    _id: {
                        $oid: "6adf512b53b785a35dd520c6",
                    },
                },
            ],
            _id: {
                $oid: "6adf512b53b785a35dd520c5",
            },
        },
        {
            id: "1793016738291",
            coords: [30.191847, 31.133437],
            mapURL: "https://www.google.com/maps/place/%D8%B3%D9%85%D9%88%D8%B2%D9%8A+%D8%A8%D8%B1%D8%A7%D8%AF%D8%A7%D9%8A%D8%B3%E2%80%AD/@30.1921468,31.1353035,18.5z/data=!4m9!1m2!2m1!1z2YXYt9in2LnZhQ!3m5!1s0x145869001b410e51:0x20441429f91d3b09!8m2!3d30.1918271!4d31.1334163!16s%2Fg%2F11yjzjcysb?hl=ar&entry=ttu&g_ep=EgoyMDI2MTAyMC4wIKXMDSoASAFQAw%3D%3D",
            ar: {
                name: "سموزي برادايس",
                governorate: "القناطر الخيرية، محافظة القليوبية",
                category: "cafe",
                period: "العصر الحديث؛ فهو مكان تجاري ترفيهي معاصر وليس موقعًا أثريًا أو تاريخيًا",
                short: "يُعد سموزي برادايس مكانًا مناسبًا للاستمتاع بالسموذي والعصائر الطازجة والمشروبات المتنوعة، إلى جانب الحلويات مثل البان كيك.",
                description:
                    "يُعد سموزي برادايس من الأماكن التي يمكن زيارتها في نهاية الرحلة للاستمتاع بالمشروبات المنعشة والحلويات المتنوعة. يقدم المكان مجموعة من نكهات السموذي والعصائر الطازجة، بالإضافة إلى الميلك شيك والقهوة الساخنة والباردة والبان كيك، مما يجعله محطة مناسبة للاسترخاء وقضاء وقت ممتع مع الأصدقاء بعد يوم مليء بالزيارات السياحية.",
                tip: "يُفضَّل زيارة سموزي برادايس في نهاية الرحلة للحصول على مشروب منعش أو تناول حلوى خفيفة، والاستمتاع بوقت هادئ مع الأصدقاء. ويُنصح بالاتفاق مسبقًا على الطلبات والميزانية إذا كانت الزيارة ضمن مجموعة",
            },
            en: {
                name: "Smoothie Paradise.",
                governorate:
                    "Café specializing in smoothies, fresh juices, beverages, and desserts.",
                category: "cafe",
                period: "Modern Era; it is a contemporary commercial and recreational establishment, not a historical or archaeological site.",
                short: "Smoothie Paradise is a suitable place to enjoy smoothies, fresh juices, a variety of beverages, and desserts such as pancakes.",
                description:
                    "Smoothie Paradise is a place to visit at the end of the trip to enjoy refreshing drinks and a variety of desserts. Its menu includes smoothies, fresh juices, milkshakes, hot and cold coffee, and pancakes. It provides a suitable stop to relax and spend enjoyable time with friends after a day of sightseeing.",
                tip: "It is recommended to visit Smoothie Paradise at the end of the trip to enjoy a refreshing drink or a light dessert with friends. For group visits, it is advisable to agree on orders and budget in advance.",
            },
            images: [
                {
                    src: "https://lh3.googleusercontent.com/grass-cs/AABkmLeBjJCOj0D5MNwvbLHPfcLY-3ZmMfW1DzzT7nHVeK5zL9dXi1QqH6KssKT_9rR6XIaiho8vjnUj3YxAEUOLobqLPfjNoUZbm5HMsYReO7nrva5K_H5zmrVSZTKc_9l6dqOFSf4VWgMB_DVe=w408-h510-k-no",
                    alt: {
                        ar: "تُظهر الصورة مجموعة متنوعة من المشروبات الملونة، مثل السموذي والعصائر الطازجة، إلى جانب الحلويات مثل البان كيك، بما يعكس تنوع المنتجات التي يقدمها المكان",
                        en: "The image shows a variety of colorful drinks, including smoothies and fresh juices, alongside desserts such as pancakes, reflecting the variety of products offered by the café.",
                    },
                    _id: {
                        $oid: "6adf512b53b785a35dd520c8",
                    },
                },
            ],
            _id: {
                $oid: "6adf512b53b785a35dd520c7",
            },
        },
    ],
    createdAt: {
        $date: "2026-10-26T13:10:03.022Z",
    },
    updatedAt: {
        $date: "2026-10-26T13:10:03.022Z",
    },
    __v: 0,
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
                arEnTrip={TRIP}
                routeLatlngs={routeLatlngs}
                legs={legs}
            />
        );
    } catch (error) {
        console.error("Failed to fetch route legs:", error);
        const fallbackLatlngs = TRIP.stops.map(s => s.coords);
        return (
            <TripDetailsPage
                arEnTrip={TRIP}
                routeLatlngs={fallbackLatlngs}
                legs={[]}
            />
        );
    }
}
