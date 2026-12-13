import { Play, Volume2, VolumeX, RotateCcw, X, Lock, Clock, Trophy, Zap, ArrowRight, ShieldAlert } from 'lucide-react'
import { ARTIFACTS, GUARDIAN } from '../data/artifacts'
import { LEVELS } from '../data/levels'
import { KemetMark, MiniIcon, fmtTime } from './shared'

export function TitleScreen({ savedInfo, isTouch, onStartGame, t, isAr = true }) {
  const unlockedLevels = savedInfo?.unlockedLevels || [1]

  return (
    <div
      className="kemet-fade-in absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#080A09]/88 p-4 backdrop-blur-[2px]"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div className="my-auto flex w-full max-w-3xl flex-col items-center text-center">
        <KemetMark className="mb-2 size-10 text-[#C29E68]" />
        <h1 className="f-cinzel text-balance text-3xl font-bold tracking-[0.12em] text-[#D9BC8E] md:text-5xl" dir="ltr">
          {t('nameEn')}
        </h1>
        <p className="f-cinzel mt-1 text-xs tracking-[0.12em] text-[#9E9B94] md:text-sm" dir="ltr">
          {t('subtitleEn')}
        </p>
        <p className="mt-2 text-xl font-semibold text-[#EAE4DA] md:text-2xl">{t('fullTitle')}</p>
        <p className="mt-1.5 max-w-xl text-pretty text-sm leading-relaxed text-[#9E9B94]">{t('titleDesc')}</p>

        {/* 3 Acts Selector Cards */}
        <div className="mt-5 grid w-full gap-3 sm:grid-cols-3">
          {LEVELS.map((lv) => {
            const unlocked = unlockedLevels.includes(lv.id) || savedInfo?.completed
            const isCurrentSave = savedInfo && savedInfo.level === lv.id && !savedInfo.completed
            return (
              <div
                key={lv.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-start transition-colors ${
                  isCurrentSave
                    ? 'border-[#C29E68]/55 bg-[#181C1A]'
                    : unlocked
                      ? 'border-white/[0.1] bg-[#111412] hover:border-[#C29E68]/45'
                      : 'border-white/[0.06] bg-[#0B0E0D]/80 opacity-65'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="f-cinzel text-[11px] font-medium tracking-[0.1em] text-[#2D8F8A]">
                      {t('levelLabel', { num: lv.id })}
                    </span>
                    {!unlocked && <Lock className="size-3.5 text-[#76736C]" strokeWidth={1.6} />}
                  </div>
                  <h2 className="mt-1 text-base font-semibold text-[#EAE4DA]">{t(`levels.${lv.id}.name`)}</h2>
                  <p className="mt-0.5 text-xs text-[#9E9B94]">{t(`levels.${lv.id}.subtitle`)}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#EAE4DA]/75">{t(`levels.${lv.id}.desc`)}</p>
                </div>

                <button
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onStartGame(isCurrentSave ? savedInfo : { ...savedInfo, level: lv.id, cp: 0, lever: false }, lv.id)}
                  className={`mt-4 w-full rounded-xl py-2 text-xs font-medium transition-colors ${
                    unlocked
                      ? 'border border-[#C29E68]/30 bg-[#C29E68]/12 text-[#D9BC8E] hover:bg-[#D9BC8E] hover:text-[#080A09]'
                      : 'cursor-not-allowed bg-[#111412] text-[#76736C]'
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
                className="rounded-xl bg-[#D9BC8E] px-6 py-3 font-semibold text-[#080A09] transition-colors hover:bg-[#C29E68]"
              >
                {t('continueJourney', {
                  level: savedInfo.level || 1,
                  count: savedInfo.collected.length,
                  total: 5,
                })}
              </button>
              <button
                onClick={() => onStartGame(null, 1)}
                className="rounded-xl border border-white/[0.12] px-6 py-3 text-sm font-medium text-[#EAE4DA] transition-colors hover:bg-white/[0.06]"
              >
                {t('newGame')}
              </button>
            </>
          ) : (
            <button
              onClick={() => onStartGame(null, 1)}
              className="rounded-xl bg-[#D9BC8E] px-8 py-3 font-semibold text-[#080A09] transition-colors hover:bg-[#C29E68]"
            >
              {savedInfo?.completed ? t('playAgain') : t('startAdventure')}
            </button>
          )}
        </div>

        {savedInfo?.completed && (
          <p className="mt-2.5 text-xs text-[#2D8F8A]">{t('completedBefore', { time: fmtTime(savedInfo.elapsed || 0) })}</p>
        )}
        <p className="mt-4 text-xs text-[#9E9B94]">{isTouch ? t('controlsTouch') : t('controlsKeyboard')}</p>
      </div>
    </div>
  )
}

export function ActCompleteModal({ levelId, onNextLevel, onOpenCollection, t, isAr = true }) {
  return (
    <div
      className="kemet-fade-in absolute inset-0 z-40 flex items-center justify-center bg-[#080A09]/85 p-4"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div className="kemet-panel-in w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#111412] p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
        <Trophy className="mx-auto mb-2 size-8 text-[#2D8F8A]" strokeWidth={1.6} />
        <p className="f-cinzel text-xs tracking-[0.12em] text-[#2D8F8A]">{t('levelLabel', { num: levelId })}</p>
        <h2 className="mt-1 text-2xl font-bold text-[#D9BC8E]">{t('levelCompleteTitle')}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#9E9B94]">{t('levelCompleteDesc')}</p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            onClick={onNextLevel}
            autoFocus
            className="flex items-center justify-center gap-2 rounded-xl bg-[#D9BC8E] px-6 py-3 font-semibold text-[#080A09] transition-colors hover:bg-[#C29E68]"
          >
            {t('nextLevel')} <ArrowRight className="size-4" strokeWidth={1.6} />
          </button>
          <button
            onClick={onOpenCollection}
            className="rounded-xl border border-white/[0.12] px-6 py-2.5 text-sm font-medium text-[#EAE4DA] transition-colors hover:bg-white/[0.06]"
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
      className="kemet-fade-in absolute inset-0 z-40 flex items-center justify-center bg-[#080A09]/80 p-4"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('pausedTitle')}
        className="kemet-panel-in w-full max-w-xs rounded-2xl border border-white/[0.1] bg-[#111412] p-5 text-center shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
      >
        <p className="f-cinzel text-xs tracking-[0.12em] text-[#9E9B94]">Paused</p>
        <p className="mb-4 text-xl font-semibold text-[#D9BC8E]">{t('pausedTitle')}</p>
        <div className="flex flex-col gap-2">
          <button
            onClick={onResume}
            autoFocus
            className="flex items-center justify-center gap-2 rounded-xl bg-[#D9BC8E] py-2.5 font-semibold text-[#080A09] transition-colors hover:bg-[#C29E68]"
          >
            <Play className="size-4" strokeWidth={1.6} /> {t('resume')}
          </button>
          <button
            onClick={onShowCollection}
            className="rounded-xl border border-white/[0.1] py-2.5 text-sm font-medium text-[#EAE4DA] transition-colors hover:bg-white/[0.06]"
          >
            {t('myCollection')} ({count}/5)
          </button>
          <button
            onClick={onToggleMute}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.1] py-2.5 text-sm font-medium text-[#EAE4DA] transition-colors hover:bg-white/[0.06]"
          >
            {muted ? <VolumeX className="size-4" strokeWidth={1.6} /> : <Volume2 className="size-4" strokeWidth={1.6} />}{' '}
            {muted ? t('pausedSoundMuted') : t('pausedSoundOn')}
          </button>
          {confirmRestart ? (
            <button
              onClick={onRestartLevel}
              className="rounded-xl border border-[#C97865]/45 bg-[#C97865]/12 py-2.5 text-sm font-medium text-[#E09B8A] transition-colors hover:bg-[#C97865]/20"
            >
              {t('confirmReset')}
            </button>
          ) : (
            <button
              onClick={() => setConfirmRestart(true)}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.1] py-2.5 text-sm font-medium text-[#EAE4DA] transition-colors hover:bg-white/[0.06]"
            >
              <RotateCcw className="size-4" strokeWidth={1.6} /> {t('restartLevel')}
            </button>
          )}
          <button
            onClick={onBackToTitle}
            className="rounded-xl border border-white/[0.08] py-2 text-xs text-[#9E9B94] transition-colors hover:bg-white/[0.06] hover:text-[#EAE4DA]"
          >
            {t('backToTitle')}
          </button>
        </div>
        <p className="mt-4 text-[11px] text-[#76736C]">{t('autoSavedNotice')}</p>
      </div>
    </div>
  )
}

export function CollectionModal({ collected, onClose, t, isAr = true }) {
  const count = collected.length
  return (
    <div
      className="kemet-fade-in absolute inset-0 z-50 flex items-center justify-center bg-[#080A09]/85 p-3 md:p-6"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('collectionHeader')}
        className="kemet-panel-in flex max-h-full w-full max-w-4xl flex-col rounded-2xl border border-white/[0.1] bg-[#111412] shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
      >
        <div className="flex items-center justify-between border-b border-white/[0.09] p-4">
          <div>
            <p className="text-lg font-semibold text-[#D9BC8E]">{t('collectionHeader')}</p>
            <p className="text-xs tabular-nums text-[#9E9B94]">{t('discoveriesCount', { count, total: 5 })}</p>
          </div>
          <button
            onClick={onClose}
            aria-label={t('closeCollection')}
            className="rounded-full p-1.5 text-[#9E9B94] transition-colors hover:bg-white/[0.08] hover:text-[#EAE4DA]"
          >
            <X className="size-5" strokeWidth={1.6} />
          </button>
        </div>
        <ul className="grid gap-3 overflow-y-auto p-4 sm:grid-cols-2">
          {ARTIFACTS.map((a, i) => {
            const has = collected.includes(a.id)
            return (
              <li
                key={a.id}
                className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 ${
                  has ? 'border-white/[0.1] bg-[#181C1A]' : 'border-white/[0.06] bg-[#0B0E0D]'
                }`}
              >
                <div className="flex gap-3">
                  <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#080A09]">
                    {has ? (
                      <img
                        src={a.img || '/placeholder.svg'}
                        alt={t(`artifacts.${a.id}.name`)}
                        className="h-full w-full scale-150 object-cover mix-blend-screen"
                      />
                    ) : (
                      <span className="text-2xl text-[#4E4337]">؟</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="f-cinzel text-[10px] tracking-[0.1em] text-[#76736C]">
                      Artifact 0{i + 1} · Act 0{a.level}
                    </p>
                    <p className="font-semibold text-[#EAE4DA]">{has ? t(`artifacts.${a.id}.name`) : t('notDiscovered')}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#9E9B94]">
                      {has ? t(`artifacts.${a.id}.desc`) : t('notDiscoveredHint')}
                    </p>
                  </div>
                </div>
                {has && (
                  <div className="flex items-center justify-between rounded-lg border border-white/[0.09] bg-[#111412] px-3 py-1.5 text-xs">
                    <span className="flex items-center gap-1.5 font-medium text-[#EAE4DA]">
                      <Zap className="size-3.5 text-[#2D8F8A]" strokeWidth={1.6} />
                      {t(`skills.${a.id}.name`)} — {t(`skills.${a.id}.short`)}
                    </span>
                    <span className="rounded border border-white/[0.1] bg-[#080A09] px-1.5 py-0.5 font-mono text-[10px] text-[#D9BC8E]">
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
      className="kemet-fade-in absolute inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#080A09]/88 p-4"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div className="kemet-panel-in relative w-full max-w-xl rounded-2xl border border-white/[0.1] bg-[#111412] p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.65)] md:p-8">
        <Trophy className="mx-auto mb-2 size-8 text-[#D9BC8E]" strokeWidth={1.6} aria-hidden="true" />
        <p className="text-2xl font-bold text-[#EAE4DA] md:text-3xl">{t('congratulations')}</p>
        <p className="mt-2 text-pretty text-sm text-[#9E9B94]">{t('victoryDesc')}</p>
        <div className="mx-auto mt-5 inline-flex flex-col items-center rounded-xl border border-[#C29E68]/30 bg-[#181C1A] px-5 py-3">
          <p className="text-[11px] text-[#9E9B94]">{t('earnedTitleLabel')}</p>
          <p className="text-lg font-semibold text-[#D9BC8E]">{t('earnedTitle')}</p>
          <p className="f-cinzel text-xs tracking-[0.12em] text-[#9E9B94]">Guardian of Kemet</p>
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
          <div className="rounded-xl border border-white/[0.08] bg-[#080A09] p-3">
            <dt className="text-[11px] text-[#9E9B94]">{t('statsDiscoveries')}</dt>
            <dd className="text-lg font-bold tabular-nums text-[#EAE4DA]" dir="ltr">
              6/6
            </dd>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#080A09] p-3">
            <dt className="flex items-center justify-center gap-1 text-[11px] text-[#9E9B94]">
              <Clock className="size-3" aria-hidden="true" /> {t('statsTime')}
            </dt>
            <dd className="text-lg font-bold tabular-nums text-[#EAE4DA]" dir="ltr">
              {fmtTime(stats.time)}
            </dd>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#080A09] p-3">
            <dt className="text-[11px] text-[#9E9B94]">{t('statsFalls')}</dt>
            <dd className="text-lg font-bold tabular-nums text-[#EAE4DA]">{stats.deaths}</dd>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#080A09] p-3">
            <dt className="flex items-center justify-center gap-1 text-[11px] text-[#9E9B94]">
              <ShieldAlert className="size-3" aria-hidden="true" /> {t('statsEnemies')}
            </dt>
            <dd className="text-lg font-bold tabular-nums text-[#2D8F8A]">{stats.enemies || 0}</dd>
          </div>
        </dl>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            onClick={onPlayAgain}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#D9BC8E] px-6 py-3 font-semibold text-[#080A09] transition-colors hover:bg-[#C29E68]"
          >
            <RotateCcw className="size-4" strokeWidth={1.6} /> {t('playAgain')}
          </button>
          <button
            onClick={onShowCollection}
            className="rounded-xl border border-white/[0.12] px-6 py-3 text-sm font-medium text-[#EAE4DA] transition-colors hover:bg-white/[0.06]"
          >
            {t('viewCollection')}
          </button>
        </div>
      </div>
    </div>
  )
}
