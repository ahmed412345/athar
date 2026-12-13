import { X, ScrollText, Zap } from 'lucide-react'
import { EchoScene, ArtifactViewer } from './shared'

export function EchoOverlay({ item, onSkip, t, isAr = true }) {
  const echoText = t ? t(`artifacts.${item.id}.echo`) : item.echo
  return (
    <div
      className="kemet-fade-in absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#080A09]/95 p-4"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <p className="f-cinzel mb-1 text-xs tracking-[0.12em] text-[#2D8F8A]">
        {t ? t('echoesOfHistoryEn') : 'Echoes of History'}
      </p>
      <p className="mb-3 text-xl font-semibold text-[#D9BC8E] md:text-2xl">{t ? t('echoesOfHistory') : 'صدى التاريخ'}</p>
      <div className="relative aspect-[4/3] w-full max-w-xl">
        <div className="absolute inset-0">
          <EchoScene id={item.id} />
        </div>
        <img
          src={item.img || '/placeholder.svg'}
          alt=""
          className="kemet-echo-artifact absolute inset-x-[30%] bottom-[2%] w-[40%] mix-blend-screen"
        />
      </div>
      <p className="kemet-echo-caption mt-3 text-center text-[#EAE4DA]/85">{echoText}</p>
      <button
        onClick={onSkip}
        className="mt-5 rounded-full border border-white/[0.12] px-4 py-1.5 text-xs text-[#9E9B94] transition-colors hover:border-[#C29E68]/50 hover:text-[#EAE4DA]"
      >
        {t ? t('skip') : 'تخطٍّ'}
      </button>
    </div>
  )
}

export function InfoPanel({ item, onConfirm, onClose, confirmLabel, final = false, t, isAr = true }) {
  const name = t ? t(`artifacts.${item.id}.name`) : item.ar
  const category = t ? t(`artifacts.${item.id}.category`) : item.categoryAr
  const period = t ? t(`artifacts.${item.id}.period`) : item.period
  const material = t ? t(`artifacts.${item.id}.material`) : item.material
  const desc = t ? t(`artifacts.${item.id}.desc`) : item.desc
  const fact = t ? t(`artifacts.${item.id}.fact`) : item.fact
  const hasSkill = !final && item.id !== 'guardian'
  const resolvedConfirmLabel =
    confirmLabel ||
    (t ? (final ? t('completeAdventure') : t('addToCollection')) : final ? 'إتمام المغامرة' : 'أضف إلى مجموعتي')

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#080A09]/85 p-3 md:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="artifact-title"
        className="kemet-panel-in grid max-h-full w-full max-w-4xl overflow-hidden rounded-2xl border border-white/[0.1] bg-[#111412] shadow-[0_24px_60px_rgba(0,0,0,0.65)] md:grid-cols-2"
      >
        <div className="relative border-b border-white/[0.09] bg-[#080A09] md:border-b-0 md:border-l">
          <ArtifactViewer item={item} />
        </div>
        <div className="flex min-h-0 flex-col gap-3.5 overflow-y-auto p-5 md:p-7" dir={isAr ? 'rtl' : 'ltr'}>
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full border border-[#2D8F8A]/35 bg-[#2D8F8A]/10 px-3 py-1 text-xs text-[#8AC8C4]">
              {category}
            </span>
            {onClose && (
              <button
                onClick={onClose}
                className="rounded-full p-1.5 text-[#9E9B94] transition-colors hover:bg-white/[0.08] hover:text-[#EAE4DA]"
                aria-label={t ? t('closeAndContinue') : 'إغلاق ومتابعة اللعب'}
              >
                <X className="size-5" strokeWidth={1.6} />
              </button>
            )}
          </div>
          <div>
            <h2 id="artifact-title" className="text-balance text-2xl font-bold text-[#EAE4DA] md:text-3xl">
              {name}
            </h2>
            <p
              className="f-cinzel mt-1 text-sm tracking-[0.06em] text-[#9E9B94]"
              dir="ltr"
              style={{ textAlign: isAr ? 'right' : 'left' }}
            >
              {item.en}
            </p>
          </div>
          <dl className="grid gap-1.5 text-sm">
            <div className="flex gap-2">
              <dt className="shrink-0 text-[#C29E68]">{t ? t('period') : 'الفترة:'}</dt>
              <dd className="text-[#EAE4DA]/85">{period}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 text-[#C29E68]">{t ? t('material') : 'المادة:'}</dt>
              <dd className="text-[#EAE4DA]/85">{material}</dd>
            </div>
          </dl>
          <p className="text-pretty text-sm leading-relaxed text-[#EAE4DA]/90">{desc}</p>

          {hasSkill && t && (
            <div className="rounded-xl border border-[#2D8F8A]/30 bg-[#181C1A] p-3.5">
              <div className="mb-1 flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-[#8AC8C4]">
                  <Zap className="size-4 text-[#2D8F8A]" strokeWidth={1.6} aria-hidden="true" />
                  {t('skillUnlockedLabel')}: {t(`skills.${item.id}.name`)}
                </p>
                <span className="rounded border border-white/[0.12] bg-[#080A09] px-2 py-0.5 text-xs font-mono text-[#D9BC8E]">
                  {t(`skills.${item.id}.key`)}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#EAE4DA]/85">{t(`skills.${item.id}.desc`)}</p>
            </div>
          )}

          <div className="rounded-xl border border-white/[0.09] bg-[#181C1A]/80 p-3">
            <p className="mb-1 flex items-center gap-1.5 text-sm font-medium text-[#D9BC8E]">
              <ScrollText className="size-4 text-[#C29E68]" strokeWidth={1.6} aria-hidden="true" />{' '}
              {t ? t('didYouKnow') : 'هل تعلم؟'}
            </p>
            <p className="text-pretty text-xs leading-relaxed text-[#9E9B94]">{fact}</p>
          </div>
          <div className="mt-auto flex flex-wrap gap-3 pt-1">
            <button
              onClick={onConfirm}
              autoFocus
              className="flex-1 rounded-xl bg-[#D9BC8E] px-5 py-3 font-semibold text-[#080A09] transition-colors hover:bg-[#C29E68] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9BC8E]"
            >
              {resolvedConfirmLabel}
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="rounded-xl border border-white/[0.12] px-5 py-3 text-sm font-medium text-[#EAE4DA] transition-colors hover:bg-white/[0.06]"
              >
                {t ? t('later') : 'لاحقًا'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
