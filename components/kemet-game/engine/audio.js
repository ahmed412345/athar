export const audio = { ctx: null, master: null, noiseBuf: null, muted: false }

export function ensureAudio() {
  if (typeof window === 'undefined') return
  if (!audio.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    audio.ctx = new AC()
    audio.master = audio.ctx.createGain()
    audio.master.gain.value = 0.55
    audio.master.connect(audio.ctx.destination)
    const len = audio.ctx.sampleRate * 2
    audio.noiseBuf = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate)
    const d = audio.noiseBuf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  }
  if (audio.ctx.state === 'suspended') audio.ctx.resume()
}

export function tone({ f = 440, to, dur = 0.2, type = 'sine', vol = 0.08, delay = 0, attack = 0.01 }) {
  if (audio.muted || !audio.ctx) return
  const c = audio.ctx
  const t0 = c.currentTime + delay
  const o = c.createOscillator()
  const gn = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(f, t0)
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur)
  gn.gain.setValueAtTime(0.0001, t0)
  gn.gain.exponentialRampToValueAtTime(vol, t0 + attack)
  gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(gn).connect(audio.master)
  o.start(t0)
  o.stop(t0 + dur + 0.05)
}

export function noise({ dur = 0.1, vol = 0.08, freq = 800, q = 1, delay = 0, type = 'lowpass' }) {
  if (audio.muted || !audio.ctx || !audio.noiseBuf) return
  const c = audio.ctx
  const t0 = c.currentTime + delay
  const src = c.createBufferSource()
  src.buffer = audio.noiseBuf
  const flt = c.createBiquadFilter()
  flt.type = type
  flt.frequency.value = freq
  flt.Q.value = q
  const gn = c.createGain()
  gn.gain.setValueAtTime(0.0001, t0)
  gn.gain.exponentialRampToValueAtTime(vol, t0 + 0.01)
  gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  src.connect(flt).connect(gn).connect(audio.master)
  src.start(t0, Math.random())
  src.stop(t0 + dur + 0.05)
}

export const sfx = {
  step: () => noise({ dur: 0.06, vol: 0.04, freq: 900 + Math.random() * 300, type: 'bandpass', q: 1.4 }),
  jump: () => tone({ f: 260, to: 520, dur: 0.16, type: 'triangle', vol: 0.05 }),
  land: () => noise({ dur: 0.12, vol: 0.08, freq: 260 }),
  hurt: () => {
    tone({ f: 240, to: 70, dur: 0.5, type: 'sawtooth', vol: 0.045 })
    noise({ dur: 0.3, vol: 0.06, freq: 500 })
  },
  discover: () =>
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      tone({ f, dur: 1.3, vol: 0.045, delay: i * 0.11, attack: 0.02 }),
    ),
  collect: () => {
    tone({ f: 1046.5, dur: 0.5, vol: 0.05 })
    tone({ f: 1567.98, dur: 0.8, vol: 0.035, delay: 0.08 })
  },
  chime: (i) => tone({ f: [523.25, 587.33, 659.25, 783.99, 880][i - 1] || 660, dur: 1.1, vol: 0.05 }),
  lever: () => {
    noise({ dur: 0.3, vol: 0.09, freq: 400 })
    tone({ f: 110, to: 70, dur: 0.9, type: 'square', vol: 0.025 })
  },
  gate: () => {
    noise({ dur: 2.8, vol: 0.1, freq: 140 })
    tone({ f: 55, dur: 3, type: 'sawtooth', vol: 0.04, attack: 0.4 })
    ;[261.63, 329.63, 392, 523.25].forEach((f, i) =>
      tone({ f, dur: 3.4, vol: 0.03, delay: 1.6 + i * 0.15, attack: 0.3 }),
    )
  },
  locked: () => tone({ f: 180, to: 130, dur: 0.3, type: 'square', vol: 0.035 }),
  checkpoint: () => tone({ f: 880, dur: 0.45, vol: 0.035 }),
  // New Skill & Entity SFX
  dash: () => {
    noise({ dur: 0.18, vol: 0.07, freq: 1400, type: 'bandpass', q: 0.9 })
    tone({ f: 340, to: 780, dur: 0.18, type: 'sine', vol: 0.055 })
  },
  stomp: () => {
    noise({ dur: 0.32, vol: 0.12, freq: 180 })
    tone({ f: 130, to: 42, dur: 0.38, type: 'triangle', vol: 0.08 })
  },
  vision: () => {
    tone({ f: 528, to: 880, dur: 0.7, type: 'sine', vol: 0.045, attack: 0.05 })
    tone({ f: 1056, to: 792, dur: 0.9, type: 'sine', vol: 0.03, delay: 0.1 })
  },
  chant: () => {
    ;[440, 554.37, 659.25, 880].forEach((f, i) =>
      tone({ f, dur: 0.9, type: 'triangle', vol: 0.04, delay: i * 0.07 }),
    )
  },
  shieldBreak: () => {
    noise({ dur: 0.25, vol: 0.08, freq: 1600, type: 'highpass' })
    tone({ f: 680, to: 220, dur: 0.35, type: 'sawtooth', vol: 0.045 })
  },
  shieldRestore: () => {
    tone({ f: 587.33, to: 880, dur: 0.4, type: 'sine', vol: 0.045 })
  },
  mirror: () => {
    tone({ f: 740, to: 987.77, dur: 0.3, type: 'sine', vol: 0.05 })
  },
  enemyHit: () => {
    noise({ dur: 0.16, vol: 0.08, freq: 420 })
    tone({ f: 320, to: 140, dur: 0.22, type: 'square', vol: 0.04 })
  },
  quizRight: () => {
    ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      tone({ f, dur: 0.6, vol: 0.05, delay: i * 0.09 }),
    )
  },
  quizWrong: () => {
    tone({ f: 210, to: 145, dur: 0.4, type: 'sawtooth', vol: 0.045 })
  },
}
