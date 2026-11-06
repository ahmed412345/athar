import { C } from '../data/palette'
import { ensureAudio } from '../engine/audio'

export const fmtTime = (s) => {
  const m = Math.floor(s / 60)
  const ss = Math.floor(s % 60)
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
}

export function KemetMark({ className = '' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <ellipse cx="16" cy="9" rx="5" ry="6.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path d="M16 15.5 V29 M7 16 H25" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
}

export function MiniIcon({ a, has, size = 'size-7' }) {
  if (!a) return null
  return (
    <span
      className={`relative inline-flex ${size} items-center justify-center overflow-hidden rounded-full border ${
        has ? 'border-[#C5A06A] bg-[#050707] shadow-[0_0_10px_rgba(197,160,106,0.45)]' : 'border-[#705337]/60 bg-[#050707]'
      }`}
    >
      <img
        src={a.img || '/placeholder.svg'}
        alt=""
        className={`h-full w-full scale-[1.7] object-cover mix-blend-screen ${has ? '' : 'opacity-20 grayscale'}`}
      />
    </span>
  )
}

export function HoldButton({ label, onChange, className, children }) {
  return (
    <button
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault()
        ensureAudio()
        e.currentTarget.setPointerCapture?.(e.pointerId)
        onChange(true)
      }}
      onPointerUp={() => onChange(false)}
      onPointerCancel={() => onChange(false)}
      onLostPointerCapture={() => onChange(false)}
      onContextMenu={(e) => e.preventDefault()}
      className={`flex select-none items-center justify-center rounded-full border border-[#C5A06A]/40 bg-[#101412]/70 text-[#E0BD86] backdrop-blur-sm active:bg-[#C5A06A]/30 ${className}`}
      style={{ touchAction: 'none', WebkitTouchCallout: 'none' }}
    >
      {children}
    </button>
  )
}

export function EchoScene({ id }) {
  const d = (delay, extra = {}) => ({
    className: 'echo-draw',
    pathLength: 1,
    style: { animationDelay: `${delay}s` },
    ...extra,
  })
  const rays = (cx, cy, r1, r2, n = 16) => (
    <g className="echo-rays" style={{ transformOrigin: `${cx}px ${cy}px` }} opacity="0.45">
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2
        return (
          <line
            key={i}
            x1={cx + Math.cos(a) * r1}
            y1={cy + Math.sin(a) * r1}
            x2={cx + Math.cos(a) * r2}
            y2={cy + Math.sin(a) * r2}
          />
        )
      })}
    </g>
  )
  const glyphs = [
    'M-12 0 Q0 -14 12 0 Q0 10 -12 0',
    'M-14 0 L-9 -5 L-4 0 L1 -5 L6 0 L11 -5',
    'M0 -4 L0 14 M-8 -4 L8 -4 M0 -4 C-8 -8 -6 -18 0 -18 C6 -18 8 -8 0 -4',
    'M-10 8 Q-4 -10 8 -8 L13 -6 M8 -8 Q4 6 -10 8',
    'M-12 -6 L12 -6 M-12 6 L12 6',
    'M0 -14 L0 14 Q8 6 4 0',
  ]
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
      <g fill="none" stroke={C.champagne} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {id === 'amulet' && (
          <>
            {rays(200, 145, 90, 150)}
            <path {...d(0)} d="M70 95 Q200 55 330 92" />
            <path {...d(0.3)} d="M80 145 Q200 85 320 145" />
            <path {...d(0.5)} d="M80 145 Q200 195 320 145" />
            <circle {...d(0.9)} cx="200" cy="143" r="26" />
            <path {...d(1.2)} d="M175 182 L165 252" />
            <path {...d(1.4)} d="M235 182 Q270 232 300 240 Q330 246 324 220" />
          </>
        )}
        {id === 'vessel' && (
          <>
            <path {...d(0)} d="M50 262 L350 262" />
            <ellipse className="echo-wheel" cx="200" cy="252" rx="92" ry="12" strokeDasharray="10 8" />
            <path
              {...d(0.3)}
              d="M160 250 Q128 200 150 150 Q165 115 182 104 L182 80 L218 80 L218 104 Q235 115 250 150 Q272 200 240 250 Z"
            />
            <path {...d(1.1)} d="M150 160 L250 160 M146 190 L254 190 M155 222 L245 222" />
            <path {...d(1.4)} d="M172 175 Q180 165 188 175 Q196 165 204 175 Q212 165 220 175 Q228 165 236 175" />
            <g className="echo-drill">
              <path d="M200 20 L200 72 M150 34 L250 34" />
            </g>
          </>
        )}
        {id === 'scarab' && (
          <>
            <path {...d(0)} d="M30 232 L370 232" />
            <g className="echo-rise">
              {rays(200, 110, 52, 96, 20)}
              <circle cx="200" cy="110" r="40" fill="rgba(224,189,134,0.12)" />
              <ellipse cx="200" cy="190" rx="22" ry="28" />
              <path d="M186 164 Q200 150 214 164 M200 168 L200 216 M178 180 L158 168 M178 196 L156 200 M180 210 L162 226 M222 180 L242 168 M222 196 L244 200 M220 210 L238 226 M188 162 L176 148 M212 162 L224 148" />
            </g>
          </>
        )}
        {id === 'statuette' && (
          <>
            <g opacity="0.3" strokeWidth="1">
              {Array.from({ length: 8 }).map((_, i) => (
                <path key={`v${i}`} {...d(i * 0.05)} d={`M${130 + i * 20} 30 L${130 + i * 20} 280`} />
              ))}
              {Array.from({ length: 13 }).map((_, i) => (
                <path key={`h${i}`} {...d(0.2 + i * 0.04)} d={`M130 ${30 + i * 20} L270 ${30 + i * 20}`} />
              ))}
            </g>
            <circle {...d(0.9)} cx="200" cy="62" r="15" />
            <path {...d(1.1)} d="M168 90 L232 90 M178 90 L188 172 L212 172 L222 90" />
            <path {...d(1.3)} d="M168 90 L166 164 M232 90 L234 164" />
            <path {...d(1.5)} d="M192 172 L186 266 L170 268 M208 172 L232 266 L248 268" />
            <path {...d(1.8)} d="M154 274 L256 274" />
          </>
        )}
        {id === 'papyrus' && (
          <>
            <path {...d(0)} d="M64 40 L336 44 L332 262 L68 258 Z" />
            {[300, 254, 208, 162, 116].map((cx, ci) =>
              [80, 124, 168, 212].map((cy, ri) => (
                <path
                  key={`${ci}-${ri}`}
                  {...d(0.4 + (ci * 4 + ri) * 0.11)}
                  transform={`translate(${cx} ${cy})`}
                  d={glyphs[(ci * 3 + ri) % glyphs.length]}
                  stroke={ri === 0 ? '#d4735a' : C.champagne}
                />
              )),
            )}
          </>
        )}
        {id === 'guardian' && (
          <>
            {rays(200, 140, 60, 140, 24)}
            <path {...d(0)} d="M200 150 Q130 92 28 112 Q100 138 200 172" />
            <path {...d(0)} d="M200 150 Q270 92 372 112 Q300 138 200 172" />
            <path {...d(0.6)} d="M60 118 L90 150 M100 112 L120 150 M140 112 L152 156" />
            <path {...d(0.6)} d="M340 118 L310 150 M300 112 L280 150 M260 112 L248 156" />
            <circle {...d(0.9)} cx="200" cy="140" r="30" fill="rgba(22,166,160,0.15)" />
            <path {...d(1.4)} d="M200 180 L200 262 M180 262 L220 262" />
          </>
        )}
      </g>
    </svg>
  )
}

export function ArtifactViewer({ item }) {
  return (
    <div className="relative flex h-full min-h-[220px] w-full items-center justify-center overflow-hidden md:min-h-[440px]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(197,160,106,0.28),rgba(16,20,18,0)_62%)]" />
      <div className="absolute inset-0 opacity-25">
        <EchoScene id={item.id} />
      </div>
      <div className="kemet-stage relative w-[78%] max-w-[380px]">
        <div className="kemet-sway relative">
          <img
            src={item.img || '/placeholder.svg'}
            alt={item.ar}
            className="relative w-full mix-blend-screen"
            draggable="false"
          />
          <div className="kemet-glint pointer-events-none absolute inset-0 mix-blend-screen" />
        </div>
        <div className="mx-auto mt-2 h-3 w-2/3 rounded-[50%] bg-[#C5A06A]/25 blur-md" />
      </div>
    </div>
  )
}
