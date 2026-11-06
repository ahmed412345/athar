import { ChevronLeft, ChevronRight, ChevronsUp, Hand, Eye, Wind, ArrowDownCircle, ScrollText } from 'lucide-react'
import { HoldButton } from './shared'
import { ensureAudio } from '../engine/audio'

export function TouchControls({
  t,
  setInput,
  nearInteract,
  collected,
  onTriggerInput,
}) {
  const hasVision = collected.includes('amulet')
  const hasDash = collected.includes('scarab')
  const hasStomp = collected.includes('statuette')
  const hasChant = collected.includes('papyrus')

  return (
    <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between p-4" dir="ltr">
      <div className="flex gap-3">
        <HoldButton label={t('touchLeft')} onChange={setInput('left')} className="size-16">
          <ChevronLeft className="size-8" />
        </HoldButton>
        <HoldButton label={t('touchRight')} onChange={setInput('right')} className="size-16">
          <ChevronRight className="size-8" />
        </HoldButton>
      </div>
      <div className="flex flex-col items-end gap-2.5">
        <div className="flex gap-2">
          {hasVision && (
            <button
              type="button"
              aria-label={t('touchVision')}
              onPointerDown={(e) => {
                e.preventDefault()
                ensureAudio()
                onTriggerInput('visionPressed')
              }}
              className="flex size-11 items-center justify-center rounded-full border border-[#16A6A0]/50 bg-[#101412]/80 text-[#7fd6d1]"
              style={{ touchAction: 'none' }}
            >
              <Eye className="size-5" />
            </button>
          )}
          {hasChant && (
            <button
              type="button"
              aria-label={t('touchChant')}
              onPointerDown={(e) => {
                e.preventDefault()
                ensureAudio()
                onTriggerInput('chantPressed')
              }}
              className="flex size-11 items-center justify-center rounded-full border border-[#C5A06A]/50 bg-[#101412]/80 text-[#E0BD86]"
              style={{ touchAction: 'none' }}
            >
              <ScrollText className="size-5" />
            </button>
          )}
          {hasStomp && (
            <button
              type="button"
              aria-label={t('touchStomp')}
              onPointerDown={(e) => {
                e.preventDefault()
                ensureAudio()
                onTriggerInput('stompPressed')
              }}
              className="flex size-11 items-center justify-center rounded-full border border-[#C5A06A]/50 bg-[#101412]/80 text-[#E0BD86]"
              style={{ touchAction: 'none' }}
            >
              <ArrowDownCircle className="size-5" />
            </button>
          )}
          {hasDash && (
            <button
              type="button"
              aria-label={t('touchDash')}
              onPointerDown={(e) => {
                e.preventDefault()
                ensureAudio()
                onTriggerInput('dashPressed')
              }}
              className="flex size-11 items-center justify-center rounded-full border border-[#C5A06A]/60 bg-[#C5A06A]/20 text-[#E0BD86]"
              style={{ touchAction: 'none' }}
            >
              <Wind className="size-5" />
            </button>
          )}
        </div>
        <div className="flex items-end gap-3">
          {nearInteract && (
            <button
              type="button"
              aria-label={t('touchInteract')}
              onPointerDown={(e) => {
                e.preventDefault()
                ensureAudio()
                onTriggerInput('interactPressed')
              }}
              className="kemet-pop flex size-14 items-center justify-center rounded-full border border-[#16A6A0]/60 bg-[#16A6A0]/20 text-[#7fd6d1] backdrop-blur-sm"
              style={{ touchAction: 'none' }}
            >
              <Hand className="size-6" />
            </button>
          )}
          <HoldButton
            label={t('touchJump')}
            onChange={setInput('jump')}
            className="size-20 border-[#C5A06A]/60 bg-[#C5A06A]/15"
          >
            <ChevronsUp className="size-9" />
          </HoldButton>
        </div>
      </div>
    </div>
  )
}
