/* Chapter one content — based on the activity file «مراحل التحول: رحلة الإبداع في الأطراف الصناعية»,
   with dates and names checked against museum and academic sources. */

import type { MeLocale } from "@/components/museum-education/lib/i18n";

export type EraId = "toe" | "capua" | "iron" | "anglesey" | "hanger" | "myo" | "smart";

export type Era = {
  id: EraId;
  year: string;
  sort: number; // for ordering activity
  title: string;
  place: string;
  material: string;
  short: string;
  body: string;
  museum?: string;
  leap: string; // what changed — «التحول»
  age: "old" | "new";
};

export const ERAS: Era[] = [
  {
    id: "toe",
    year: "بين 950 و710 ق.م",
    sort: 1,
    title: "إصبع القاهرة",
    place: "طيبة (الأقصر) · مصر القديمة",
    material: "خشب وجلد",
    short: "أقدم طرف صناعي وظيفي معروف",
    body:
      "إصبع قدم كبير من الخشب والجلد، وُجد مثبتًا في قدم مومياء سيدة تُدعى «تابكت إن موت»، ابنة أحد الكهنة. يتكون من ثلاثة أجزاء، وأثبتت الدراسات أنه كان يساعدها فعلًا على المشي، ولم يكن للزينة فقط، وأنه عُدّل ليناسب قدمها أكثر من مرة.",
    museum: "المتحف المصري بالقاهرة",
    leap: "البداية: المصري القديم يصمم بديلًا يتحمل وزن الجسم أثناء المشي.",
    age: "old",
  },
  {
    id: "capua",
    year: "نحو 300 ق.م",
    sort: 2,
    title: "ساق كابوا",
    place: "كابوا · إيطاليا الرومانية",
    material: "برونز يغلّف الخشب",
    short: "ساق رومانية من البرونز",
    body:
      "ساق صناعية من البرونز عُثر عليها في مقبرة رومانية بمدينة كابوا عام 1884. ظلت لعقود تُعد أقدم طرف صناعي معروف، حتى دُرس إصبع القاهرة. دُمّرت الساق الأصلية في غارة جوية على لندن خلال الحرب العالمية الثانية، وبقيت منها نسخة.",
    museum: "نسخة منها في متحف العلوم بلندن",
    leap: "من إصبع إلى ساق كاملة: المعدن يدخل صناعة الأطراف.",
    age: "old",
  },
  {
    id: "iron",
    year: "1504م",
    sort: 3,
    title: "اليد الحديدية للفارس الألماني",
    place: "ألمانيا · عصر النهضة",
    material: "حديد ونوابض",
    short: "أصابع تتحرك بمفاصل ونوابض",
    body:
      "فقد الفارس الألماني «غوتس فون برليشينغن» يده اليمنى بقذيفة مدفع أثناء حصار لاندسهوت عام 1504، فصُنعت له يدان حديديتان. كانت أصابع الثانية تنثني بمفاصل، وتعود مستقيمة بضغطة زر، فاستطاع أن يمسك بها اللجام والقلم.",
    museum: "متحف قلعة ياغستهاوزن بألمانيا",
    leap: "الطرف يتحرك: مفاصل ونوابض بدل الكتلة الصمّاء.",
    age: "old",
  },
  {
    id: "anglesey",
    year: "من 1800 إلى 1815م",
    sort: 4,
    title: "ساق أنغلسي",
    place: "لندن · بريطانيا",
    material: "خشب مجوّف وأوتار",
    short: "ركبة وكاحل يتحركان معًا",
    body:
      "صممها صانع الأطراف اللندني «جيمس بوتس» عام 1800، واشتهرت عندما ارتداها ماركيز أنغلسي بعد أن فقد ساقه في معركة واترلو عام 1815. كانت فيها ركبة وكاحل بمفاصل، وأوتار تربط بينهما، فإذا انثنت الركبة ارتفعت أصابع القدم.",
    leap: "تقليد الحركة الطبيعية: مفاصل متعددة تعمل معًا.",
    age: "old",
  },
  {
    id: "hanger",
    year: "1861م",
    sort: 5,
    title: "ساق هانجر",
    place: "فرجينيا · الولايات المتحدة",
    material: "ألواح براميل خشبية",
    short: "من إصابة إلى صناعة كاملة",
    body:
      "كان «جيمس هانجر» أول جندي تُبتر ساقه في الحرب الأهلية الأمريكية عام 1861. نحت لنفسه ساقًا من ألواح البراميل الخشبية بمفصل عند الركبة، ثم أسس شركة لتصنيع الأطراف ما زالت تعمل حتى اليوم. ساهمت الحرب في تحويل صناعة الأطراف إلى صناعة كبيرة.",
    leap: "من حرفة فردية إلى صناعة: الحروب تسرّع التطوير.",
    age: "old",
  },
  {
    id: "myo",
    year: "1960م",
    sort: 6,
    title: "اليد الكهروعضلية",
    place: "موسكو · ثم بوسطن",
    material: "معدن وبلاستيك وأقطاب كهربائية",
    short: "الطرف يسمع إشارات العضلات",
    body:
      "قدّم العالم الروسي «ألكسندر كوبرينسكي» عام 1960 أول يد كهروعضلية ذات قيمة طبية. تلتقط أقطاب على الجلد الإشارة الكهربائية الضعيفة التي تصدر عن انقباض العضلة، فيفتح محرك صغير اليد أو يغلقها. وكانت بطارياتها ثقيلة يحملها المستخدم على حزام حول الخصر.",
    leap: "الإلكترونيات: العضلة تتحكم في الطرف بالكهرباء.",
    age: "new",
  },
  {
    id: "smart",
    year: "1997م حتى اليوم",
    sort: 7,
    title: "الطرف الذكي",
    place: "حول العالم",
    material: "ألياف كربون وتيتانيوم ومعالجات",
    short: "ركبة بمعالج دقيق وقدم مرنة",
    body:
      "في عام 1997 ظهرت أول ركبة صناعية يتحكم فيها معالج دقيق بالكامل، تقيس الحركة عشرات المرات في الثانية وتعدّل مقاومة الركبة الهيدروليكية مع كل خطوة. ومعها ظهرت أقدام مرنة من ألياف الكربون يستخدمها الرياضيون في السباقات، وأيادٍ بيونية تتحرك أصابعها كل واحد على حدة.",
    leap: "الذكاء: مستشعرات ومعالج يتكيفان مع صاحب الطرف.",
    age: "new",
  },
];

export const CAUSES = [
  { t: "الحوادث والإصابات", b: "حوادث الطرق والعمل والإصابات الشديدة من أكثر أسباب فقدان الأطراف.", icon: "bolt" },
  { t: "الأمراض", b: "بعض الأمراض مثل مضاعفات السكري ومشكلات الدورة الدموية قد تتطلب البتر لإنقاذ حياة المريض.", icon: "pulse" },
  { t: "الحروب", b: "منذ العصور القديمة خلّفت الحروب أعدادًا كبيرة من المصابين، ودفعت المخترعين لتطوير أطراف أفضل.", icon: "shield" },
  { t: "عوامل خِلقية", b: "يولد بعض الأطفال دون طرف أو بجزء منه، فيحتاجون إلى أطراف تنمو معهم.", icon: "seed" },
] as const;

/* Activity: sort into «قديمًا» and «حديثًا» (mirrors the file's two image slides) */
export const SORT_ITEMS: { id: string; label: string; age: "old" | "new" }[] = [
  { id: "wood", label: "خشب منحوت يدويًا", age: "old" },
  { id: "bronze", label: "غلاف من البرونز", age: "old" },
  { id: "strap", label: "أحزمة من الجلد", age: "old" },
  { id: "springs", label: "نوابض وتروس حديدية", age: "old" },
  { id: "carbon", label: "ألياف الكربون", age: "new" },
  { id: "chip", label: "معالج دقيق ومستشعرات", age: "new" },
  { id: "emg", label: "أقطاب تلتقط إشارة العضلة", age: "new" },
  { id: "print", label: "طباعة ثلاثية الأبعاد", age: "new" },
];

export const FACTS = [
  { k: "40", unit: "٪", t: "من وزن الجسم قد يتحمله إصبع القدم الكبير أثناء المشي، لذلك صُنع إصبع القاهرة من خشب صلب." },
  { k: "1884", unit: "م", t: "عام اكتشاف ساق كابوا، التي دُمّرت لاحقًا في غارة جوية عام 1941." },
  { k: "2", unit: "يدان", t: "حديديتان صُنعتا للفارس غوتس، وما زالتا معروضتين في قلعة ياغستهاوزن." },
  { k: "50,000", unit: "عملية بتر", t: "وأكثر شهدتها الحرب الأهلية الأمريكية في أربع سنوات، فصار تطوير الأطراف ضرورة ملحّة." },
] as const;

export const ERAS_EN: Era[] = [
  {
    id: "toe",
    year: "950–710 BCE",
    sort: 1,
    title: "The Cairo Toe",
    place: "Thebes (Luxor) · Ancient Egypt",
    material: "Wood and leather",
    short: "Oldest known functional prosthesis",
    body:
      "A wooden and leather big toe found attached to the foot of a mummified noblewoman named Tabaketenmut, daughter of a priest. Built in three articulated parts, studies proved it genuinely helped her walk—not just for appearance—and was refitted to her foot multiple times.",
    museum: "Egyptian Museum, Cairo",
    leap: "The beginning: an ancient Egyptian craftsperson designs a replacement able to bear body weight while walking.",
    age: "old",
  },
  {
    id: "capua",
    year: "c. 300 BCE",
    sort: 2,
    title: "The Capua Leg",
    place: "Capua · Roman Italy",
    material: "Bronze sheathing over wood",
    short: "A Roman bronze prosthetic leg",
    body:
      "A bronze prosthetic leg discovered in a Roman tomb in Capua in 1884. For decades it was considered the oldest known prosthesis, until the Cairo Toe was studied. The original leg was destroyed in an air raid on London during World War II, leaving a replica behind.",
    museum: "Replica at the Science Museum, London",
    leap: "From a toe to a full leg: metal enters prosthetic craftsmanship.",
    age: "old",
  },
  {
    id: "iron",
    year: "1504 CE",
    sort: 3,
    title: "The German Knight's Iron Hand",
    place: "Germany · Renaissance",
    material: "Iron and springs",
    short: "Fingers moved by joints and springs",
    body:
      "German knight Götz von Berlichingen lost his right hand to cannon fire during the siege of Landshut in 1504, and two iron hands were forged for him. The second hand had hinged fingers that bent at the joints and snapped straight at the press of a button, letting him grip reins and a quill.",
    museum: "Jagsthausen Castle Museum, Germany",
    leap: "The limb moves: joints and springs replace a rigid block.",
    age: "old",
  },
  {
    id: "anglesey",
    year: "1800–1815 CE",
    sort: 4,
    title: "The Anglesey Leg",
    place: "London · Britain",
    material: "Hollow wood and tendons",
    short: "Knee and ankle moving together",
    body:
      "Designed by London prosthetist James Potts in 1800, it became famous when worn by the Marquess of Anglesey after losing his leg at the Battle of Waterloo in 1815. It featured a hinged knee and ankle linked by internal cords, so bending the knee lifted the toes.",
    leap: "Mimicking natural motion: multiple joints working in coordination.",
    age: "old",
  },
  {
    id: "hanger",
    year: "1861 CE",
    sort: 5,
    title: "The Hanger Limb",
    place: "Virginia · United States",
    material: "Wooden barrel staves",
    short: "From one injury to an entire industry",
    body:
      "James Hanger was the first soldier to have his leg amputated in the American Civil War in 1861. He carved himself a leg from wooden barrel staves with a hinged knee, then founded a prosthetics company that still operates today. War helped turn prosthetics into a large-scale industry.",
    leap: "From solo craft to industry: wars accelerate innovation.",
    age: "old",
  },
  {
    id: "myo",
    year: "1960 CE",
    sort: 6,
    title: "The Myoelectric Hand",
    place: "Moscow · then Boston",
    material: "Metal, plastic, and electrodes",
    short: "A limb that listens to muscle signals",
    body:
      "In 1960, Russian scientist Alexander Kobrinsky introduced the first clinically practical myoelectric hand. Electrodes on the skin detect the faint electrical signal produced when a muscle contracts, prompting a small motor to open or close the hand. Early versions relied on heavy batteries worn on a waist belt.",
    leap: "Electronics: muscle electricity controls the prosthesis.",
    age: "new",
  },
  {
    id: "smart",
    year: "1997–Present",
    sort: 7,
    title: "The Smart Prosthesis",
    place: "Worldwide",
    material: "Carbon fiber, titanium, and microprocessors",
    short: "Microprocessor knee and springy foot",
    body:
      "In 1997, the first fully microprocessor-controlled prosthetic knee arrived, measuring motion dozens of times per second and adjusting hydraulic resistance on every step. Alongside it came springy carbon-fiber blades used by athletes in races, and bionic hands whose fingers move individually.",
    leap: "Intelligence: sensors and a processor adapt to the wearer.",
    age: "new",
  },
];

export type CauseItem = { readonly t: string; readonly b: string; readonly icon: string };

export const CAUSES_EN: readonly CauseItem[] = [
  { t: "Accidents & Injuries", b: "Road collisions, workplace incidents, and severe trauma are among the leading causes of limb loss.", icon: "bolt" },
  { t: "Medical Conditions", b: "Certain conditions such as diabetes complications and circulatory disorders may require amputation to save a patient's life.", icon: "pulse" },
  { t: "Wars & Conflicts", b: "Since ancient times, wars have left large numbers of injured people and pushed inventors to build better limbs.", icon: "shield" },
  { t: "Congenital Differences", b: "Some children are born without a limb or part of one, needing prostheses that grow alongside them.", icon: "seed" },
];

export const SORT_ITEMS_EN: { id: string; label: string; age: "old" | "new" }[] = [
  { id: "wood", label: "Hand-carved wood", age: "old" },
  { id: "bronze", label: "Bronze sheathing", age: "old" },
  { id: "strap", label: "Leather straps", age: "old" },
  { id: "springs", label: "Iron springs & gears", age: "old" },
  { id: "carbon", label: "Carbon fiber", age: "new" },
  { id: "chip", label: "Microprocessor & sensors", age: "new" },
  { id: "emg", label: "Muscle-signal electrodes", age: "new" },
  { id: "print", label: "3D printing", age: "new" },
];

export type FactItem = { readonly k: string; readonly unit: string; readonly t: string };

export const FACTS_EN: readonly FactItem[] = [
  { k: "40", unit: "%", t: "of body weight can be carried by the big toe while walking—which is why the Cairo Toe was carved from hardwood." },
  { k: "1884", unit: "CE", t: "The year the Capua Leg was discovered; it was later destroyed in an air raid in 1941." },
  { k: "2", unit: "hands", t: "Iron hands were forged for knight Götz, and both remain on display at Jagsthausen Castle." },
  { k: "50,000", unit: "amputations", t: "and more occurred during four years of the American Civil War, making prosthetic innovation an urgent necessity." },
];

export function getEras(locale: MeLocale): Era[] {
  return locale === "en" ? ERAS_EN : ERAS;
}

export function getCauses(locale: MeLocale): readonly CauseItem[] {
  return locale === "en" ? CAUSES_EN : CAUSES;
}

export function getSortItems(locale: MeLocale) {
  return locale === "en" ? SORT_ITEMS_EN : SORT_ITEMS;
}

export function getFacts(locale: MeLocale): readonly FactItem[] {
  return locale === "en" ? FACTS_EN : FACTS;
}
