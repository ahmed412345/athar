import type { MeLocale } from "../lib/i18n";

export type HeadKind = "human" | "baboon" | "jackal" | "falcon";
export type JarMaterial = "alabaster" | "limestone" | "pottery";

export type Jar = {
  id: HeadKind;
  god: string;
  latin: string;
  headLabel: string;
  headShort: string;
  organ: string;
  organKey: "liver" | "lungs" | "stomach" | "intestines";
  goddess: string;
  direction: string;
  desc: string;
};

export type JarMaterialItem = { id: JarMaterial; name: string; note: string; tone: string };
export type TextFact = { t: string; b: string };

// Traditional associations of the four sons of Horus.
export const JARS: Jar[] = [
  {
    id: "human",
    god: "إمستي",
    latin: "Imsety",
    headLabel: "رأس إنسان",
    headShort: "إنسان",
    organ: "الكبد",
    organKey: "liver",
    goddess: "إيزيس",
    direction: "الجنوب",
    desc: "الابن الوحيد من أبناء حورس الأربعة الذي يُصوَّر برأس إنسان. يحرس الكبد بحماية الإلهة إيزيس.",
  },
  {
    id: "baboon",
    god: "حابي",
    latin: "Hapy",
    headLabel: "رأس قرد البابون",
    headShort: "قرد البابون",
    organ: "الرئتان",
    organKey: "lungs",
    goddess: "نفتيس",
    direction: "الشمال",
    desc: "يُصوَّر برأس قرد البابون، ويحرس الرئتين بحماية الإلهة نفتيس. ولا علاقة له بإله فيضان النيل الذي يحمل اسمًا مشابهًا.",
  },
  {
    id: "jackal",
    god: "دواموتف",
    latin: "Duamutef",
    headLabel: "رأس ابن آوى",
    headShort: "ابن آوى",
    organ: "المعدة",
    organKey: "stomach",
    goddess: "نيت",
    direction: "الشرق",
    desc: "يحمل رأس ابن آوى، ويعني اسمه «الذي يمجّد أمه». يحرس المعدة بحماية الإلهة نيت.",
  },
  {
    id: "falcon",
    god: "قبحسنوف",
    latin: "Qebehsenuef",
    headLabel: "رأس صقر",
    headShort: "صقر",
    organ: "الأمعاء",
    organKey: "intestines",
    goddess: "سرقت",
    direction: "الغرب",
    desc: "يُصوَّر برأس صقر، ويحرس الأمعاء بحماية الإلهة سرقت، ويرتبط باتجاه الغرب.",
  },
];

export const JARS_EN: Jar[] = [
  {
    id: "human",
    god: "Imsety",
    latin: "Guardian of the South",
    headLabel: "Human head",
    headShort: "Human",
    organ: "Liver",
    organKey: "liver",
    goddess: "Isis",
    direction: "South",
    desc: "The only one of the four sons of Horus depicted with a human head. He guards the liver under the protection of the goddess Isis.",
  },
  {
    id: "baboon",
    god: "Hapy",
    latin: "Guardian of the North",
    headLabel: "Baboon head",
    headShort: "Baboon",
    organ: "Lungs",
    organKey: "lungs",
    goddess: "Nephthys",
    direction: "North",
    desc: "Depicted with the head of a baboon, he guards the lungs under the protection of the goddess Nephthys. He is distinct from the similarly named god of the Nile flood.",
  },
  {
    id: "jackal",
    god: "Duamutef",
    latin: "Guardian of the East",
    headLabel: "Jackal head",
    headShort: "Jackal",
    organ: "Stomach",
    organKey: "stomach",
    goddess: "Neith",
    direction: "East",
    desc: 'Bearing the head of a jackal, his name means "He Who Praises His Mother." He guards the stomach under the protection of the goddess Neith.',
  },
  {
    id: "falcon",
    god: "Qebehsenuef",
    latin: "Guardian of the West",
    headLabel: "Falcon head",
    headShort: "Falcon",
    organ: "Intestines",
    organKey: "intestines",
    goddess: "Serqet",
    direction: "West",
    desc: "Depicted with the head of a falcon, he guards the intestines under the protection of the goddess Serqet and is associated with the West.",
  },
];

export const JAR_MATERIALS: JarMaterialItem[] = [
  {
    id: "alabaster",
    name: "الألباستر",
    note: "حجر الكالسيت المصري شبه الشفاف، فاخر ومصقول، واستُخدم لأواني الملوك مثل أواني توت عنخ آمون.",
    tone: "#EADFC9",
  },
  {
    id: "limestone",
    name: "الحجر الجيري",
    note: "حجر متوفر بكثرة في مصر وسهل النحت، وكان مناسبًا للأواني الحجرية متوسطة التكلفة.",
    tone: "#D6C49F",
  },
  {
    id: "pottery",
    name: "الفخار",
    note: "طين محروق رخيص الثمن، استخدمته الأسر الأقل ثراءً، وكان يُلوَّن ويُزخرف بعد الحرق.",
    tone: "#A9653C",
  },
];

export const JAR_MATERIALS_EN: JarMaterialItem[] = [
  {
    id: "alabaster",
    name: "Alabaster",
    note: "Translucent Egyptian calcite stone, luxurious and finely polished, used for royal vessels such as those of Tutankhamun.",
    tone: "#EADFC9",
  },
  {
    id: "limestone",
    name: "Limestone",
    note: "Abundant across Egypt and easy to carve, ideal for mid-tier stone canopic jars.",
    tone: "#D6C49F",
  },
  {
    id: "pottery",
    name: "Pottery",
    note: "Affordable fired clay used by less wealthy families, often painted and decorated after firing.",
    tone: "#A9653C",
  },
];

export const JAR_FACTS: TextFact[] = [
  {
    t: "اسم مستعار",
    b: "جاءت تسمية «كانوبي» من علماء أوروبيين ربطوها بمدينة كانوب قرب الإسكندرية، أما المصريون فلم يستخدموا هذا الاسم.",
  },
  {
    t: "رؤوس بشرية أولًا",
    b: "في الدولة الوسطى كانت أغطية الأواني الأربعة غالبًا على هيئة رؤوس بشرية، ولم تشِع الرؤوس الحيوانية المميزة إلا في أواخر الدولة الحديثة.",
  },
  {
    t: "أوانٍ رمزية",
    b: "في عصور لاحقة أصبحت الأحشاء تُلف وتُعاد إلى الجسد، لكن الأواني ظلت توضع في المقبرة رمزًا للحماية حتى لو كانت مصمتة.",
  },
  {
    t: "كنز توت عنخ آمون",
    b: "حُفظت أحشاء الملك داخل توابيت ذهبية صغيرة، وُضعت في صندوق من الألباستر مقسّم إلى أربعة أقسام بأغطية على هيئة رأس الملك.",
  },
];

export const JAR_FACTS_EN: TextFact[] = [
  {
    t: "A Borrowed Name",
    b: 'The term "canopic" was coined by European scholars who linked the jars to the city of Canopus near Alexandria—the ancient Egyptians themselves never used this name.',
  },
  {
    t: "Human Heads First",
    b: "During the Middle Kingdom, all four jar lids were usually carved as human heads; the distinctive animal heads did not become widespread until the late New Kingdom.",
  },
  {
    t: "Symbolic Vessels",
    b: "In later periods, organs were wrapped and returned to the body, yet canopic jars—even solid dummy ones—continued to be placed in tombs as symbols of protection.",
  },
  {
    t: "Tutankhamun's Treasure",
    b: "The king's organs were placed in miniature golden coffinettes housed inside a four-compartment alabaster chest topped with lids sculpted in the likeness of the king.",
  },
];

export const ART_POINTS: TextFact[] = [
  {
    t: "الأغطية المنحوتة",
    b: "يُنحت كل غطاء على هيئة رأس أحد أبناء حورس، فيصبح شكل الغطاء بطاقة تعريف للعضو المحفوظ.",
  },
  {
    t: "النقوش الهيروغليفية",
    b: "تُنقش على الجسم أعمدة نصوص تذكر اسم المتوفى وتستدعي ابن حورس والإلهة الحارسة لحماية العضو.",
  },
  {
    t: "الألوان والتذهيب",
    b: "تُلوّن العيون والملامح بالأسود والأزرق، وتُضاف أحيانًا تفاصيل ذهبية في الأواني الملكية.",
  },
  {
    t: "التناسق والأربعة",
    b: "تُصنع الأواني الأربعة كمجموعة متطابقة الحجم والشكل لتوضع معًا في صندوق واحد عند الجهات الأربع.",
  },
];

export const ART_POINTS_EN: TextFact[] = [
  {
    t: "Sculpted Lids",
    b: "Each lid is carved as the head of one of the four sons of Horus, turning the stopper itself into an emblem identifying the organ inside.",
  },
  {
    t: "Hieroglyphic Inscriptions",
    b: "Vertical columns of text carved onto the body record the name of the deceased and invoke both the son of Horus and the guardian goddess to protect the organ.",
  },
  {
    t: "Color & Gilding",
    b: "Eyes and facial details were painted in black and blue, with gold accents occasionally added on royal vessels.",
  },
  {
    t: "Harmony in Fours",
    b: "All four jars were crafted as a matched set in size and profile, designed to rest together in a single chest aligned with the four cardinal directions.",
  },
];

export type QuizQ = { q: string; options: string[]; answer: number; why: string };

export const QUIZ: QuizQ[] = [
  {
    q: "أي عضو كان يُترك عادةً داخل الجسد ولا يوضع في إناء؟",
    options: ["الكبد", "القلب", "الرئتان", "المعدة"],
    answer: 1,
    why: "القلب كان مركز العقل والمشاعر، ويوزن في محكمة أوزير.",
  },
  {
    q: "ابن حورس الذي يحمل رأس صقر هو:",
    options: ["إمستي", "حابي", "دواموتف", "قبحسنوف"],
    answer: 3,
    why: "قبحسنوف يحمل رأس صقر ويحرس الأمعاء.",
  },
  {
    q: "ما المادة التي جُفف بها الجسد قرابة أربعين يومًا؟",
    options: ["الراتنج", "شمع العسل", "النطرون", "الكتان"],
    answer: 2,
    why: "النطرون ملح طبيعي يمتص الرطوبة ويمنع التحلل.",
  },
  {
    q: "حابي صاحب رأس قرد البابون يحرس:",
    options: ["الرئتين", "الأمعاء", "الكبد", "المعدة"],
    answer: 0,
    why: "حابي يحرس الرئتين بحماية الإلهة نفتيس.",
  },
  {
    q: "أي مادة كانت الأفخم لصناعة أواني الأحشاء الملكية؟",
    options: ["الفخار", "الألباستر", "الطين النيئ", "الخشب الخام"],
    answer: 1,
    why: "الألباستر (الكالسيت المصري) حجر مصقول فاخر استخدم في الأواني الملكية.",
  },
];

export const QUIZ_EN: QuizQ[] = [
  {
    q: "Which organ was usually left inside the body rather than placed in a jar?",
    options: ["Liver", "Heart", "Lungs", "Stomach"],
    answer: 1,
    why: "The heart was believed to be the seat of intellect and emotion, and was weighed in the Hall of Osiris.",
  },
  {
    q: "Which son of Horus has the head of a falcon?",
    options: ["Imsety", "Hapy", "Duamutef", "Qebehsenuef"],
    answer: 3,
    why: "Qebehsenuef bears the head of a falcon and guards the intestines.",
  },
  {
    q: "What substance was used to dry the body for roughly forty days?",
    options: ["Resin", "Beeswax", "Natron", "Linen"],
    answer: 2,
    why: "Natron is a natural salt that absorbs moisture and prevents decay.",
  },
  {
    q: "Hapy, who has the head of a baboon, guards the:",
    options: ["Lungs", "Intestines", "Liver", "Stomach"],
    answer: 0,
    why: "Hapy guards the lungs under the protection of the goddess Nephthys.",
  },
  {
    q: "Which material was the most prestigious for crafting royal canopic jars?",
    options: ["Pottery", "Alabaster", "Unfired clay", "Raw wood"],
    answer: 1,
    why: "Alabaster (Egyptian calcite) is a luminous, polished stone reserved for royal vessels.",
  },
];

export function getCanopicData(locale: MeLocale) {
  return locale === "en"
    ? {
        jars: JARS_EN,
        jarMaterials: JAR_MATERIALS_EN,
        jarFacts: JAR_FACTS_EN,
        artPoints: ART_POINTS_EN,
        quiz: QUIZ_EN,
      }
    : {
        jars: JARS,
        jarMaterials: JAR_MATERIALS,
        jarFacts: JAR_FACTS,
        artPoints: ART_POINTS,
        quiz: QUIZ,
      };
}
