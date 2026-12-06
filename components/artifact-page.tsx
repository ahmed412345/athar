"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
    ArrowUpRight,
    Box,
    ChevronLeft,
    ChevronRight,
    CircleUserRound,
    Gem,
    House,
    Images,
    Landmark,
    Loader2,
    MapPin,
    Menu,
    Move3d,
    Palette,
    Pickaxe,
    Ruler,
    ScrollText,
    Search,
    Sparkles,
    UserRound,
    X,
} from "lucide-react";
import { Link } from "@/i18n/routing";

type Locale = "ar" | "en";
type ViewMode = "3d" | "images";

/* ------------------------------------------------------------------ */
/*  بيانات الكائن (نفس شكل الـ Schema)                                  */
/* ------------------------------------------------------------------ */

// عنصر مخصص من مكتبة @google/model-viewer
const ModelViewerTag = "model-viewer" as any;

/* ------------------------------------------------------------------ */
/*  Related Artifact Card                                              */
/* ------------------------------------------------------------------ */

function RelatedArtifactCard({
    item,
    locale,
    ctaLabel,
    isRtl,
}: {
    item: any;
    locale: Locale;
    ctaLabel: string;
    isRtl: boolean;
}) {
    const [imgFailed, setImgFailed] = useState(false);
    const localized = item?.[locale] || item?.ar || item?.en || {};
    const name = localized.name || item?.ar?.name || item?.en?.name || "";
    const about = localized.about || item?.ar?.about || item?.en?.about || "";
    const cover = Array.isArray(item?.pics) ? item.pics[0] : "";

    return (
        <Link
            href={`/museums-artifacts/artifacts/${item._id}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[#51422f] bg-[#0c100f] transition-all duration-300 hover:-translate-y-1 hover:border-[#e0bd86]/75 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.85)]"
        >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#080b0b]">
                {cover && !imgFailed ? (
                    <img
                        src={cover}
                        alt={name}
                        loading="lazy"
                        onError={() => setImgFailed(true)}
                        className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                ) : (
                    <div className="flex size-full items-center justify-center bg-[radial-gradient(circle_at_50%_45%,rgba(197,160,106,0.16),transparent_65%)] text-[#c5a06a]/60">
                        <Gem className="size-9" strokeWidth={1.5} />
                    </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#0c100f]/80 via-transparent to-transparent" />
                <div className="absolute top-3 inset-e-3 flex size-8 items-center justify-center rounded-full border border-[#51422f] bg-[#050707]/75 text-[#e0bd86] backdrop-blur transition-colors duration-300 group-hover:border-[#e0bd86] group-hover:bg-[#e0bd86] group-hover:text-[#050707]">
                    <Gem className="size-3.5" strokeWidth={1.75} />
                </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                    <h3 className="line-clamp-1 font-serif text-lg font-medium text-[#ead7bb] transition-colors group-hover:text-[#e0bd86]">
                        {name}
                    </h3>
                    {about && (
                        <p className="mt-2 line-clamp-2 text-xs leading-6 text-[#9d9b93]">
                            {about}
                        </p>
                    )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#51422f]/60 pt-3 text-xs font-medium text-[#16a6a0]">
                    <span>{ctaLabel}</span>
                    <ArrowUpRight
                        className={`size-4 transition-transform duration-300 group-hover:-translate-y-0.5 ${
                            isRtl
                                ? "-scale-x-100 group-hover:-translate-x-0.5"
                                : "group-hover:translate-x-0.5"
                        }`}
                        strokeWidth={1.75}
                    />
                </div>
            </div>
        </Link>
    );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function ArtifactPage({ artifact }: { artifact: any }) {
    const tr = useTranslations("Artifact");
    const locale = useLocale() as Locale;
    const isRtl = locale === "ar";
    const Crumb = isRtl ? ChevronLeft : ChevronRight;
    const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
    const NextIcon = isRtl ? ChevronLeft : ChevronRight;

    const content = artifact[locale];
    const {
        dimensions,
        pics,
        model3D,
        model3DCredit,
        model3DNote,
        model3DQuality,
    } = artifact;
    const unit = dimensions?.unit || "cm";
    const unitLabel = tr(`units.${unit}`);

    const modelAuthor =
        typeof model3DCredit?.author === "string"
            ? model3DCredit.author.trim()
            : "";
    const modelLicense =
        typeof model3DCredit?.license === "string"
            ? model3DCredit.license.trim()
            : "";
    const modelSource =
        typeof model3DCredit?.source === "string" &&
        /^https?:\/\//i.test(model3DCredit.source.trim())
            ? model3DCredit.source.trim()
            : "";
    const hasModelCommercial = typeof model3DCredit?.commercial === "boolean";
    const modelNoteText =
        typeof model3DNote === "string" ? model3DNote.trim() : "";
    const rawModelQuality =
        typeof model3DQuality === "string" ? model3DQuality.trim() : "";
    const normalizedQualityKey = rawModelQuality.toLowerCase();
    const modelQualityLabel =
        normalizedQualityKey === "exact" ||
        normalizedQualityKey === "similar" ||
        normalizedQualityKey === "approximate"
            ? tr(`model3DQualityValues.${normalizedQualityKey}`)
            : rawModelQuality;

    const hasModelMeta = Boolean(
        modelAuthor ||
            modelLicense ||
            modelSource ||
            hasModelCommercial ||
            modelNoteText ||
            modelQualityLabel,
    );

    const [mode, setMode] = useState<ViewMode>(model3D ? "3d" : "images");
    const [selected, setSelected] = useState(0);
    const [lightbox, setLightbox] = useState(false);
    const [tab, setTab] = useState<"about" | "story">("about");

    // حالة الموديل
    const viewerRef = useRef<HTMLElement | null>(null);
    const [modelReady, setModelReady] = useState(false); // المكتبة اتحمّلت
    const [modelLoaded, setModelLoaded] = useState(false); // الموديل نفسه اتحمّل
    const [modelError, setModelError] = useState(false);

    useEffect(() => {
        if (!model3D) return;
        import("@google/model-viewer")
            .then(() => setModelReady(true))
            .catch(() => setModelError(true));
    }, [model3D]);

    useEffect(() => {
        const el = viewerRef.current;
        if (!el) return;
        const onLoad = () => setModelLoaded(true);
        const onError = () => setModelError(true);
        el.addEventListener("load", onLoad);
        el.addEventListener("error", onError);
        return () => {
            el.removeEventListener("load", onLoad);
            el.removeEventListener("error", onError);
        };
    }, [modelReady, mode]);

    // قفل اللايت بوكس بزرار Escape
    useEffect(() => {
        if (!lightbox) return;
        const onKey = (e: KeyboardEvent) =>
            e.key === "Escape" && setLightbox(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [lightbox]);

    const goTo = (i: number) => {
        setSelected((i + pics.length) % pics.length);
        setMode("images");
    };

    const show3D = mode === "3d" && !!model3D && !modelError;

    const tabs = [
        { id: "about", label: tr("about"), body: content.about },
        { id: "story", label: tr("story"), body: content.story },
    ] as const;
    const activeTab = tabs.find((t) => t.id === tab)!;

    const details = [
        {
            icon: Pickaxe,
            label: tr("excavationPlace"),
            value: content.excavationPlace,
        },
        { icon: UserRound, label: tr("excavator"), value: content.excavator },
        { icon: Palette, label: tr("artist"), value: content.artist },
    ].filter((d) => d.value);

    const dims = [
        { label: tr("length"), value: dimensions?.length },
        { label: tr("width"), value: dimensions?.width },
        { label: tr("height"), value: dimensions?.height },
    ].map((d) => {
        const numeric = Number(d.value);
        const available =
            d.value !== undefined &&
            d.value !== null &&
            Number.isFinite(numeric) &&
            numeric > 0;
        return {
            label: d.label,
            value: available ? numeric : null,
            available,
        };
    });

    const availableDims = dims.filter((d) => d.available);
    const hasAllThreeDims = availableDims.length === 3;

    return (
        <main
            className="min-h-screen overflow-x-hidden bg-[#050707] text-[#e8e2d8]"
            dir={isRtl ? "rtl" : "ltr"}
        >
            <div className="h-20 w-full"></div>
            <div className="mx-auto max-w-350 px-4 pb-12 pt-4 sm:px-6 sm:pt-5 lg:px-8">
                {/* Breadcrumb */}
                <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9e917e] sm:mb-5">
                    <Link href={`/`}>
                        <House className="size-4 text-[#c5a06a]" />
                    </Link>
                    <Crumb className="size-3" />
                    <Link href={`/museums-artifacts`}>{tr("collection")}</Link>
                    <Crumb className="size-3" />
                    <span className="text-[#d8b577]">{content.name}</span>
                </div>

                <div className="grid items-start gap-5 lg:grid-cols-[1.1fr_.9fr] lg:gap-6">
                    {/* ---------------- Viewer + gallery ---------------- */}
                    <section className="min-w-0 overflow-hidden rounded-2xl border border-[#51422f] bg-[#0a0d0c]">
                        <div className="relative h-90 bg-[radial-gradient(circle_at_50%_42%,rgba(142,91,35,.28),transparent_55%)] sm:h-120 lg:h-140">
                            {/* Mode switch */}
                            {model3D && !modelError && (
                                <div className="absolute inset-s-3 top-3 z-20 flex rounded-full border border-[#67563c] bg-[#111513]/85 p-1 text-sm backdrop-blur sm:inset-s-4 sm:top-4">
                                    <button
                                        onClick={() => setMode("3d")}
                                        className={`flex items-center gap-2 rounded-full px-3 py-1.5 transition sm:px-4 ${
                                            mode === "3d"
                                                ? "bg-[#e0bd86] font-semibold text-[#14110c]"
                                                : "text-[#d7c29b] hover:text-white"
                                        }`}
                                    >
                                        <Box className="size-4" />
                                        {tr("view3D")}
                                    </button>
                                    <button
                                        onClick={() => setMode("images")}
                                        className={`flex items-center gap-2 rounded-full px-3 py-1.5 transition sm:px-4 ${
                                            mode === "images"
                                                ? "bg-[#e0bd86] font-semibold text-[#14110c]"
                                                : "text-[#d7c29b] hover:text-white"
                                        }`}
                                    >
                                        <Images className="size-4" />
                                        {tr("viewImages")}
                                    </button>
                                </div>
                            )}

                            {show3D ? (
                                <>
                                    {modelReady && (
                                        <ModelViewerTag
                                            ref={viewerRef}
                                            src={model3D}
                                            alt={content.name}
                                            camera-controls
                                            auto-rotate
                                            touch-action="pan-y"
                                            shadow-intensity="1"
                                            exposure="1.05"
                                            // تحديد حدود حركة الكاميرا
                                            camera-orbit="0deg 75deg 105%"
                                            min-camera-orbit="auto 0deg auto"
                                            max-camera-orbit="auto 90deg auto"
                                            style={{
                                                width: "100%",
                                                height: "100%",
                                                background: "transparent",
                                                outline: "none",
                                            }}
                                        />
                                    )}
                                    {!modelLoaded && (
                                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 text-sm text-[#d7c29b]">
                                            <Loader2 className="size-8 animate-spin text-[#e0bd86]" />
                                            {tr("loadingModel")}
                                        </div>
                                    )}
                                    {modelLoaded && (
                                        <div className="pointer-events-none absolute bottom-3 inset-e-3 z-10 flex items-center gap-2 rounded-full bg-[#0c100f]/80 px-3 py-1.5 text-xs text-[#d7b67c] sm:bottom-4 sm:inset-e-4">
                                            <Move3d className="size-4" />
                                            {tr("dragHint")}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <button
                                    onClick={() => setLightbox(true)}
                                    className="flex size-full items-center justify-center p-4 pt-16 sm:p-8 sm:pt-20"
                                    aria-label={tr("viewImage")}
                                >
                                    <img
                                        src={pics[selected]}
                                        alt={content.name}
                                        className="max-h-full max-w-full rounded-lg object-contain drop-shadow-[0_24px_45px_rgba(191,126,47,.35)]"
                                    />
                                </button>
                            )}

                            {modelError && model3D && mode === "3d" && (
                                <p className="absolute inset-x-0 top-16 z-10 mx-auto w-fit rounded-full bg-[#2a1a14]/90 px-4 py-1.5 text-xs text-[#f0b79a]">
                                    {tr("modelError")}
                                </p>
                            )}

                            {/* Dimensions badge */}
                            <div className="pointer-events-none absolute bottom-3 inset-s-3 z-10 flex items-center gap-2 rounded-xl border border-[#6d563a] bg-[#0c100f]/90 px-3 py-1.5 text-xs text-[#e8e2d8] sm:bottom-4 sm:inset-s-4 sm:py-2 sm:text-sm">
                                <Ruler className="size-4 text-[#e0bd86]" />
                                {hasAllThreeDims ? (
                                    <span dir="ltr">
                                        {dims[0].value} × {dims[1].value} ×{" "}
                                        {dims[2].value} {unitLabel}
                                    </span>
                                ) : availableDims.length > 0 ? (
                                    <span>
                                        {availableDims
                                            .map(
                                                (d) =>
                                                    `${d.label}: ${d.value} ${unitLabel}`,
                                            )
                                            .join(" · ")}
                                    </span>
                                ) : (
                                    <span className="text-[#9d9b93]">
                                        {tr("notAvailable")}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Gallery */}
                        <div className="flex items-center gap-2 border-t border-[#51422f] bg-[#080b0b] p-3 sm:gap-3 sm:p-4">
                            {pics.length > 1 && (
                                <button
                                    onClick={() => goTo(selected - 1)}
                                    className="hidden size-9 shrink-0 items-center justify-center rounded-full border border-[#50422f] text-[#d7c29b] transition hover:border-[#16a6a0] sm:flex"
                                    aria-label={tr("prevImage")}
                                >
                                    <PrevIcon className="size-5" />
                                </button>
                            )}
                            <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 sm:gap-3">
                                {model3D && !modelError && (
                                    <button
                                        onClick={() => setMode("3d")}
                                        className={`flex aspect-[1.25] w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border text-xs transition sm:w-24 ${
                                            mode === "3d"
                                                ? "border-[#e0bd86] bg-[#14110c] text-[#e0bd86] ring-1 ring-[#e0bd86]"
                                                : "border-[#50422f] text-[#b9a77f] hover:border-[#16a6a0]"
                                        }`}
                                    >
                                        <Box className="size-5" />
                                        {tr("view3D")}
                                    </button>
                                )}
                                {pics.map((src: any, i: any) => (
                                    <button
                                        key={i}
                                        onClick={() => goTo(i)}
                                        className={`aspect-[1.25] w-20 shrink-0 overflow-hidden rounded-lg border transition sm:w-24 ${
                                            mode === "images" && selected === i
                                                ? "border-[#e0bd86] ring-1 ring-[#e0bd86]"
                                                : "border-[#50422f] hover:border-[#16a6a0]"
                                        }`}
                                    >
                                        <img
                                            src={src}
                                            alt={`${content.name} ${i + 1}`}
                                            className="size-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                            {pics.length > 1 && (
                                <button
                                    onClick={() => goTo(selected + 1)}
                                    className="hidden size-9 shrink-0 items-center justify-center rounded-full border border-[#50422f] text-[#d7c29b] transition hover:border-[#16a6a0] sm:flex"
                                    aria-label={tr("nextImage")}
                                >
                                    <NextIcon className="size-5" />
                                </button>
                            )}
                        </div>

                        {hasModelMeta && (
                            <div className="border-t border-[#51422f]/30 bg-[#070909] px-3 py-2 text-[10px] leading-relaxed text-[#84867f]/45 transition-colors hover:text-[#9d9b93]/80 sm:px-4">
                                {(modelAuthor ||
                                    modelLicense ||
                                    hasModelCommercial ||
                                    modelQualityLabel ||
                                    modelSource) && (
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                        {modelAuthor && (
                                            <span>
                                                {tr("model3DAuthor")}:{" "}
                                                <span dir="ltr">
                                                    {modelAuthor}
                                                </span>
                                            </span>
                                        )}
                                        {modelLicense && (
                                            <span>
                                                {tr("model3DLicense")}:{" "}
                                                <span dir="ltr">
                                                    {modelLicense}
                                                </span>
                                            </span>
                                        )}
                                        {hasModelCommercial && (
                                            <span>
                                                {model3DCredit.commercial
                                                    ? tr("model3DCommercialYes")
                                                    : tr("model3DCommercialNo")}
                                            </span>
                                        )}
                                        {modelQualityLabel && (
                                            <span>
                                                {tr("model3DQuality")}:{" "}
                                                {modelQualityLabel}
                                            </span>
                                        )}
                                        {modelSource && (
                                            <a
                                                href={modelSource}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="underline decoration-[#84867f]/30 underline-offset-2 transition-colors hover:text-[#c5a06a]"
                                            >
                                                {tr("model3DSource")}
                                            </a>
                                        )}
                                    </div>
                                )}
                                {modelNoteText && (
                                    <p
                                        dir="auto"
                                        className="mt-1 text-[10px] leading-relaxed text-[#84867f]/40"
                                    >
                                        {modelNoteText}
                                    </p>
                                )}
                            </div>
                        )}
                    </section>

                    {/* ---------------- Info ---------------- */}
                    <section className="min-w-0 rounded-2xl border border-[#51422f] bg-[#0c100f] p-4 sm:p-6 lg:p-7">
                        <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#16a6a0]/60 px-3 py-1 text-sm text-[#d9b573] sm:mb-4">
                                    <Gem className="size-4" />
                                    {content.objectType}
                                </div>
                                <h1 className="font-serif text-2xl font-medium leading-tight text-[#ead7bb] sm:text-3xl lg:text-4xl">
                                    {content.name}
                                </h1>
                                <Link
                                    href={`/museums-artifacts/museums/${artifact?.currentLocation?._id}`}
                                    className="mt-3 flex items-center hover:text-amber-600 duration-300 gap-2 text-sm text-[#e8e2d8] sm:mt-4"
                                >
                                    <MapPin className="size-4 shrink-0 text-[#16a6a0]" />
                                    {artifact?.currentLocation?.[locale]?.name}
                                </Link>
                            </div>
                        </div>

                        {/* Period + materials */}
                        <div className="mt-5 grid gap-3 sm:mt-6 sm:grid-cols-2">
                            <div className="rounded-xl border border-[#51422f] bg-[#0a0d0c] p-4">
                                <div className="mb-2 flex items-center gap-2 text-xs text-[#9d9b93]">
                                    <Landmark className="size-4 text-[#d3aa6b]" />
                                    {tr("period")}
                                </div>
                                <strong className="font-normal text-[#ead7bb]">
                                    {content.period}
                                </strong>
                            </div>
                            <div className="rounded-xl border border-[#51422f] bg-[#0a0d0c] p-4">
                                <div className="mb-2 flex items-center gap-2 text-xs text-[#9d9b93]">
                                    <Gem className="size-4 text-[#d3aa6b]" />
                                    {tr("materials")}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {content?.materials.map((m: any) => (
                                        <span
                                            key={m}
                                            className="rounded-full border border-[#16a6a0]/70 px-2.5 py-0.5 text-xs text-[#cde0d7]"
                                        >
                                            {m}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="mt-5 overflow-hidden rounded-xl border border-[#51422f]">
                            <div className="flex border-b border-[#51422f]">
                                {tabs.map((t) => (
                                    <button
                                        key={t.id}
                                        onClick={() => setTab(t.id)}
                                        className={`flex flex-1 items-center justify-center gap-2 px-2 py-3.5 text-sm transition sm:px-3 sm:py-4 ${
                                            tab === t.id
                                                ? "border-b-2 border-[#16a6a0] text-[#e0bd86]"
                                                : "text-[#9d9b93] hover:text-[#e8e2d8]"
                                        }`}
                                    >
                                        <ScrollText className="size-4 shrink-0" />
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                            <p className="p-4 text-sm leading-8 text-[#cbc9c1] sm:p-5">
                                {activeTab.body}
                            </p>
                        </div>

                        {/* Details */}
                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            {details.map(({ icon: Icon, label, value }) => (
                                <div
                                    key={label}
                                    className="flex items-center gap-3 rounded-xl border border-[#51422f] bg-[#0a0d0c] p-4"
                                >
                                    <Icon className="size-5 shrink-0 text-[#d0a76a]" />
                                    <div className="min-w-0">
                                        <span className="block text-xs text-[#84867f]">
                                            {label}
                                        </span>
                                        <strong className="font-normal text-[#e2dfd4]">
                                            {value}
                                        </strong>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Dimensions */}
                        <div className="mt-5">
                            <div className="mb-3 flex items-center gap-2 text-sm text-[#e0bd86]">
                                <Ruler className="size-4" />
                                {tr("dimensions")}
                            </div>
                            <div className="grid grid-cols-3 gap-2 sm:gap-3">
                                {dims.map((d) => (
                                    <div
                                        key={d.label}
                                        className="rounded-xl border border-[#51422f] bg-[#0a0d0c] p-2.5 text-center sm:p-3"
                                    >
                                        <span className="block text-xs text-[#84867f]">
                                            {d.label}
                                        </span>
                                        {d.available ? (
                                            <strong className="text-sm font-normal text-[#ead7bb] sm:text-base">
                                                <span dir="ltr">{d.value}</span>{" "}
                                                {unitLabel}
                                            </strong>
                                        ) : (
                                            <strong className="text-xs font-normal text-[#84867f] sm:text-sm">
                                                {tr("notAvailable")}
                                            </strong>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                </div>

                {/* Related artifacts: only when present */}
                {(() => {
                    const relatedList = Array.isArray(artifact?.relatedArtifacts)
                        ? artifact.relatedArtifacts.filter(
                              (item: any) =>
                                  item &&
                                  typeof item === "object" &&
                                  Boolean(item._id),
                          )
                        : [];

                    if (relatedList.length === 0) return null;

                    return (
                        <section className="mt-10 border-t border-[#51422f]/50 pt-8">
                            <div className="mb-5 flex items-center justify-between gap-4">
                                <h2 className="font-serif text-2xl text-[#e0bd86]">
                                    {tr("related")}
                                </h2>
                                <span className="h-px flex-1 bg-linear-to-r from-[#51422f]/60 to-transparent" />
                            </div>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                {relatedList.map((rel: any) => (
                                    <RelatedArtifactCard
                                        key={rel._id}
                                        item={rel}
                                        locale={locale}
                                        ctaLabel={tr("exploreArtifact")}
                                        isRtl={isRtl}
                                    />
                                ))}
                            </div>
                        </section>
                    );
                })()}
            </div>

            {/* ---------------- Lightbox ---------------- */}
            {lightbox && (
                <div
                    className="fixed inset-0 z-1006 flex items-center justify-center bg-black/80 p-4 sm:p-6"
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setLightbox(false)}
                >
                    <button
                        onClick={() => setLightbox(false)}
                        className="absolute inset-e-4 cursor-pointer top-4 rounded-full border border-[#8a6e47] p-3 text-[#ead7bb] sm:inset-e-6 sm:top-6"
                        aria-label={tr("closeImage")}
                    >
                        <X />
                    </button>
                    <img
                        src={pics[selected]}
                        alt={content.name}
                        className="max-h-[85vh] max-w-full object-contain"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}
        </main>
    );
}
