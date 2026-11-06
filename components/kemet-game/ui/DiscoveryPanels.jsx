import { X, Sparkles, Zap } from 'lucide-react'
import { EchoScene, ArtifactViewer } from './shared'

export function EchoOverlay({ item, onSkip, t, isAr = true }) {
  const echoText = t ? t(`artifacts.${item.id}.echo`) : item.echo
  return (
    <div
      className="kemet-fade-in absolute inset-0 z-40 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_50%,rgba(16,20,18,0.85),rgba(5,7,7,0.97))] p-4"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <p className="f-cinzel mb-1 text-xs tracking-[0.35em] text-[#16A6A0]">
        {t ? t('echoesOfHistoryEn') : 'ECHOES OF HISTORY'}
      </p>
      <p className="mb-3 text-xl font-bold text-[#E0BD86] md:text-2xl">{t ? t('echoesOfHistory') : 'صدى التاريخ'}</p>
      <div className="relative aspect-[4/3] w-full max-w-xl">
        <div className="absolute inset-0 drop-shadow-[0_0_18px_rgba(224,189,134,0.45)]">
          <EchoScene id={item.id} />
        </div>
        <img
          src={item.img || '/placeholder.svg'}
          alt=""
          className="kemet-echo-artifact absolute inset-x-[30%] bottom-[2%] w-[40%] mix-blend-screen"
        />
      </div>
      <p className="kemet-echo-caption mt-3 text-center text-[#E8E2D8]/85">{echoText}</p>
      <button
        onClick={onSkip}
        className="mt-5 rounded-full border border-[#E8E2D8]/15 px-4 py-1.5 text-xs text-[#AAA9A3] transition hover:text-[#E8E2D8]"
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
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#050707]/85 p-3 md:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="artifact-title"
        className="kemet-panel-in grid max-h-full w-full max-w-4xl overflow-hidden rounded-2xl border border-[#C5A06A]/30 bg-[#101412]/95 shadow-[0_30px_80px_rgba(0,0,0,0.6)] md:grid-cols-2"
      >
        <div className="relative border-b border-[#C5A06A]/15 bg-[#050707] md:border-b-0 md:border-l">
          <ArtifactViewer item={item} />
        </div>
        <div className="flex min-h-0 flex-col gap-3.5 overflow-y-auto p-5 md:p-7" dir={isAr ? 'rtl' : 'ltr'}>
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full border border-[#16A6A0]/40 bg-[#16A6A0]/10 px-3 py-1 text-xs text-[#7fd6d1]">
              {category}
            </span>
            {onClose && (
              <button
                onClick={onClose}
                className="rounded-full p-1.5 text-[#AAA9A3] transition hover:bg-[#E8E2D8]/10 hover:text-[#E8E2D8]"
                aria-label={t ? t('closeAndContinue') : 'إغلاق ومتابعة اللعب'}
              >
                <X className="size-5" />
              </button>
            )}
          </div>
          <div>
            <h2 id="artifact-title" className="text-balance text-2xl font-bold text-[#E0BD86] md:text-3xl">
              {name}
            </h2>
            <p
              className="f-cinzel mt-1 text-sm tracking-wider text-[#AAA9A3]"
              dir="ltr"
              style={{ textAlign: isAr ? 'right' : 'left' }}
            >
              {item.en}
            </p>
          </div>
          <dl className="grid gap-1.5 text-sm">
            <div className="flex gap-2">
              <dt className="shrink-0 text-[#C5A06A]">{t ? t('period') : 'الفترة:'}</dt>
              <dd className="text-[#E8E2D8]/85">{period}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 text-[#C5A06A]">{t ? t('material') : 'المادة:'}</dt>
              <dd className="text-[#E8E2D8]/85">{material}</dd>
            </div>
          </dl>
          <p className="text-pretty text-sm leading-relaxed text-[#E8E2D8]">{desc}</p>

          {hasSkill && t && (
            <div className="rounded-xl border border-[#16A6A0]/40 bg-[#16A6A0]/10 p-3.5">
              <div className="mb-1 flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-bold text-[#7fd6d1]">
                  <Zap className="size-4 text-[#16A6A0]" aria-hidden="true" />
                  {t('skillUnlockedLabel')}: {t(`skills.${item.id}.name`)}
                </p>
                <span className="rounded border border-[#16A6A0]/50 bg-[#050707] px-2 py-0.5 text-xs font-mono text-[#E0BD86]">
                  {t(`skills.${item.id}.key`)}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#E8E2D8]/90">{t(`skills.${item.id}.desc`)}</p>
            </div>
          )}

          <div className="rounded-xl border border-[#C5A06A]/25 bg-[#C5A06A]/[0.07] p-3">
            <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-[#E0BD86]">
              <Sparkles className="size-4" aria-hidden="true" /> {t ? t('didYouKnow') : 'هل تعلم؟'}
            </p>
            <p className="text-pretty text-xs leading-relaxed text-[#E8E2D8]/85">{fact}</p>
          </div>
          <div className="mt-auto flex flex-wrap gap-3 pt-1">
            <button
              onClick={onConfirm}
              autoFocus
              className="flex-1 rounded-xl bg-[#C5A06A] px-5 py-3 font-bold text-[#050707] shadow-[0_0_30px_rgba(197,160,106,0.35)] transition hover:bg-[#E0BD86] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0BD86]"
            >
              {resolvedConfirmLabel}
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="rounded-xl border border-[#E8E2D8]/20 px-5 py-3 text-[#E8E2D8] transition hover:bg-[#E8E2D8]/10"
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
