import { Play, Volume2, VolumeX, RotateCcw, X, Lock, Clock, Trophy, Zap, ArrowRight, ShieldAlert } from 'lucide-react'
import { ARTIFACTS, GUARDIAN } from '../data/artifacts'
import { LEVELS } from '../data/levels'
import { KemetMark, MiniIcon, fmtTime } from './shared'

export function TitleScreen({ savedInfo, isTouch, onStartGame, t, isAr = true }) {
  const unlockedLevels = savedInfo?.unlockedLevels || [1]

  return (
    <div
      className="kemet-fade-in absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[radial-gradient(circle_at_50%_40%,rgba(5,7,7,0.45),rgba(5,7,7,0.95))] p-4"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div className="my-auto flex w-full max-w-3xl flex-col items-center text-center">
        <KemetMark className="mb-2 size-10 text-[#C5A06A]" />
        <h1 className="f-cinzel text-balance text-3xl font-bold tracking-[0.18em] text-[#E0BD86] md:text-5xl" dir="ltr">
          {t('nameEn')}
        </h1>
        <p className="f-cinzel mt-1 text-xs tracking-[0.35em] text-[#AAA9A3] md:text-sm" dir="ltr">
          {t('subtitleEn')}
        </p>
        <p className="mt-2 text-xl font-bold text-[#E8E2D8] md:text-2xl">{t('fullTitle')}</p>
        <p className="mt-1.5 max-w-xl text-pretty text-sm leading-relaxed text-[#E8E2D8]/75">{t('titleDesc')}</p>

        {/* 3 Acts Selector Cards */}
        <div className="mt-5 grid w-full gap-3 sm:grid-cols-3">
          {LEVELS.map((lv) => {
            const unlocked = unlockedLevels.includes(lv.id) || savedInfo?.completed
            const isCurrentSave = savedInfo && savedInfo.level === lv.id && !savedInfo.completed
            return (
              <div
                key={lv.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-start transition ${
                  isCurrentSave
                    ? 'border-[#C5A06A] bg-[#101412]/95 shadow-[0_0_25px_rgba(197,160,106,0.2)]'
                    : unlocked
                      ? 'border-[#C5A06A]/30 bg-[#101412]/80 hover:border-[#C5A06A]/60'
                      : 'border-[#705337]/25 bg-[#050707]/60 opacity-65'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="f-cinzel text-[11px] font-bold tracking-widest text-[#16A6A0]">
                      {t('levelLabel', { num: lv.id })}
                    </span>
                    {!unlocked && <Lock className="size-3.5 text-[#AAA9A3]" />}
                  </div>
                  <h2 className="mt-1 text-base font-bold text-[#E0BD86]">{t(`levels.${lv.id}.name`)}</h2>
                  <p className="mt-0.5 text-xs text-[#AAA9A3]">{t(`levels.${lv.id}.subtitle`)}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#E8E2D8]/75">{t(`levels.${lv.id}.desc`)}</p>
                </div>

                <button
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onStartGame(isCurrentSave ? savedInfo : { ...savedInfo, level: lv.id, cp: 0, lever: false }, lv.id)}
                  className={`mt-4 w-full rounded-xl py-2 text-xs font-bold transition ${
                    unlocked
                      ? 'bg-[#C5A06A]/20 text-[#E0BD86] hover:bg-[#C5A06A] hover:text-[#050707]'
                      : 'cursor-not-allowed bg-[#101412] text-[#AAA9A3]/50'
                  }`}
                >
                  {unlocked ? t('startAdventure') : t('levelLocked')}
                </button>
              </div>
            )
          })}
        </div>

        <div className="mt-5 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
          {savedInfo && !savedInfo.completed ? (
            <>
              <button
                onClick={() => onStartGame(savedInfo, savedInfo.level || 1)}
                className="rounded-xl bg-[#C5A06A] px-6 py-3 font-bold text-[#050707] shadow-[0_0_30px_rgba(197,160,106,0.35)] transition hover:bg-[#E0BD86]"
              >
                {t('continueJourney', {
                  level: savedInfo.level || 1,
                  count: savedInfo.collected.length,
                  total: 5,
                })}
              </button>
              <button
                onClick={() => onStartGame(null, 1)}
                className="rounded-xl border border-[#E8E2D8]/20 px-6 py-3 text-[#E8E2D8] transition hover:bg-[#E8E2D8]/10"
              >
                {t('newGame')}
              </button>
            </>
          ) : (
            <button
              onClick={() => onStartGame(null, 1)}
              className="rounded-xl bg-[#C5A06A] px-8 py-3 font-bold text-[#050707] shadow-[0_0_30px_rgba(197,160,106,0.35)] transition hover:bg-[#E0BD86]"
            >
              {savedInfo?.completed ? t('playAgain') : t('startAdventure')}
            </button>
          )}
        </div>

        {savedInfo?.completed && (
          <p className="mt-2.5 text-xs text-[#16A6A0]">{t('completedBefore', { time: fmtTime(savedInfo.elapsed || 0) })}</p>
        )}
        <p className="mt-4 text-xs text-[#AAA9A3]">{isTouch ? t('controlsTouch') : t('controlsKeyboard')}</p>
      </div>
    </div>
  )
}

export function ActCompleteModal({ levelId, onNextLevel, onOpenCollection, t, isAr = true }) {
  return (
    <div
      className="kemet-fade-in absolute inset-0 z-40 flex items-center justify-center bg-[#050707]/85 p-4"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div className="kemet-panel-in w-full max-w-md rounded-2xl border border-[#C5A06A]/40 bg-[#101412]/95 p-6 text-center shadow-[0_0_60px_rgba(197,160,106,0.25)]">
        <Trophy className="mx-auto mb-2 size-9 text-[#16A6A0]" />
        <p className="f-cinzel text-xs tracking-[0.3em] text-[#16A6A0]">{t('levelLabel', { num: levelId })}</p>
        <h2 className="mt-1 text-2xl font-bold text-[#E0BD86]">{t('levelCompleteTitle')}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#E8E2D8]/80">{t('levelCompleteDesc')}</p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            onClick={onNextLevel}
            autoFocus
            className="flex items-center justify-center gap-2 rounded-xl bg-[#C5A06A] px-6 py-3 font-bold text-[#050707] shadow-[0_0_25px_rgba(197,160,106,0.35)] transition hover:bg-[#E0BD86]"
          >
            {t('nextLevel')} <ArrowRight className="size-4" />
          </button>
          <button
            onClick={onOpenCollection}
            className="rounded-xl border border-[#E8E2D8]/20 px-6 py-2.5 text-sm text-[#E8E2D8] transition hover:bg-[#E8E2D8]/10"
          >
            {t('viewCollection')}
          </button>
        </div>
      </div>
    </div>
  )
}

export function PauseModal({
  count,
  muted,
  confirmRestart,
  setConfirmRestart,
  onResume,
  onShowCollection,
  onToggleMute,
  onRestartLevel,
  onBackToTitle,
  t,
  isAr = true,
}) {
  return (
    <div
      className="kemet-fade-in absolute inset-0 z-40 flex items-center justify-center bg-[#050707]/75 p-4"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('pausedTitle')}
        className="kemet-panel-in w-full max-w-xs rounded-2xl border border-[#C5A06A]/30 bg-[#101412]/95 p-5 text-center shadow-2xl"
      >
        <p className="f-cinzel text-xs tracking-[0.35em] text-[#AAA9A3]">PAUSED</p>
        <p className="mb-4 text-xl font-bold text-[#E0BD86]">{t('pausedTitle')}</p>
        <div className="flex flex-col gap-2">
          <button
            onClick={onResume}
            autoFocus
            className="flex items-center justify-center gap-2 rounded-xl bg-[#C5A06A] py-2.5 font-bold text-[#050707] transition hover:bg-[#E0BD86]"
          >
            <Play className="size-4" /> {t('resume')}
          </button>
          <button
            onClick={onShowCollection}
            className="rounded-xl border border-[#E8E2D8]/15 py-2.5 text-[#E8E2D8] transition hover:bg-[#E8E2D8]/10"
          >
            {t('myCollection')} ({count}/5)
          </button>
          <button
            onClick={onToggleMute}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#E8E2D8]/15 py-2.5 text-[#E8E2D8] transition hover:bg-[#E8E2D8]/10"
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}{' '}
            {muted ? t('pausedSoundMuted') : t('pausedSoundOn')}
          </button>
          {confirmRestart ? (
            <button
              onClick={onRestartLevel}
              className="rounded-xl border border-[#d4735a]/50 bg-[#d4735a]/10 py-2.5 text-[#f0a48f] transition hover:bg-[#d4735a]/20"
            >
              {t('confirmReset')}
            </button>
          ) : (
            <button
              onClick={() => setConfirmRestart(true)}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#E8E2D8]/15 py-2.5 text-[#E8E2D8] transition hover:bg-[#E8E2D8]/10"
            >
              <RotateCcw className="size-4" /> {t('restartLevel')}
            </button>
          )}
          <button
            onClick={onBackToTitle}
            className="rounded-xl border border-[#E8E2D8]/10 py-2 text-xs text-[#AAA9A3] transition hover:bg-[#E8E2D8]/10 hover:text-[#E8E2D8]"
          >
            {t('backToTitle')}
          </button>
        </div>
        <p className="mt-4 text-[11px] text-[#AAA9A3]">{t('autoSavedNotice')}</p>
      </div>
    </div>
  )
}

export function CollectionModal({ collected, onClose, t, isAr = true }) {
  const count = collected.length
  return (
    <div
      className="kemet-fade-in absolute inset-0 z-50 flex items-center justify-center bg-[#050707]/85 p-3 md:p-6"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('collectionHeader')}
        className="kemet-panel-in flex max-h-full w-full max-w-4xl flex-col rounded-2xl border border-[#C5A06A]/30 bg-[#101412]/95 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#C5A06A]/15 p-4">
          <div>
            <p className="text-lg font-bold text-[#E0BD86]">{t('collectionHeader')}</p>
            <p className="text-xs text-[#AAA9A3]">{t('discoveriesCount', { count, total: 5 })}</p>
          </div>
          <button
            onClick={onClose}
            aria-label={t('closeCollection')}
            className="rounded-full p-1.5 text-[#AAA9A3] hover:bg-[#E8E2D8]/10 hover:text-[#E8E2D8]"
          >
            <X className="size-5" />
          </button>
        </div>
        <ul className="grid gap-3 overflow-y-auto p-4 sm:grid-cols-2">
          {ARTIFACTS.map((a, i) => {
            const has = collected.includes(a.id)
            return (
              <li
                key={a.id}
                className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 ${
                  has ? 'border-[#C5A06A]/30 bg-[#050707]' : 'border-[#705337]/30 bg-[#050707]/50'
                }`}
              >
                <div className="flex gap-3">
                  <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#050707]">
                    {has ? (
                      <img
                        src={a.img || '/placeholder.svg'}
                        alt={t(`artifacts.${a.id}.name`)}
                        className="h-full w-full scale-150 object-cover mix-blend-screen"
                      />
                    ) : (
                      <span className="text-2xl text-[#705337]">؟</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="f-cinzel text-[10px] tracking-widest text-[#AAA9A3]">
                      ARTIFACT 0{i + 1} · ACT 0{a.level}
                    </p>
                    <p className="font-bold text-[#E8E2D8]">{has ? t(`artifacts.${a.id}.name`) : t('notDiscovered')}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#E8E2D8]/70">
                      {has ? t(`artifacts.${a.id}.desc`) : t('notDiscoveredHint')}
                    </p>
                  </div>
                </div>
                {has && (
                  <div className="flex items-center justify-between rounded-lg border border-[#16A6A0]/30 bg-[#16A6A0]/10 px-3 py-1.5 text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-[#7fd6d1]">
                      <Zap className="size-3.5 text-[#16A6A0]" />
                      {t(`skills.${a.id}.name`)} — {t(`skills.${a.id}.short`)}
                    </span>
                    <span className="rounded bg-[#050707] px-1.5 py-0.5 font-mono text-[10px] text-[#E0BD86]">
                      {t(`skills.${a.id}.key`)}
                    </span>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

export function VictoryScreen({ stats, onPlayAgain, onShowCollection, t, isAr = true }) {
  return (
    <div
      className="kemet-fade-in absolute inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#050707]/85 p-4"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div className="kemet-rays-bg pointer-events-none absolute left-1/2 top-1/2 size-[160vmax] -translate-x-1/2 -translate-y-1/2 opacity-60" />
      <div className="kemet-panel-in relative w-full max-w-xl rounded-2xl border border-[#C5A06A]/40 bg-[#101412]/95 p-6 text-center shadow-[0_0_80px_rgba(197,160,106,0.25)] md:p-8">
        <Trophy className="mx-auto mb-2 size-9 text-[#E0BD86]" aria-hidden="true" />
        <p className="text-2xl font-bold text-[#E8E2D8] md:text-3xl">{t('congratulations')}</p>
        <p className="mt-2 text-pretty text-sm text-[#E8E2D8]/75">{t('victoryDesc')}</p>
        <div className="mx-auto mt-5 inline-flex flex-col items-center rounded-xl border border-[#C5A06A]/40 bg-[#C5A06A]/10 px-5 py-3">
          <p className="text-[11px] text-[#AAA9A3]">{t('earnedTitleLabel')}</p>
          <p className="text-lg font-bold text-[#E0BD86]">{t('earnedTitle')}</p>
          <p className="f-cinzel text-xs tracking-[0.25em] text-[#E8E2D8]/80">GUARDIAN OF KEMET</p>
        </div>
        <ul className="mt-5 flex justify-center gap-2">
          {ARTIFACTS.map((a) => (
            <li key={a.id} title={t(`artifacts.${a.id}.name`)}>
              <MiniIcon a={a} has size="size-11" />
              <span className="sr-only">{t(`artifacts.${a.id}.name`)}</span>
            </li>
          ))}
          <li title={t('artifacts.guardian.name')}>
            <MiniIcon a={GUARDIAN} has size="size-11" />
            <span className="sr-only">{t('artifacts.guardian.name')}</span>
          </li>
        </ul>
        <dl className="mt-5 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
          <div className="rounded-xl bg-[#050707] p-3">
            <dt className="text-[11px] text-[#AAA9A3]">{t('statsDiscoveries')}</dt>
            <dd className="text-lg font-bold tabular-nums text-[#E8E2D8]" dir="ltr">
              6/6
            </dd>
          </div>
          <div className="rounded-xl bg-[#050707] p-3">
            <dt className="flex items-center justify-center gap-1 text-[11px] text-[#AAA9A3]">
              <Clock className="size-3" aria-hidden="true" /> {t('statsTime')}
            </dt>
            <dd className="text-lg font-bold tabular-nums text-[#E8E2D8]" dir="ltr">
              {fmtTime(stats.time)}
            </dd>
          </div>
          <div className="rounded-xl bg-[#050707] p-3">
            <dt className="text-[11px] text-[#AAA9A3]">{t('statsFalls')}</dt>
            <dd className="text-lg font-bold tabular-nums text-[#E8E2D8]">{stats.deaths}</dd>
          </div>
          <div className="rounded-xl bg-[#050707] p-3">
            <dt className="flex items-center justify-center gap-1 text-[11px] text-[#AAA9A3]">
              <ShieldAlert className="size-3" aria-hidden="true" /> {t('statsEnemies')}
            </dt>
            <dd className="text-lg font-bold tabular-nums text-[#16A6A0]">{stats.enemies || 0}</dd>
          </div>
        </dl>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            onClick={onPlayAgain}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#C5A06A] px-6 py-3 font-bold text-[#050707] transition hover:bg-[#E0BD86]"
          >
            <RotateCcw className="size-4" /> {t('playAgain')}
          </button>
          <button
            onClick={onShowCollection}
            className="rounded-xl border border-[#E8E2D8]/20 px-6 py-3 text-[#E8E2D8] transition hover:bg-[#E8E2D8]/10"
          >
            {t('viewCollection')}
          </button>
        </div>
      </div>
    </div>
  )
}
