"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Header } from "@/components/home/Header";
import { Hero } from "@/components/home/Hero";
import { MapSection } from "@/components/home/Section2";
import { GallerySection } from "@/components/home/Section3";
import { AIGuide } from "@/components/home/Section4";
import {
    AnimatePresence,
    motion,
    useInView,
    useMotionValue,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import {
    Cormorant_Garamond,
    Manrope,
    Noto_Kufi_Arabic,
} from "next/font/google";
import {
    Accessibility,
    ArrowRight,
    ArrowUpRight,
    Baby,
    BookOpen,
    Bus,
    Check,
    Clock,
    Compass,
    Globe,
    Headphones,
    Info,
    Landmark,
    Layers,
    Library,
    MapPin,
    Menu,
    Pause,
    Play,
    RotateCcw,
    Route,
    Search,
    Send,
    SlidersHorizontal,
    Sparkles as SparklesIcon,
    Ticket,
    Video,
    Wallet,
    X,
} from "lucide-react";
import "leaflet/dist/leaflet.css";

const serif = Cormorant_Garamond({
    subsets: ["latin"],
    weight: ["400", "500", "600"],
    style: ["normal", "italic"],
    display: "swap",
});
const sans = Manrope({
    subsets: ["latin"],
    weight: ["300", "400", "500", "600"],
    display: "swap",
});
const arabic = Noto_Kufi_Arabic({
    subsets: ["arabic"],
    weight: ["300", "400", "500", "600"],
    display: "swap",
});

const C = {
    black: "#050707",
    charcoal: "#101412",
    gold: "#C5A06A",
    champagne: "#E0BD86",
    turquoise: "#16A6A0",
    ivory: "#E8E2D8",
    gray: "#AAA9A3",
    bronze: "#705337",
};

const EASE = [0.22, 1, 0.36, 1];
// BrandMark

/* Prototype dataset — illustrative content, approximate coordinates */
const DESTINATIONS = [
    {
        id: "gem",
        name: "Grand Egyptian Museum",
        city: "Giza",
        governorate: "Giza",
        category: "Museum",
        period: "Multi-period",
        collection: "Royal & Pharaonic",
        lat: 29.9946,
        lng: 31.1186,
        img: "/musemap/gem.png",
        desc: "A monumental museum beside the Giza plateau dedicated to ancient Egyptian heritage, including collections associated with King Tutankhamun.",
    },
    {
        id: "tahrir",
        name: "The Egyptian Museum, Tahrir",
        city: "Cairo",
        governorate: "Cairo",
        category: "Museum",
        period: "Multi-period",
        collection: "Pharaonic antiquities",
        lat: 30.0478,
        lng: 31.2336,
        img: "/musemap/tahrir.png",
        desc: "One of the oldest archaeological museums in the region, located in central Cairo and home to a vast collection of pharaonic antiquities.",
    },
    {
        id: "nmec",
        name: "National Museum of Egyptian Civilization",
        city: "Cairo",
        governorate: "Cairo",
        category: "Museum",
        period: "Prehistoric to Modern",
        collection: "Royal Mummies",
        lat: 30.0083,
        lng: 31.2483,
        img: "/musemap/nmec.png",
        desc: "Tells the story of Egyptian civilization across its eras and hosts the Royal Mummies Hall in Fustat.",
    },
    {
        id: "alex",
        name: "Alexandria National Museum",
        city: "Alexandria",
        governorate: "Alexandria",
        category: "Museum",
        period: "Greco-Roman",
        collection: "Multi-period",
        lat: 31.2001,
        lng: 29.9131,
        img: "/musemap/corridor.png",
        desc: "A regional museum presenting Alexandria’s layered history, from pharaonic times through the Greco-Roman and later periods.",
    },
    {
        id: "luxor",
        name: "Luxor Museum",
        city: "Luxor",
        governorate: "Luxor",
        category: "Museum",
        period: "New Kingdom",
        collection: "Statuary",
        lat: 25.7069,
        lng: 32.642,
        img: "/musemap/mask.png",
        desc: "A museum on the Nile corniche of Luxor known for refined statuary and objects from the Theban region.",
    },
    {
        id: "karnak",
        name: "Karnak Temple Complex",
        city: "Luxor",
        governorate: "Luxor",
        category: "Archaeological Site",
        period: "New Kingdom",
        collection: "Temple architecture",
        lat: 25.7188,
        lng: 32.6573,
        img: "/musemap/karnak.png",
        desc: "A vast temple complex in ancient Thebes, famous for its Great Hypostyle Hall of towering carved columns.",
    },
    {
        id: "nubian",
        name: "Nubian Museum",
        city: "Aswan",
        governorate: "Aswan",
        category: "Museum",
        period: "Nubian",
        collection: "Nubian heritage",
        lat: 24.0789,
        lng: 32.8888,
        img: "/musemap/canopic.png",
        desc: "A museum in Aswan devoted to the history, art and living culture of Nubia.",
    },
    {
        id: "abusimbel",
        name: "Abu Simbel Temples",
        city: "Aswan",
        governorate: "Aswan",
        category: "Archaeological Site",
        period: "New Kingdom",
        collection: "Rock-cut temples",
        lat: 22.3372,
        lng: 31.6258,
        img: "/musemap/closing.png",
        desc: "Two rock-cut temples built in the reign of Ramesses II, relocated in the 1960s to protect them from rising waters.",
    },
];

const I18N = {
    en: {
        nav: [
            ["map", "Map"],
            ["museums", "Museums"],
            ["ai", "AI Guide"],
            ["journeys", "Journeys"],
            ["education", "Education"],
            ["culture", "Culture"],
            ["knowledge", "Insights"],
        ],
        eyebrow: ["Explore", "Discover", "Preserve"],
        h1a: ["Egypt’s", "Ancient", "Wonders."],
        h1b: ["Reimagined", "for", "the", "Digital", "Age."],
        goldWords: ["Ancient", "Wonders.", "Digital", "Age."],
        sub: "A unified digital gateway to Egypt’s museums, artifacts, cultural journeys and intelligent learning — mapped, connected and brought to life.",
        search: "Search a museum, artifact …",
        cta1: "Begin Your Discovery",
        cta2: "Explore the Map",
        scroll: "Scroll to enter",
        begin: "Begin",
        heroPanels: {
            panelsA: {
                title: "Tutankhamun",
                meta: "New Kingdom",
                sub: "18th Dynasty",
            },
            panelsB: {
                title: "Canopic Jar",
                meta: "Funerary objects",
                sub: "Egyptian Museum, Cairo",
            },
        },
        section2: {
            eyebrow: "01 — The Living Map",
            title: "Every Destination",
            gold: "Has a Story.",
            lead: "Trace the Nile from the Mediterranean to Nubia. Filter museums and archaeological sites, then step into each place’s story.",
        },
        section3: {
            eyebrow: "02 — The Collection",
            title: "Halls of",
            gold: "Living Memory.",
            lead: " From the Giza plateau to the galleries of Tahrir and Fustat — wander through Egypt’s great museums and the artifacts that carry five thousand years of story.",
            category: "Featured museum · Giza",
            titlePart1: "The Grand",
            titleEmphasized: "Egyptian",
            titlePart2: "Museum",
            buttonText: "Discover on the map",
            tags: "Royal & Pharaonic · Multi-period",
            description1:
                "A monumental museum beside the Giza plateau dedicated to ancient Egyptian heritage, including collections associated with King Tutankhamun.",
            discoverButton: "Discover",
            card1: {
                category: "Museum · Cairo",
                name: "The Egyptian Museum, Tahrir",
                desc: "One of the oldest archaeological museums in the region, located in central Cairo and home to a vast collection of pharaonic antiquities.",
            },
            card2: {
                category: "Museum · Cairo",
                name: "National Museum of Egyptian Civilization",
                desc: "Tells the story of Egyptian civilization across its eras and hosts the Royal Mummies Hall in Fustat.",
            },
            highlights: "Artifact highlights",
            artifacts: [
                {
                    id: "a1",
                    name: "Golden Funerary Mask",
                    period: "New Kingdom",
                    category: "Royal regalia",
                    museum: "Grand Egyptian Museum",
                    img: "/musemap/mask.png",
                },
                {
                    id: "a2",
                    name: "Alabaster Canopic Jar",
                    period: "New Kingdom",
                    category: "Funerary objects",
                    museum: "The Egyptian Museum, Tahrir",
                    img: "/musemap/canopic.png",
                },
                {
                    id: "a3",
                    name: "Winged Scarab Pectoral",
                    period: "Middle Kingdom",
                    category: "Jewellery",
                    museum: "The Egyptian Museum, Tahrir",
                    img: "/musemap/scarab.png",
                },
                {
                    id: "a4",
                    name: "Hypostyle Column Reliefs",
                    period: "New Kingdom",
                    category: "Architecture",
                    museum: "Karnak Temple Complex",
                    img: "/musemap/karnak.png",
                },
                {
                    id: "a5",
                    name: "Royal Mummies Hall",
                    period: "New Kingdom",
                    category: "Funerary objects",
                    museum: "National Museum of Egyptian Civilization",
                    img: "/musemap/nmec.png",
                },
                {
                    id: "a6",
                    name: "Colossal Seated Statues",
                    period: "New Kingdom",
                    category: "Statuary",
                    museum: "Abu Simbel Temples",
                    img: "/musemap/closing.png",
                },
                {
                    id: "a7",
                    name: "Hall of Statues",
                    period: "Greco-Roman",
                    category: "Statuary",
                    museum: "Alexandria National Museum",
                    img: "/musemap/corridor.png",
                },
            ],
        },
        closingA: "Preserving the Past.",
        closingB: "Empowering the Future.",
    },
    ar: {
        nav: [
            ["map", "الخريطة"],
            ["museums", "المتاحف"],
            ["ai", "المرشد الذكي"],
            ["journeys", "المسارات"],
            ["education", "التعليم"],
            ["culture", "الثقافة"],
            ["knowledge", "التحليلات"],
        ],
        eyebrow: ["استكشف", "اكتشف", "احفظ"],
        h1a: ["عجائب", "مصر", "القديمة."],
        h1b: ["برؤية", "جديدة", "للعصر", "الرقمي."],
        goldWords: ["مصر", "القديمة.", "الرقمي."],
        sub: "بوابة رقمية موحدة للقطع الأثرية والمتاحف والمناطق الثقافية في مصر — مصممة ومربوطة بذكاء لتعود إلى الحياة.",
        search: "ابحث عن متحف أو قطعة أثرية …",
        cta1: "ابدأ رحلة الاكتشاف",
        cta2: "استكشف الخريطة",
        scroll: "مرّر للدخول",
        begin: "ابدأ",
        heroPanels: {
            panelsA: {
                title: "توت عنخ آمون",
                meta: "الدولة الحديثة",
                sub: "الأسرة الثامنة عشرة",
            },
            panelsB: {
                title: "أواني كانوبية",
                meta: "مقتنيات جنائزية",
                sub: "المتحف المصري بالقاهرة",
            },
        },
        section2: {
            eyebrow: "01 — الخريطة الحية",
            title: "كل وجهة",
            gold: "لها حكاية.",
            lead: "تتبع مسار النيل من البحر المتوسط إلى النوبة. قم بتصفية المتاحف والمواقع الأثرية، ثم انطلق في قصة كل مكان.",
        },
        section3: {
            eyebrow: "02 — المجموعات",
            title: " قاعات ",
            gold: "الذاكرة الحية",
            lead: "من هضبة الجيزة إلى قاعات التحرير والفسطاط — تجول بين أعظم متاحف مصر والقطع الأثرية التي تحمل خمسة آلاف عام من التاريخ.",
            category: "متحف مميز · الجيزة",
            titlePart1: "المتحف",
            titleEmphasized: "المصري",
            titlePart2: "الكبير",
            buttonText: "اكتشف على الخريطة",
            tags: "ملكي وفرعوني · متعدد العصور",
            description1:
                "متحف صرخي بجوار هضبة الجيزة مخصص للتراث المصري القديم، بما في ذلك المجموعات المرتبطة بالملك توت عنخ آمون.",
            discoverButton: "اكتشف",
            card1: {
                category: "متحف · القاهرة",
                name: "المتحف المصري بالتحرير",
                desc: "واحد من أقدم المتاحف الأثرية في المنطقة، يقع في وسط القاهرة ويضم مجموعة ضخمة من الآثار الفرعونية.",
            },
            card2: {
                category: "متحف · القاهرة",
                name: "المتحف القومي للحضارة المصرية",
                desc: "يحكي قصة الحضارة المصرية عبر مختلف العصور ويستضيف قاعة المومياوات الملكية في الفسطاط.",
            },
            highlights: "أبرز القطع الأثرية",
            artifacts: [
                {
                    id: "a1",
                    name: "القناع الجنائزي الذهبي",
                    period: "الدولة الحديثة",
                    category: "شارات ملكية",
                    museum: "المتحف المصري الكبير",
                    img: "/musemap/mask.png",
                },
                {
                    id: "a2",
                    name: "أواني كانوبية من الألباستر",
                    period: "الدولة الحديثة",
                    category: "أدوات جنائزية",
                    museum: "المتحف المصري بالتحرير",
                    img: "/musemap/canopic.png",
                },
                {
                    id: "a3",
                    name: "صدرية الجعران المجنح",
                    period: "الدولة الوسطى",
                    category: "مجوهرات",
                    museum: "المتحف المصري بالتحرير",
                    img: "/musemap/scarab.png",
                },
                {
                    id: "a4",
                    name: "نقوش أعمدة صالة الأعمدة",
                    period: "الدولة الحديثة",
                    category: "عمارة",
                    museum: "مجمع معابد الكرنك",
                    img: "/musemap/karnak.png",
                },
                {
                    id: "a5",
                    name: "قاعة المومياوات الملكية",
                    period: "الدولة الحديثة",
                    category: "أدوات جنائزية",
                    museum: "المتحف القومي للحضارة المصرية",
                    img: "/musemap/nmec.png",
                },
                {
                    id: "a6",
                    name: "التماثيل الضخمة الجالسة",
                    period: "الدولة الحديثة",
                    category: "تماثيل",
                    museum: "معابد أبو سمبل",
                    img: "/musemap/closing.png",
                },
                {
                    id: "a7",
                    name: "قاعة التماثيل",
                    period: "اليوناني الروماني",
                    category: "تماثيل",
                    museum: "متحف الإسكندرية القومي",
                    img: "/musemap/corridor.png",
                },
            ],
        },
        closingA: "نحفظ الماضي.",
        closingB: "ونمكّن المستقبل.",
    },
};

/* ---------------- primitives ---------------- */

function BrandMark({ className = "h-9 w-9" }) {
    return (
        <svg
            viewBox="0 0 48 48"
            className={className}
            fill="none"
            stroke={C.gold}
            strokeWidth="1.6"
            aria-hidden="true"
        >
            <path d="M5 17 24 6l19 11Z" strokeLinejoin="round" />
            <path d="M8 20h32M9 41h30M6 44h36" strokeLinecap="round" />
            {[13, 20, 28, 35].map(x => (
                <path key={x} d={`M${x} 23v15`} strokeLinecap="round" />
            ))}
            <circle
                cx="24"
                cy="13.5"
                r="1.6"
                fill={C.champagne}
                stroke="none"
            />
        </svg>
    );
}

function Eyebrow({ children, tone = "gold" }) {
    const col = tone === "gold" ? C.gold : C.turquoise;
    return (
        <p
            className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.32em]"
            style={{ color: col }}
        >
            <span
                className="h-px w-8"
                style={{ background: col }}
                aria-hidden="true"
            />
            {children}
        </p>
    );
}

function Reveal({ children, delay = 0, y = 28, className = "" }) {
    const reduce = useReducedMotion();
    return (
        <motion.div
            className={className}
            initial={reduce ? false : { opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, delay, ease: EASE }}
        >
            {children}
        </motion.div>
    );
}

function GoldRule({ className = "" }) {
    const reduce = useReducedMotion();
    return (
        <motion.span
            aria-hidden="true"
            className={`block h-px origin-left ${className}`}
            style={{
                background: `linear-gradient(90deg, ${C.gold}, transparent)`,
            }}
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: EASE }}
        />
    );
}

function SectionTitle({ eyebrow, title, gold, lead, align = "start", id }) {
    return (
        <div
            className={
                align === "center"
                    ? "mx-auto max-w-3xl text-center"
                    : "max-w-3xl"
            }
        >
            <Reveal>
                <div
                    className={align === "center" ? "flex justify-center" : ""}
                >
                    <Eyebrow>{eyebrow}</Eyebrow>
                </div>
            </Reveal>
            <Reveal delay={0.08}>
                <h2
                    id={id}
                    className="mm-serif mt-5 text-balance text-4xl leading-[1.02] md:text-6xl"
                    style={{ color: C.ivory }}
                >
                    {title}{" "}
                    {gold && (
                        <em
                            className="not-italic"
                            style={{ color: C.champagne }}
                        >
                            {gold}
                        </em>
                    )}
                </h2>
            </Reveal>
            {lead && (
                <Reveal delay={0.16}>
                    <p
                        className={`mt-6 max-w-xl text-pretty text-base leading-relaxed ${align === "center" ? "mx-auto" : ""}`}
                        style={{ color: C.gray }}
                    >
                        {lead}
                    </p>
                </Reveal>
            )}
        </div>
    );
}

function PrototypeTag({ children = "Illustrative prototype content" }) {
    return (
        <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.18em]"
            style={{ borderColor: `${C.bronze}aa`, color: C.gray }}
        >
            <Info className="h-3 w-3" aria-hidden="true" />
            {children}
        </span>
    );
}

function GoldButton({
    children,
    href,
    onClick,
    variant = "solid",
    className = "",
}) {
    const Comp = href ? "a" : "button";
    const solid = variant === "solid";
    return (
        <Comp
            href={href}
            onClick={onClick}
            type={href ? undefined : "button"}
            className={`group inline-flex items-center justify-center gap-3 rounded-full px-6 py-3.5 text-sm font-medium tracking-wide transition-all duration-500 hover:shadow-[0_10px_40px_-10px_rgba(224,189,134,0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 ${className}`}
            style={
                solid
                    ? {
                          background: `linear-gradient(135deg, ${C.champagne}, ${C.gold} 55%, #9c7a48)`,
                          color: C.black,
                          outlineColor: C.champagne,
                      }
                    : {
                          border: `1px solid ${C.gold}88`,
                          color: C.ivory,
                          outlineColor: C.champagne,
                      }
            }
        >
            {children}
            <ArrowRight
                className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                aria-hidden="true"
            />
        </Comp>
    );
}

/* ---------------- 3D (procedural, no external assets) ---------------- */


function Obelisk() {
    return (
        <group position={[0, -1.6, 0]}>
            <mesh position={[0, 0.12, 0]}>
                <boxGeometry args={[1.5, 0.24, 1.5]} />
                <meshStandardMaterial
                    color="#2a241c"
                    roughness={0.85}
                    metalness={0.1}
                />
            </mesh>
            <mesh position={[0, 1.65, 0]} rotation={[0, Math.PI / 4, 0]}>
                <cylinderGeometry args={[0.24, 0.36, 2.8, 4, 1]} />
                <meshStandardMaterial
                    color="#7a6548"
                    roughness={0.78}
                    metalness={0.15}
                    flatShading
                />
            </mesh>
            <mesh position={[0, 3.27, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[0.24, 0.45, 4]} />
                <meshStandardMaterial
                    color={C.champagne}
                    metalness={0.95}
                    roughness={0.2}
                    emissive="#4a3414"
                    emissiveIntensity={0.4}
                    flatShading
                />
            </mesh>
            {[0.8, 1.3, 1.8, 2.3].map(y => {
                const r = 0.36 - ((y - 0.25) / 2.8) * 0.12 + 0.008;
                return (
                    <mesh
                        key={y}
                        position={[0, y, 0]}
                        rotation={[0, Math.PI / 4, 0]}
                    >
                        <cylinderGeometry args={[r, r, 0.02, 4]} />
                        <meshStandardMaterial
                            color={C.gold}
                            metalness={0.9}
                            roughness={0.3}
                        />
                    </mesh>
                );
            })}
        </group>
    );
}

function SceneLights() {
    return (
        <>
            <ambientLight intensity={0.25} />
            <directionalLight
                position={[4, 5, 3]}
                intensity={2.4}
                color={C.champagne}
            />
            <directionalLight
                position={[-5, 2, -2]}
                intensity={0.8}
                color="#ffffff"
            />
            <pointLight
                position={[-2, -1, 2]}
                intensity={6}
                color={C.turquoise}
                distance={8}
            />
        </>
    );
}

function LazyCanvas({
    children,
    className = "",
    camera = { position: [0, 0, 6], fov: 40 },
    label,
}) {
    const wrap = useRef(null);
    const inView = useInView(wrap, { margin: "200px" });
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        if (inView) setMounted(true);
    }, [inView]);
    return (
        <div
            ref={wrap}
            className={className}
            role={label ? "img" : undefined}
            aria-label={label}
        >
            {mounted && (
                <Canvas
                    dpr={[1, 1.6]}
                    camera={camera}
                    gl={{
                        antialias: true,
                        alpha: true,
                        powerPreference: "high-performance",
                    }}
                    frameloop={inView ? "always" : "never"}
                >
                    {children}
                </Canvas>
            )}
        </div>
    );
}

/* ---------------- Hero search ---------------- */

/* ---------------- Section 2 — Interactive Map ---------------- */

/* ---------------- Section 3 — Gallery ---------------- */

/* ---------------- Section 4 — AI Heritage Guide ---------------- */

/* ---------------- Section 5 — Cultural Journeys ---------------- */

const JOURNEYS = [
    {
        id: "j1",
        title: "Ancient Egyptian Civilization",
        theme: "Pharaonic Egypt",
        img: "/musemap/karnak.png",
        stops: ["Grand Egyptian Museum", "Karnak", "Abu Simbel"],
        days: "5 days",
        budget: "$$$",
        interest: "history",
    },
    {
        id: "j2",
        title: "Museums of Cairo",
        theme: "Urban heritage",
        img: "/musemap/tahrir.png",
        stops: ["Egyptian Museum", "NMEC", "Coptic Museum"],
        days: "2 days",
        budget: "$",
        interest: "museums",
    },
    {
        id: "j3",
        title: "Family Learning Experiences",
        theme: "All ages",
        img: "/musemap/education.png",
        stops: ["GEM", "NMEC", "Giza Plateau"],
        days: "3 days",
        budget: "$$",
        interest: "family",
    },
    {
        id: "j4",
        title: "Archaeology & Heritage",
        theme: "Field & excavation",
        img: "/musemap/closing.png",
        stops: ["Luxor Museum", "Karnak", "Nubian Museum"],
        days: "4 days",
        budget: "$$",
        interest: "archaeology",
    },
    {
        id: "j5",
        title: "Accessible Cultural Visits",
        theme: "Inclusive design",
        img: "/musemap/nmec.png",
        stops: ["GEM", "NMEC", "Alexandria National Museum"],
        days: "3 days",
        budget: "$$",
        interest: "access",
    },
];

function JourneyCard({ j, i }) {
    return (
        <article className="group relative flex h-full w-full flex-col">
            <div className="flex items-center gap-4">
                <span
                    className="mm-serif text-5xl"
                    style={{ color: `${C.gold}88` }}
                >
                    0{i + 1}
                </span>
                <span
                    className="h-px flex-1"
                    style={{
                        background: `linear-gradient(90deg, ${C.gold}, ${C.turquoise}55)`,
                    }}
                />
                <span
                    className="h-3 w-3 rotate-45 border"
                    style={{ borderColor: C.turquoise, background: C.black }}
                    aria-hidden="true"
                />
            </div>
            <div
                className="relative mt-6 h-75 overflow-hidden rounded-[22px] border md:h-90"
                style={{ borderColor: `${C.bronze}66` }}
            >
                <img
                    src={j.img || "/placeholder.svg"}
                    alt={`Illustrative scene for the ${j.title} journey`}
                    className="h-full w-full object-cover transition-transform duration-[1.6s] group-hover:scale-110"
                />
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            "linear-gradient(to top, rgba(5,7,7,0.95), transparent 55%)",
                    }}
                />
                <div className="absolute bottom-0 p-6">
                    <p
                        className="text-[10px] uppercase tracking-[0.28em]"
                        style={{ color: C.turquoise }}
                    >
                        {j.theme}
                    </p>
                    <h3
                        className="mm-serif mt-2 text-3xl leading-tight"
                        style={{ color: C.ivory }}
                    >
                        {j.title}
                    </h3>
                </div>
            </div>
            <ol
                className="mt-5 flex flex-wrap items-center gap-2 text-xs"
                style={{ color: C.gray }}
            >
                {j.stops.map((s, k) => (
                    <li key={s} className="flex items-center gap-2">
                        {k > 0 && (
                            <Route
                                className="h-3 w-3"
                                style={{ color: C.gold }}
                                aria-hidden="true"
                            />
                        )}
                        {s}
                    </li>
                ))}
            </ol>
            <div className="mt-3 flex gap-5 text-xs" style={{ color: C.gray }}>
                <span className="flex items-center gap-1.5">
                    <Clock
                        className="h-3.5 w-3.5"
                        style={{ color: C.gold }}
                        aria-hidden="true"
                    />{" "}
                    {j.days}
                </span>
                <span className="flex items-center gap-1.5">
                    <Wallet
                        className="h-3.5 w-3.5"
                        style={{ color: C.gold }}
                        aria-hidden="true"
                    />{" "}
                    {j.budget}
                </span>
                <span className="text-[10px] italic">illustrative values</span>
            </div>
        </article>
    );
}

function JourneyBuilder() {
    const [interest, setInterest] = useState("history");
    const [days, setDays] = useState(3);
    const match = JOURNEYS.find(j => j.interest === interest) || JOURNEYS[0];
    const stopCount = Math.max(
        1,
        Math.min(match.stops.length, Math.ceil(days / 1.5)),
    );
    const opts = [
        ["history", "History"],
        ["museums", "Museums"],
        ["family", "Family"],
        ["archaeology", "Archaeology"],
        ["access", "Accessibility"],
    ];
    return (
        <div
            className="rounded-[26px] border p-6 md:p-8"
            style={{ borderColor: `${C.gold}55`, background: C.charcoal }}
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="mm-serif text-3xl" style={{ color: C.ivory }}>
                    Build My Journey
                </h3>
                <PrototypeTag>Planner preview</PrototypeTag>
            </div>
            <fieldset className="mt-6">
                <legend
                    className="text-[10px] uppercase tracking-[0.24em]"
                    style={{ color: C.gold }}
                >
                    I’m interested in
                </legend>
                <div className="mt-3 flex flex-wrap gap-2">
                    {opts.map(([v, l]) => (
                        <button
                            key={v}
                            type="button"
                            onClick={() => setInterest(v)}
                            aria-pressed={interest === v}
                            className="rounded-full border px-4 py-2 text-xs transition-colors"
                            style={{
                                borderColor:
                                    interest === v ? C.gold : `${C.bronze}88`,
                                color: interest === v ? C.champagne : C.gray,
                                background:
                                    interest === v
                                        ? "rgba(197,160,106,0.12)"
                                        : "transparent",
                            }}
                        >
                            {l}
                        </button>
                    ))}
                </div>
            </fieldset>
            <label className="mt-6 block">
                <span
                    className="flex justify-between text-[10px] uppercase tracking-[0.24em]"
                    style={{ color: C.gold }}
                >
                    Days available{" "}
                    <span style={{ color: C.champagne }}>{days}</span>
                </span>
                <input
                    type="range"
                    min={1}
                    max={7}
                    value={days}
                    onChange={e => setDays(Number(e.target.value))}
                    className="mt-3 w-full accent-[#C5A06A]"
                />
            </label>
            <motion.div
                key={`${interest}-${days}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 rounded-2xl border p-5"
                style={{ borderColor: `${C.turquoise}55` }}
            >
                <p
                    className="text-[10px] uppercase tracking-[0.24em]"
                    style={{ color: C.turquoise }}
                >
                    Suggested route
                </p>
                <p
                    className="mm-serif mt-1 text-2xl"
                    style={{ color: C.ivory }}
                >
                    {match.title}
                </p>
                <p className="mt-2 text-sm" style={{ color: C.gray }}>
                    {match.stops.slice(0, stopCount).join(" → ")}
                </p>
            </motion.div>
            <ul
                className="mt-6 grid grid-cols-2 gap-3 text-xs"
                style={{ color: C.gray }}
            >
                {[
                    [Landmark, "Nearby attractions"],
                    [Bus, "Transport tips"],
                    [Accessibility, "Accessibility info"],
                    [Ticket, "Official booking links"],
                ].map(([Icon, l]) => (
                    <li key={l} className="flex items-center gap-2">
                        <Icon
                            className="h-3.5 w-3.5"
                            style={{ color: C.gold }}
                            aria-hidden="true"
                        />{" "}
                        {l}
                    </li>
                ))}
            </ul>
            <p className="mt-4 text-[11px]" style={{ color: C.gray }}>
                Planned platform capabilities — not yet connected to live data.
            </p>
        </div>
    );
}

function JourneysSection() {
    const outer = useRef(null);
    const track = useRef(null);
    const [dist, setDist] = useState(0);
    const [isRtl, setIsRtl] = useState(false);
    useEffect(() => {
        const measure = () => {
            if (!track.current) return;
            setDist(
                Math.max(0, track.current.scrollWidth - window.innerWidth + 40),
            );
            setIsRtl(getComputedStyle(track.current).direction === "rtl");
        };
        measure();
        window.addEventListener("resize", measure);
        const ro = new ResizeObserver(measure);
        if (track.current) ro.observe(track.current);
        return () => {
            window.removeEventListener("resize", measure);
            ro.disconnect();
        };
    }, []);
    const { scrollYProgress } = useScroll({
        target: outer,
        offset: ["start start", "end end"],
    });
    const x = useTransform(
        scrollYProgress,
        [0.05, 0.95],
        [0, (isRtl ? 1 : -1) * dist],
    );
    const bar = useTransform(scrollYProgress, [0.05, 0.95], ["0%", "100%"]);

    return (
        <section
            id="journeys"
            className="relative scroll-mt-20"
            aria-labelledby="journeys-title"
        >
            <div
                ref={outer}
                className="relative hidden lg:block"
                style={{ height: "320vh" }}
            >
                <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-16">
                    <div className="mx-auto w-full max-w-360 px-10">
                        <div className="flex items-end justify-between gap-10">
                            <SectionTitle
                                id="journeys-title"
                                eyebrow="04 — Cultural Journeys"
                                title="Travel Through"
                                gold="Time."
                            />
                            <div className="max-w-sm pb-2">
                                <p
                                    className="text-sm leading-relaxed"
                                    style={{ color: C.gray }}
                                >
                                    Curated itineraries that link museums,
                                    monuments and eras into one continuous
                                    story.
                                </p>
                                <div
                                    className="mt-5 h-px w-full"
                                    style={{ background: `${C.bronze}66` }}
                                >
                                    <motion.div
                                        className="h-px"
                                        style={{
                                            width: bar,
                                            background: C.turquoise,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <motion.div
                        ref={track}
                        style={{ x }}
                        className="mt-10 flex w-max gap-12 px-10 will-change-transform"
                    >
                        {JOURNEYS.map((j, i) => (
                            <div key={j.id} className="w-95 shrink-0">
                                <JourneyCard j={j} i={i} />
                            </div>
                        ))}
                        <div className="w-110 shrink-0 self-center">
                            <JourneyBuilder />
                        </div>
                    </motion.div>
                </div>
            </div>

            <div className="px-5 py-28 md:px-10 lg:hidden">
                <SectionTitle
                    eyebrow="04 — Cultural Journeys"
                    title="Travel Through"
                    gold="Time."
                    lead="Curated itineraries that link museums, monuments and eras into one continuous story."
                />
                <ol
                    className="relative mt-14 space-y-14 border-s ps-8"
                    style={{ borderColor: `${C.gold}55` }}
                >
                    {JOURNEYS.map((j, i) => (
                        <li key={j.id} className="relative">
                            <Reveal>
                                <JourneyCard j={j} i={i} />
                            </Reveal>
                        </li>
                    ))}
                </ol>
                <div className="mt-14">
                    <JourneyBuilder />
                </div>
            </div>
        </section>
    );
}

/* ---------------- Section 6 — Education ---------------- */

const QUIZ = [
    {
        q: "Which river shaped the rise of ancient Egyptian civilization?",
        options: ["The Euphrates", "The Nile", "The Jordan"],
        answer: 1,
        note: "The Nile’s annual flood made farming — and Egypt’s great kingdoms — possible.",
    },
    {
        q: "Which writing system appears on ancient Egyptian monuments?",
        options: ["Hieroglyphs", "Cuneiform", "Linear B"],
        answer: 0,
        note: "Hieroglyphs combine sound signs and picture signs; they were deciphered in the 1820s.",
    },
    {
        q: "Which Cairo museum hosts the Royal Mummies Hall?",
        options: [
            "Coptic Museum",
            "National Museum of Egyptian Civilization",
            "Alexandria National Museum",
        ],
        answer: 1,
        note: "The Royal Mummies were moved to NMEC in Fustat in 2021.",
    },
];

function Quiz() {
    const [step, setStep] = useState(0);
    const [picked, setPicked] = useState(null);
    const [score, setScore] = useState(0);
    const done = step >= QUIZ.length;
    const cur = QUIZ[step];
    const choose = i => {
        if (picked !== null) return;
        setPicked(i);
        if (i === cur.answer) setScore(s => s + 1);
    };
    const next = () => {
        setPicked(null);
        setStep(s => s + 1);
    };
    const restart = () => {
        setStep(0);
        setPicked(null);
        setScore(0);
    };
    return (
        <div
            id="learning-hub"
            className="scroll-mt-28 rounded-[26px] border p-6 md:p-8"
            style={{
                borderColor: `${C.turquoise}55`,
                background:
                    "linear-gradient(160deg, rgba(22,166,160,0.08), rgba(16,20,18,0.9))",
            }}
        >
            <div className="flex items-center justify-between">
                <p
                    className="flex items-center gap-2 text-[10px] uppercase tracking-[0.26em]"
                    style={{ color: C.turquoise }}
                >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> Quiz
                    preview
                </p>
                <p className="text-xs" style={{ color: C.gray }}>
                    {done ? "Complete" : `${step + 1} / ${QUIZ.length}`}
                </p>
            </div>
            <div
                className="mt-3 h-px w-full"
                style={{ background: `${C.bronze}55` }}
            >
                <motion.div
                    className="h-px"
                    animate={{
                        width: `${(Math.min(step, QUIZ.length) / QUIZ.length) * 100}%`,
                    }}
                    style={{ background: C.champagne }}
                />
            </div>
            <AnimatePresence mode="wait">
                {done ? (
                    <motion.div
                        key="done"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="py-8 text-center"
                    >
                        <p
                            className="mm-serif text-5xl"
                            style={{ color: C.champagne }}
                        >
                            {score}/{QUIZ.length}
                        </p>
                        <p className="mt-2 text-sm" style={{ color: C.gray }}>
                            Well explored. The full Learning Hub will add guided
                            lessons for every museum.
                        </p>
                        <button
                            type="button"
                            onClick={restart}
                            className="mt-5 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs"
                            style={{ borderColor: C.gold, color: C.ivory }}
                        >
                            <RotateCcw
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                            />{" "}
                            Try again
                        </button>
                    </motion.div>
                ) : (
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -16 }}
                    >
                        <p
                            className="mm-serif mt-6 text-2xl leading-snug"
                            style={{ color: C.ivory }}
                        >
                            {cur.q}
                        </p>
                        <div
                            className="mt-5 grid gap-2"
                            role="group"
                            aria-label="Answer options"
                        >
                            {cur.options.map((o, i) => {
                                const isRight =
                                    picked !== null && i === cur.answer;
                                const isWrong =
                                    picked === i && i !== cur.answer;
                                return (
                                    <button
                                        key={o}
                                        type="button"
                                        onClick={() => choose(i)}
                                        disabled={picked !== null}
                                        className="flex items-center justify-between rounded-xl border px-4 py-3 text-start text-sm transition-colors enabled:hover:border-[#C5A06A]"
                                        style={{
                                            borderColor: isRight
                                                ? C.turquoise
                                                : isWrong
                                                  ? "#a0533f"
                                                  : `${C.bronze}88`,
                                            background: isRight
                                                ? "rgba(22,166,160,0.12)"
                                                : "transparent",
                                            color: C.ivory,
                                        }}
                                    >
                                        {o}
                                        {isRight && (
                                            <Check
                                                className="h-4 w-4"
                                                style={{ color: C.turquoise }}
                                                aria-label="Correct"
                                            />
                                        )}
                                        {isWrong && (
                                            <X
                                                className="h-4 w-4"
                                                style={{ color: "#d0806a" }}
                                                aria-label="Incorrect"
                                            />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                        {picked !== null && (
                            <motion.div
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-4 flex items-end justify-between gap-4"
                                aria-live="polite"
                            >
                                <p
                                    className="text-xs leading-relaxed"
                                    style={{ color: C.gray }}
                                >
                                    {cur.note}
                                </p>
                                <button
                                    type="button"
                                    onClick={next}
                                    className="shrink-0 rounded-full px-4 py-2 text-xs font-medium"
                                    style={{
                                        background: C.gold,
                                        color: C.black,
                                    }}
                                >
                                    {step === QUIZ.length - 1
                                        ? "Finish"
                                        : "Next"}
                                </button>
                            </motion.div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function EducationSection() {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end start"],
    });
    const imgY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
    return (
        <section
            id="education"
            ref={ref}
            className="relative scroll-mt-20 py-28 md:py-36"
            aria-labelledby="edu-title"
        >
            <div className="mx-auto max-w-360 px-5 md:px-10">
                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="relative lg:col-span-7">
                        <Reveal className="h-full">
                            <div
                                className="relative h-120 overflow-hidden rounded-[28px] border lg:sticky lg:top-28 lg:h-180"
                                style={{ borderColor: `${C.bronze}66` }}
                            >
                                <motion.img
                                    style={{ y: imgY }}
                                    src="/musemap/education.png"
                                    alt="Students gathered with a guide beneath a towering ancient Egyptian statue"
                                    className="absolute inset-x-0 top-[-8%] h-[116%] w-full object-cover"
                                />
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        background:
                                            "linear-gradient(to top, rgba(5,7,7,0.95) 5%, transparent 55%), linear-gradient(to right, rgba(5,7,7,0.5), transparent 50%)",
                                    }}
                                />
                                <div className="absolute inset-x-0 bottom-0 p-7 md:p-12">
                                    <Eyebrow tone="turquoise">
                                        05 — Museum Education
                                    </Eyebrow>
                                    <h2
                                        id="edu-title"
                                        className="mm-serif mt-5 max-w-xl text-balance text-4xl leading-none md:text-6xl"
                                        style={{ color: C.ivory }}
                                    >
                                        Every Visit, a{" "}
                                        <em style={{ color: C.champagne }}>
                                            Lesson in Wonder.
                                        </em>
                                    </h2>
                                    <div className="mt-8">
                                        <GoldButton href="#learning-hub">
                                            Enter the Learning Hub
                                        </GoldButton>
                                    </div>
                                </div>
                            </div>
                        </Reveal>
                    </div>

                    <div className="flex flex-col gap-6 lg:col-span-5">
                        <Reveal delay={0.1}>
                            <div
                                className="relative overflow-hidden rounded-[26px] border p-7"
                                style={{
                                    borderColor: `${C.gold}55`,
                                    background: C.charcoal,
                                }}
                            >
                                <p
                                    className="text-[10px] uppercase tracking-[0.26em]"
                                    style={{ color: C.gold }}
                                >
                                    A
                                </p>
                                <Baby
                                    className="mt-3 h-7 w-7"
                                    style={{ color: C.champagne }}
                                    aria-hidden="true"
                                />
                                <h3
                                    className="mm-serif mt-4 text-3xl"
                                    style={{ color: C.ivory }}
                                >
                                    Young Explorers
                                </h3>
                                <p
                                    className="mt-2 text-sm leading-relaxed"
                                    style={{ color: C.gray }}
                                >
                                    Age-appropriate trails, hieroglyph puzzles
                                    and hands-on activities that turn galleries
                                    into adventures.
                                </p>
                                <div
                                    className="mt-5 flex gap-2"
                                    aria-hidden="true"
                                >
                                    {["𓂀", "𓋹", "𓆣", "𓇳", "𓃭"].map((g, i) => (
                                        <motion.span
                                            key={g}
                                            whileHover={{ y: -6, rotate: -6 }}
                                            className="grid h-12 w-12 place-items-center rounded-xl border text-2xl"
                                            style={{
                                                borderColor: `${C.bronze}88`,
                                                color:
                                                    i % 2
                                                        ? C.turquoise
                                                        : C.champagne,
                                            }}
                                        >
                                            {g}
                                        </motion.span>
                                    ))}
                                </div>
                            </div>
                        </Reveal>
                        <div className="grid gap-6 sm:grid-cols-2">
                            <Reveal delay={0.2}>
                                <div
                                    className="h-full rounded-[26px] border p-6"
                                    style={{ borderColor: `${C.bronze}66` }}
                                >
                                    <p
                                        className="text-[10px] uppercase tracking-[0.26em]"
                                        style={{ color: C.gold }}
                                    >
                                        B
                                    </p>
                                    <Library
                                        className="mt-3 h-6 w-6"
                                        style={{ color: C.gold }}
                                        aria-hidden="true"
                                    />
                                    <h3
                                        className="mm-serif mt-4 text-2xl"
                                        style={{ color: C.ivory }}
                                    >
                                        University & Research
                                    </h3>
                                    <p
                                        className="mt-2 text-sm leading-relaxed"
                                        style={{ color: C.gray }}
                                    >
                                        Structured museum records, historical
                                        context and curated reading resources.
                                    </p>
                                </div>
                            </Reveal>
                            <Reveal delay={0.3}>
                                <div
                                    className="h-full rounded-[26px] p-6"
                                    style={{
                                        background: `linear-gradient(160deg, ${C.champagne}, ${C.gold} 60%, #8a6b40)`,
                                    }}
                                >
                                    <p
                                        className="text-[10px] uppercase tracking-[0.26em]"
                                        style={{ color: "#3a2b18" }}
                                    >
                                        C
                                    </p>
                                    <Accessibility
                                        className="mt-3 h-6 w-6"
                                        style={{ color: C.black }}
                                        aria-hidden="true"
                                    />
                                    <h3
                                        className="mm-serif mt-4 text-2xl"
                                        style={{ color: C.black }}
                                    >
                                        Inclusive Experiences
                                    </h3>
                                    <p
                                        className="mt-2 text-sm leading-relaxed"
                                        style={{ color: "#2a2016" }}
                                    >
                                        Audio description, easy-read content and
                                        accessible routes for visitors of every
                                        ability.
                                    </p>
                                </div>
                            </Reveal>
                        </div>
                        <Reveal delay={0.35}>
                            <Quiz />
                        </Reveal>
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ---------------- Section 7 — Immersive Digital Culture ---------------- */

function VirtualMuseum() {
    const [inside, setInside] = useState(false);
    const reduce = useReducedMotion();
    return (
        <div
            className="relative h-140 overflow-hidden rounded-[28px] border md:h-170"
            style={{ borderColor: `${C.bronze}66` }}
        >
            <motion.img
                src="/musemap/corridor.png"
                alt="A long museum corridor lined with pharaoh statues leading to a glowing turquoise portal"
                className="absolute inset-0 h-full w-full object-cover"
                animate={{
                    scale: inside ? 2.1 : 1,
                    filter: inside
                        ? "brightness(0.3) blur(3px)"
                        : "brightness(1) blur(0px)",
                }}
                transition={{ duration: reduce ? 0 : 1.8, ease: EASE }}
            />
            <div
                className="absolute inset-0"
                style={{
                    background:
                        "radial-gradient(ellipse at center, transparent 30%, rgba(5,7,7,0.85) 85%)",
                }}
            />
            <AnimatePresence mode="wait">
                {!inside ? (
                    <motion.div
                        key="out"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 flex flex-col justify-between p-7 md:p-12"
                    >
                        <div>
                            <p
                                className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em]"
                                style={{ color: C.turquoise }}
                            >
                                <Layers
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                />{" "}
                                Virtual Museums
                            </p>
                            <h3
                                className="mm-serif mt-4 max-w-md text-5xl leading-[0.95] md:text-6xl"
                                style={{ color: C.ivory }}
                            >
                                Walk the{" "}
                                <em style={{ color: C.champagne }}>halls</em>{" "}
                                from anywhere.
                            </h3>
                        </div>
                        <div className="flex flex-wrap items-end justify-between gap-6">
                            <p
                                className="max-w-sm text-sm leading-relaxed"
                                style={{ color: C.ivory }}
                            >
                                Dimensional galleries with rotatable artifacts,
                                spatial audio and curator notes.
                            </p>
                            <GoldButton onClick={() => setInside(true)}>
                                Step Inside
                            </GoldButton>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="in"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: reduce ? 0 : 0.9 }}
                        className="absolute inset-0 flex flex-col"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3 p-6">
                            <PrototypeTag>
                                3D prototype · drag to rotate
                            </PrototypeTag>
                            <button
                                type="button"
                                onClick={() => setInside(false)}
                                className="flex items-center gap-2 rounded-full border px-4 py-2 text-xs"
                                style={{
                                    borderColor: C.gold,
                                    color: C.ivory,
                                    background: "rgba(5,7,7,0.6)",
                                }}
                            >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />{" "}
                                Exit gallery
                            </button>
                        </div>
                        <div className="relative flex-1">
                            <LazyCanvas
                                className="absolute inset-0 cursor-grab active:cursor-grabbing"
                                camera={{ position: [3.4, 1.4, 5.6], fov: 40 }}
                                label="Interactive 3D obelisk with a golden pyramidion"
                            >
                                <SceneLights />
                                <Obelisk />
                                <Sparkles
                                    count={50}
                                    scale={6}
                                    size={2}
                                    speed={0.25}
                                    color={C.champagne}
                                />
                                <OrbitControls
                                    enablePan={false}
                                    enableZoom={false}
                                    autoRotate={!reduce}
                                    autoRotateSpeed={0.8}
                                    minPolarAngle={Math.PI / 3}
                                    maxPolarAngle={Math.PI / 1.8}
                                />
                            </LazyCanvas>
                        </div>
                        <div className="p-6 text-center">
                            <p
                                className="mm-serif text-2xl"
                                style={{ color: C.ivory }}
                            >
                                Granite Obelisk ·{" "}
                                <span style={{ color: C.champagne }}>
                                    Gilded Pyramidion
                                </span>
                            </p>
                            <p
                                className="mt-1 text-xs"
                                style={{ color: C.gray }}
                            >
                                Procedural 3D study — scanned museum models will
                                replace it in the full platform.
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

const VIDEOS = [
    {
        id: "v1",
        title: "Inside the Hypostyle Hall",
        len: "12:40",
        img: "/musemap/karnak.png",
    },
    {
        id: "v2",
        title: "The Craft of Golden Masks",
        len: "08:15",
        img: "/musemap/mask.png",
    },
    {
        id: "v3",
        title: "Night at Abu Simbel",
        len: "15:02",
        img: "/musemap/closing.png",
    },
    {
        id: "v4",
        title: "Reading Canopic Jars",
        len: "06:30",
        img: "/musemap/canopic.png",
    },
];

function VideoGallery() {
    const [cur, setCur] = useState(VIDEOS[0]);
    const [notice, setNotice] = useState(false);
    return (
        <div
            className="flex h-full flex-col gap-4 rounded-[28px] border p-5"
            style={{ borderColor: `${C.bronze}66`, background: C.charcoal }}
        >
            <div className="flex items-center justify-between">
                <p
                    className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em]"
                    style={{ color: C.gold }}
                >
                    <Video className="h-3.5 w-3.5" aria-hidden="true" />{" "}
                    Educational Videos
                </p>
                <PrototypeTag>Previews</PrototypeTag>
            </div>
            <div className="relative aspect-video overflow-hidden rounded-2xl">
                <AnimatePresence mode="wait">
                    <motion.img
                        key={cur.id}
                        src={cur.img}
                        alt={`Thumbnail for ${cur.title}`}
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6 }}
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                </AnimatePresence>
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            "linear-gradient(to top, rgba(5,7,7,0.9), transparent 60%)",
                    }}
                />
                <div className="absolute inset-0 grid place-items-center">
                    <button
                        type="button"
                        onClick={() => setNotice(true)}
                        className="grid h-16 w-16 place-items-center rounded-full border backdrop-blur transition-transform hover:scale-110"
                        style={{
                            borderColor: C.champagne,
                            background: "rgba(5,7,7,0.4)",
                        }}
                        aria-label={`Play ${cur.title}`}
                    >
                        <Play
                            className="ms-1 h-6 w-6"
                            style={{ color: C.champagne }}
                        />
                    </button>
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
                    <p className="mm-serif text-2xl" style={{ color: C.ivory }}>
                        {cur.title}
                    </p>
                    <span className="text-xs" style={{ color: C.gray }}>
                        {cur.len}
                    </span>
                </div>
                <AnimatePresence>
                    {notice && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 grid place-items-center p-6 text-center"
                            style={{ background: "rgba(5,7,7,0.88)" }}
                            role="status"
                        >
                            <div>
                                <p
                                    className="mm-serif text-2xl"
                                    style={{ color: C.champagne }}
                                >
                                    Coming soon
                                </p>
                                <p
                                    className="mt-2 text-xs"
                                    style={{ color: C.gray }}
                                >
                                    This film is a preview card. Videos will be
                                    published with the full platform.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setNotice(false)}
                                    className="mt-4 rounded-full border px-4 py-1.5 text-xs"
                                    style={{
                                        borderColor: C.gold,
                                        color: C.ivory,
                                    }}
                                >
                                    Close
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            <div className="grid grid-cols-4 gap-3">
                {VIDEOS.map(v => (
                    <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                            setCur(v);
                            setNotice(false);
                        }}
                        aria-pressed={cur.id === v.id}
                        aria-label={v.title}
                        className="relative aspect-4/3 overflow-hidden rounded-xl border-2 transition-all hover:opacity-100"
                        style={{
                            borderColor:
                                cur.id === v.id ? C.gold : "transparent",
                            opacity: cur.id === v.id ? 1 : 0.55,
                        }}
                    >
                        <img
                            src={v.img || "/placeholder.svg"}
                            alt=""
                            className="h-full w-full object-cover"
                        />
                    </button>
                ))}
            </div>
        </div>
    );
}

function PodcastPlayer() {
    const [playing, setPlaying] = useState(false);
    const [elapsed, setElapsed] = useState(0);
    const audio = useRef(null);
    const bars = useMemo(
        () =>
            Array.from(
                { length: 48 },
                (_, i) =>
                    0.25 +
                    Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 0.75,
            ),
        [],
    );

    const stop = useCallback(() => {
        const a = audio.current;
        if (a) {
            a.gain.gain.setTargetAtTime(0, a.ctx.currentTime, 0.3);
            const ctx = a.ctx;
            setTimeout(() => ctx.close(), 800);
            audio.current = null;
        }
        setPlaying(false);
    }, []);

    const toggle = () => {
        if (playing) return stop();
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        const ctx = new Ctx();
        const gain = ctx.createGain();
        gain.gain.value = 0;
        gain.connect(ctx.destination);
        [110, 164.81, 220.5].forEach((f, i) => {
            const o = ctx.createOscillator();
            o.type = i === 2 ? "triangle" : "sine";
            o.frequency.value = f;
            const g = ctx.createGain();
            g.gain.value = i === 2 ? 0.08 : 0.25;
            const lfo = ctx.createOscillator();
            lfo.frequency.value = 0.1 + i * 0.07;
            const lg = ctx.createGain();
            lg.gain.value = 0.12;
            lfo.connect(lg).connect(g.gain);
            o.connect(g).connect(gain);
            o.start();
            lfo.start();
        });
        gain.gain.setTargetAtTime(0.06, ctx.currentTime, 0.8);
        audio.current = { ctx, gain };
        setPlaying(true);
    };

    useEffect(() => {
        if (!playing) return;
        const iv = setInterval(() => setElapsed(e => (e + 1) % 60), 1000);
        return () => clearInterval(iv);
    }, [playing]);
    useEffect(() => () => stop(), [stop]);

    const progress = elapsed / 60;
    return (
        <div
            className="flex h-full flex-col justify-between gap-6 rounded-[28px] border p-6"
            style={{
                borderColor: `${C.gold}44`,
                background: `radial-gradient(80% 80% at 100% 0%, rgba(22,166,160,0.1), transparent), ${C.black}`,
            }}
        >
            <p
                className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em]"
                style={{ color: C.gold }}
            >
                <Headphones className="h-3.5 w-3.5" aria-hidden="true" />{" "}
                Cultural Podcasts
            </p>
            <div className="flex items-center gap-5">
                <div
                    className="relative h-24 w-24 shrink-0 overflow-hidden transition-[border-radius] duration-700"
                    style={{ borderRadius: playing ? "9999px" : "1rem" }}
                >
                    <img
                        src="/musemap/scarab.png"
                        alt="Episode artwork: a golden winged scarab"
                        className={`h-full w-full object-cover ${playing ? "mm-spin-slow" : ""}`}
                    />
                </div>
                <div>
                    <p
                        className="text-[10px] uppercase tracking-[0.24em]"
                        style={{ color: C.turquoise }}
                    >
                        Episode 01
                    </p>
                    <p
                        className="mm-serif mt-1 text-2xl leading-tight"
                        style={{ color: C.ivory }}
                    >
                        Voices of the Scarab
                    </p>
                    <p className="mt-1 text-xs" style={{ color: C.gray }}>
                        Symbols of rebirth in Egyptian art
                    </p>
                </div>
            </div>
            <div className="flex h-16 items-center gap-0.75" aria-hidden="true">
                {bars.map((h, i) => (
                    <span
                        key={i}
                        className={`mm-wave flex-1 rounded-full ${playing ? "" : "mm-wave-paused"}`}
                        style={{
                            height: `${h * 100}%`,
                            background:
                                i / bars.length < progress
                                    ? C.champagne
                                    : `${C.bronze}aa`,
                            animationDelay: `${(i % 12) * 0.08}s`,
                        }}
                    />
                ))}
            </div>
            <div className="flex items-center gap-4">
                <button
                    type="button"
                    onClick={toggle}
                    className="grid h-12 w-12 place-items-center rounded-full transition-transform hover:scale-105"
                    style={{
                        background: `linear-gradient(135deg, ${C.champagne}, ${C.gold})`,
                    }}
                    aria-label={
                        playing
                            ? "Pause ambient preview"
                            : "Play ambient preview"
                    }
                >
                    {playing ? (
                        <Pause className="h-5 w-5" style={{ color: C.black }} />
                    ) : (
                        <Play
                            className="ms-0.5 h-5 w-5"
                            style={{ color: C.black }}
                        />
                    )}
                </button>
                <div className="flex-1">
                    <p className="text-xs" style={{ color: C.ivory }}>
                        0:{String(elapsed).padStart(2, "0")}{" "}
                        <span style={{ color: C.gray }}>/ 1:00</span>
                    </p>
                    <p className="text-[11px]" style={{ color: C.gray }}>
                        Synthesized ambient sample — episodes coming soon
                    </p>
                </div>
            </div>
        </div>
    );
}

function CultureSection() {
    return (
        <section
            id="culture"
            className="relative scroll-mt-20 py-28 md:py-36"
            aria-labelledby="culture-title"
        >
            <div className="mx-auto max-w-360 px-5 md:px-10">
                <SectionTitle
                    id="culture-title"
                    eyebrow="06 — Immersive Digital Culture"
                    title="Heritage You Can"
                    gold="See, Hear & Enter."
                />
                <div className="mt-16 grid gap-6 lg:grid-cols-12">
                    <Reveal className="lg:col-span-7">
                        <VirtualMuseum />
                    </Reveal>
                    <div className="flex flex-col gap-6 lg:col-span-5">
                        <Reveal delay={0.1}>
                            <VideoGallery />
                        </Reveal>
                        <Reveal delay={0.2} className="flex-1">
                            <PodcastPlayer />
                        </Reveal>
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ---------------- Section 8 — Knowledge architecture ---------------- */

const NODES = [
    {
        id: "Museums",
        icon: Landmark,
        desc: "Profiles, galleries, visitor info and collections for each museum.",
    },
    {
        id: "Artifacts",
        icon: SparklesIcon,
        desc: "Objects linked to their museum, period, material and story.",
    },
    {
        id: "Historical Periods",
        icon: Clock,
        desc: "A shared timeline connecting objects and places across eras.",
    },
    {
        id: "Geographical Locations",
        icon: MapPin,
        desc: "Governorates, cities and coordinates powering the Living Map.",
    },
    {
        id: "Educational Resources",
        icon: BookOpen,
        desc: "Lessons, quizzes and activities tied to real collections.",
    },
    {
        id: "Cultural Journeys",
        icon: Compass,
        desc: "Routes assembled from museums, sites and visitor needs.",
    },
];

function KnowledgeGraph() {
    const [active, setActive] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: "-100px" });
    const reduce = useReducedMotion();
    const cx = 400;
    const cy = 260;
    const pos = NODES.map((_, i) => {
        const a = (i / NODES.length) * Math.PI * 2 - Math.PI / 2;
        return [cx + Math.cos(a) * 300, cy + Math.sin(a) * 190];
    });
    return (
        <div ref={ref} className="relative">
            <svg
                viewBox="0 0 800 540"
                className="h-auto w-full overflow-visible"
                role="group"
                aria-label="Knowledge base diagram"
            >
                <defs>
                    <radialGradient id="coreGlow">
                        <stop
                            offset="0%"
                            stopColor={C.champagne}
                            stopOpacity="0.45"
                        />
                        <stop
                            offset="100%"
                            stopColor={C.champagne}
                            stopOpacity="0"
                        />
                    </radialGradient>
                </defs>
                <ellipse
                    cx={cx}
                    cy={cy}
                    rx="300"
                    ry="190"
                    fill="none"
                    stroke={C.bronze}
                    strokeOpacity="0.4"
                    strokeDasharray="2 6"
                />
                {pos.map(([x, y], i) => (
                    <g key={`e-${i}`}>
                        <motion.line
                            x1={cx}
                            y1={cy}
                            x2={x}
                            y2={y}
                            stroke={active === i ? C.turquoise : C.gold}
                            strokeOpacity={active === i ? 0.9 : 0.35}
                            strokeWidth={active === i ? 1.4 : 0.8}
                            initial={reduce ? false : { pathLength: 0 }}
                            animate={inView ? { pathLength: 1 } : {}}
                            transition={{
                                duration: 1.2,
                                delay: 0.2 + i * 0.12,
                            }}
                        />
                        {active === i && (
                            <line
                                x1={cx}
                                y1={cy}
                                x2={x}
                                y2={y}
                                stroke={C.champagne}
                                strokeWidth="2"
                                strokeDasharray="3 14"
                                className="mm-dash-fast"
                            />
                        )}
                    </g>
                ))}
                <circle cx={cx} cy={cy} r="110" fill="url(#coreGlow)" />
                <circle
                    cx={cx}
                    cy={cy}
                    r="68"
                    fill={C.black}
                    stroke={C.gold}
                    strokeWidth="1.2"
                />
                <circle
                    cx={cx}
                    cy={cy}
                    r="78"
                    fill="none"
                    stroke={C.gold}
                    strokeOpacity="0.4"
                    strokeDasharray="1 5"
                    className="mm-spin-origin"
                />
                <text
                    x={cx}
                    y={cy - 6}
                    textAnchor="middle"
                    fill={C.champagne}
                    fontSize="15"
                    className="mm-serif"
                >
                    Egyptian Heritage
                </text>
                <text
                    x={cx}
                    y={cy + 14}
                    textAnchor="middle"
                    fill={C.ivory}
                    fontSize="15"
                    className="mm-serif"
                >
                    Knowledge Base
                </text>
                {pos.map(([x, y], i) => {
                    const N = NODES[i];
                    const Icon = N.icon;
                    const on = active === i;
                    return (
                        <motion.g
                            key={N.id}
                            role="button"
                            tabIndex={0}
                            aria-label={N.id}
                            aria-pressed={on}
                            onMouseEnter={() => setActive(i)}
                            onFocus={() => setActive(i)}
                            onClick={() => setActive(i)}
                            className="cursor-pointer outline-none"
                            initial={reduce ? false : { opacity: 0 }}
                            animate={inView ? { opacity: 1 } : {}}
                            transition={{
                                duration: 0.6,
                                delay: 0.6 + i * 0.12,
                            }}
                        >
                            <circle
                                cx={x}
                                cy={y}
                                r="30"
                                fill={on ? "rgba(22,166,160,0.18)" : C.charcoal}
                                stroke={on ? C.turquoise : C.gold}
                                strokeWidth="1"
                            />
                            <Icon
                                x={x - 11}
                                y={y - 11}
                                width={22}
                                height={22}
                                color={on ? C.turquoise : C.champagne}
                                strokeWidth={1.4}
                            />
                            <text
                                x={x}
                                y={y + (y > cy ? 54 : -44)}
                                textAnchor="middle"
                                fill={on ? C.champagne : C.ivory}
                                fontSize="16"
                                className="mm-serif"
                            >
                                {N.id}
                            </text>
                        </motion.g>
                    );
                })}
            </svg>
            <AnimatePresence mode="wait">
                <motion.p
                    key={active}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mx-auto mt-4 max-w-md text-center text-sm"
                    style={{ color: C.gray }}
                    aria-live="polite"
                >
                    <span style={{ color: C.turquoise }}>
                        {NODES[active].id}:
                    </span>{" "}
                    {NODES[active].desc}
                </motion.p>
            </AnimatePresence>
        </div>
    );
}

function countBy(key) {
    const m = {};
    DESTINATIONS.forEach(d => {
        m[d[key]] = (m[d[key]] || 0) + 1;
    });
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
}

function AnalyticsPreview() {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: "-80px" });
    const byGov = countBy("governorate");
    const byCat = countBy("category");
    const byPeriod = countBy("period");
    const total = DESTINATIONS.length;
    const max = Math.max(...byGov.map(g => g[1]));
    const palette = [
        C.champagne,
        C.turquoise,
        C.gold,
        C.bronze,
        "#8e8a7f",
        "#3e7d78",
    ];
    const offsets = byPeriod.reduce((accArr, [, n], i) => {
        accArr.push(
            i === 0 ? 0 : accArr[i - 1] + (byPeriod[i - 1][1] / total) * 100,
        );
        return accArr;
    }, []);
    return (
        <div ref={ref} className="grid gap-5 md:grid-cols-3">
            <div
                className="rounded-[22px] border p-6"
                style={{ borderColor: `${C.bronze}66`, background: C.charcoal }}
            >
                <p
                    className="text-[10px] uppercase tracking-[0.24em]"
                    style={{ color: C.gold }}
                >
                    Geographical distribution
                </p>
                <ul className="mt-5 space-y-3">
                    {byGov.map(([g, n], i) => (
                        <li key={g}>
                            <div
                                className="flex justify-between text-xs"
                                style={{ color: C.ivory }}
                            >
                                <span>{g}</span>
                                <span style={{ color: C.gray }}>{n}</span>
                            </div>
                            <div
                                className="mt-1.5 h-1.5 rounded-full"
                                style={{ background: `${C.bronze}44` }}
                            >
                                <motion.div
                                    className="h-full rounded-full"
                                    style={{
                                        background: `linear-gradient(90deg, ${C.gold}, ${C.champagne})`,
                                    }}
                                    initial={{ width: 0 }}
                                    animate={
                                        inView
                                            ? { width: `${(n / max) * 100}%` }
                                            : {}
                                    }
                                    transition={{
                                        duration: 1,
                                        delay: i * 0.1,
                                        ease: EASE,
                                    }}
                                />
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
            <div
                className="rounded-[22px] border p-6"
                style={{ borderColor: `${C.bronze}66`, background: C.charcoal }}
            >
                <p
                    className="text-[10px] uppercase tracking-[0.24em]"
                    style={{ color: C.gold }}
                >
                    Historical periods
                </p>
                <div className="mt-4 flex items-center gap-5">
                    <svg
                        viewBox="0 0 42 42"
                        className="h-32 w-32 shrink-0 -rotate-90"
                        aria-hidden="true"
                    >
                        <circle
                            cx="21"
                            cy="21"
                            r="15.9155"
                            fill="none"
                            stroke={`${C.bronze}44`}
                            strokeWidth="5"
                        />
                        {byPeriod.map(([p, n], i) => {
                            const pct = (n / total) * 100;
                            return (
                                <motion.circle
                                    key={p}
                                    cx="21"
                                    cy="21"
                                    r="15.9155"
                                    fill="none"
                                    stroke={palette[i % palette.length]}
                                    strokeWidth="5"
                                    strokeDashoffset={-offsets[i]}
                                    initial={{ strokeDasharray: "0 100" }}
                                    animate={
                                        inView
                                            ? {
                                                  strokeDasharray: `${Math.max(pct - 0.8, 0.5)} ${100 - pct + 0.8}`,
                                              }
                                            : {}
                                    }
                                    transition={{
                                        duration: 1.2,
                                        delay: 0.2 + i * 0.1,
                                    }}
                                />
                            );
                        })}
                    </svg>
                    <ul
                        className="space-y-1.5 text-xs"
                        style={{ color: C.ivory }}
                    >
                        {byPeriod.map(([p, n], i) => (
                            <li key={p} className="flex items-center gap-2">
                                <span
                                    className="h-2 w-2 shrink-0 rounded-full"
                                    style={{
                                        background: palette[i % palette.length],
                                    }}
                                />
                                {p} <span style={{ color: C.gray }}>({n})</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <div
                className="rounded-[22px] border p-6"
                style={{ borderColor: `${C.bronze}66`, background: C.charcoal }}
            >
                <p
                    className="text-[10px] uppercase tracking-[0.24em]"
                    style={{ color: C.gold }}
                >
                    Destination categories
                </p>
                <div className="mt-5 flex h-36 items-end gap-6">
                    {byCat.map(([c, n], i) => (
                        <div
                            key={c}
                            className="flex flex-1 flex-col items-center gap-2"
                        >
                            <span
                                className="mm-serif text-2xl"
                                style={{ color: C.ivory }}
                            >
                                {n}
                            </span>
                            <motion.div
                                className="w-full rounded-t-lg"
                                style={{ background: i ? C.turquoise : C.gold }}
                                initial={{ height: 0 }}
                                animate={
                                    inView
                                        ? { height: `${(n / total) * 90}px` }
                                        : {}
                                }
                                transition={{
                                    duration: 1,
                                    delay: 0.2 + i * 0.15,
                                    ease: EASE,
                                }}
                            />
                            <span
                                className="text-center text-[11px]"
                                style={{ color: C.gray }}
                            >
                                {c}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function KnowledgeSection() {
    return (
        <section
            id="knowledge"
            className="relative scroll-mt-20 py-28 md:py-36"
            aria-labelledby="knowledge-title"
        >
            <div
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                    background:
                        "radial-gradient(45% 40% at 50% 35%, rgba(197,160,106,0.08), transparent 70%)",
                }}
                aria-hidden="true"
            />
            <div className="mx-auto max-w-300 px-5 md:px-10">
                <SectionTitle
                    id="knowledge-title"
                    align="center"
                    eyebrow="07 — The Intelligence Behind the Heritage"
                    title="One Knowledge Base."
                    gold="Infinite Connections."
                    lead="Every museum, artifact, era and route is linked — so discovery flows naturally from one story to the next."
                />
                <Reveal className="mt-12">
                    <KnowledgeGraph />
                </Reveal>
                <div className="mt-20 flex flex-wrap items-center justify-between gap-4">
                    <h3
                        className="mm-serif text-3xl"
                        style={{ color: C.ivory }}
                    >
                        Analytics preview
                    </h3>
                    <PrototypeTag>{`Sample data · ${DESTINATIONS.length} prototype destinations`}</PrototypeTag>
                </div>
                <div className="mt-6">
                    <AnalyticsPreview />
                </div>
            </div>
        </section>
    );
}

/* ---------------- Closing + footer ---------------- */

function Closing({ t, lang }) {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end end"],
    });
    const scale = useTransform(scrollYProgress, [0, 1], [1.25, 1]);
    const op = useTransform(scrollYProgress, [0, 0.6], [0.25, 1]);
    return (
        <section
            ref={ref}
            className="relative isolate flex min-h-svh items-end overflow-hidden"
            aria-labelledby="closing-title"
        >
            <motion.img
                style={{ scale, opacity: op }}
                src="/musemap/closing.png"
                alt="The colossal facade of Abu Simbel illuminated in gold at night"
                className="absolute inset-0 -z-10 h-full w-full object-cover object-top"
            />
            <div
                className="absolute inset-0 -z-10"
                style={{
                    background: `linear-gradient(to bottom, ${C.black} 0%, transparent 25%, rgba(5,7,7,0.4) 55%, ${C.black} 92%)`,
                }}
            />
            <div className="mx-auto w-full max-w-360 px-5 pb-24 md:px-10 md:pb-32">
                <Reveal>
                    <Eyebrow>MuseMap Egypt</Eyebrow>
                </Reveal>
                <h2
                    id="closing-title"
                    className="mm-serif mt-6 text-5xl leading-[0.95] md:text-8xl"
                >
                    <Reveal delay={0.1}>
                        <span className="block mb-8" style={{ color: C.ivory }}>
                            {t.closingA}
                        </span>
                    </Reveal>
                    <Reveal delay={0.2}>
                        <span
                            className={`block ${lang === "en" ? "italic" : ""}`}
                            style={{ color: C.champagne }}
                        >
                            {t.closingB}
                        </span>
                    </Reveal>
                </h2>
                <Reveal delay={0.3}>
                    <p
                        className="mt-8 max-w-lg text-pretty leading-relaxed"
                        style={{ color: C.ivory }}
                    >
                        MuseMap Egypt connects people with the museums and
                        monuments that hold humanity’s oldest stories — so every
                        visitor, student and researcher can find their way in.
                    </p>
                </Reveal>
                <Reveal delay={0.4} className="mt-10 flex flex-wrap gap-3">
                    <GoldButton href="#museums">
                        Explore Egypt’s Museums
                    </GoldButton>
                    <GoldButton href="#knowledge" variant="ghost">
                        Discover MuseMap
                    </GoldButton>
                </Reveal>
            </div>
        </section>
    );
}

function Footer({ t }) {
    return (
        <footer
            className="relative border-t"
            style={{ borderColor: `${C.bronze}55`, background: C.black }}
        >
            <svg
                className="pointer-events-none absolute inset-x-0 top-0 h-16 w-full"
                preserveAspectRatio="none"
                viewBox="0 0 1200 60"
                aria-hidden="true"
            >
                <path
                    d="M0 30 C 200 0, 400 60, 600 30 S 1000 0, 1200 30"
                    fill="none"
                    stroke={C.turquoise}
                    strokeOpacity="0.35"
                    strokeWidth="1"
                />
            </svg>
            <div className="mx-auto flex max-w-360 flex-col gap-10 px-5 py-14 md:flex-row md:items-center md:justify-between md:px-10">
                <div className="flex items-center gap-3">
                    <BrandMark className="h-10 w-10" />
                    <div>
                        <p
                            className="mm-serif tracking-[0.24em]"
                            style={{ color: C.champagne }}
                        >
                            MUSEMAP EGYPT
                        </p>
                        <p
                            className="text-[10px] uppercase tracking-[0.36em]"
                            style={{ color: C.gray }}
                        >
                            Egyptian Museums Digital Hub
                        </p>
                    </div>
                </div>
                <nav aria-label="Footer">
                    <ul className="flex flex-wrap gap-x-7 gap-y-3 text-sm">
                        {t.nav.map(([id, l]) => (
                            <li key={id}>
                                <a
                                    href={`#${id}`}
                                    className="transition-colors hover:text-[#E0BD86]"
                                    style={{ color: C.gray }}
                                >
                                    {l}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
            <div
                className="mx-auto flex max-w-360 flex-col gap-2 border-t px-5 py-6 text-[11px] md:flex-row md:justify-between md:px-10"
                style={{ borderColor: `${C.bronze}33`, color: C.gray }}
            >
                <p>
                    © 2026 MuseMap Egypt · University graduation project
                    prototype
                </p>
                <p>
                    Map data © OpenStreetMap contributors · Imagery is
                    illustrative
                </p>
            </div>
        </footer>
    );
}

/* ---------------- Root ---------------- */

export default function MuseMapEgypt() {
    const [lang, setLang] = useState(() => {
        // 1. التثبت من البيئة (إذا كنت تستخدم Next.js أو SSR)
        if (typeof window === "undefined") return "ar"; // اللغة الافتراضية للـ SSR

        // 2. محاولة قراءة اللغة المحفوظة سابقاً
        const savedLang = localStorage.getItem("app_lang");
        if (savedLang && (savedLang === "ar" || savedLang === "en")) {
            return savedLang;
        }

        // 3.  الاعتماد على لغة متصفح المستخدم إذا لم تكن هناك لغة محفوظة
        const browserLang = navigator.language || navigator.userLanguage;
        return browserLang?.startsWith("ar") ? "ar" : "en";
    });

    const [selectedId, setSelectedId] = useState("gem");
    const [active, setActive] = useState("");
    const t = I18N[lang];

    useEffect(() => {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

        // حفظ اختيار المستخدم
        localStorage.setItem("app_lang", lang);
    }, [lang]);

    useEffect(() => {
        const ids = I18N.en.nav.map(([id]) => id);
        const obs = new IntersectionObserver(
            entries =>
                entries.forEach(
                    e => e.isIntersecting && setActive(e.target.id),
                ),
            { rootMargin: "-45% 0px -50% 0px" },
        );
        ids.forEach(id => {
            const el = document.getElementById(id);
            if (el) obs.observe(el);
        });
        return () => obs.disconnect();
    }, []);

    const goToDestination = useCallback(id => {
        setSelectedId(id);
        document.getElementById("map")?.scrollIntoView({ behavior: "smooth" });
    }, []);

    const onSearchPick = useCallback(
        r => {
            if (DESTINATIONS.some(d => d.id === r.target))
                goToDestination(r.target);
            else
                document
                    .getElementById(r.target)
                    ?.scrollIntoView({ behavior: "smooth" });
        },
        [goToDestination],
    );

    const headingFont =
        lang === "ar" ? arabic.style.fontFamily : serif.style.fontFamily;

    return (
        <div
            dir={lang === "ar" ? "rtl" : "ltr"}
            className={`${sans.className} relative min-h-screen overflow-x-clip antialiased selection:bg-[#C5A06A]/30`}
            style={{
                background: C.black,
                color: C.ivory,
                "--mm-serif": headingFont,
                fontFamily: lang === "ar" ? arabic.style.fontFamily : undefined,
            }}
        >
            <style>{`
        html { scroll-behavior: smooth; background: ${C.black}; }
        .mm-serif { font-family: var(--mm-serif); font-weight: 400; letter-spacing: -0.01em; }
        .mm-float { animation: mmFloat 7s ease-in-out infinite; }
        @keyframes mmFloat { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
        .mm-spin-slow { animation: mmSpin 90s linear infinite; }
        .mm-spin-origin { transform-origin: 400px 260px; animation: mmSpin 40s linear infinite; }
        @keyframes mmSpin { to { transform: rotate(360deg) } }
        .mm-pulse { transform-box: fill-box; transform-origin: center; animation: mmPulse 2.6s ease-out infinite; }
        @keyframes mmPulse { 0% { transform: scale(.6); opacity: .5 } 100% { transform: scale(2.4); opacity: 0 } }
        .mm-dash { stroke-dasharray: 6 10; animation: mmDash 6s linear infinite; }
        .mm-dash-fast { animation: mmDash 1.6s linear infinite; }
        @keyframes mmDash { to { stroke-dashoffset: -64 } }
        .mm-scroll { animation: mmScroll 2.2s cubic-bezier(.22,1,.36,1) infinite; }
        @keyframes mmScroll { 0% { transform: translateY(-100%) } 100% { transform: translateY(320%) } }
        .mm-beam { background: linear-gradient(180deg, rgba(224,189,134,0.22), rgba(224,189,134,0) 80%); filter: blur(18px); animation: mmBeam 8s ease-in-out infinite; }
        @keyframes mmBeam { 0%,100% { opacity: .5 } 50% { opacity: 1 } }
        .mm-bounce { animation: mmBounce 1s ease-in-out infinite; }
        @keyframes mmBounce { 0%,100% { transform: translateY(0); opacity: .4 } 50% { transform: translateY(-4px); opacity: 1 } }
        .mm-wave { transform-origin: center; animation: mmWave 1.1s ease-in-out infinite; }
        .mm-wave-paused { animation-play-state: paused; }
        @keyframes mmWave { 0%,100% { transform: scaleY(.55) } 50% { transform: scaleY(1) } }
        .mm-scrollbar::-webkit-scrollbar { height: 4px; width: 4px }
        .mm-scrollbar::-webkit-scrollbar-thumb { background: ${C.bronze}; border-radius: 4px }
        .mm-leaflet { background: ${C.black}; }
        .mm-leaflet .leaflet-tile-pane { filter: sepia(.45) saturate(.7) hue-rotate(-8deg) brightness(.95) contrast(1.05); }
        .mm-leaflet .leaflet-control-zoom a { background: ${C.charcoal}; color: ${C.champagne}; border-color: ${C.bronze}; }
        .mm-leaflet .leaflet-control-attribution { background: rgba(5,7,7,.75); color: ${C.gray}; font-size: 10px; }
        .mm-leaflet .leaflet-control-attribution a { color: ${C.gold}; }
        .mm-marker { position: relative; display: grid; place-items: center; width: 30px; height: 30px; }
        .mm-marker i { width: 10px; height: 10px; border-radius: 9999px; background: ${C.champagne}; box-shadow: 0 0 0 4px rgba(224,189,134,.18), 0 0 18px ${C.champagne}; transition: transform .3s; }
        .mm-marker.is-site i { background: ${C.turquoise}; box-shadow: 0 0 0 4px rgba(22,166,160,.2), 0 0 18px ${C.turquoise}; }
        .mm-marker::after { content: ''; position: absolute; inset: 4px; border-radius: 9999px; border: 1px solid ${C.gold}; opacity: 0; transform: scale(.6); transition: all .35s; }
        .mm-marker:hover i, .mm-marker.is-active i { transform: scale(1.35); }
        .mm-marker.is-active::after { opacity: 1; transform: scale(1.3); }
        .mm-tip { background: ${C.charcoal}; color: ${C.ivory}; border: 1px solid ${C.bronze}; border-radius: 9999px; padding: 4px 12px; font-size: 11px; box-shadow: none; }
        .mm-tip::before { display: none; }
        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
          .mm-float, .mm-spin-slow, .mm-spin-origin, .mm-pulse, .mm-dash, .mm-dash-fast, .mm-scroll, .mm-beam, .mm-bounce, .mm-wave { animation: none !important; }
        }
      `}</style>
            <a
                href="#map"
                className="sr-only focus:not-sr-only focus:fixed focus:inset-s-4 focus:top-4 focus:z-60 focus:rounded-full focus:px-4 focus:py-2"
                style={{ background: C.gold, color: C.black }}
            >
                Skip to content
            </a>
            {/* <Header
                t={t}
                lang={lang}
                setLang={setLang}
                active={active}
                BrandMark={BrandMark}
                C={C}
            /> */}
            <main>
                <Hero
                    t={t}
                    lang={lang}
                    onSearchPick={onSearchPick}
                    C={C}
                    LazyCanvas={LazyCanvas}
                    GoldButton={GoldButton}
                />
                <MapSection SectionTitle={SectionTitle} C={C} t={t} />
                <GallerySection
                    onDiscover={goToDestination}
                    DESTINATIONS={DESTINATIONS}
                    SectionTitle={SectionTitle}
                    C={C}
                    Reveal={Reveal}
                    PrototypeTag={PrototypeTag}
                    GoldButton={GoldButton}
                    GoldRule={GoldRule}
                    t={t}
                />
                <AIGuide
                    SectionTitle={SectionTitle}
                    C={C}
                    LazyCanvas={LazyCanvas}
                    SceneLights={SceneLights}
                    PrototypeTag={PrototypeTag}
                />
                <JourneysSection />
                <EducationSection />
                <CultureSection />
                <KnowledgeSection />
                <Closing t={t} lang={lang} />
            </main>
            <Footer t={t} />
        </div>
    );
}
