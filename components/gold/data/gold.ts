/* Content for «معدن الخلود والأبدية», based on the activity file by Rawan Hossam El-Atreby,
   with figures checked against museum and academic sources. */

export const SACRED = [
  {
    t: "لحم الآلهة",
    tEn: "Flesh of the Gods",
    b: "اعتقد المصري القديم أن أجساد الآلهة من ذهب، وأن إله الشمس رع جسده ذهب خالص يتلألأ مثل الشمس.",
    bEn: "Ancient Egyptians believed the gods' bodies were made of gold, and that the sun god Ra had skin of pure gold glowing like the sun.",
    icon: "sun",
  },
  {
    t: "معدن لا يفنى",
    tEn: "An Imperishable Metal",
    b: "الذهب لا يصدأ ولا يفقد بريقه مهما مرت عليه السنين، لذلك صار رمزًا للخلود والحياة الأبدية.",
    bEn: "Gold never rusts or loses its luster no matter how many centuries pass, making it the ultimate symbol of immortality and eternal life.",
    icon: "ankh",
  },
  {
    t: "رمز القوة والمُلك",
    tEn: "Symbol of Power & Kingship",
    b: "كان الملك يتزين بالذهب ليظهر أنه من نسل الآلهة، فارتبط الذهب بالسلطة والحكم.",
    bEn: "Pharaohs adorned themselves with gold to show their divine lineage, linking the metal closely with royal authority and rule.",
    icon: "crown",
  },
  {
    t: "الجمال والثراء",
    tEn: "Beauty & Wealth",
    b: "تزيّن به الرجال والنساء، وكان علامة على المكانة والثراء في المجتمع المصري.",
    bEn: "Worn by both men and women, gold was prized as a mark of beauty, status, and prosperity in Egyptian society.",
    icon: "gem",
  },
] as const;

export type Use = {
  id: string;
  title: string;
  titleEn: string;
  body: string;
  bodyEn: string;
  field: "فني" | "ديني" | "سياسي" | "علمي";
  fieldEn: "Artistic" | "Religious" | "Political" | "Scientific";
};

// The six uses listed in the activity file.
export const USES: Use[] = [
  {
    id: "jewelry",
    title: "الحلي والمجوهرات",
    titleEn: "Jewelry & Ornaments",
    body: "قلائد وأساور وأقراط وخواتم وتمائم، رصّعها الصائغ بالأحجار الكريمة مثل اللازورد والعقيق والفيروز.",
    bodyEn: "Necklaces, bracelets, earrings, rings, and amulets inlaid by goldsmiths with semiprecious stones such as lapis lazuli, carnelian, and turquoise.",
    field: "فني",
    fieldEn: "Artistic",
  },
  {
    id: "medical",
    title: "الأدوات الطبية والجراحية",
    titleEn: "Medical & Surgical Tools",
    body: "دخل الذهب في صنع بعض الأدوات الدقيقة، لأنه لا يصدأ ولا يتفاعل مع الجسم.",
    bodyEn: "Gold was used in delicate medical and dental work because it never rusts and does not react with the human body.",
    field: "علمي",
    fieldEn: "Scientific",
  },
  {
    id: "vessels",
    title: "الأواني",
    titleEn: "Vessels & Goblets",
    body: "صُنعت منه أوانٍ وكؤوس للقصور والمعابد، ووُضعت مع المتوفى في مقبرته.",
    bodyEn: "Bowls, jars, and chalices were fashioned from gold for palaces and temples, and placed inside tombs for the afterlife.",
    field: "ديني",
    fieldEn: "Religious",
  },
  {
    id: "lamps",
    title: "المصابيح",
    titleEn: "Lamps",
    body: "زُيّنت به المصابيح، فكان بريقه يعكس الضوء ويملأ المكان نورًا.",
    bodyEn: "Lamps adorned with gold reflected flickering candlelight, filling halls and sanctuaries with warm radiance.",
    field: "فني",
    fieldEn: "Artistic",
  },
  {
    id: "statues",
    title: "التماثيل",
    titleEn: "Statues",
    body: "كُسيت تماثيل الآلهة والملوك بالذهب أو صُنعت منه، لأن الذهب هو جسد الإله.",
    bodyEn: "Statues of deities and pharaohs were cast in gold or gilded with gold leaf, because gold was considered the very flesh of the gods.",
    field: "ديني",
    fieldEn: "Religious",
  },
  {
    id: "weapons",
    title: "الأسلحة والدروع",
    titleEn: "Weapons & Shields",
    body: "زُيّنت به خناجر الملوك ودروعهم، مثل خنجر توت عنخ آمون الذهبي، رمزًا للقوة.",
    bodyEn: "Royal daggers and ceremonial shields—such as Tutankhamun's famous golden dagger—were decorated with gold as emblems of power.",
    field: "سياسي",
    fieldEn: "Political",
  },
];

export const REGIONS = [
  {
    id: "east",
    title: "الصحراء الشرقية",
    titleEn: "Eastern Desert",
    correct: true,
    note: "بين النيل والبحر الأحمر، وفيها وادي الحمامات ومنجم بئر أم فواخير الذي رسمته بردية تورين.",
    noteEn: "Between the Nile and the Red Sea, home to Wadi Hammamat and the Bir Umm Fawakhir mine depicted on the Turin Papyrus.",
  },
  {
    id: "nubia",
    title: "بلاد النوبة",
    titleEn: "Nubia",
    correct: true,
    note: "جنوب مصر، وكانت من أغنى مصادر الذهب، ويرى بعض العلماء أن اسمها مرتبط بكلمة «نوب» أي الذهب.",
    noteEn: "South of Egypt and one of its richest gold sources; many scholars connect its name to the Egyptian word 'nub,' meaning gold.",
  },
  {
    id: "west",
    title: "الصحراء الغربية",
    titleEn: "Western Desert",
    correct: false,
    note: "اشتهرت بالواحات، لكنها لم تكن المصدر الرئيسي للذهب.",
    noteEn: "Known for its fertile oases, but not a primary source of gold.",
  },
  {
    id: "delta",
    title: "الدلتا",
    titleEn: "Nile Delta",
    correct: false,
    note: "أرض زراعية خصبة من طمي النيل، وليست منطقة صخور تحتوي على عروق الذهب.",
    noteEn: "Rich farmland built from Nile silt rather than rocky mountains holding gold veins.",
  },
] as const;

export const TECHNIQUES = [
  {
    t: "الطَّرق",
    tEn: "Hammering",
    b: "يُطرق الذهب بالمطرقة حتى يصير رقائق رفيعة جدًا، وبهذه الطريقة صُنع قناع توت عنخ آمون.",
    bEn: "Gold is hammered into paper-thin sheets—the very method used to shape Tutankhamun's golden mask.",
  },
  {
    t: "الصب",
    tEn: "Casting",
    b: "يُصهر الذهب ويُصب في قوالب لصنع التماثيل الصغيرة والحلي.",
    bEn: "Molten gold is poured into molds to create small figurines, amulets, and jewelry.",
  },
  {
    t: "التطعيم",
    tEn: "Inlaying",
    b: "تُثبّت الأحجار الملونة والزجاج داخل خلايا من الذهب، فتظهر الألوان زاهية كالفسيفساء.",
    bEn: "Colored gemstones and glass are fitted inside tiny gold cells, producing vivid mosaic-like patterns.",
  },
  {
    t: "التذهيب",
    tEn: "Gilding",
    b: "تُلصق رقائق الذهب على الخشب أو الحجر، فيبدو القطعة كأنها من الذهب الخالص.",
    bEn: "Paper-thin gold leaf is applied over wood or stone so objects gleam as though cast from solid gold.",
  },
];

export const COLORS = [
  { name: "الأسود", nameEn: "Black", hex: "#1a1a1a", source: "الفحم", sourceEn: "Charcoal", meaning: "طمي النيل والخصوبة والبعث", meaningEn: "Nile silt, fertility & rebirth" },
  { name: "الأبيض", nameEn: "White", hex: "#ece6d8", source: "الجبس والحجر الجيري", sourceEn: "Gypsum & limestone", meaning: "النقاء والطهارة", meaningEn: "Purity & sacredness" },
  { name: "الأحمر", nameEn: "Red", hex: "#a8432f", source: "المغرة الحمراء", sourceEn: "Red ochre", meaning: "الحياة والطاقة، والصحراء أحيانًا", meaningEn: "Life, energy & sometimes the desert" },
  { name: "الأصفر", nameEn: "Yellow", hex: "#d9a441", source: "المغرة الصفراء", sourceEn: "Yellow ochre", meaning: "الشمس والذهب والخلود", meaningEn: "The sun, gold & eternity" },
  { name: "الأزرق", nameEn: "Blue", hex: "#2e4f9e", source: "الأزرق المصري المصنوع", sourceEn: "Synthetic Egyptian blue", meaning: "السماء والماء والحماية", meaningEn: "The sky, water & protection" },
  { name: "الأخضر", nameEn: "Green", hex: "#3d8a5a", source: "حجر الملاخيت", sourceEn: "Malachite stone", meaning: "النمو والحياة الجديدة", meaningEn: "Growth & new life" },
];

export type MaskPart = {
  id: string;
  title: string;
  titleEn: string;
  body: string;
  bodyEn: string;
  material: string;
  materialEn: string;
};

export const MASK_PARTS: MaskPart[] = [
  {
    id: "nemes",
    title: "غطاء الرأس (النمس)",
    titleEn: "Nemes Headcloth",
    body: "غطاء الرأس الملكي المخطط، تتبادل فيه خطوط الذهب مع خطوط زرقاء من الزجاج الملون.",
    bodyEn: "The striped royal headdress, alternating bands of hammered gold with deep blue bands of colored glass.",
    material: "ذهب وزجاج أزرق",
    materialEn: "Gold & blue glass",
  },
  {
    id: "brow",
    title: "النسر والكوبرا",
    titleEn: "Vulture & Cobra",
    body: "على الجبين رأس النسر (الإلهة نخبت) والكوبرا (الإلهة واجيت)، رمزا الحماية وحكم مصر العليا والسفلى.",
    bodyEn: "On the brow sit the vulture (goddess Nekhbet) and cobra (goddess Wadjet), emblems of protection and rule over Upper and Lower Egypt.",
    material: "ذهب ولازورد وعقيق",
    materialEn: "Gold, lapis lazuli & carnelian",
  },
  {
    id: "eyes",
    title: "العينان",
    titleEn: "The Eyes",
    body: "بياض العين من الكوارتز، والحدقة من حجر الأوبسيديان الأسود، والكحل والحاجبان من اللازورد الأزرق.",
    bodyEn: "The whites of the eyes are quartz, the pupils are black obsidian, and the kohl outlines and eyebrows are inlaid with blue lapis lazuli.",
    material: "كوارتز وأوبسيديان ولازورد",
    materialEn: "Quartz, obsidian & lapis lazuli",
  },
  {
    id: "beard",
    title: "اللحية المستعارة",
    titleEn: "Ceremonial Beard",
    body: "لحية ملكية مضفورة ترمز إلى الإله أوزير. انفصلت عن القناع وقت اكتشافه، ثم أُعيد تثبيتها.",
    bodyEn: "A braided royal beard symbolizing the god Osiris. It had detached from the mask when discovered and was later reattached.",
    material: "ذهب ولازورد",
    materialEn: "Gold & lapis lazuli",
  },
  {
    id: "collar",
    title: "القلادة العريضة",
    titleEn: "Broad Collar",
    body: "قلادة من صفوف الأحجار الملونة والزجاج، وتنتهي على الكتفين برأسي صقر.",
    bodyEn: "A wide collar of concentric bands of semiprecious stones and glass, terminating at each shoulder in a falcon head.",
    material: "عقيق وفيروز وأمازونيت وزجاج",
    materialEn: "Carnelian, turquoise, amazonite & glass",
  },
  {
    id: "back",
    title: "النص على الظهر",
    titleEn: "Back Inscription",
    body: "على ظهر القناع والكتفين نص من الفصل 151 من «كتاب الموتى»، يحمي أعضاء الملك ويرشده في العالم الآخر.",
    bodyEn: "Across the back and shoulders runs a spell from Chapter 151 of the Book of the Dead, protecting the king's body and guiding him through the afterlife.",
    material: "نقش في الذهب",
    materialEn: "Engraved in gold",
  },
];

export const MASK_FACTS = [
  { k: "54", unit: "سم", unitEn: "cm", t: "ارتفاع القناع، وعرضه 39.3 سم، وعمقه 49 سم.", tEn: "Height of the mask—measuring 39.3 cm wide and 49 cm deep." },
  { k: "10.23", unit: "كجم", unitEn: "kg", t: "وزن الذهب في القناع، أي نحو 10 كيلوجرامات من الذهب عالي النقاء.", tEn: "Weight of gold in the mask—over 10 kilograms of high-purity gold." },
  { k: "2", unit: "طبقتان", unitEn: "sheets", t: "من الذهب طُرقتا معًا حتى صارتا قطعة واحدة، ثم نُقشتا وصُقلتا ورُصّعتا.", tEn: "Sheets of gold hammered together into one piece, then chased, burnished, and inlaid." },
  { k: "1925", unit: "م", unitEn: "CE", t: "عام العثور على القناع فوق وجه المومياء، بعد اكتشاف المقبرة KV62 عام 1922.", tEn: "The year the mask was uncovered over the mummy's face, following the discovery of tomb KV62 in 1922." },
] as const;

export type GlyphEntry = { g: string; n: string; nEn: string };

/* Arabic letters → uniliteral hieroglyph signs (a simplified classroom alphabet). */
export const GLYPHS: Record<string, GlyphEntry> = {
  ا: { g: "𓄿", n: "نسر", nEn: "Vulture" },
  أ: { g: "𓄿", n: "نسر", nEn: "Vulture" },
  إ: { g: "𓇋", n: "بوصة", nEn: "Reed leaf" },
  آ: { g: "𓄿", n: "نسر", nEn: "Vulture" },
  ء: { g: "𓄿", n: "نسر", nEn: "Vulture" },
  ع: { g: "𓂝", n: "ذراع", nEn: "Forearm" },
  ب: { g: "𓃀", n: "قدم", nEn: "Foot" },
  ت: { g: "𓏏", n: "رغيف خبز", nEn: "Bread loaf" },
  ة: { g: "𓏏", n: "رغيف خبز", nEn: "Bread loaf" },
  ث: { g: "𓏏", n: "رغيف خبز", nEn: "Bread loaf" },
  ج: { g: "𓎼", n: "حامل جرة", nEn: "Jar stand" },
  ح: { g: "𓎛", n: "فتيل", nEn: "Twisted flax" },
  خ: { g: "𓐍", n: "مشيمة", nEn: "Sieve" },
  د: { g: "𓂧", n: "يد", nEn: "Hand" },
  ذ: { g: "𓂧", n: "يد", nEn: "Hand" },
  ر: { g: "𓂋", n: "فم", nEn: "Mouth" },
  ز: { g: "𓊃", n: "مزلاج", nEn: "Door bolt" },
  س: { g: "𓋴", n: "قطعة قماش", nEn: "Folded cloth" },
  ش: { g: "𓈙", n: "بحيرة", nEn: "Pool" },
  ص: { g: "𓋴", n: "قطعة قماش", nEn: "Folded cloth" },
  ض: { g: "𓂧", n: "يد", nEn: "Hand" },
  ط: { g: "𓏏", n: "رغيف خبز", nEn: "Bread loaf" },
  ظ: { g: "𓂧", n: "يد", nEn: "Hand" },
  غ: { g: "𓎼", n: "حامل جرة", nEn: "Jar stand" },
  ف: { g: "𓆑", n: "أفعى مقرنة", nEn: "Horned viper" },
  ق: { g: "𓈎", n: "تل", nEn: "Hill slope" },
  ك: { g: "𓎡", n: "سلة", nEn: "Basket" },
  ل: { g: "𓃭", n: "أسد", nEn: "Lion" },
  م: { g: "𓅓", n: "بومة", nEn: "Owl" },
  ن: { g: "𓈖", n: "ماء", nEn: "Water" },
  ه: { g: "𓉔", n: "مسكن", nEn: "Reed shelter" },
  و: { g: "𓅱", n: "كتكوت السمان", nEn: "Quail chick" },
  ؤ: { g: "𓅱", n: "كتكوت السمان", nEn: "Quail chick" },
  ي: { g: "𓇌", n: "بوصتان", nEn: "Two reeds" },
  ى: { g: "𓇌", n: "بوصتان", nEn: "Two reeds" },
  ئ: { g: "𓇌", n: "بوصتان", nEn: "Two reeds" },
};

/* Latin digraphs → uniliteral Egyptian hieroglyphs (checked before single letters). */
export const LATIN_DIGRAPHS: Record<string, GlyphEntry> = {
  sh: { g: "𓈙", n: "بحيرة", nEn: "Pool" },
  kh: { g: "𓐍", n: "مشيمة", nEn: "Sieve" },
  ch: { g: "𓍿", n: "حبل", nEn: "Tethering rope" },
  th: { g: "𓍿", n: "حبل", nEn: "Tethering rope" },
};

/* Latin letters (A–Z) → uniliteral Egyptian hieroglyph signs (simplified classroom alphabet). */
export const LATIN_GLYPHS: Record<string, GlyphEntry> = {
  a: { g: "𓄿", n: "نسر", nEn: "Vulture" },
  b: { g: "𓃀", n: "قدم", nEn: "Foot" },
  c: { g: "𓎡", n: "سلة", nEn: "Basket" },
  d: { g: "𓂧", n: "يد", nEn: "Hand" },
  e: { g: "𓇋", n: "بوصة", nEn: "Reed leaf" },
  f: { g: "𓆑", n: "أفعى مقرنة", nEn: "Horned viper" },
  g: { g: "𓎼", n: "حامل جرة", nEn: "Jar stand" },
  h: { g: "𓉔", n: "مسكن", nEn: "Reed shelter" },
  i: { g: "𓇋", n: "بوصة", nEn: "Reed leaf" },
  j: { g: "𓆓", n: "كوبرا", nEn: "Cobra" },
  k: { g: "𓎡", n: "سلة", nEn: "Basket" },
  l: { g: "𓃭", n: "أسد", nEn: "Lion" },
  m: { g: "𓅓", n: "بومة", nEn: "Owl" },
  n: { g: "𓈖", n: "ماء", nEn: "Water" },
  o: { g: "𓅱", n: "كتكوت السمان", nEn: "Quail chick" },
  p: { g: "𓊪", n: "مقعد", nEn: "Stool" },
  q: { g: "𓈎", n: "تل", nEn: "Hill slope" },
  r: { g: "𓂋", n: "فم", nEn: "Mouth" },
  s: { g: "𓋴", n: "قطعة قماش", nEn: "Folded cloth" },
  t: { g: "𓏏", n: "رغيف خبز", nEn: "Bread loaf" },
  u: { g: "𓅱", n: "كتكوت السمان", nEn: "Quail chick" },
  v: { g: "𓆑", n: "أفعى مقرنة", nEn: "Horned viper" },
  w: { g: "𓅱", n: "كتكوت السمان", nEn: "Quail chick" },
  x: { g: "𓐍", n: "مشيمة", nEn: "Sieve" },
  y: { g: "𓇌", n: "بوصتان", nEn: "Two reeds" },
  z: { g: "𓊃", n: "مزلاج", nEn: "Door bolt" },
};

export type QuizQ = {
  subject: string;
  subjectEn: string;
  q: string;
  qEn: string;
  options: string[];
  optionsEn: string[];
  answer: number;
  why: string;
  whyEn: string;
};

// The six cross-curricular questions from the activity file.
export const QUIZ: QuizQ[] = [
  {
    subject: "تاريخ",
    subjectEn: "History",
    q: "أي مما يلي لم يكن من استخدامات الذهب في مصر القديمة؟",
    qEn: "Which of the following was NOT a use of gold in ancient Egypt?",
    options: ["الحلي والمجوهرات", "التماثيل", "الأسلحة والدروع", "صناعة الورق"],
    optionsEn: ["Jewelry & ornaments", "Statues", "Weapons & shields", "Making paper"],
    answer: 3,
    why: "صُنع الورق من نبات البردي، أما الذهب فاستُخدم في الحلي والتماثيل والأواني والمصابيح والأسلحة والأدوات الطبية.",
    whyEn: "Paper was made from the papyrus plant, while gold was used for jewelry, statues, vessels, lamps, weapons, and medical tools.",
  },
  {
    subject: "جغرافيا",
    subjectEn: "Geography",
    q: "أين توجد أهم مناجم الذهب في مصر القديمة؟",
    qEn: "Where were the most important gold mines of ancient Egypt located?",
    options: ["الدلتا", "الصحراء الشرقية والنوبة", "ساحل البحر المتوسط", "واحة سيوة"],
    optionsEn: ["The Nile Delta", "The Eastern Desert & Nubia", "The Mediterranean coast", "Siwa Oasis"],
    answer: 1,
    why: "عروق الذهب في صخور الصحراء الشرقية بين النيل والبحر الأحمر، وفي بلاد النوبة جنوبًا.",
    whyEn: "Gold veins ran through the rocks of the Eastern Desert between the Nile and the Red Sea, as well as in Nubia to the south.",
  },
  {
    subject: "علوم",
    subjectEn: "Science",
    q: "لماذا بقي القناع لامعًا أكثر من 3000 عام؟",
    qEn: "Why has the mask remained shiny for more than 3,000 years?",
    options: ["لأن الذهب لا يصدأ", "لأنه مطلي بالزيت", "لأنه بلاستيك", "لأنه نُظّف كل يوم"],
    optionsEn: ["Because gold does not rust", "Because it is coated in oil", "Because it is made of plastic", "Because it was polished daily"],
    answer: 0,
    why: "الذهب لا يتفاعل مع الهواء والماء، فلا يصدأ ولا يفقد بريقه.",
    whyEn: "Gold does not react with air or water, so it never rusts or loses its luster.",
  },
  {
    subject: "فن ورسم",
    subjectEn: "Art",
    q: "ما اللون الذي رمز عند المصري القديم إلى السماء والحماية؟",
    qEn: "Which color symbolized the sky and protection in ancient Egypt?",
    options: ["الأحمر", "الأخضر", "الأزرق", "الأسود"],
    optionsEn: ["Red", "Green", "Blue", "Black"],
    answer: 2,
    why: "الأزرق لون السماء والماء، وصنع المصريون صبغة «الأزرق المصري» بأنفسهم.",
    whyEn: "Blue was the color of the sky and water, and ancient Egyptians invented their own synthetic pigment called 'Egyptian blue.'",
  },
  {
    subject: "رياضيات",
    subjectEn: "Math",
    q: "كم يبلغ ارتفاع قناع توت عنخ آمون تقريبًا؟",
    qEn: "Approximately how tall is Tutankhamun's golden mask?",
    options: ["15 سم", "54 سم", "1 متر", "2 متر"],
    optionsEn: ["15 cm", "54 cm", "1 meter", "2 meters"],
    answer: 1,
    why: "ارتفاعه 54 سم، ووزنه نحو 10 كيلوجرامات من الذهب.",
    whyEn: "It stands 54 cm tall and weighs just over 10 kilograms of gold.",
  },
  {
    subject: "لغة",
    subjectEn: "Language",
    q: "ما اسم الإطار البيضاوي الذي يُكتب داخله اسم الملك بالهيروغليفية؟",
    qEn: "What is the oval frame that encloses a pharaoh's name in hieroglyphs called?",
    options: ["البردية", "الخرطوش", "المسلة", "الجعران"],
    optionsEn: ["Papyrus", "Cartouche", "Obelisk", "Scarab"],
    answer: 1,
    why: "الخرطوش إطار بيضاوي يحيط باسم الملك ليحميه، مثل خرطوش توت عنخ آمون في ملف النشاط.",
    whyEn: "A cartouche is an oval loop surrounding a royal name to protect it, such as the cartouche of Tutankhamun.",
  },
];
