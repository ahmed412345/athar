/* Content for «الحيوانات في بيئة العمل بالعالم القديم» — based on the activity model by
   Assoc. Prof. Mohamed Gamal Rashed (inspired by The Met lesson «Ancient Animals at Work»). */

import type { MeLocale } from "@/components/museum-education/lib/i18n";

export type Kind = "camel" | "ox" | "donkey" | "horse" | "sheep";

export type WorkAnimal = {
  id: Kind;
  name: string;
  job: string;
  jobShort: string;
  body: string;
  evidence: string;
  why: string;
  habitats: Habitat[];
};

export type Habitat = "desert" | "rural" | "city" | "coast";

export const WORK_ANIMALS: WorkAnimal[] = [
  {
    id: "ox",
    name: "الثور",
    job: "حرث الأرض وجرّ المحراث",
    jobShort: "الحرث",
    body: "يجر المحراث في حقول وادي النيل، ويدرس السنابل بعد الحصاد. صوّره الفنان المصري على جدران المقابر وهو يعمل مع الفلاح.",
    evidence: "مناظر الحرث في مقابر طيبة، مثل مقبرة سننجم في دير المدينة.",
    why: "قوي وصبور، يتحمل العمل الطويل في الطين.",
    habitats: ["rural"],
  },
  {
    id: "donkey",
    name: "الحمار",
    job: "نقل المحاصيل والأمتعة",
    jobShort: "النقل القريب",
    body: "رفيق الفلاح والتاجر في المسافات القصيرة، يحمل أكياس الحبوب إلى المخازن والأسواق، وكان وسيلة الانتقال الأشهر عند عامة الناس.",
    evidence: "مناظر الحصاد ونقل الغلال في المقابر المصرية القديمة.",
    why: "صغير الحجم، قليل الأكل، وثابت الخطى في الطرق الضيقة.",
    habitats: ["rural", "city"],
  },
  {
    id: "horse",
    name: "الحصان",
    job: "جرّ العربات الحربية والصيد",
    jobShort: "الحرب والصيد",
    body: "جرّ العربات الحربية الخفيفة في جيوش مصر وآشور، ورافق الملوك في رحلات الصيد، فارتبط بالقوة والمكانة.",
    evidence: "نقوش الصيد الآشورية في قصور نينوى، ومناظر المعارك المصرية.",
    why: "سريع ورشيق، ويمكن تدريبه على الطاعة.",
    habitats: ["city", "rural"],
  },
  {
    id: "sheep",
    name: "الخروف",
    job: "الصوف واللبن واللحم",
    jobShort: "الغذاء والكساء",
    body: "يرعاه الراعي في المراعي، ويقدم الصوف للملابس واللبن واللحم للغذاء. ومن أشهر المقتنيات تمثال الراعي الصالح الذي يحمل خروفًا على كتفيه.",
    evidence: "تماثيل الرعاة في العصرين الروماني والقبطي.",
    why: "يعيش في قطعان كبيرة، ويتغذى على الأعشاب.",
    habitats: ["rural", "coast"],
  },
  {
    id: "camel",
    name: "الجمل",
    job: "نقل البضائع في القوافل",
    jobShort: "التجارة البعيدة",
    body: "سفينة الصحراء: يحمل البضائع لمسافات طويلة بين موانئ البحر الأحمر ووادي النيل. انتشر استخدامه في مصر انتشارًا كبيرًا في العصرين البطلمي والروماني.",
    evidence: "تماثيل الجمال الفخارية وأوراق البردي التي تذكر قوافل الجمال.",
    why: "يتحمل العطش والحر، ويسير على الرمال بخفافه العريضة.",
    habitats: ["desert"],
  },
];

export const HABITATS: { id: Habitat; name: string; climate: string; color: string }[] = [
  { id: "desert", name: "الصحراء", climate: "حارة وجافة، رمال ورياح وقليل من الماء", color: "#C5A06A" },
  { id: "rural", name: "الريف ووادي النيل", climate: "أرض زراعية خصبة على ضفاف النهر", color: "#3d8a5a" },
  { id: "city", name: "المدينة", climate: "أسواق وقصور وطرق مزدحمة", color: "#AAA9A3" },
  { id: "coast", name: "الساحل", climate: "معتدل ورطب، ومراعٍ قرب البحر", color: "#16A6A0" },
];

/* ---------- Chapter 2: the object ---------- */
export const OBJECT = {
  title: "تمثال فخاري لجمل يحمل جرار النقل",
  date: "أواخر القرن الثاني – أوائل القرن الثالث الميلادي",
  period: "العصر الروماني (منتصف العصر الإمبراطوري)",
  culture: "روماني، مصر",
  material: "الطين المحروق (تيراكوتا)",
  height: "11.8 سم",
  museum: "متحف المتروبوليتان للفن، نيويورك",
  number: "89.2.2093",
};

export type LookSpot = { id: string; title: string; q: string; a: string };

// «Questions for Viewing» from the lesson, attached to parts of the 3D figurine.
export const LOOK_SPOTS: LookSpot[] = [
  { id: "head", title: "الرأس والعينان", q: "صف رأس الحيوان. ماذا تلاحظ في عينيه؟", a: "رأس مرفوع وعينان بارزتان تنظران بعيدًا، وكأنه يراقب الطريق الطويل أمامه في الصحراء." },
  { id: "neck", title: "الرقبة والطوق", q: "ماذا يلتف حول رقبته؟ وماذا يدل عليه؟", a: "خطوط بارزة تمثل حبالًا أو طوقًا، دليل على أنه حيوان مستأنس يقوده إنسان، وليس حيوانًا بريًا." },
  { id: "amphorae", title: "الجرار الأربع", q: "ماذا يحمل على ظهره؟ وماذا تستنتج عن عمله؟", a: "أربع جرار نقل (أمفورات) مربوطة على ظهره، فهو جمل تجارة ينقل السوائل مثل النبيذ وزيت الزيتون." },
  { id: "legs", title: "الأرجل", q: "كيف صوّر الفنان أرجله؟", a: "أرجل قوية متينة تقف بثبات، يبرز بها الفنان قدرة الجمل على حمل الأثقال والسير طويلًا." },
  { id: "size", title: "الحجم والمادة", q: "تخيل حجم التمثال الحقيقي. لماذا صُنع صغيرًا من الطين؟", a: "ارتفاعه 11.8 سم فقط، صُنع من الفخار الرخيص فكان في متناول الناس، ربما كلعبة أو تذكار أو قربان." },
];

export type Good = { id: string; name: string; kg: number; from: string };

export const GOODS: Good[] = [
  { id: "wine", name: "جرة نبيذ", kg: 40, from: "حوض البحر المتوسط" },
  { id: "oil", name: "جرة زيت زيتون", kg: 45, from: "حوض البحر المتوسط" },
  { id: "pepper", name: "كيس فلفل", kg: 30, from: "الهند" },
  { id: "incense", name: "صندوق بخور", kg: 25, from: "جنوب الجزيرة العربية" },
  { id: "grain", name: "كيس قمح", kg: 50, from: "وادي النيل" },
  { id: "glass", name: "صندوق زجاج", kg: 20, from: "الإسكندرية" },
];

export const CAMEL_LIMIT = 180; // kg — a heavy pack load for a long journey (see sources in the page)

export const ROUTE = [
  { id: "berenike", name: "برنيكي", note: "ميناء على البحر الأحمر تصل إليه السفن من الهند وبلاد العرب.", x: 330, y: 330 },
  { id: "desert", name: "محطات الصحراء", note: "آبار ومحطات حراسة على الطريق، تستريح عندها القافلة وتشرب.", x: 250, y: 260 },
  { id: "coptos", name: "قفط", note: "بوابة الصحراء على النيل، تُحصى فيها البضائع وتُدفع الضرائب.", x: 170, y: 220 },
  { id: "nile", name: "النيل", note: "تُنقل البضائع في المراكب شمالًا مع تيار النهر.", x: 150, y: 130 },
  { id: "alex", name: "الإسكندرية", note: "أكبر موانئ البحر المتوسط، ومنها تبحر البضائع إلى روما.", x: 120, y: 40 },
];

export const ADAPTATIONS = [
  { id: "hump", title: "السنام", body: "مخزن دهون وليس ماء! يستخدم الجمل هذه الدهون طاقةً عندما يقل الطعام، فيصغر السنام ويميل." },
  { id: "drink", title: "الشرب السريع", body: "بعد عطش طويل يشرب أكثر من 100 لتر خلال دقائق قليلة، ويتحمل حتى الماء المالح." },
  { id: "feet", title: "الخف العريض", body: "قدم عريضة لينة تتوزع عليها ثقل الجسم فلا تغوص في الرمال." },
  { id: "eyes", title: "الرموش والجفون", body: "رموش طويلة كثيفة تحمي العينين من الرمال أثناء العواصف." },
  { id: "nose", title: "الأنف", body: "يستطيع إغلاق فتحتي أنفه ليمنع دخول الرمال." },
];

export const WORDS = [
  { w: "جمل", m: "ذكر الإبل" },
  { w: "ناقة", m: "أنثى الإبل" },
  { w: "بعير", m: "الواحد من الإبل ذكرًا كان أو أنثى" },
  { w: "إبل", m: "اسم للجماعة من الجمال" },
  { w: "قافلة", m: "جماعة المسافرين بجمالهم وبضائعهم" },
  { w: "كثبان", m: "تلال الرمال التي تصنعها الرياح" },
];

export const NAMES = {
  male: ["غزلان", "شرهان", "حمران", "عبدان", "بويظان"],
  female: ["قمراء", "حلوة", "شرهة", "الرهيفة", "الزينة", "الغزالة"],
};

export type QuizQ = { subject: string; q: string; options: string[]; answer: number; why: string };

export const QUIZ: QuizQ[] = [
  { subject: "تاريخ", q: "إلى أي عصر يرجع تمثال الجمل الفخاري؟", options: ["عصر الأهرامات", "العصر الروماني", "العصر الحديث", "العصر الحجري"], answer: 1, why: "يرجع إلى أواخر القرن الثاني وأوائل القرن الثالث الميلادي، حين كانت مصر جزءًا من الإمبراطورية الرومانية." },
  { subject: "جغرافيا", q: "أي بيئة تناسب الجمل أكثر من غيرها؟", options: ["الغابات الاستوائية", "القطب الشمالي", "الصحراء", "قاع البحر"], answer: 2, why: "الجمل متكيف مع الحر والعطش والرمال." },
  { subject: "علوم", q: "ماذا يخزن الجمل في سنامه؟", options: ["الماء", "الدهون", "الهواء", "الرمال"], answer: 1, why: "السنام مخزن دهون يستخدمها الجمل طاقة، وليس خزان ماء." },
  { subject: "لغة", q: "ما اسم أنثى الإبل؟", options: ["بعير", "ناقة", "قافلة", "حوار"], answer: 1, why: "الناقة أنثى الإبل، والجمل ذكرها." },
  { subject: "فن", q: "كيف أبرز الفنان دور الجمل في التجارة؟", options: ["رسمه يجري", "صوّره يحمل أربع جرار نقل", "لوّنه بالذهب", "جعله نائمًا"], answer: 1, why: "الجرار الأربع على ظهره تخبرنا فورًا أن عمله نقل البضائع." },
  { subject: "رياضيات", q: "قافلة تسير 30 كم في اليوم. كم يومًا تحتاج لقطع 360 كم؟", options: ["6 أيام", "10 أيام", "12 يومًا", "36 يومًا"], answer: 2, why: "360 ÷ 30 = 12 يومًا." },
];

/* ==========================================================================
   English translations & locale getters
   ========================================================================== */

export const WORK_ANIMALS_EN: WorkAnimal[] = [
  {
    id: "ox",
    name: "Ox",
    job: "Plowing fields and pulling the plow",
    jobShort: "Plowing",
    body: "It pulled the plow across the fields of the Nile Valley and threshed grain after the harvest. Ancient Egyptian artists depicted it on tomb walls working side by side with farmers.",
    evidence: "Plowing scenes in Theban tombs, such as the Tomb of Sennedjem at Deir el-Medina.",
    why: "Strong and patient, able to work long hours in thick river mud.",
    habitats: ["rural"],
  },
  {
    id: "donkey",
    name: "Donkey",
    job: "Carrying crops and everyday goods",
    jobShort: "Local Transport",
    body: "The faithful companion of farmers and merchants on short journeys, carrying sacks of grain to granaries and markets. It was the most common pack animal among everyday people.",
    evidence: "Harvest and grain-transport scenes in ancient Egyptian tombs.",
    why: "Compact, eats little, and sure-footed on narrow paths.",
    habitats: ["rural", "city"],
  },
  {
    id: "horse",
    name: "Horse",
    job: "Pulling war chariots and hunting",
    jobShort: "War & Hunting",
    body: "It pulled light war chariots in the armies of Egypt and Assyria and accompanied kings on royal hunts, becoming a symbol of power and prestige.",
    evidence: "Assyrian royal hunt reliefs from the palaces of Nineveh and Egyptian battle scenes.",
    why: "Fast, agile, and readily trained to obey.",
    habitats: ["city", "rural"],
  },
  {
    id: "sheep",
    name: "Sheep",
    job: "Providing wool, milk, and meat",
    jobShort: "Food & Clothing",
    body: "Tended by shepherds in green pastures, it provided wool for clothing as well as milk and meat for food. One famous artwork shows the Good Shepherd carrying a sheep across his shoulders.",
    evidence: "Shepherd statuettes from the Roman and Coptic periods.",
    why: "Lives in large flocks and grazes easily on grasses.",
    habitats: ["rural", "coast"],
  },
  {
    id: "camel",
    name: "Camel",
    job: "Carrying trade goods in caravans",
    jobShort: "Long-Distance Trade",
    body: "The 'ship of the desert': it carried trade goods across long distances between Red Sea ports and the Nile Valley. Its use spread widely across Egypt during the Ptolemaic and Roman periods.",
    evidence: "Terracotta camel figurines and papyri recording desert camel caravans.",
    why: "Endures heat and thirst, and walks steadily over soft sand on its broad padded feet.",
    habitats: ["desert"],
  },
];

export const HABITATS_EN: { id: Habitat; name: string; climate: string; color: string }[] = [
  { id: "desert", name: "Desert", climate: "Hot and dry, with sand, wind, and scarce water", color: "#C5A06A" },
  { id: "rural", name: "Countryside & Nile Valley", climate: "Fertile farmland along the riverbanks", color: "#3d8a5a" },
  { id: "city", name: "City", climate: "Bustling markets, palaces, and busy roads", color: "#AAA9A3" },
  { id: "coast", name: "Coast", climate: "Mild and humid, with pastures near the sea", color: "#16A6A0" },
];

export const OBJECT_EN: typeof OBJECT = {
  title: "Terracotta Figurine of a Camel Carrying Transport Amphorae",
  date: "Late 2nd – early 3rd century CE",
  period: "Roman Period (Mid-Imperial)",
  culture: "Roman, Egypt",
  material: "Fired clay (terracotta)",
  height: "11.8 cm",
  museum: "The Metropolitan Museum of Art, New York",
  number: "89.2.2093",
};

export const LOOK_SPOTS_EN: LookSpot[] = [
  { id: "head", title: "Head & Eyes", q: "Describe the animal's head. What do you notice about its eyes?", a: "Its head is held high and its prominent eyes gaze far ahead, as if watching the long desert road stretching before it." },
  { id: "neck", title: "Neck & Harness", q: "What wraps around its neck, and what does it tell us?", a: "Raised bands represent ropes or a harness—clear evidence that this is a domesticated working animal led by a human, not a wild creature." },
  { id: "amphorae", title: "The Four Amphorae", q: "What is it carrying on its back, and what does this reveal about its job?", a: "Four transport jars (amphorae) are strapped to its back, showing that it is a trade camel transporting liquids such as wine and olive oil." },
  { id: "legs", title: "Legs", q: "How did the artist sculpt its legs?", a: "Strong, sturdy legs planted firmly—emphasizing the camel's strength to carry heavy loads and walk for great distances." },
  { id: "size", title: "Size & Material", q: "Imagine the figurine's real size. Why was it made so small and out of clay?", a: "It stands only 11.8 cm tall. Made from inexpensive terracotta clay, figurines like this were affordable for ordinary people—perhaps used as a toy, keepsake, or votive offering." },
];

export const GOODS_EN: Good[] = [
  { id: "wine", name: "Amphora of Wine", kg: 40, from: "the Mediterranean" },
  { id: "oil", name: "Amphora of Olive Oil", kg: 45, from: "the Mediterranean" },
  { id: "pepper", name: "Sack of Pepper", kg: 30, from: "India" },
  { id: "incense", name: "Chest of Incense", kg: 25, from: "Southern Arabia" },
  { id: "grain", name: "Sack of Wheat", kg: 50, from: "the Nile Valley" },
  { id: "glass", name: "Crate of Glassware", kg: 20, from: "Alexandria" },
];

export const ROUTE_EN: typeof ROUTE = [
  { id: "berenike", name: "Berenike", note: "A Red Sea port where merchant ships arrived from India and Arabia.", x: 330, y: 330 },
  { id: "desert", name: "Desert Stations", note: "Fortified watering posts and wells along the road where caravans rested and drank.", x: 250, y: 260 },
  { id: "coptos", name: "Coptos", note: "The desert gateway on the Nile, where cargo was tallied and customs duties were collected.", x: 170, y: 220 },
  { id: "nile", name: "The Nile", note: "Goods were loaded onto riverboats and carried north with the current.", x: 150, y: 130 },
  { id: "alex", name: "Alexandria", note: "The greatest port on the Mediterranean, from which cargo sailed on to Rome.", x: 120, y: 40 },
];

export const ADAPTATIONS_EN: typeof ADAPTATIONS = [
  { id: "hump", title: "The Hump", body: "A storehouse of fat—not water! The camel converts this fat into energy when food is scarce, causing the hump to shrink and lean." },
  { id: "drink", title: "Rapid Drinking", body: "After going without water for days, a camel can drink over 100 liters in just a few minutes—and can even tolerate salty water." },
  { id: "feet", title: "Broad Padded Feet", body: "Wide, cushioned footpads spread the camel's weight evenly so it does not sink into soft desert sand." },
  { id: "eyes", title: "Eyelashes & Eyelids", body: "Long, thick eyelashes shield the eyes from blowing sand during fierce desert sandstorms." },
  { id: "nose", title: "Closable Nostrils", body: "A camel can close its nostrils tightly to keep windblown sand out of its airway." },
];

export const WORDS_EN: typeof WORDS = [
  { w: "Jamal", m: "Male camel (Arabic: جمل)" },
  { w: "Naqa", m: "Female camel (Arabic: ناقة)" },
  { w: "Ba‘ir", m: "A single camel, male or female (Arabic: بعير)" },
  { w: "Ibil", m: "A collective herd of camels (Arabic: إبل)" },
  { w: "Qafila", m: "Caravan: travelers journeying together with camels and goods (Arabic: قافلة)" },
  { w: "Kuthban", m: "Sand dunes shaped by desert winds (Arabic: كثبان)" },
];

export const NAMES_EN: typeof NAMES = {
  male: ["Ghazlan", "Sharhan", "Hamran", "Abdan", "Buwayzan"],
  female: ["Qamra", "Hulwa", "Sharha", "Al-Rahifa", "Al-Zayna", "Al-Ghazala"],
};

export const QUIZ_EN: QuizQ[] = [
  { subject: "History", q: "Which historical period does the terracotta camel figurine date to?", options: ["The Pyramid Age", "The Roman Period", "The Modern Era", "The Stone Age"], answer: 1, why: "It dates to the late 2nd to early 3rd century CE, when Egypt was part of the Roman Empire." },
  { subject: "Geography", q: "Which environment is the camel best adapted to?", options: ["Tropical rainforests", "The Arctic", "The desert", "The ocean floor"], answer: 2, why: "Camels are uniquely adapted to desert heat, thirst, and shifting sands." },
  { subject: "Science", q: "What does a camel store inside its hump?", options: ["Water", "Fat", "Air", "Sand"], answer: 1, why: "The hump stores fat that the camel breaks down for energy—not water." },
  { subject: "Language", q: "What is the Arabic word for a female camel?", options: ["Ba‘ir", "Naqa", "Qafila", "Huwar"], answer: 1, why: "Naqa (ناقة) means a female camel, while Jamal (جمل) means a male camel." },
  { subject: "Art", q: "How did the ancient artist show the camel's role in trade?", options: ["By showing it running", "By sculpting four transport jars on its back", "By painting it in gold", "By showing it asleep"], answer: 1, why: "The four amphorae strapped to its back immediately tell us its job was transporting trade goods." },
  { subject: "Math", q: "A caravan travels 30 km per day. How many days does it take to cover 360 km?", options: ["6 days", "10 days", "12 days", "36 days"], answer: 2, why: "360 ÷ 30 = 12 days." },
];

export const getWorkAnimals = (locale: MeLocale): WorkAnimal[] => (locale === "en" ? WORK_ANIMALS_EN : WORK_ANIMALS);
export const getHabitats = (locale: MeLocale) => (locale === "en" ? HABITATS_EN : HABITATS);
export const getObject = (locale: MeLocale) => (locale === "en" ? OBJECT_EN : OBJECT);
export const getLookSpots = (locale: MeLocale): LookSpot[] => (locale === "en" ? LOOK_SPOTS_EN : LOOK_SPOTS);
export const getGoods = (locale: MeLocale): Good[] => (locale === "en" ? GOODS_EN : GOODS);
export const getRoute = (locale: MeLocale) => (locale === "en" ? ROUTE_EN : ROUTE);
export const getAdaptations = (locale: MeLocale) => (locale === "en" ? ADAPTATIONS_EN : ADAPTATIONS);
export const getWords = (locale: MeLocale) => (locale === "en" ? WORDS_EN : WORDS);
export const getNames = (locale: MeLocale) => (locale === "en" ? NAMES_EN : NAMES);
export const getQuiz = (locale: MeLocale): QuizQ[] => (locale === "en" ? QUIZ_EN : QUIZ);
