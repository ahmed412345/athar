"use client";
import {
    ArrowRight,
    ArrowUpRight,
    BrainCircuit,
    SparklesIcon,
    Send,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Float, OrbitControls, Sparkles } from "@react-three/drei";
import {
    AnimatePresence,
    motion,
    useInView,
    useReducedMotion,
    useReducedMotionConfig,
    useSpring,
} from "framer-motion";
import { useFrame } from "@react-three/fiber";

const AI_DEMO = [
    {
        q: "Help me discover museums in Cairo.",
        a: "Cairo is a wonderful starting point. Begin at the Egyptian Museum in Tahrir for its classic pharaonic galleries, continue to the National Museum of Egyptian Civilization in Fustat for the Royal Mummies Hall, and pair it with the Coptic Museum in Old Cairo. The Grand Egyptian Museum sits just west in Giza.",
    },
    {
        q: "Which historical periods can I explore?",
        a: "Egyptian history is often grouped into the Predynastic era, the Old, Middle and New Kingdoms with intermediate periods between them, the Late Period, the Greco-Roman era, and the Coptic and Islamic periods. Each destination on MuseMap is tagged by period so you can follow one era across many sites.",
    },
    {
        q: "Create a cultural learning journey for students.",
        a: "A suggested 3-stop journey: (1) NMEC — an overview of civilization across eras; (2) The Egyptian Museum, Tahrir — focus on writing and hieroglyphs; (3) The Grand Egyptian Museum — royal objects and craftsmanship. Each stop pairs with a short quiz in the Learning Hub.",
    },
    {
        q: "Find museums related to ancient Egyptian civilization.",
        a: "Strong matches in this prototype: the Grand Egyptian Museum, the Egyptian Museum in Tahrir, the National Museum of Egyptian Civilization, Luxor Museum and the Nubian Museum in Aswan. Open the Living Map to filter them by governorate or period.",
    },
];
function IntelligenceShell({ C }) {
    const ref = useRef();
    const ring = useRef();
    useFrame((_, d) => {
        if (ref.current) {
            ref.current.rotation.x += d * 0.08;
            ref.current.rotation.y -= d * 0.12;
        }
        if (ring.current) ring.current.rotation.z += d * 0.25;
    });
    return (
        <>
            <mesh ref={ref}>
                <icosahedronGeometry args={[2.3, 1]} />
                <meshBasicMaterial
                    color={C.turquoise}
                    wireframe
                    transparent
                    opacity={0.16}
                />
            </mesh>
            <mesh ref={ring} rotation={[Math.PI / 2.4, 0, 0]}>
                <torusGeometry args={[2.0, 0.008, 8, 160]} />
                <meshBasicMaterial
                    color={C.champagne}
                    transparent
                    opacity={0.6}
                />
            </mesh>
        </>
    );
}
function GoldMaterial({ C }) {
    return (
        <meshStandardMaterial
            color={C.gold}
            metalness={0.9}
            roughness={0.26}
            emissive="#3a2810"
            emissiveIntensity={0.35}
        />
    );
}

function Ankh({ C }) {
    const group = useRef();
    useFrame((_, delta) => {
        if (group.current) group.current.rotation.y += delta * 0.35;
    });
    return (
        <group ref={group} scale={1.05}>
            <mesh position={[0, 0.95, 0]} scale={[1, 1.28, 1]}>
                <torusGeometry args={[0.5, 0.13, 32, 96]} />
                <GoldMaterial C={C} />
            </mesh>
            <mesh position={[0, -0.55, 0]}>
                <boxGeometry args={[0.27, 1.9, 0.24]} />
                <GoldMaterial C={C} />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
                <boxGeometry args={[1.65, 0.26, 0.24]} />
                <GoldMaterial C={C} />
            </mesh>
            {[-0.7, 0.7].map(x => (
                <mesh key={x} position={[x, 0.2, 0]}>
                    <boxGeometry args={[0.08, 0.34, 0.3]} />
                    <meshStandardMaterial
                        color={C.turquoise}
                        metalness={0.4}
                        roughness={0.3}
                        emissive={C.turquoise}
                        emissiveIntensity={0.6}
                    />
                </mesh>
            ))}
        </group>
    );
}

export function AIGuide({
    SectionTitle,
    C,
    LazyCanvas,
    SceneLights,
    PrototypeTag,
}) {
    const [active, setActive] = useState(0);
    const [typed, setTyped] = useState("");
    const [thinking, setThinking] = useState(false);
    const reduce = useReducedMotionConfig();
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: "-120px" });

    useEffect(() => {
        if (!inView) return;
        const full = AI_DEMO[active].a;
        if (reduce) {
            setTyped(full);
            setThinking(false);
            return;
        }
        setTyped("");
        setThinking(true);
        let i = 0;
        let iv;
        const start = setTimeout(() => {
            setThinking(false);
            iv = setInterval(() => {
                i += 3;
                setTyped(full.slice(0, i));
                if (i >= full.length) clearInterval(iv);
            }, 18);
        }, 750);
        return () => {
            clearTimeout(start);
            clearInterval(iv);
        };
    }, [active, inView, reduce]);

    return (
        <section
            id="ai"
            ref={ref}
            className="relative scroll-mt-20 overflow-hidden py-28 md:py-36"
            aria-labelledby="ai-title"
        >
            <div
                className="pointer-events-none absolute inset-0 -z-10"
                aria-hidden="true"
                style={{
                    background:
                        "radial-gradient(40% 50% at 50% 55%, rgba(22,166,160,0.12), transparent 70%)",
                }}
            />
            <div className="mx-auto max-w-360 px-5 md:px-10">
                <SectionTitle
                    id="ai-title"
                    align="center"
                    eyebrow="03 — The AI Heritage Guide"
                    title="Ask. Discover."
                    gold="Understand."
                    lead="A cultural guide that answers questions, connects museums to eras, and designs learning journeys around your curiosity."
                />

                <div className="mt-16 grid items-center gap-8 lg:grid-cols-12">
                    <div className="order-2 lg:order-1 lg:col-span-4">
                        <p
                            className="mb-4 text-[10px] uppercase tracking-[0.28em]"
                            style={{ color: C.gold }}
                        >
                            Try an example prompt
                        </p>
                        <ul className="grid gap-3">
                            {AI_DEMO.map((d, i) => (
                                <li key={d.q}>
                                    <button
                                        type="button"
                                        onClick={() => setActive(i)}
                                        aria-pressed={active === i}
                                        className="group flex w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-start text-sm transition-all duration-500"
                                        style={{
                                            borderColor:
                                                active === i
                                                    ? C.gold
                                                    : `${C.bronze}66`,
                                            background:
                                                active === i
                                                    ? "rgba(197,160,106,0.08)"
                                                    : "rgba(16,20,18,0.6)",
                                            color:
                                                active === i
                                                    ? C.champagne
                                                    : C.ivory,
                                        }}
                                    >
                                        <span>{d.q}</span>
                                        <ArrowRight
                                            className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1 rtl:rotate-180"
                                            style={{
                                                color:
                                                    active === i
                                                        ? C.turquoise
                                                        : C.bronze,
                                            }}
                                            aria-hidden="true"
                                        />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="relative order-1 h-95 lg:order-2 lg:col-span-4 lg:h-135">
                        <div
                            className="absolute inset-[12%] rounded-full blur-3xl"
                            style={{
                                background:
                                    "radial-gradient(circle, rgba(197,160,106,0.3), rgba(22,166,160,0.1) 60%, transparent)",
                            }}
                            aria-hidden="true"
                        />
                        <LazyCanvas
                            className="absolute inset-0"
                            camera={{ position: [0, 0, 7], fov: 42 }}
                            label="Rotating golden ankh inside a turquoise intelligence sphere"
                        >
                            <SceneLights />
                            <Float
                                speed={reduce ? 0 : 1.4}
                                rotationIntensity={0.3}
                                floatIntensity={0.8}
                            >
                                <Ankh C={C} />
                            </Float>
                            <IntelligenceShell C={C} />
                            <Sparkles
                                count={60}
                                scale={5}
                                size={2.2}
                                speed={0.3}
                                color={C.champagne}
                            />
                        </LazyCanvas>
                        <div className="absolute inset-x-0 bottom-2 flex justify-center">
                            <span
                                className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-[0.24em]"
                                style={{
                                    borderColor: `${C.turquoise}66`,
                                    color: C.turquoise,
                                    background: "rgba(5,7,7,0.6)",
                                }}
                            >
                                <BrainCircuit
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                />{" "}
                                Heritage knowledge core
                            </span>
                        </div>
                    </div>

                    <div className="order-3 lg:col-span-4">
                        <div
                            className="rounded-[26px] border p-5 shadow-[0_40px_120px_-30px_rgba(22,166,160,0.25)]"
                            style={{
                                borderColor: `${C.gold}55`,
                                background:
                                    "linear-gradient(180deg, rgba(16,20,18,0.92), rgba(5,7,7,0.92))",
                                backdropFilter: "blur(12px)",
                            }}
                        >
                            <div
                                className="flex items-center justify-between gap-3 border-b pb-4"
                                style={{ borderColor: `${C.bronze}55` }}
                            >
                                <div className="flex items-center gap-3">
                                    <span
                                        className="grid h-9 w-9 place-items-center rounded-full border"
                                        style={{ borderColor: C.gold }}
                                    >
                                        <SparklesIcon
                                            className="h-4 w-4"
                                            style={{ color: C.champagne }}
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <p
                                            className="text-sm font-medium"
                                            style={{ color: C.ivory }}
                                        >
                                            Thoth · Heritage Guide
                                        </p>
                                        <p
                                            className="flex items-center gap-1.5 text-[11px]"
                                            style={{ color: C.turquoise }}
                                        >
                                            <span
                                                className="h-1.5 w-1.5 animate-pulse rounded-full"
                                                style={{
                                                    background: C.turquoise,
                                                }}
                                            />{" "}
                                            Demo mode
                                        </p>
                                    </div>
                                </div>
                                <PrototypeTag>Scripted</PrototypeTag>
                            </div>
                            <div
                                className="min-h-75 space-y-4 py-5"
                                aria-live="polite"
                            >
                                <motion.div
                                    key={`q-${active}`}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="ms-auto max-w-[85%] rounded-2xl rounded-ee-sm px-4 py-3 text-sm"
                                    style={{
                                        background: "rgba(197,160,106,0.14)",
                                        color: C.ivory,
                                    }}
                                >
                                    {AI_DEMO[active].q}
                                </motion.div>
                                <div
                                    className="max-w-[92%] rounded-2xl rounded-es-sm border px-4 py-3 text-sm leading-relaxed"
                                    style={{
                                        borderColor: `${C.bronze}66`,
                                        color: C.gray,
                                    }}
                                >
                                    {thinking ? (
                                        <span
                                            className="flex items-center gap-1.5 py-1"
                                            aria-label="Guide is composing a reply"
                                        >
                                            {[0, 1, 2].map(d => (
                                                <span
                                                    key={d}
                                                    className="mm-bounce h-1.5 w-1.5 rounded-full"
                                                    style={{
                                                        background: C.turquoise,
                                                        animationDelay: `${d * 0.15}s`,
                                                    }}
                                                />
                                            ))}
                                        </span>
                                    ) : (
                                        <span>{typed}</span>
                                    )}
                                </div>
                            </div>
                            <div
                                className="flex items-center gap-2 rounded-full border px-4 py-2"
                                style={{ borderColor: `${C.bronze}88` }}
                            >
                                <input
                                    disabled
                                    placeholder="Live AI responses arrive with the full platform"
                                    className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[#AAA9A3]/60"
                                    aria-label="Message input (disabled in demo)"
                                />
                                <Send
                                    className="h-4 w-4"
                                    style={{ color: C.bronze }}
                                    aria-hidden="true"
                                />
                            </div>
                            <p
                                className="mt-3 text-[11px] leading-relaxed"
                                style={{ color: C.gray }}
                            >
                                Frontend demonstration with pre-written answers.
                                No AI model or knowledge base is connected yet.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
