import { useState } from 'react'
import { Scale, CheckCircle2, AlertCircle, X, Compass } from 'lucide-react'
import { sfx } from '../engine/audio'

export function GateQuizModal({ levelId, onPass, onClose, t, isAr = true }) {
  const [selected, setSelected] = useState(null)
  const [status, setStatus] = useState('idle') // 'idle' | 'wrong' | 'correct'

  const qKey = String(levelId || 1)
  const question = t(`quiz.questions.${qKey}.q`)
  const options = [0, 1, 2, 3].map((i) => t(`quiz.questions.${qKey}.a.${i}`))
  const correctIndex = levelId === 1 ? 1 : levelId === 2 ? 2 : 0
  const hint = t(`quiz.questions.${qKey}.hint`)

  const handleConfirm = () => {
    if (selected === null) return
    if (selected === correctIndex) {
      setStatus('correct')
      sfx.quizRight()
    } else {
      setStatus('wrong')
      sfx.quizWrong()
    }
  }

  return (
    <div
      className="kemet-fade-in absolute inset-0 z-50 flex items-center justify-center bg-[#080A09]/85 p-4"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="kemet-panel-in w-full max-w-xl rounded-2xl border border-white/[0.1] bg-[#111412] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.7)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.09] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-full border border-white/[0.1] bg-[#181C1A] text-[#D9BC8E]">
              <Scale className="size-5" strokeWidth={1.6} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-[#D9BC8E] md:text-xl">{t('quiz.title')}</h2>
              <p className="text-xs text-[#9E9B94]">{t('quiz.subtitle')}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-[#9E9B94] transition-colors hover:bg-white/[0.08] hover:text-[#EAE4DA]"
            aria-label={t('close')}
          >
            <X className="size-5" strokeWidth={1.6} />
          </button>
        </div>

        <p className="mt-4 text-base font-medium leading-relaxed text-[#EAE4DA]">{question}</p>

        <div className="mt-4 grid gap-2.5">
          {options.map((opt, idx) => {
            const isSel = selected === idx
            const isCorrectOpt = status === 'correct' && idx === correctIndex
            const isWrongOpt = status === 'wrong' && isSel
            return (
              <button
                key={idx}
                type="button"
                disabled={status === 'correct'}
                onClick={() => {
                  setSelected(idx)
                  if (status === 'wrong') setStatus('idle')
                }}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-start text-sm transition-colors ${
                  isCorrectOpt
                    ? 'border-[#2D8F8A]/60 bg-[#2D8F8A]/15 text-[#EAE4DA]'
                    : isWrongOpt
                      ? 'border-[#C96455]/60 bg-[#C96455]/12 text-[#EAE4DA]'
                      : isSel
                        ? 'border-[#C29E68]/60 bg-[#C29E68]/15 text-[#D9BC8E]'
                        : 'border-white/[0.1] bg-[#080A09]/70 text-[#EAE4DA]/85 hover:border-[#C29E68]/40 hover:bg-[#181C1A]'
                }`}
              >
                <span>{opt}</span>
                {isCorrectOpt && <CheckCircle2 className="size-5 shrink-0 text-[#2D8F8A]" strokeWidth={1.6} />}
                {isWrongOpt && <AlertCircle className="size-5 shrink-0 text-[#C96455]" strokeWidth={1.6} />}
              </button>
            )
          })}
        </div>

        {status === 'wrong' && (
          <div className="mt-4 rounded-xl border border-[#C96455]/35 bg-[#C96455]/10 p-3 text-xs text-[#EAE4DA]">
            <p className="font-medium text-[#E69A8E]">{t('quiz.wrong')}</p>
            <p className="mt-1 flex items-center gap-1.5 text-[#9E9B94]">
              <Compass className="size-3.5 shrink-0 text-[#D9BC8E]" strokeWidth={1.6} /> {hint}
            </p>
          </div>
        )}

        {status === 'correct' && (
          <div className="mt-4 rounded-xl border border-[#2D8F8A]/35 bg-[#2D8F8A]/12 p-3 text-xs font-medium text-[#8AC8C4]">
            {t('quiz.correct')}
          </div>
        )}

        <div className="mt-5 flex justify-end gap-3">
          {status === 'correct' ? (
            <button
              type="button"
              onClick={onPass}
              autoFocus
              className="w-full rounded-xl bg-[#2D8F8A] px-6 py-3 font-semibold text-[#080A09] transition-colors hover:bg-[#38A39D]"
            >
              {t('quiz.unlockGateBtn')}
            </button>
          ) : (
            <button
              type="button"
              disabled={selected === null}
              onClick={handleConfirm}
              className="w-full rounded-xl bg-[#D9BC8E] px-6 py-3 font-semibold text-[#080A09] transition-colors hover:bg-[#C29E68] disabled:opacity-40"
            >
              {t('quiz.confirmAnswer')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
