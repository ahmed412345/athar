/* Chapter two content: how prostheses work, linked to science, maths, geography and values
   (the learning goals and cross-curricular links listed in the activity file). */

import type { MeLocale } from "@/components/museum-education/lib/i18n";

export type TypeCard = { id: string; group: "upper" | "lower"; title: string; body: string; how: string };

export const TYPES: TypeCard[] = [
  { id: "passive", group: "upper", title: "طرف تجميلي (سلبي)", body: "يشبه اليد الطبيعية في شكلها ولونها، ويعيد التوازن والمظهر، لكنه لا يتحرك وحده.", how: "بلا محرك" },
  { id: "body", group: "upper", title: "طرف يعمل بقوة الجسم", body: "يتصل بحزام على الكتف وكابل، فعندما يحرك المستخدم كتفه يُسحب الكابل فينفتح الخطاف أو اليد.", how: "كابل وحزام" },
  { id: "myo", group: "upper", title: "طرف كهروعضلي", body: "أقطاب داخل التجويف تلتقط إشارة العضلة الكهربائية، فيشغّل محرك صغير اليد أو المعصم.", how: "بطارية ومحرك" },
  { id: "tt", group: "lower", title: "طرف تحت الركبة", body: "يستبدل الساق والقدم لمن بُترت ساقه أسفل الركبة، ويكون أخف وأسهل في التعلم لأن الركبة الطبيعية باقية.", how: "تجويف + أنبوب + قدم" },
  { id: "tf", group: "lower", title: "طرف فوق الركبة", body: "يحتاج إلى ركبة صناعية، قد تكون ميكانيكية أو يتحكم فيها معالج دقيق ليمنع الانثناء المفاجئ.", how: "تجويف + ركبة + أنبوب + قدم" },
  { id: "sport", group: "lower", title: "قدم رياضية", body: "شفرة منحنية من ألياف الكربون تنضغط عند الهبوط ثم تدفع العدّاء إلى الأمام كالنابض.", how: "تخزين الطاقة" },
];

export type LegPart = { id: string; title: string; body: string; material: string };

export const LEG_PARTS: LegPart[] = [
  { id: "liner", title: "البطانة", body: "غلاف ناعم من السيليكون يحمي الجلد ويمنع الاحتكاك.", material: "سيليكون" },
  { id: "socket", title: "التجويف", body: "أهم جزء: يُصنع على مقاس الطرف المتبقي تمامًا، وعليه تنتقل قوة الجسم إلى الطرف.", material: "ألياف كربون" },
  { id: "knee", title: "الركبة", body: "مفصل يتحكم فيه معالج دقيق وزيت هيدروليكي، فيزيد مقاومته إذا شعر أن المستخدم قد يتعثر.", material: "ألومنيوم وإلكترونيات" },
  { id: "pylon", title: "الأنبوب", body: "عمود خفيف يقوم مقام عظم الساق، ويُقص طوله حسب قياسات المستخدم.", material: "تيتانيوم" },
  { id: "foot", title: "القدم", body: "تنضغط عند الكعب وتنطلق عند الأصابع لتمنح خطوة طبيعية.", material: "ألياف كربون ومطاط" },
];

export const TERRAINS = [
  {
    id: "mountain",
    title: "منطقة جبلية",
    need: "منحدرات صعودًا وهبوطًا",
    pick: "قدم بكاحل متعدد المحاور، وركبة تقاوم الانثناء عند النزول.",
    why: "الأرض غير المستوية تحتاج قدمًا تميل مع الصخور ولا تفقد التوازن.",
    features: ["ankle", "brake"],
  },
  {
    id: "desert",
    title: "صحراء",
    need: "رمال وحرارة شديدة",
    pick: "قدم عريضة مغلقة، وبطانة تسمح بالتهوية وتمنع العرق.",
    why: "الرمل يتسرب إلى المفاصل، والحرارة تجعل الجلد يتعرق داخل التجويف.",
    features: ["sealed", "vent"],
  },
  {
    id: "city",
    title: "مدينة",
    need: "أرصفة وسلالم ومواصلات",
    pick: "ركبة بمعالج دقيق تتكيف مع السلالم وسرعة المشي المتغيرة.",
    why: "الحياة السريعة تتطلب طرفًا يغيّر سلوكه في كل خطوة.",
    features: ["brake", "battery"],
  },
  {
    id: "rural",
    title: "ريف",
    need: "طين وحقول وبُعد عن مراكز الصيانة",
    pick: "طرف ميكانيكي متين سهل الإصلاح، وقدم مقاومة للماء.",
    why: "مراكز الصيانة بعيدة غالبًا، فالبساطة والمتانة أهم من التعقيد.",
    features: ["sealed", "simple"],
  },
] as const;

export const FEATURES: Record<string, string> = {
  ankle: "كاحل متعدد المحاور",
  brake: "ركبة تمنع الانثناء المفاجئ",
  sealed: "قدم محكمة ضد الماء والرمل",
  vent: "بطانة تسمح بالتهوية",
  battery: "بطارية تكفي يومًا كاملًا",
  simple: "تصميم بسيط يسهل إصلاحه",
};

export const GRIPS = [
  { id: "open", label: "يد مفتوحة", curl: [0, 0, 0, 0, 0], use: "للتحية والتوازن" },
  { id: "power", label: "قبضة كاملة", curl: [1, 1, 1, 1, 0.9], use: "لحمل كوب أو مقبض" },
  { id: "pinch", label: "قبضة الملقط", curl: [0.75, 0.15, 0.15, 0.15, 0.7], use: "لالتقاط قلم أو مفتاح" },
  { id: "point", label: "الإشارة", curl: [0, 1, 1, 1, 0.85], use: "للضغط على الأزرار والشاشات" },
] as const;
// curl order: index, middle, ring, little, thumb

export const MUSEUMS = [
  { name: "المتحف المصري بالقاهرة", what: "إصبع القاهرة الخشبي", city: "القاهرة، مصر" },
  { name: "متحف العلوم بلندن", what: "نسخة من ساق كابوا البرونزية", city: "لندن، المملكة المتحدة" },
  { name: "متحف قلعة ياغستهاوزن", what: "اليدان الحديديتان للفارس غوتس", city: "ياغستهاوزن، ألمانيا" },
];

export const MUSEUM_ROLES = [
  { t: "تحفظ", b: "تحمي القطع الأصلية من التلف لتبقى للأجيال القادمة." },
  { t: "تدرس", b: "يفحص العلماء القطع بالأشعة والمجهر ليكتشفوا كيف صُنعت." },
  { t: "تحكي", b: "تروي قصة الإنسان: كيف فكر وتألم وابتكر حلولًا." },
  { t: "تُلهم", b: "يرى الزائر أن ابتكار اليوم امتداد لفكرة عمرها آلاف السنين." },
];

export type QuizQ = { q: string; options: string[]; answer: number; why: string };

// Built from the six questions in the activity file.
export const QUIZ: QuizQ[] = [
  {
    q: "ما المقصود بالطرف الصناعي؟",
    options: ["جهاز لقياس قوة العضلات", "عضو صناعي يحل محل جزء مفقود من الجسم", "دواء يعالج الكسور", "تمثال يوضع في المتاحف"],
    answer: 1,
    why: "الطرف الصناعي بديل للعضو المفقود مثل اليد أو الساق، ويُختار نوعه حسب مكان البتر.",
  },
  {
    q: "ما الفائدة الأساسية للأطراف الصناعية؟",
    options: ["الزينة فقط", "زيادة الطول", "استعادة الحركة والقيام بالأنشطة اليومية", "تقوية النظر"],
    answer: 2,
    why: "تساعد صاحبها على المشي والإمساك بالأشياء والاعتماد على نفسه.",
  },
  {
    q: "أي نوع من الأطراف يتحرك بإشارات كهربائية من العضلات؟",
    options: ["الطرف التجميلي", "الطرف الكهروعضلي", "الطرف الذي يعمل بالكابل", "الطرف الخشبي"],
    answer: 1,
    why: "الطرف الكهروعضلي يلتقط إشارة العضلة بأقطاب على الجلد ويحركها بمحرك.",
  },
  {
    q: "كيف نساعد مستخدمي الأطراف الصناعية بأفضل طريقة؟",
    options: ["نتجنب الحديث معهم", "نعاملهم باحترام ونسأل قبل أن نقدّم المساعدة", "نحدّق في الطرف الصناعي", "نقرر عنهم ما يستطيعون فعله"],
    answer: 1,
    why: "الاحترام وسؤال الشخص عما يحتاجه أهم من المساعدة المفروضة.",
  },
  {
    q: "أي طرف يناسب أكثر شخصًا يعيش في قرية بعيدة عن مراكز الصيانة؟",
    options: ["طرف متين بسيط سهل الإصلاح", "أعقد طرف إلكتروني", "طرف من الورق المقوى", "لا يحتاج إلى طرف"],
    answer: 0,
    why: "في الريف تكون البساطة والمتانة وسهولة الإصلاح أهم من التعقيد.",
  },
  {
    q: "كيف ساهمت الحروب في تطوير صناعة الأطراف الصناعية؟",
    options: [
      "أوقفت تطويرها تمامًا",
      "زاد عدد المصابين فاحتاج العالم إلى أطراف أكثر وأفضل",
      "جعلت الأطراف للزينة فقط",
      "لم يكن لها أي أثر",
    ],
    answer: 1,
    why: "مثل جيمس هانجر الذي بدأ شركته بعد إصابته في الحرب الأهلية الأمريكية عام 1861.",
  },
];

export type TerrainItem = {
  readonly id: string;
  readonly title: string;
  readonly need: string;
  readonly pick: string;
  readonly why: string;
  readonly features: readonly string[];
};

export type GripItem = {
  readonly id: "open" | "power" | "pinch" | "point";
  readonly label: string;
  readonly curl: readonly number[];
  readonly use: string;
};

export const TYPES_EN: TypeCard[] = [
  { id: "passive", group: "upper", title: "Cosmetic (Passive) Limb", body: "Matches the natural hand in shape and tone, restoring balance and appearance, but does not move on its own.", how: "No motor" },
  { id: "body", group: "upper", title: "Body-Powered Limb", body: "Connects to a shoulder harness and cable; when the wearer moves their shoulder, the cable pulls open the hook or hand.", how: "Cable & harness" },
  { id: "myo", group: "upper", title: "Myoelectric Limb", body: "Electrodes inside the socket read the muscle's electrical signal so a small motor opens or closes the hand or wrist.", how: "Battery & motor" },
  { id: "tt", group: "lower", title: "Below-Knee Prosthesis", body: "Replaces the lower leg and foot for amputations below the knee—lighter and easier to learn because the natural knee remains.", how: "Socket + Pylon + Foot" },
  { id: "tf", group: "lower", title: "Above-Knee Prosthesis", body: "Requires a prosthetic knee, either mechanical or microprocessor-controlled to prevent sudden buckling.", how: "Socket + Knee + Pylon + Foot" },
  { id: "sport", group: "lower", title: "Running Blade", body: "A curved carbon-fiber blade that compresses on landing and springs the runner forward like a bow.", how: "Energy storage" },
];

export const LEG_PARTS_EN: LegPart[] = [
  { id: "liner", title: "Liner", body: "A soft silicone sleeve that cushions the skin and prevents chafing.", material: "Silicone" },
  { id: "socket", title: "Socket", body: "The most crucial part: custom-molded to fit the residual limb exactly and transfer body force to the prosthesis.", material: "Carbon fiber" },
  { id: "knee", title: "Knee Unit", body: "A joint controlled by a microprocessor and hydraulic fluid, increasing resistance if it senses a stumble.", material: "Aluminum & electronics" },
  { id: "pylon", title: "Pylon", body: "A lightweight tube acting as the shin bone, cut precisely to the wearer's measurements.", material: "Titanium" },
  { id: "foot", title: "Foot", body: "Compresses at the heel and springs off at the toes to create a natural stride.", material: "Carbon fiber & rubber" },
];

export const TERRAINS_EN: readonly TerrainItem[] = [
  {
    id: "mountain",
    title: "Mountainous Region",
    need: "Steep uphill & downhill slopes",
    pick: "A multi-axis ankle foot and a knee that resists buckling on descents.",
    why: "Uneven rocky ground requires a foot that tilts with slopes without losing balance.",
    features: ["ankle", "brake"],
  },
  {
    id: "desert",
    title: "Desert",
    need: "Sand and extreme heat",
    pick: "A wide sealed foot and a breathable liner that reduces sweating.",
    why: "Fine sand creeps into exposed joints, and high heat causes skin to sweat inside the socket.",
    features: ["sealed", "vent"],
  },
  {
    id: "city",
    title: "City",
    need: "Sidewalks, stairs, and transit",
    pick: "A microprocessor knee that adapts to stairs and changing walking speeds.",
    why: "Fast-paced urban life calls for a limb that adjusts its behavior with every step.",
    features: ["brake", "battery"],
  },
  {
    id: "rural",
    title: "Rural Countryside",
    need: "Mud, fields, and distant repair clinics",
    pick: "A rugged, easy-to-repair mechanical limb with a waterproof foot.",
    why: "Maintenance clinics are often far away, so simplicity and durability matter more than complexity.",
    features: ["sealed", "simple"],
  },
];

export const FEATURES_EN: Record<string, string> = {
  ankle: "Multi-axis ankle",
  brake: "Stumble-resistant knee",
  sealed: "Water- & sand-sealed foot",
  vent: "Breathable liner",
  battery: "All-day battery",
  simple: "Simple, easy-to-repair design",
};

export const GRIPS_EN: readonly GripItem[] = [
  { id: "open", label: "Open Hand", curl: [0, 0, 0, 0, 0], use: "for greeting and balance" },
  { id: "power", label: "Power Grip", curl: [1, 1, 1, 1, 0.9], use: "to hold a cup or handle" },
  { id: "pinch", label: "Pinch Grip", curl: [0.75, 0.15, 0.15, 0.15, 0.7], use: "to pick up a pen or key" },
  { id: "point", label: "Index Point", curl: [0, 1, 1, 1, 0.85], use: "to press buttons and touchscreens" },
];

export const MUSEUMS_EN = [
  { name: "The Egyptian Museum, Cairo", what: "The wooden Cairo Toe", city: "Cairo, Egypt" },
  { name: "Science Museum, London", what: "Replica of the bronze Capua Leg", city: "London, United Kingdom" },
  { name: "Jagsthausen Castle Museum", what: "The two iron hands of Knight Götz", city: "Jagsthausen, Germany" },
];

export const MUSEUM_ROLES_EN = [
  { t: "Preserve", b: "Protect original artifacts from decay so they endure for future generations." },
  { t: "Study", b: "Scientists examine pieces with X-rays and microscopes to discover how they were made." },
  { t: "Tell Stories", b: "Share the human story—how people thought, endured pain, and invented solutions." },
  { t: "Inspire", b: "Visitors see that today's innovations extend ideas thousands of years old." },
];

export const QUIZ_EN: QuizQ[] = [
  {
    q: "What is a prosthesis (artificial limb)?",
    options: ["A device that measures muscle strength", "An artificial limb that replaces a missing part of the body", "A medicine that heals bone fractures", "A statue displayed in museums"],
    answer: 1,
    why: "A prosthesis replaces a missing limb such as a hand or leg, and its type is chosen based on the level of limb loss.",
  },
  {
    q: "What is the main benefit of prostheses?",
    options: ["Decoration only", "Increasing a person's height", "Restoring movement and everyday activities", "Improving eyesight"],
    answer: 2,
    why: "Prostheses help wearers walk, grasp objects, and live independently.",
  },
  {
    q: "Which type of prosthesis moves using electrical signals from muscles?",
    options: ["Cosmetic prosthesis", "Myoelectric prosthesis", "Cable-driven prosthesis", "Wooden prosthesis"],
    answer: 1,
    why: "A myoelectric prosthesis picks up muscle signals via skin electrodes and drives a small motor.",
  },
  {
    q: "What is the best way to support people who use prostheses?",
    options: ["Avoid talking to them", "Treat them with respect and ask before offering help", "Stare at their prosthesis", "Decide for them what they can or cannot do"],
    answer: 1,
    why: "Respect and asking what a person actually wants matters far more than uninvited help.",
  },
  {
    q: "Which prosthesis is most suitable for someone living in a village far from repair clinics?",
    options: ["A durable, simple, easy-to-repair prosthesis", "The most complex electronic prosthesis", "A cardboard prosthesis", "No prosthesis at all"],
    answer: 0,
    why: "In rural areas, simplicity, durability, and easy repairs matter more than high complexity.",
  },
  {
    q: "How did wars influence the development of prosthetics?",
    options: [
      "They stopped development completely",
      "Rising numbers of injured people drove the need for more and better limbs",
      "They turned prostheses into decoration only",
      "They had no effect at all",
    ],
    answer: 1,
    why: "For example, James Hanger founded his prosthetics company after his injury in the American Civil War in 1861.",
  },
];

export function getTypes(locale: MeLocale): TypeCard[] {
  return locale === "en" ? TYPES_EN : TYPES;
}

export function getLegParts(locale: MeLocale): LegPart[] {
  return locale === "en" ? LEG_PARTS_EN : LEG_PARTS;
}

export function getTerrains(locale: MeLocale): readonly TerrainItem[] {
  return locale === "en" ? TERRAINS_EN : TERRAINS;
}

export function getFeatures(locale: MeLocale): Record<string, string> {
  return locale === "en" ? FEATURES_EN : FEATURES;
}

export function getGrips(locale: MeLocale): readonly GripItem[] {
  return locale === "en" ? GRIPS_EN : GRIPS;
}

export function getMuseums(locale: MeLocale) {
  return locale === "en" ? MUSEUMS_EN : MUSEUMS;
}

export function getMuseumRoles(locale: MeLocale) {
  return locale === "en" ? MUSEUM_ROLES_EN : MUSEUM_ROLES;
}

export function getQuiz(locale: MeLocale): QuizQ[] {
  return locale === "en" ? QUIZ_EN : QUIZ;
}
