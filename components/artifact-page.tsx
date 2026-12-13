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
            className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#111412] transition-colors duration-200 hover:border-white/[0.18]"
        >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#080A09]">
                {cover && !imgFailed ? (
                    <img
                        src={cover}
                        alt={name}
                        loading="lazy"
                        onError={() => setImgFailed(true)}
                        className="size-full object-cover"
                    />
                ) : (
                    <div className="flex size-full items-center justify-center bg-[#161A18] text-[#C29E68]/60">
                        <Gem className="size-9" strokeWidth={1.5} />
                    </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#111412]/80 via-transparent to-transparent" />
                <div className="absolute top-3 inset-e-3 flex size-8 items-center justify-center rounded-full border border-white/[0.12] bg-[#080A09]/75 text-[#D9BC8E] backdrop-blur transition-colors duration-200 group-hover:border-[#D9BC8E] group-hover:bg-[#D9BC8E] group-hover:text-[#080A09]">
                    <Gem className="size-3.5" strokeWidth={1.6} />
                </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                    <h3 className="line-clamp-1 font-serif text-lg font-medium text-[#EAE4DA] transition-colors duration-200 group-hover:text-[#D9BC8E]">
                        {name}
                    </h3>
                    {about && (
                        <p className="mt-2 line-clamp-2 text-xs leading-6 text-[#9E9B94]">
                            {about}
                        </p>
                    )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3 text-xs font-medium text-[#2D8F8A]">
                    <span>{ctaLabel}</span>
                    <ArrowUpRight
                        className={`size-4 transition-transform duration-200 group-hover:-translate-y-0.5 ${
                            isRtl
                                ? "-scale-x-100 group-hover:-translate-x-0.5"
                                : "group-hover:translate-x-0.5"
                        }`}
                        strokeWidth={1.6}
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
            className="min-h-screen overflow-x-hidden bg-[#080A09] text-[#EAE4DA]"
            dir={isRtl ? "rtl" : "ltr"}
        >
            <div className="h-20 w-full"></div>
            <div className="mx-auto max-w-350 px-4 pb-12 pt-4 sm:px-6 sm:pt-5 lg:px-8">
                {/* Breadcrumb */}
                <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9E9B94] sm:mb-5">
                    <Link
                        href={`/`}
                        className="transition-colors duration-200 hover:text-[#D9BC8E]"
                    >
                        <House className="size-4 text-[#C29E68]" />
                    </Link>
                    <Crumb className="size-3 text-[#76736C]" />
                    <Link
                        href={`/museums-artifacts`}
                        className="transition-colors duration-200 hover:text-[#EAE4DA]"
                    >
                        {tr("collection")}
                    </Link>
                    <Crumb className="size-3 text-[#76736C]" />
                    <span className="text-[#D9BC8E]">{content.name}</span>
                </div>

                <div className="grid items-start gap-5 lg:grid-cols-[1.1fr_.9fr] lg:gap-6">
                    {/* ---------------- Viewer + gallery ---------------- */}
                    <section className="min-w-0 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#111412]">
                        <div className="relative h-90 bg-[#0C0F0E] sm:h-120 lg:h-140">
                            {/* Mode switch */}
                            {model3D && !modelError && (
                                <div className="absolute inset-s-3 top-3 z-20 flex rounded-full border border-white/[0.12] bg-[#111412]/85 p-1 text-sm backdrop-blur-md sm:inset-s-4 sm:top-4">
                                    <button
                                        onClick={() => setMode("3d")}
                                        className={`flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 transition-colors duration-200 sm:px-4 ${
                                            mode === "3d"
                                                ? "bg-[#D9BC8E] font-medium text-[#080A09]"
                                                : "text-[#9E9B94] hover:text-[#EAE4DA]"
                                        }`}
                                    >
                                        <Box className="size-4" />
                                        {tr("view3D")}
                                    </button>
                                    <button
                                        onClick={() => setMode("images")}
                                        className={`flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 transition-colors duration-200 sm:px-4 ${
                                            mode === "images"
                                                ? "bg-[#D9BC8E] font-medium text-[#080A09]"
                                                : "text-[#9E9B94] hover:text-[#EAE4DA]"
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
                                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 text-sm text-[#9E9B94]">
                                            <Loader2 className="size-8 animate-spin text-[#D9BC8E]" />
                                            {tr("loadingModel")}
                                        </div>
                                    )}
                                    {modelLoaded && (
                                        <div className="pointer-events-none absolute bottom-3 inset-e-3 z-10 flex items-center gap-2 rounded-full border border-white/[0.09] bg-[#111412]/85 px-3 py-1.5 text-xs text-[#D9BC8E] backdrop-blur-sm sm:bottom-4 sm:inset-e-4">
                                            <Move3d className="size-4" />
                                            {tr("dragHint")}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <button
                                    onClick={() => setLightbox(true)}
                                    className="flex size-full cursor-pointer items-center justify-center p-4 pt-16 sm:p-8 sm:pt-20"
                                    aria-label={tr("viewImage")}
                                >
                                    <img
                                        src={pics[selected]}
                                        alt={content.name}
                                        className="max-h-full max-w-full rounded-lg object-contain drop-shadow-[0_20px_36px_rgba(0,0,0,0.6)]"
                                    />
                                </button>
                            )}

                            {modelError && model3D && mode === "3d" && (
                                <p className="absolute inset-x-0 top-16 z-10 mx-auto w-fit rounded-full border border-white/[0.1] bg-[#241612]/90 px-4 py-1.5 text-xs text-[#E8B4A0]">
                                    {tr("modelError")}
                                </p>
                            )}

                            {/* Dimensions badge */}
                            <div className="pointer-events-none absolute bottom-3 inset-s-3 z-10 flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#111412]/88 px-3 py-1.5 text-xs text-[#EAE4DA] backdrop-blur-sm sm:bottom-4 sm:inset-s-4 sm:py-2 sm:text-sm">
                                <Ruler className="size-4 text-[#C29E68]" />
                                {hasAllThreeDims ? (
                                    <span dir="ltr" className="tabular-nums">
                                        {dims[0].value} × {dims[1].value} ×{" "}
                                        {dims[2].value} {unitLabel}
                                    </span>
                                ) : availableDims.length > 0 ? (
                                    <span className="tabular-nums">
                                        {availableDims
                                            .map(
                                                (d) =>
                                                    `${d.label}: ${d.value} ${unitLabel}`,
                                            )
                                            .join(" · ")}
                                    </span>
                                ) : (
                                    <span className="text-[#76736C]">
                                        {tr("notAvailable")}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Gallery */}
                        <div className="flex items-center gap-2 border-t border-white/[0.08] bg-[#0B0E0D] p-3 sm:gap-3 sm:p-4">
                            {pics.length > 1 && (
                                <button
                                    onClick={() => goTo(selected - 1)}
                                    className="hidden size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/[0.1] bg-[#111412] text-[#9E9B94] transition-colors duration-200 hover:border-white/[0.22] hover:text-[#EAE4DA] sm:flex"
                                    aria-label={tr("prevImage")}
                                >
                                    <PrevIcon className="size-5" />
                                </button>
                            )}
                            <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 sm:gap-3">
                                {model3D && !modelError && (
                                    <button
                                        onClick={() => setMode("3d")}
                                        className={`flex aspect-[1.25] w-20 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border text-xs transition-colors duration-200 sm:w-24 ${
                                            mode === "3d"
                                                ? "border-[#D9BC8E] bg-[#181C1A] text-[#D9BC8E] ring-1 ring-[#D9BC8E]/40"
                                                : "border-white/[0.09] bg-[#111412] text-[#9E9B94] hover:border-white/[0.2] hover:text-[#EAE4DA]"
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
                                        className={`aspect-[1.25] w-20 shrink-0 cursor-pointer overflow-hidden rounded-lg border transition-[border-color,opacity] duration-200 sm:w-24 ${
                                            mode === "images" && selected === i
                                                ? "border-[#D9BC8E] ring-1 ring-[#D9BC8E]/40"
                                                : "border-white/[0.09] opacity-75 hover:border-white/[0.22] hover:opacity-100"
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
                                    className="hidden size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/[0.1] bg-[#111412] text-[#9E9B94] transition-colors duration-200 hover:border-white/[0.22] hover:text-[#EAE4DA] sm:flex"
                                    aria-label={tr("nextImage")}
                                >
                                    <NextIcon className="size-5" />
                                </button>
                            )}
                        </div>

                        {hasModelMeta && (
                            <div className="border-t border-white/[0.07] bg-[#080A09] px-3 py-2 text-[10px] leading-relaxed text-[#76736C] transition-colors duration-200 hover:text-[#9E9B94] sm:px-4">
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
                                                className="underline decoration-white/20 underline-offset-2 transition-colors duration-200 hover:text-[#D9BC8E]"
                                            >
                                                {tr("model3DSource")}
                                            </a>
                                        )}
                                    </div>
                                )}
                                {modelNoteText && (
                                    <p
                                        dir="auto"
                                        className="mt-1 text-[10px] leading-relaxed text-[#76736C]/80"
                                    >
                                        {modelNoteText}
                                    </p>
                                )}
                            </div>
                        )}
                    </section>

                    {/* ---------------- Info ---------------- */}
                    <section className="min-w-0 rounded-2xl border border-white/[0.09] bg-[#111412] p-4 sm:p-6 lg:p-7">
                        <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#181C1A] px-3 py-1 text-xs font-medium text-[#D9BC8E] sm:mb-4">
                                    <Gem className="size-3.5 text-[#2D8F8A]" strokeWidth={1.6} />
                                    {content.objectType}
                                </div>
                                <h1 className="font-serif text-2xl font-medium leading-tight text-[#EAE4DA] sm:text-3xl lg:text-4xl">
                                    {content.name}
                                </h1>
                                <Link
                                    href={`/museums-artifacts/museums/${artifact?.currentLocation?._id}`}
                                    className="mt-3 inline-flex items-center gap-2 text-sm text-[#EAE4DA] transition-colors duration-200 hover:text-[#D9BC8E] sm:mt-4"
                                >
                                    <MapPin className="size-4 shrink-0 text-[#2D8F8A]" />
                                    {artifact?.currentLocation?.[locale]?.name}
                                </Link>
                            </div>
                        </div>

                        {/* Period + materials */}
                        <div className="mt-5 grid gap-3 sm:mt-6 sm:grid-cols-2">
                            <div className="rounded-xl border border-white/[0.08] bg-[#161A18] p-4">
                                <div className="mb-2 flex items-center gap-2 text-xs text-[#9E9B94]">
                                    <Landmark className="size-4 text-[#C29E68]" strokeWidth={1.6} />
                                    {tr("period")}
                                </div>
                                <strong className="font-medium text-[#EAE4DA]">
                                    {content.period}
                                </strong>
                            </div>
                            <div className="rounded-xl border border-white/[0.08] bg-[#161A18] p-4">
                                <div className="mb-2 flex items-center gap-2 text-xs text-[#9E9B94]">
                                    <Gem className="size-4 text-[#C29E68]" strokeWidth={1.6} />
                                    {tr("materials")}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {content?.materials.map((m: any) => (
                                        <span
                                            key={m}
                                            className="rounded-full border border-white/[0.1] bg-[#111412] px-2.5 py-0.5 text-xs text-[#EAE4DA]"
                                        >
                                            {m}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="mt-5 overflow-hidden rounded-xl border border-white/[0.08] bg-[#161A18]">
                            <div className="flex border-b border-white/[0.08]">
                                {tabs.map((t) => (
                                    <button
                                        key={t.id}
                                        onClick={() => setTab(t.id)}
                                        className={`flex flex-1 cursor-pointer items-center justify-center gap-2 px-2 py-3.5 text-sm font-medium transition-colors duration-200 sm:px-3 sm:py-4 ${
                                            tab === t.id
                                                ? "border-b-2 border-[#2D8F8A] bg-white/[0.02] text-[#D9BC8E]"
                                                : "text-[#9E9B94] hover:text-[#EAE4DA]"
                                        }`}
                                    >
                                        <ScrollText className="size-4 shrink-0" strokeWidth={1.6} />
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                            <p className="p-4 text-sm leading-8 text-[#EAE4DA]/85 sm:p-5">
                                {activeTab.body}
                            </p>
                        </div>

                        {/* Details */}
                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            {details.map(({ icon: Icon, label, value }) => (
                                <div
                                    key={label}
                                    className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#161A18] p-4"
                                >
                                    <Icon className="size-5 shrink-0 text-[#C29E68]" strokeWidth={1.6} />
                                    <div className="min-w-0">
                                        <span className="block text-xs text-[#9E9B94]">
                                            {label}
                                        </span>
                                        <strong className="font-medium text-[#EAE4DA]">
                                            {value}
                                        </strong>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Dimensions */}
                        <div className="mt-5">
                            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#D9BC8E]">
                                <Ruler className="size-4 text-[#C29E68]" strokeWidth={1.6} />
                                {tr("dimensions")}
                            </div>
                            <div className="grid grid-cols-3 gap-2 sm:gap-3">
                                {dims.map((d) => (
                                    <div
                                        key={d.label}
                                        className="rounded-xl border border-white/[0.08] bg-[#161A18] p-2.5 text-center sm:p-3"
                                    >
                                        <span className="block text-xs text-[#9E9B94]">
                                            {d.label}
                                        </span>
                                        {d.available ? (
                                            <strong className="tabular-nums text-sm font-medium text-[#EAE4DA] sm:text-base">
                                                <span dir="ltr">{d.value}</span>{" "}
                                                {unitLabel}
                                            </strong>
                                        ) : (
                                            <strong className="text-xs font-normal text-[#76736C] sm:text-sm">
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
                        <section className="mt-10 border-t border-white/[0.08] pt-8">
                            <div className="mb-5 flex items-center justify-between gap-4">
                                <h2 className="font-serif text-2xl font-medium text-[#EAE4DA]">
                                    {tr("related")}
                                </h2>
                                <span className="h-px flex-1 bg-white/[0.08]" />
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
                    className="fixed inset-0 z-1006 flex items-center justify-center bg-[#080A09]/90 p-4 backdrop-blur-md sm:p-6"
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setLightbox(false)}
                >
                    <button
                        onClick={() => setLightbox(false)}
                        className="absolute inset-e-4 top-4 cursor-pointer rounded-full border border-white/[0.14] bg-[#111412]/80 p-3 text-[#EAE4DA] transition-colors duration-200 hover:border-[#D9BC8E] hover:bg-[#D9BC8E] hover:text-[#080A09] sm:inset-e-6 sm:top-6"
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
