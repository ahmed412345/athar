import { Eye, Shield, Wind, ArrowDownCircle, ScrollText } from 'lucide-react'
import { ARTIFACTS } from '../data/artifacts'

const SKILL_ICONS = {
  amulet: Eye,
  vessel: Shield,
  scarab: Wind,
  statuette: ArrowDownCircle,
  papyrus: ScrollText,
}

export function SkillsHUD({ collected, skillHudState, onTriggerSkill, t, isAr = true }) {
  if (!collected || collected.length === 0) return null

  return (
    <div
      className="pointer-events-auto absolute top-3 left-3 z-20 flex flex-wrap gap-1.5 md:top-4 md:left-5 md:gap-2"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {ARTIFACTS.map((a) => {
        const unlocked = collected.includes(a.id)
        if (!unlocked) return null
        const Icon = SKILL_ICONS[a.id] || Eye
        const st = skillHudState?.[a.id] || { active: false, cdRatio: 0, ready: true }
        const canClick = a.id === 'amulet' || a.id === 'papyrus'

        return (
          <button
            key={a.id}
            type="button"
            onClick={() => canClick && onTriggerSkill?.(a.id)}
            title={`${t(`skills.${a.id}.name`)} (${t(`skills.${a.id}.key`)})`}
            className={`relative flex items-center gap-1.5 overflow-hidden rounded-xl border px-2.5 py-1.5 text-xs transition backdrop-blur-sm ${
              st.active
                ? 'border-[#16A6A0] bg-[#16A6A0]/25 text-[#E8E2D8] shadow-[0_0_15px_rgba(22,166,160,0.45)]'
                : st.ready
                  ? 'border-[#C5A06A]/45 bg-[#101412]/85 text-[#E0BD86] hover:border-[#C5A06A]'
                  : 'border-[#705337]/40 bg-[#050707]/80 text-[#AAA9A3]/60'
            }`}
          >
            {st.cdRatio > 0 && (
              <span
                className="pointer-events-none absolute inset-y-0 left-0 bg-[#C5A06A]/15 transition-all"
                style={{ width: `${Math.round((1 - st.cdRatio) * 100)}%` }}
              />
            )}
            <Icon className={`size-4 shrink-0 ${st.active ? 'text-[#7fd6d1] animate-pulse' : 'text-[#C5A06A]'}`} />
            <span className="hidden font-semibold sm:inline">{t(`skills.${a.id}.name`)}</span>
            <span className="rounded bg-[#050707]/80 px-1.5 py-0.5 font-mono text-[10px] text-[#AAA9A3]">
              {t(`skills.${a.id}.key`)}
            </span>
          </button>
        )
      })}
    </div>
  )
}
