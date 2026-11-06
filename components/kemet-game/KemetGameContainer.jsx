'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Cinzel, Cairo } from 'next/font/google'
import { useLocale, useTranslations } from 'next-intl'
import { Pause, Play, Volume2, VolumeX, X, Sparkles, Lock } from 'lucide-react'

import { VIEW_H, STEP, VISION_CD, DASH_CD, CHANT_CD } from './data/palette'
import { ARTIFACTS, GUARDIAN } from './data/artifacts'
import { audio, ensureAudio, sfx } from './engine/audio'
import { MUTE_KEY, readSave, writeSave, clearSave } from './engine/saveSystem'
import { burst } from './engine/particles'
import { createGame } from './engine/createGame'
import { update, triggerGateSequence } from './engine/update'
import { updateVisuals } from './engine/camera'
import { buildAssets } from './renderer/assetsBuilder'
import { render } from './renderer/render'

import { KemetMark, MiniIcon } from './ui/shared'
import { EchoOverlay, InfoPanel } from './ui/DiscoveryPanels'
import { SkillsHUD } from './ui/SkillsHUD'
import { TouchControls } from './ui/TouchControls'
import { GateQuizModal } from './ui/GateQuizModal'
import { TitleScreen, ActCompleteModal, PauseModal, CollectionModal, VictoryScreen } from './ui/Modals'

const cinzel = Cinzel({ subsets: ['latin'], weight: ['500', '700'], variable: '--font-cinzel' })
const cairo = Cairo({ subsets: ['arabic', 'latin'], weight: ['400', '600', '700'], variable: '--font-cairo' })

export default function KemetGameContainer() {
  const locale = useLocale()
  const isAr = locale === 'ar'
  const t = useTranslations('KemetGame')

  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const gameRef = useRef(null)
  const imagesRef = useRef({})
  const inputRef = useRef({
    left: false,
    right: false,
    jump: false,
    run: false,
    jumpPressed: false,
    interactPressed: false,
    visionPressed: false,
    chantPressed: false,
    dashPressed: false,
    stompPressed: false,
  })
  const screenRef = useRef('loading')
  const hooksRef = useRef({})

  const [screen, setScreenState] = useState('loading')
  const setScreen = useCallback((s) => {
    screenRef.current = s
    setScreenState(s)
  }, [])

  const [ready, setReady] = useState(false)
  const [loadProgress, setLoadProgress] = useState(0)
  const [currentLevel, setCurrentLevel] = useState(1)
  const [collected, setCollected] = useState([])
  const [skillHudState, setSkillHudState] = useState({})
  const [muted, setMuted] = useState(false)
  const [discovery, setDiscovery] = useState(null)
  const [prompt, setPrompt] = useState(null)
  const [nearInteract, setNearInteract] = useState(false)
  const [zoneBanner, setZoneBanner] = useState(null)
  const [toast, setToast] = useState(null)
  const [gateMissing, setGateMissing] = useState(null)
  const [showCollection, setShowCollection] = useState(false)
  const [savedInfo, setSavedInfo] = useState(null)
  const [isTouch, setIsTouch] = useState(false)
  const [stats, setStats] = useState({ time: 0, deaths: 0, enemies: 0 })
  const [confirmRestart, setConfirmRestart] = useState(false)

  useEffect(() => {
    const touch = window.matchMedia('(pointer: coarse)').matches
    setIsTouch(touch)
    const m = localStorage.getItem(MUTE_KEY) === '1'
    audio.muted = m
    setMuted(m)
    const sv = readSave()
    setSavedInfo(sv)
    let cancelled = false
    const srcs = [
      ['far', '/kemet/bg-far.png'],
      ['dark', '/kemet/bg-dark.png'],
      ['guardian', GUARDIAN.img],
      ...ARTIFACTS.map((a) => [a.id, a.img]),
    ]
    let done = 0
    Promise.all(
      srcs.map(
        ([k, src]) =>
          new Promise((res) => {
            const im = new Image()
            const fin = (v) => {
              done++
              if (!cancelled) setLoadProgress(done / srcs.length)
              res([k, v])
            }
            im.onload = () => fin(im)
            im.onerror = () => fin(null)
            im.src = src
          }),
      ),
    ).then((list) => {
      if (cancelled) return
      imagesRef.current = Object.fromEntries(list)
      const g = createGame(sv, sv?.level || 1)
      g.isTouch = touch
      gameRef.current = g
      setCurrentLevel(g.levelId)
      setCollected(ARTIFACTS.filter((x) => g.collected.has(x.id)).map((x) => x.id))
      setReady(true)
      setScreen('title')
    })
    return () => {
      cancelled = true
    }
  }, [setScreen])

  useEffect(() => {
    if (!ready) return
    const canvas = canvasRef.current
    if (!canvas || !containerRef.current) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const assets = buildAssets()
    let raf
    let last = performance.now()
    let acc = 0
    let hudTimer = 0
    const dims = { W: 960, H: 540, dpr: 1 }
    const resize = () => {
      if (!containerRef.current || !canvasRef.current) return
      const r = containerRef.current.getBoundingClientRect()
      dims.dpr = Math.min(window.devicePixelRatio || 1, 2)
      dims.W = Math.max(1, r.width)
      dims.H = Math.max(1, r.height)
      canvasRef.current.width = Math.round(dims.W * dims.dpr)
      canvasRef.current.height = Math.round(dims.H * dims.dpr)
    }
    const ro = new ResizeObserver(resize)
    if (containerRef.current) {
      ro.observe(containerRef.current)
    }
    resize()
    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      if (!containerRef.current || !canvasRef.current) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const g = gameRef.current
      if (!g) return
      const scale = Math.min(dims.H / VIEW_H, dims.W / 560)
      const vw = dims.W / scale
      const vh = dims.H / scale
      g.vw = vw
      if (screenRef.current === 'play') {
        acc += dt
        let n = 0
        while (acc >= STEP && n < 8) {
          update(g, inputRef.current, STEP, hooksRef.current)
          acc -= STEP
          n++
        }
        if (n >= 8) acc = 0

        hudTimer += dt
        if (hudTimer >= 0.12) {
          hudTimer = 0
          const sk = g.skills
          setSkillHudState({
            amulet: { active: sk.visionT > 0, cdRatio: sk.visionCd / VISION_CD, ready: sk.visionCd <= 0 },
            vessel: { active: sk.shieldActive, cdRatio: 0, ready: sk.shieldActive },
            scarab: { active: sk.dashT > 0, cdRatio: sk.dashCd / DASH_CD, ready: sk.dashCd <= 0 && !sk.airDashed },
            statuette: { active: sk.stompActive, cdRatio: 0, ready: true },
            papyrus: { active: sk.chantT > 0, cdRatio: sk.chantCd / CHANT_CD, ready: sk.chantCd <= 0 },
          })
        }
      } else acc = 0
      updateVisuals(g, dt, vw, vh)
      render(ctx, g, imagesRef.current, assets, vw, vh, scale * dims.dpr)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [ready])

  useEffect(() => {
    const isJump = (k) => k === 'Space' || k === 'KeyW' || k === 'ArrowUp'
    const isStomp = (k) => k === 'KeyS' || k === 'ArrowDown'
    const down = (e) => {
      const k = e.code
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(k) && screenRef.current === 'play')
        e.preventDefault()
      const inp = inputRef.current
      if (k === 'ArrowLeft' || k === 'KeyA') inp.left = true
      if (k === 'ArrowRight' || k === 'KeyD') inp.right = true
      if (isJump(k)) {
        if (!inp.jump) inp.jumpPressed = true
        inp.jump = true
      }
      if (k === 'ShiftLeft' || k === 'ShiftRight' || k === 'KeyX') {
        if (!inp.run && !e.repeat) inp.dashPressed = true
        inp.run = true
      }
      if (isStomp(k) && !e.repeat) inp.stompPressed = true
      if (k === 'KeyQ' && !e.repeat) inp.visionPressed = true
      if (k === 'KeyR' && !e.repeat) inp.chantPressed = true
      if (k === 'KeyE' && !e.repeat) inp.interactPressed = true
      if (k === 'Escape') hooksRef.current.onEscape?.()
      ensureAudio()
    }
    const up = (e) => {
      const k = e.code
      const inp = inputRef.current
      if (k === 'ArrowLeft' || k === 'KeyA') inp.left = false
      if (k === 'ArrowRight' || k === 'KeyD') inp.right = false
      if (isJump(k)) inp.jump = false
      if (k === 'ShiftLeft' || k === 'ShiftRight' || k === 'KeyX') inp.run = false
    }
    const reset = () => {
      const inp = inputRef.current
      inp.left = inp.right = inp.jump = inp.run = false
    }
    const vis = () => {
      if (document.hidden) {
        reset()
        if (screenRef.current === 'play') hooksRef.current.onPause?.()
      }
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', reset)
    document.addEventListener('visibilitychange', vis)
    const unload = () =>
      gameRef.current && screenRef.current !== 'title' && screenRef.current !== 'loading' && writeSave(gameRef.current)
    window.addEventListener('beforeunload', unload)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', reset)
      document.removeEventListener('visibilitychange', vis)
      window.removeEventListener('beforeunload', unload)
    }
  }, [])

  const pause = useCallback(() => {
    if (screenRef.current !== 'play') return
    const g = gameRef.current
    if (g) writeSave(g)
    setConfirmRestart(false)
    setScreen('paused')
  }, [setScreen])

  const resume = useCallback(() => {
    setShowCollection(false)
    setConfirmRestart(false)
    setScreen('play')
  }, [setScreen])

  const closeDiscovery = useCallback(() => {
    const g = gameRef.current
    if (!g || !discovery) return
    g.cooldown[discovery.id] = true
    g.mode = 'play'
    g.discover = null
    setDiscovery(null)
    setScreen('play')
  }, [discovery, setScreen])

  const confirmCollect = useCallback(() => {
    const g = gameRef.current
    if (!g || !discovery) return
    const a = ARTIFACTS.find((x) => x.id === discovery.id)
    g.collected.add(a.id)
    if (a.id === 'vessel') g.skills.shieldActive = true
    g.mode = 'play'
    g.discover = null
    g.player.collectT = 1
    burst(g, g.player.x + g.player.w / 2, g.player.y - 6, 34, {
      speed: 150,
      color: '224,189,134',
      glow: true,
      life: 1.1,
    })
    writeSave(g)
    sfx.collect()
    setCollected(ARTIFACTS.filter((x) => g.collected.has(x.id)).map((x) => x.id))
    setToast({ key: 'artifactAdded', id: a.id, k: Date.now() })
    setDiscovery(null)
    setScreen('play')
  }, [discovery, setScreen])

  useEffect(() => {
    hooksRef.current = {
      onDiscover: (id) => {
        sfx.discover()
        setPrompt(null)
        setDiscovery({ id, phase: 'echo' })
        setScreen('discover')
      },
      onPrompt: (p) => setPrompt(p),
      onNear: (b) => setNearInteract(b),
      onZone: (z) => setZoneBanner({ ...z, k: Date.now() }),
      onToast: (payload) =>
        setToast(typeof payload === 'string' ? { text: payload, k: Date.now() } : { ...payload, k: Date.now() }),
      onGate: () => {
        const g = gameRef.current
        const lv = g.levelData
        const missing = lv.requiredArtifacts.filter((id) => !g.collected.has(id))
        if (missing.length > 0) {
          sfx.locked()
          setGateMissing({ ids: missing, k: Date.now() })
        } else if (!g.quizCleared) {
          setGateMissing(null)
          setPrompt(null)
          setScreen('quiz')
        } else {
          triggerGateSequence(g)
          setGateMissing(null)
          setPrompt(null)
          setNearInteract(false)
        }
      },
      onTreasure: () => {
        const g = gameRef.current
        if (g.levelId < 3) {
          const nextLv = g.levelId + 1
          if (!g.unlockedLevels.includes(nextLv)) g.unlockedLevels.push(nextLv)
          writeSave(g)
          setSavedInfo(readSave())
          sfx.discover()
          setScreen('actComplete')
        } else {
          g.mode = 'treasure'
          sfx.discover()
          setScreen('treasure')
        }
      },
      onPause: pause,
      onEscape: () => {
        const s = screenRef.current
        if (s === 'play') pause()
        else if (s === 'paused') resume()
        else if (s === 'discover') closeDiscovery()
        else if (s === 'quiz') setScreen('play')
      },
    }
  })

  useEffect(() => {
    if (discovery?.phase !== 'echo') return
    const timer = setTimeout(() => setDiscovery((d) => (d && d.phase === 'echo' ? { ...d, phase: 'info' } : d)), 3400)
    return () => clearTimeout(timer)
  }, [discovery])

  useEffect(() => {
    if (!zoneBanner) return
    const timer = setTimeout(() => setZoneBanner(null), 3200)
    return () => clearTimeout(timer)
  }, [zoneBanner])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!gateMissing) return
    const timer = setTimeout(() => setGateMissing(null), 5500)
    return () => clearTimeout(timer)
  }, [gateMissing])

  const startGame = useCallback(
    (save, requestedLevel = 1) => {
      ensureAudio()
      if (!save) clearSave()
      const g = createGame(save, requestedLevel)
      g.isTouch = isTouch
      gameRef.current = g
      setCurrentLevel(g.levelId)
      setCollected(ARTIFACTS.filter((x) => g.collected.has(x.id)).map((x) => x.id))
      setDiscovery(null)
      setGateMissing(null)
      setShowCollection(false)
      setConfirmRestart(false)
      setPrompt(null)
      setNearInteract(false)
      writeSave(g)
      setSavedInfo(readSave())
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur()
      setScreen('play')
    },
    [isTouch, setScreen],
  )

  const handleNextLevel = useCallback(() => {
    const g = gameRef.current
    if (!g) return
    const nextLv = Math.min(3, g.levelId + 1)
    const carrySave = {
      level: nextLv,
      unlockedLevels: [...new Set([...(g.unlockedLevels || [1]), nextLv])],
      collected: [...g.collected],
      cp: 0,
      elapsed: g.elapsed,
      lever: false,
      deaths: g.deaths,
      enemiesDefeated: g.enemiesDefeated,
      completed: false,
    }
    startGame(carrySave, nextLv)
  }, [startGame])

  const handleQuizPass = useCallback(() => {
    const g = gameRef.current
    if (!g) return
    g.quizCleared = true
    triggerGateSequence(g)
    setNearInteract(false)
    setScreen('play')
  }, [setScreen])

  const finishGame = useCallback(() => {
    const g = gameRef.current
    g.completed = true
    g.mode = 'end'
    writeSave(g)
    setStats({ time: g.elapsed, deaths: g.deaths, enemies: g.enemiesDefeated || 0 })
    setSavedInfo(readSave())
    sfx.collect()
    setScreen('complete')
  }, [setScreen])

  const toggleMute = useCallback(() => {
    ensureAudio()
    const m = !audio.muted
    audio.muted = m
    setMuted(m)
    try {
      localStorage.setItem(MUTE_KEY, m ? '1' : '0')
    } catch {}
  }, [])

  const openCollection = useCallback(() => {
    if (screenRef.current === 'play') pause()
    setShowCollection(true)
  }, [pause])

  const setInput = (key) => (v) => {
    const inp = inputRef.current
    if (key === 'jump') {
      if (v && !inp.jump) inp.jumpPressed = true
      inp.jump = v
    } else inp[key] = v
  }

  const triggerTouchAction = useCallback((actionKey) => {
    inputRef.current[actionKey] = true
  }, [])

  const triggerSkillFromHud = useCallback((artifactId) => {
    ensureAudio()
    if (artifactId === 'amulet') inputRef.current.visionPressed = true
    else if (artifactId === 'papyrus') inputRef.current.chantPressed = true
  }, [])

  const discoveryItem = discovery ? ARTIFACTS.find((a) => a.id === discovery.id) : null
  const count = collected.length
  const inGame = screen !== 'loading' && screen !== 'title'

  return (
    <main
      dir={isAr ? 'rtl' : 'ltr'}
      lang={locale}
      className={`${cinzel.variable} ${cairo.variable} fixed inset-0 flex select-none flex-col overflow-hidden bg-[#050707] text-[#E8E2D8]`}
      style={{ fontFamily: isAr ? 'var(--font-cairo), system-ui, sans-serif' : 'system-ui, sans-serif' }}
    >
      <style>{`
        .f-cinzel { font-family: var(--font-cinzel), serif; }
        .echo-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: kemetDraw 1.5s ease forwards; }
        @keyframes kemetDraw { to { stroke-dashoffset: 0; } }
        .echo-rays { animation: kemetSpin 14s linear infinite, kemetFade 1s ease .6s both; }
        @keyframes kemetSpin { to { transform: rotate(360deg); } }
        @keyframes kemetFade { from { opacity: 0; } }
        .echo-rise { animation: kemetRise 2.6s cubic-bezier(.2,.7,.2,1) forwards; }
        @keyframes kemetRise { from { transform: translateY(110px); opacity: 0; } 30% { opacity: 1; } to { transform: translateY(0); opacity: 1; } }
        .echo-wheel { animation: kemetDash 1.2s linear infinite; }
        @keyframes kemetDash { to { stroke-dashoffset: -36; } }
        .echo-drill { animation: kemetDrill .6s ease-in-out infinite alternate; }
        @keyframes kemetDrill { from { transform: translateX(-26px); } to { transform: translateX(26px); } }
        .kemet-echo-artifact { opacity: 0; animation: kemetArtIn 1.2s ease 1.9s forwards; }
        @keyframes kemetArtIn { from { opacity: 0; transform: translateY(14px) scale(.9); } to { opacity: 1; transform: none; } }
        .kemet-echo-caption { opacity: 0; animation: kemetFadeIn .8s ease 1.2s forwards; }
        @keyframes kemetFadeIn { to { opacity: 1; } }
        .kemet-fade-in { animation: kemetFadeIn2 .5s ease both; }
        @keyframes kemetFadeIn2 { from { opacity: 0; } }
        .kemet-panel-in { animation: kemetPanel .55s cubic-bezier(.2,.8,.2,1) both; }
        @keyframes kemetPanel { from { opacity: 0; transform: translateY(18px) scale(.97); } }
        .kemet-stage { perspective: 900px; }
        .kemet-sway { transform-style: preserve-3d; animation: kemetSway 6s ease-in-out infinite; }
        @keyframes kemetSway { 0%,100% { transform: rotateY(-26deg) translateY(0); } 50% { transform: rotateY(26deg) translateY(-10px); } }
        .kemet-glint { background: linear-gradient(105deg, transparent 35%, rgba(255,240,210,.35) 50%, transparent 65%); background-size: 250% 100%; animation: kemetGlint 4s ease-in-out infinite; }
        @keyframes kemetGlint { 0% { background-position: 120% 0; } 60%,100% { background-position: -120% 0; } }
        .kemet-banner { animation: kemetBanner 3.2s ease both; }
        @keyframes kemetBanner { 0% { opacity: 0; transform: translateY(-8px); } 12%,80% { opacity: 1; transform: none; } 100% { opacity: 0; } }
        .kemet-pop { animation: kemetPop .4s cubic-bezier(.2,.9,.3,1.3) both; }
        @keyframes kemetPop { from { opacity: 0; transform: translateY(-6px) scale(.95); } }
        .kemet-rays-bg { background: repeating-conic-gradient(from 0deg, rgba(224,189,134,.10) 0deg 6deg, transparent 6deg 18deg); animation: kemetSpin 40s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .kemet-sway, .echo-rays, .kemet-glint, .kemet-rays-bg, .echo-drill, .echo-wheel { animation: none; }
        }
      `}</style>
      <div className="w-full h-15" />

      <header
        className="relative z-30 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[#C5A06A]/15 bg-[#050707]/95 px-3 md:h-14 md:px-5"
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <button
          onClick={inGame ? openCollection : undefined}
          disabled={!inGame}
          className="flex items-center gap-2 rounded-full border border-[#C5A06A]/20 bg-[#101412] px-2.5 py-1 transition enabled:hover:border-[#C5A06A]/50 md:gap-3 md:px-3"
          aria-label={t('myCollectionAria', { count, total: 5 })}
        >
          <span className="text-xs font-semibold tabular-nums text-[#E0BD86] md:text-sm" dir="ltr">
            {count}/5
          </span>
          <span className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-[#705337]/40 sm:block md:w-20" aria-hidden="true">
            <span
              className="block h-full rounded-full bg-gradient-to-l from-[#E0BD86] to-[#16A6A0] transition-all duration-700"
              style={{ width: `${(count / 5) * 100}%` }}
            />
          </span>
          <span className="flex gap-1" aria-hidden="true">
            {ARTIFACTS.map((a) => (
              <MiniIcon key={a.id} a={a} has={collected.includes(a.id)} size="size-5 md:size-6" />
            ))}
          </span>
        </button>

        <div className="flex items-center gap-2">
          <KemetMark className="size-5 text-[#C5A06A] md:size-6" />
          <span className="text-sm font-bold tracking-wide text-[#E0BD86] md:text-base">{t('name')}</span>
          {inGame && (
            <span className="hidden rounded-full border border-[#16A6A0]/35 bg-[#16A6A0]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#7fd6d1] sm:inline-block">
              {t('levelLabel', { num: currentLevel })} · {t(`levels.${currentLevel}.name`)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={toggleMute}
            className="rounded-full p-2 text-[#E0BD86] transition hover:bg-[#C5A06A]/15"
            aria-label={muted ? t('unmute') : t('mute')}
          >
            {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
          </button>
          <button
            onClick={() => (screen === 'paused' ? resume() : pause())}
            disabled={screen !== 'play' && screen !== 'paused'}
            className="rounded-full p-2 text-[#E0BD86] transition hover:bg-[#C5A06A]/15 disabled:opacity-40"
            aria-label={screen === 'paused' ? t('resume') : t('pause')}
          >
            {screen === 'paused' ? <Play className="size-5" /> : <Pause className="size-5" />}
          </button>
        </div>
      </header>

      <div ref={containerRef} className="relative min-h-0 flex-1">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-label={t('canvasAria')} role="img" />

        {inGame && screen === 'play' && (
          <SkillsHUD
            collected={collected}
            skillHudState={skillHudState}
            onTriggerSkill={triggerSkillFromHud}
            t={t}
            isAr={isAr}
          />
        )}

        {screen === 'loading' && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-[#050707]" role="status">
            <KemetMark className="size-12 animate-pulse text-[#C5A06A]" />
            <p className="f-cinzel tracking-[0.4em] text-[#E0BD86]">{t('loadingTitle')}</p>
            <div className="h-1 w-56 overflow-hidden rounded-full bg-[#705337]/40">
              <div
                className="h-full bg-[#C5A06A] transition-all duration-300"
                style={{ width: `${Math.round(loadProgress * 100)}%` }}
              />
            </div>
            <p className="text-sm text-[#AAA9A3]">{t('loadingText', { percent: Math.round(loadProgress * 100) })}</p>
          </div>
        )}

        {screen === 'title' && (
          <TitleScreen
            savedInfo={savedInfo}
            isTouch={isTouch}
            onStartGame={startGame}
            t={t}
            isAr={isAr}
          />
        )}

        {zoneBanner && inGame && screen === 'play' && (
          <div
            key={zoneBanner.k}
            className="kemet-banner pointer-events-none absolute inset-x-0 top-4 z-20 flex flex-col items-center text-center"
          >
            <p className="f-cinzel text-[10px] tracking-[0.4em] text-[#16A6A0]">
              {t('levelLabel', { num: currentLevel })} · ZONE {zoneBanner.n}
            </p>
            <p className="text-xl font-bold text-[#E0BD86] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] md:text-2xl">
              {t(`zones.${zoneBanner.key || zoneBanner.n}`)}
            </p>
            <p className="f-cinzel text-[11px] tracking-[0.25em] text-[#E8E2D8]/70">{zoneBanner.en}</p>
            <p className="mt-1 text-[10px] text-[#AAA9A3]">{t(`levels.${currentLevel}.name`)}</p>
          </div>
        )}

        {toast && inGame && (
          <div
            key={toast.k}
            className="kemet-pop pointer-events-none absolute inset-x-0 top-24 z-30 flex justify-center px-4"
            role="status"
          >
            <div
              className="flex items-center gap-2 rounded-full border border-[#C5A06A]/40 bg-[#101412]/90 px-4 py-2 text-sm text-[#E8E2D8] shadow-lg"
              dir={isAr ? 'rtl' : 'ltr'}
            >
              {toast.id ? (
                <MiniIcon a={ARTIFACTS.find((a) => a.id === toast.id)} has size="size-6" />
              ) : (
                <Sparkles className="size-4 text-[#16A6A0]" />
              )}
              {toast.key
                ? t(toast.key, { name: toast.id ? t(`artifacts.${toast.id}.name`) : toast.name || '' })
                : toast.text}
            </div>
          </div>
        )}

        {gateMissing && screen === 'play' && (
          <div key={gateMissing.k} className="kemet-pop absolute inset-x-0 top-6 z-30 flex justify-center px-4">
            <div
              className="w-full max-w-md rounded-2xl border border-[#C5A06A]/35 bg-[#101412]/95 p-4 shadow-2xl"
              dir={isAr ? 'rtl' : 'ltr'}
              role="alert"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Lock className="size-4 text-[#C5A06A]" aria-hidden="true" />
                  <p className="font-bold text-[#E0BD86]">{t('gateSilent')}</p>
                </div>
                <button
                  onClick={() => setGateMissing(null)}
                  aria-label={t('close')}
                  className="text-[#AAA9A3] hover:text-[#E8E2D8]"
                >
                  <X className="size-4" />
                </button>
              </div>
              <p className="mt-1 text-sm text-[#E8E2D8]/80">{t('gateNeedsAll')}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {gateMissing.ids.map((id) => {
                  const a = ARTIFACTS.find((x) => x.id === id)
                  return (
                    <li
                      key={id}
                      className="flex items-center gap-1.5 rounded-full border border-[#705337]/60 bg-[#050707] py-1 pl-3 pr-1 text-xs"
                    >
                      <MiniIcon a={a} has={false} size="size-5" />
                      {t(`artifacts.${a.id}.name`)}
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        )}

        {prompt && screen === 'play' && (
          <div className="pointer-events-none absolute inset-x-0 bottom-28 z-20 flex justify-center px-4 md:bottom-8">
            <p
              key={prompt}
              className="kemet-pop rounded-full border border-[#C5A06A]/30 bg-[#050707]/75 px-4 py-2 text-center text-sm text-[#E8E2D8] backdrop-blur-sm"
              dir={isAr ? 'rtl' : 'ltr'}
            >
              {t(`prompts.${prompt}`)}
            </p>
          </div>
        )}

        {isTouch && screen === 'play' && (
          <TouchControls
            t={t}
            setInput={setInput}
            nearInteract={nearInteract}
            collected={collected}
            onTriggerInput={triggerTouchAction}
          />
        )}

        {screen === 'discover' && discoveryItem && discovery.phase === 'echo' && (
          <EchoOverlay
            item={discoveryItem}
            onSkip={() => setDiscovery((d) => ({ ...d, phase: 'info' }))}
            t={t}
            isAr={isAr}
          />
        )}
        {screen === 'discover' && discoveryItem && discovery.phase === 'info' && (
          <InfoPanel
            item={discoveryItem}
            onConfirm={confirmCollect}
            onClose={closeDiscovery}
            t={t}
            isAr={isAr}
          />
        )}

        {screen === 'quiz' && (
          <GateQuizModal
            levelId={currentLevel}
            onPass={handleQuizPass}
            onClose={() => setScreen('play')}
            t={t}
            isAr={isAr}
          />
        )}

        {screen === 'actComplete' && !showCollection && (
          <ActCompleteModal
            levelId={currentLevel}
            onNextLevel={handleNextLevel}
            onOpenCollection={() => setShowCollection(true)}
            t={t}
            isAr={isAr}
          />
        )}

        {screen === 'treasure' && (
          <div className="absolute inset-0 z-40">
            <div className="kemet-fade-in absolute inset-0 overflow-hidden bg-[#050707]">
              <div className="kemet-rays-bg absolute left-1/2 top-1/2 size-[180vmax] -translate-x-1/2 -translate-y-1/2" />
            </div>
            <InfoPanel
              item={GUARDIAN}
              onConfirm={finishGame}
              confirmLabel={t('completeAdventure')}
              final
              t={t}
              isAr={isAr}
            />
          </div>
        )}

        {screen === 'paused' && !showCollection && (
          <PauseModal
            count={count}
            muted={muted}
            confirmRestart={confirmRestart}
            setConfirmRestart={setConfirmRestart}
            onResume={resume}
            onShowCollection={() => setShowCollection(true)}
            onToggleMute={toggleMute}
            onRestartLevel={() => startGame({ ...readSave(), cp: 0, lever: false }, currentLevel)}
            onBackToTitle={() => {
              setSavedInfo(readSave())
              setScreen('title')
            }}
            t={t}
            isAr={isAr}
          />
        )}

        {showCollection && (screen === 'paused' || screen === 'complete' || screen === 'actComplete') && (
          <CollectionModal
            collected={collected}
            onClose={() => setShowCollection(false)}
            t={t}
            isAr={isAr}
          />
        )}

        {screen === 'complete' && !showCollection && (
          <VictoryScreen
            stats={stats}
            onPlayAgain={() => startGame(null, 1)}
            onShowCollection={() => setShowCollection(true)}
            t={t}
            isAr={isAr}
          />
        )}
      </div>
    </main>
  )
}
