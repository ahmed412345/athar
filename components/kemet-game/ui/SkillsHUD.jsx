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
            className={`relative flex items-center gap-1.5 overflow-hidden rounded-xl border px-2.5 py-1.5 text-xs transition-colors backdrop-blur-sm ${
              st.active
                ? 'border-[#2D8F8A]/70 bg-[#2D8F8A]/20 text-[#EAE4DA]'
                : st.ready
                  ? 'border-white/[0.1] bg-[#111412]/88 text-[#D9BC8E] hover:border-[#C29E68]/50'
                  : 'border-white/[0.06] bg-[#080A09]/80 text-[#76736C]'
            }`}
          >
            {st.cdRatio > 0 && (
              <span
                className="pointer-events-none absolute inset-y-0 left-0 bg-[#C29E68]/15 transition-[width] duration-150"
                style={{ width: `${Math.round((1 - st.cdRatio) * 100)}%` }}
              />
            )}
            <Icon className={`size-4 shrink-0 ${st.active ? 'text-[#8AC8C4]' : 'text-[#C29E68]'}`} strokeWidth={1.6} />
            <span className="hidden font-medium sm:inline">{t(`skills.${a.id}.name`)}</span>
            <span className="rounded border border-white/[0.08] bg-[#080A09]/85 px-1.5 py-0.5 font-mono text-[10px] text-[#9E9B94]">
              {t(`skills.${a.id}.key`)}
            </span>
          </button>
        )
      })}
    </div>
  )
}
