import type { MeLocale } from "../lib/i18n";

export type Stage = {
  id: number;
  title: string;
  short: string;
  body: string;
  duration: string;
  tool: string;
};

export type WhyPoint = {
  title: string;
  body: string;
  glyph: "ankh" | "sun" | "djed" | "eye";
};

export type MaterialItem = {
  name: string;
  note: string;
  tone: string;
};

export type MummyFact = {
  k: string;
  unit: string;
  t: string;
};

export const STAGES: Stage[] = [
  {
    id: 1,
    title: "التطهير والغسل",
    short: "غسل الجسد في خيمة التطهير",
    body:
      "يُنقل الجسد إلى «إيبو» أو خيمة التطهير قرب النيل، حيث يُغسل بماء النهر ونبيذ النخيل. كان الغسل طقسًا دينيًا يرمز إلى الطهارة والولادة الجديدة، وليس مجرد تنظيف.",
    duration: "اليوم الأول",
    tool: "ماء النيل · نبيذ النخيل",
  },
  {
    id: 2,
    title: "استخراج المخ",
    short: "إزالة المخ عبر الأنف",
    body:
      "يُدخل المحنِّط خطافًا معدنيًا رفيعًا عبر فتحة الأنف لكسر العظم الرقيق واستخراج المخ. لم يعتقد المصري القديم أن للمخ قيمة كبيرة، لذلك لم يُحفظ في إناء.",
    duration: "اليوم الأول",
    tool: "خطاف من البرونز",
  },
  {
    id: 3,
    title: "استخراج الأحشاء",
    short: "شق جانبي لإخراج الأعضاء",
    body:
      "يُفتح شق صغير في الجانب الأيسر من البطن بسكين من حجر الصوان، وتُستخرج الكبد والرئتان والمعدة والأمعاء. أما القلب فيُترك غالبًا في مكانه لأنه مركز العقل والمشاعر في معتقدهم.",
    duration: "الأيام الأولى",
    tool: "سكين من الصوان",
  },
  {
    id: 4,
    title: "التجفيف بالنطرون",
    short: "تغطية الجسد بملح النطرون",
    body:
      "يُغطى الجسد بالكامل بملح النطرون الذي يمتص الرطوبة ويمنع التحلل، ويُترك قرابة أربعين يومًا. وتُجفف الأعضاء المستخرجة بالطريقة نفسها كلٌّ على حدة.",
    duration: "نحو 40 يومًا",
    tool: "نطرون وادي النطرون",
  },
  {
    id: 5,
    title: "الحشو والتعطير",
    short: "استعادة شكل الجسد",
    body:
      "بعد التجفيف يُحشى الجسد بالكتان ونشارة الخشب والراتنج ليستعيد هيئته، ثم يُدهن بالزيوت والعطور وشمع العسل والراتنجات العطرية لتليين الجلد وحمايته.",
    duration: "عدة أيام",
    tool: "كتان · راتنج · زيوت عطرية",
  },
  {
    id: 6,
    title: "اللف بالكتان",
    short: "لفائف وتمائم للحماية",
    body:
      "تُلف الأصابع والأطراف ثم الجسد كله بمئات الأمتار من شرائط الكتان، وتُوضع بين الطبقات تمائم واقية مثل الجعران وعين حورس، بينما يتلو الكهنة النصوص والتعاويذ.",
    duration: "نحو 15 يومًا",
    tool: "شرائط كتان · تمائم",
  },
  {
    id: 7,
    title: "القناع والتابوت",
    short: "الاستعداد للعالم الآخر",
    body:
      "يُوضع قناع جنائزي على وجه المومياء ليتعرف عليها الروح «با»، ثم توضع في التابوت. وتُقام شعيرة «فتح الفم» ليستعيد المتوفى قدرته على الكلام والأكل في الحياة الأخرى.",
    duration: "حتى اليوم 70",
    tool: "قناع جنائزي · تابوت",
  },
];

export const STAGES_EN: Stage[] = [
  {
    id: 1,
    title: "Purification & Washing",
    short: "Washing the body in the tent of purification",
    body:
      "The body is carried to the ibu, or tent of purification, near the Nile, where it is washed with river water and palm wine. This washing was a sacred ritual symbolizing purity and rebirth, not merely physical cleansing.",
    duration: "Day 1",
    tool: "Nile water · Palm wine",
  },
  {
    id: 2,
    title: "Brain Removal",
    short: "Extracting the brain through the nose",
    body:
      "The embalmer inserts a slender metal hook through the nostril to break the thin bone and remove the brain. Ancient Egyptians did not believe the brain held great importance, so it was not preserved in a jar.",
    duration: "Day 1",
    tool: "Bronze hook",
  },
  {
    id: 3,
    title: "Removal of Internal Organs",
    short: "Side incision to extract the organs",
    body:
      "A small incision is made on the left side of the abdomen using a flint blade, and the liver, lungs, stomach, and intestines are removed. The heart is usually left in place because they believed it was the seat of intellect and emotion.",
    duration: "Early days",
    tool: "Flint knife",
  },
  {
    id: 4,
    title: "Drying with Natron",
    short: "Covering the body in natron salt",
    body:
      "The entire body is packed in natron salt, which absorbs moisture and prevents decay, and is left for around forty days. The removed organs are dried in the same way, each separately.",
    duration: "About 40 days",
    tool: "Wadi El Natrun natron",
  },
  {
    id: 5,
    title: "Stuffing & Anointing",
    short: "Restoring the body's shape",
    body:
      "After drying, the body is stuffed with linen, sawdust, and resin to restore its lifelike form, then anointed with oils, perfumes, beeswax, and aromatic resins to soften and protect the skin.",
    duration: "Several days",
    tool: "Linen · Resin · Fragrant oils",
  },
  {
    id: 6,
    title: "Wrapping in Linen",
    short: "Bandages and protective amulets",
    body:
      "The fingers, limbs, and then the entire body are wrapped in hundreds of meters of linen strips. Protective amulets such as the scarab and Eye of Horus are tucked between the layers while priests recite prayers and spells.",
    duration: "About 15 days",
    tool: "Linen strips · Amulets",
  },
  {
    id: 7,
    title: "Mask & Coffin",
    short: "Preparing for the afterlife",
    body:
      "A funerary mask is placed over the mummy's face so the soul (Ba) can recognize it, and the body is laid inside the coffin. The Opening of the Mouth ritual is then performed so the deceased can speak and eat in the afterlife.",
    duration: "Up to Day 70",
    tool: "Funerary mask · Coffin",
  },
];

export const WHY_POINTS: readonly WhyPoint[] = [
  {
    title: "خلود الروح",
    body: "آمن المصري القديم بأن الروح بعنصريها «كا» و«با» تحتاج إلى جسد سليم تعود إليه بعد الموت.",
    glyph: "ankh",
  },
  {
    title: "رحلة العالم الآخر",
    body: "كان الحفاظ على الجسد شرطًا ليجتاز المتوفى رحلته إلى حقول «إيارو»، جنة الخلود في معتقدهم.",
    glyph: "sun",
  },
  {
    title: "أسطورة أوزير",
    body: "استلهموا التحنيط من قصة أوزير الذي جمعت إيزيس أشلاءه وحنّطه أنوبيس فعاد إلى الحياة.",
    glyph: "djed",
  },
  {
    title: "الهوية والذكرى",
    body: "يحفظ الجسد ملامح صاحبه واسمه، فيبقى معروفًا للآلهة ولأسرته التي تقدّم له القرابين.",
    glyph: "eye",
  },
];

export const WHY_POINTS_EN: readonly WhyPoint[] = [
  {
    title: "Immortality of the Soul",
    body: "Ancient Egyptians believed the soul—through its Ka and Ba aspects—needed an intact body to return to after death.",
    glyph: "ankh",
  },
  {
    title: "Journey to the Afterlife",
    body: "Preserving the body was essential for the deceased to reach the Field of Reeds (Aaru), their paradise of eternal life.",
    glyph: "sun",
  },
  {
    title: "The Myth of Osiris",
    body: "Mummification was inspired by the myth of Osiris, whose scattered body Isis gathered and Anubis embalmed so he could live again.",
    glyph: "djed",
  },
  {
    title: "Identity & Remembrance",
    body: "Preserving the body kept the person's likeness and name alive, remaining known to the gods and to the family bringing offerings.",
    glyph: "eye",
  },
];

export const MATERIALS: readonly MaterialItem[] = [
  { name: "النطرون", note: "ملح طبيعي من وادي النطرون يمتص الماء ويقتل البكتيريا.", tone: "#E8E2D8" },
  { name: "الراتنج", note: "مادة صمغية من الأشجار تُصلّب وتحمي وتُعطّر الجسد.", tone: "#B9722E" },
  { name: "الكتان", note: "قماش يُنسج من نبات الكتان، استُخدم للحشو واللفائف.", tone: "#D9CBB0" },
  { name: "شمع العسل", note: "يُغلق به الأنف والعينان والشق الجراحي.", tone: "#D8A54A" },
  { name: "الزيوت العطرية", note: "زيت الأرز والمر واللبان لتليين الجلد وتطييبه.", tone: "#8A6A3C" },
  { name: "أدوات البرونز والصوان", note: "خطافات وسكاكين دقيقة صنعها حرفيون متخصصون.", tone: "#705337" },
];

export const MATERIALS_EN: readonly MaterialItem[] = [
  { name: "Natron", note: "A natural salt from Wadi El Natrun that absorbs water and kills bacteria.", tone: "#E8E2D8" },
  { name: "Resin", note: "A tree sap substance that seals, hardens, protects, and fragrances the body.", tone: "#B9722E" },
  { name: "Linen", note: "Cloth woven from the flax plant, used for both stuffing and wrapping.", tone: "#D9CBB0" },
  { name: "Beeswax", note: "Used to seal the nostrils, eyes, and embalming incision.", tone: "#D8A54A" },
  { name: "Fragrant Oils", note: "Cedar oil, myrrh, and frankincense used to soften and perfume the skin.", tone: "#8A6A3C" },
  { name: "Bronze & Flint Tools", note: "Precision hooks and blades crafted by specialized artisans.", tone: "#705337" },
];

export const MUMMY_FACTS: readonly MummyFact[] = [
  { k: "70", unit: "يومًا", t: "المدة الكاملة لعملية التحنيط كما وصفها المؤرخ الإغريقي هيرودوت." },
  { k: "3000", unit: "عام تقريبًا", t: "مارس خلالها المصريون التحنيط المتعمّد عبر تاريخهم الطويل." },
  { k: "1", unit: "عضو", t: "القلب هو العضو الوحيد الذي كان يُترك عادةً داخل الجسد." },
  { k: "مئات", unit: "الأمتار", t: "من شرائط الكتان قد تستخدم في لف مومياء واحدة." },
];

export const MUMMY_FACTS_EN: readonly MummyFact[] = [
  { k: "70", unit: "days", t: "The full duration of the mummification process as described by the Greek historian Herodotus." },
  { k: "3000", unit: "years approx.", t: "The span of time during which ancient Egyptians practiced intentional mummification across their long history." },
  { k: "1", unit: "organ", t: "The heart was the only internal organ usually left inside the body." },
  { k: "100s", unit: "of meters", t: "Of linen bandages could be used to wrap a single mummy." },
];

export function getMummificationData(locale: MeLocale) {
  return locale === "en"
    ? { stages: STAGES_EN, whyPoints: WHY_POINTS_EN, materials: MATERIALS_EN, facts: MUMMY_FACTS_EN }
    : { stages: STAGES, whyPoints: WHY_POINTS, materials: MATERIALS, facts: MUMMY_FACTS };
}
