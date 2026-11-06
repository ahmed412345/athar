import { useState } from 'react'
import { Scale, CheckCircle2, AlertCircle, X, Sparkles } from 'lucide-react'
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
      className="kemet-fade-in absolute inset-0 z-50 flex items-center justify-center bg-[#050707]/85 p-4"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="kemet-panel-in w-full max-w-xl rounded-2xl border border-[#C5A06A]/40 bg-[#101412]/95 p-6 shadow-[0_25px_70px_rgba(0,0,0,0.75)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#C5A06A]/15 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-full border border-[#C5A06A]/40 bg-[#C5A06A]/10 text-[#E0BD86]">
              <Scale className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-[#E0BD86] md:text-xl">{t('quiz.title')}</h2>
              <p className="text-xs text-[#AAA9A3]">{t('quiz.subtitle')}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-[#AAA9A3] hover:bg-[#E8E2D8]/10 hover:text-[#E8E2D8]"
            aria-label={t('close')}
          >
            <X className="size-5" />
          </button>
        </div>

        <p className="mt-4 text-base font-semibold leading-relaxed text-[#E8E2D8]">{question}</p>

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
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-start text-sm transition ${
                  isCorrectOpt
                    ? 'border-[#16A6A0] bg-[#16A6A0]/20 text-[#E8E2D8]'
                    : isWrongOpt
                      ? 'border-[#D45A4A] bg-[#D45A4A]/15 text-[#E8E2D8]'
                      : isSel
                        ? 'border-[#C5A06A] bg-[#C5A06A]/20 text-[#E0BD86]'
                        : 'border-[#E8E2D8]/15 bg-[#050707]/60 text-[#E8E2D8]/85 hover:border-[#C5A06A]/45'
                }`}
              >
                <span>{opt}</span>
                {isCorrectOpt && <CheckCircle2 className="size-5 shrink-0 text-[#16A6A0]" />}
                {isWrongOpt && <AlertCircle className="size-5 shrink-0 text-[#D45A4A]" />}
              </button>
            )
          })}
        </div>

        {status === 'wrong' && (
          <div className="mt-4 rounded-xl border border-[#D45A4A]/40 bg-[#D45A4A]/10 p-3 text-xs text-[#E8E2D8]">
            <p className="font-semibold text-[#f39c8f]">{t('quiz.wrong')}</p>
            <p className="mt-1 flex items-center gap-1 text-[#AAA9A3]">
              <Sparkles className="size-3.5 text-[#E0BD86]" /> {hint}
            </p>
          </div>
        )}

        {status === 'correct' && (
          <div className="mt-4 rounded-xl border border-[#16A6A0]/40 bg-[#16A6A0]/15 p-3 text-xs font-semibold text-[#7fd6d1]">
            {t('quiz.correct')}
          </div>
        )}

        <div className="mt-5 flex justify-end gap-3">
          {status === 'correct' ? (
            <button
              type="button"
              onClick={onPass}
              autoFocus
              className="w-full rounded-xl bg-[#16A6A0] px-6 py-3 font-bold text-[#050707] shadow-[0_0_25px_rgba(22,166,160,0.4)] transition hover:bg-[#7fd6d1]"
            >
              {t('quiz.unlockGateBtn')}
            </button>
          ) : (
            <button
              type="button"
              disabled={selected === null}
              onClick={handleConfirm}
              className="w-full rounded-xl bg-[#C5A06A] px-6 py-3 font-bold text-[#050707] transition hover:bg-[#E0BD86] disabled:opacity-40"
            >
              {t('quiz.confirmAnswer')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
