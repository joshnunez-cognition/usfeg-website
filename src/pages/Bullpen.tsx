import { useCallback, useEffect, useRef, useState } from 'react'
import { BullpenScene, type SceneReaction } from '../components/bullpen/BullpenScene'
import { CallOverlay, type CallResolution } from '../components/bullpen/CallOverlay'
import { HudBar } from '../components/bullpen/HudBar'
import {
  BellIcon,
  BoltIcon,
  ClockIcon,
  MicIcon,
  PhoneIcon,
  TrophyIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from '../components/bullpen/icons'
import { QueuePanel } from '../components/bullpen/QueuePanel'
import { bullpenAudio } from '../components/bullpen/sound'
import { SummaryScreen } from '../components/bullpen/SummaryScreen'
import { useVoiceRecognition } from '../components/bullpen/useVoiceRecognition'
import '../components/bullpen/bullpen.css'
import {
  FLOW_METER_MAX,
  FLOW_STATE_DURATION_SEC,
  SHIFT_DURATION_SEC,
  getComboMultiplier,
  getPhaseTimerMultiplier,
  getShiftPhase,
  matchTranscriptToOption,
  pickNextProspect,
  type ProspectCall,
  type ResponseOption,
} from '../data/bullpenCalls'

type GameMode = 'title' | 'playing' | 'summary'
type CallState = 'queue' | 'ringing' | 'active' | 'resolving'

interface ScorePopup {
  id: number
  text: string
  tone: 'good' | 'gold' | 'bad'
}

const LS_HIGH_SCORE = 'bullpen_high_score_v1'
const LS_BEST_MEETINGS = 'bullpen_best_meetings_v1'

function readStoredInt(key: string): number {
  try {
    const raw = window.localStorage.getItem(key)
    const parsed = raw ? Number.parseInt(raw, 10) : 0
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
  } catch {
    return 0
  }
}

function writeStoredInt(key: string, value: number) {
  try {
    window.localStorage.setItem(key, String(value))
  } catch {
    // ignore storage errors in private browsing
  }
}

function shuffleOptions(options: ResponseOption[]): ResponseOption[] {
  const copy = [...options]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy
}

function buildInitialQueue(): ProspectCall[] {
  const recent: string[] = []
  const items: ProspectCall[] = []
  for (let i = 0; i < 3; i++) {
    const next = pickNextProspect(1, recent)
    recent.push(next.id)
    items.push(next)
  }
  return items
}

export default function Bullpen() {
  const [mode, setMode] = useState<GameMode>('title')
  const [callState, setCallState] = useState<CallState>('queue')

  // Shift & score state
  const [secondsLeft, setSecondsLeft] = useState<number>(SHIFT_DURATION_SEC)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestCombo, setBestCombo] = useState(1)
  const [flowMeter, setFlowMeter] = useState(0)
  const [flowTimeLeft, setFlowTimeLeft] = useState(0)
  const [meetingsBooked, setMeetingsBooked] = useState(0)
  const [quickDraws, setQuickDraws] = useState(0)
  const [correctAnswers, setCorrectAnswers] = useState(0)
  const [totalAttempts, setTotalAttempts] = useState(0)

  // Persistent high scores
  const [highScore, setHighScore] = useState<number>(() =>
    readStoredInt(LS_HIGH_SCORE),
  )
  const [bestMeetings, setBestMeetings] = useState<number>(() =>
    readStoredInt(LS_BEST_MEETINGS),
  )
  const [isNewHighScore, setIsNewHighScore] = useState(false)

  // Queue & active call state
  const [queue, setQueue] = useState<ProspectCall[]>(() => buildInitialQueue())
  const [stageIndex, setStageIndex] = useState(0)
  const [displayedOptions, setDisplayedOptions] = useState<ResponseOption[]>([])
  const [callTimeLeft, setCallTimeLeft] = useState(10)
  const [callMaxTime, setCallMaxTime] = useState(10)
  const [resolution, setResolution] = useState<CallResolution | null>(null)

  // Audio, voice, and visual juice state
  const [muted, setMuted] = useState(false)
  const [micEnabled, setMicEnabled] = useState(true)
  const [sceneReaction, setSceneReaction] = useState<SceneReaction>('idle')
  const [reactionKey, setReactionKey] = useState(0)
  const [shakeKey, setShakeKey] = useState(0)
  const [popups, setPopups] = useState<ScorePopup[]>([])

  // Refs for timers & preventing stale closures
  const recentIdsRef = useRef<string[]>(queue.map((q) => q.id))
  const transitionTimerRef = useRef<number | null>(null)
  const reactionResetRef = useRef<number | null>(null)
  const popupIdRef = useRef(0)
  const scoreRef = useRef(score)
  const meetingsRef = useRef(meetingsBooked)
  const secondsLeftRef = useRef(secondsLeft)
  const callStateRef = useRef(callState)
  const modeRef = useRef(mode)
  const shiftEndedRef = useRef(false)
  const stageResolvedRef = useRef(false)

  useEffect(() => {
    scoreRef.current = score
    meetingsRef.current = meetingsBooked
    secondsLeftRef.current = secondsLeft
    callStateRef.current = callState
    modeRef.current = mode
  }, [score, meetingsBooked, secondsLeft, callState, mode])

  const currentProspect = queue[0]
  const currentStage = currentProspect?.stages[stageIndex]
  const phase = getShiftPhase(secondsLeft)
  const comboMultiplier = getComboMultiplier(streak)
  const inFlow = flowTimeLeft > 0

  const clearPendingTimers = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current)
      transitionTimerRef.current = null
    }
  }, [])

  const spawnPopup = useCallback(
    (text: string, tone: ScorePopup['tone'] = 'good') => {
      const id = ++popupIdRef.current
      setPopups((prev) => [...prev.slice(-3), { id, text, tone }])
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id))
      }, 1200)
    },
    [],
  )

  const triggerReaction = useCallback(
    (next: SceneReaction, durationMs = 1100) => {
      if (reactionResetRef.current !== null) {
        window.clearTimeout(reactionResetRef.current)
      }
      setSceneReaction(next)
      setReactionKey((k) => k + 1)
      reactionResetRef.current = window.setTimeout(() => {
        setSceneReaction('idle')
      }, durationMs)
    },
    [],
  )

  const finishShift = useCallback(() => {
    if (shiftEndedRef.current) return
    shiftEndedRef.current = true
    clearPendingTimers()
    bullpenAudio.playShiftEnd()

    const finalScore = scoreRef.current
    const finalMeetings = meetingsRef.current
    const prevBestScore = readStoredInt(LS_HIGH_SCORE)
    const prevBestMeetings = readStoredInt(LS_BEST_MEETINGS)

    if (finalScore > prevBestScore) {
      writeStoredInt(LS_HIGH_SCORE, finalScore)
      setHighScore(finalScore)
      setIsNewHighScore(true)
    } else {
      setIsNewHighScore(false)
    }

    if (finalMeetings > prevBestMeetings) {
      writeStoredInt(LS_BEST_MEETINGS, finalMeetings)
      setBestMeetings(finalMeetings)
    }

    setMode('summary')
    setCallState('queue')
  }, [clearPendingTimers])

  const advanceQueue = useCallback(() => {
    const currentPhase = getShiftPhase(secondsLeftRef.current)
    setQueue((prev) => {
      const rest = prev.slice(1)
      const next = pickNextProspect(currentPhase, recentIdsRef.current)
      recentIdsRef.current = [...recentIdsRef.current.slice(-5), next.id]
      return [...rest, next]
    })
    setStageIndex(0)
    setResolution(null)
    setCallState('queue')
  }, [])

  const startStage = useCallback(
    (prospect: ProspectCall, idx: number) => {
      const stage = prospect.stages[idx]
      if (!stage) {
        advanceQueue()
        return
      }
      const mult = getPhaseTimerMultiplier(getShiftPhase(secondsLeftRef.current))
      const duration = Math.max(4.5, Number((stage.baseTimerSec * mult).toFixed(1)))
      stageResolvedRef.current = false
      setStageIndex(idx)
      setDisplayedOptions(shuffleOptions(stage.options))
      setCallMaxTime(duration)
      setCallTimeLeft(duration)
      setResolution(null)
      setCallState('active')
    },
    [advanceQueue],
  )

  const handleDial = useCallback(() => {
    if (modeRef.current !== 'playing' || callStateRef.current !== 'queue') return
    if (!currentProspect) return
    clearPendingTimers()
    bullpenAudio.playDial()
    setStageIndex(0)
    setResolution(null)
    setCallState('ringing')

    transitionTimerRef.current = window.setTimeout(() => {
      if (modeRef.current === 'playing') {
        startStage(currentProspect, 0)
      }
    }, 380)
  }, [clearPendingTimers, currentProspect, startStage])

  const startShift = useCallback(() => {
    clearPendingTimers()
    shiftEndedRef.current = false
    stageResolvedRef.current = false
    const freshQueue = buildInitialQueue()
    recentIdsRef.current = freshQueue.map((q) => q.id)
    setQueue(freshQueue)
    setSecondsLeft(SHIFT_DURATION_SEC)
    setScore(0)
    setStreak(0)
    setBestCombo(1)
    setFlowMeter(0)
    setFlowTimeLeft(0)
    setMeetingsBooked(0)
    setQuickDraws(0)
    setCorrectAnswers(0)
    setTotalAttempts(0)
    setIsNewHighScore(false)
    setStageIndex(0)
    setResolution(null)
    setSceneReaction('idle')
    setCallState('queue')
    setMode('playing')
    bullpenAudio.playDial()
  }, [clearPendingTimers])

  const resolveOption = useCallback(
    (option: ResponseOption | null, timedOut = false) => {
      if (
        stageResolvedRef.current ||
        callStateRef.current !== 'active' ||
        !currentProspect ||
        !currentStage
      ) {
        return
      }
      stageResolvedRef.current = true
      clearPendingTimers()
      setCallState('resolving')
      setTotalAttempts((n) => n + 1)

      if (!timedOut && option && option.isCorrect) {
        const nextStreak = streak + 1
        const nextMult = getComboMultiplier(nextStreak)
        const isLastStage = stageIndex >= currentProspect.stages.length - 1
        const isQuickDraw = callMaxTime > 0 && callTimeLeft / callMaxTime >= 0.55
        const flowMultiplier = flowTimeLeft > 0 ? 2 : 1

        const basePoints =
          200 +
          (isQuickDraw ? 150 : 0) +
          (isLastStage ? currentProspect.bookedBonus : 0)
        const earned = basePoints * nextMult * flowMultiplier

        setStreak(nextStreak)
        setBestCombo((prev) => Math.max(prev, nextMult))
        setCorrectAnswers((n) => n + 1)
        if (isQuickDraw) setQuickDraws((n) => n + 1)
        setScore((prev) => prev + earned)

        // Update Flow State meter
        if (flowTimeLeft <= 0) {
          const nextMeter = flowMeter + 1
          if (nextMeter >= FLOW_METER_MAX) {
            setFlowMeter(0)
            setFlowTimeLeft(FLOW_STATE_DURATION_SEC)
            bullpenAudio.playFlowState()
            spawnPopup('FLOW STATE 2X!', 'gold')
          } else {
            setFlowMeter(nextMeter)
          }
        }

        if (isLastStage) {
          setMeetingsBooked((n) => n + 1)
          bullpenAudio.playGong()
          triggerReaction('gong', 1400)
          spawnPopup(`+${earned.toLocaleString()} GONG! BOOKED!`, 'gold')
        } else {
          if (isQuickDraw) bullpenAudio.playQuickDraw()
          else bullpenAudio.playCorrect(nextStreak)
          triggerReaction('streak', 900)
          spawnPopup(
            `+${earned.toLocaleString()}${isQuickDraw ? ' QUICK DRAW' : ''}`,
            'good',
          )
        }

        setResolution({
          outcome: 'correct',
          selectedOptionId: option.id,
          reactionText: option.reaction,
          booked: isLastStage,
          quickDraw: isQuickDraw,
        })

        transitionTimerRef.current = window.setTimeout(() => {
          if (modeRef.current !== 'playing') return
          if (isLastStage) {
            advanceQueue()
          } else {
            startStage(currentProspect, stageIndex + 1)
          }
        }, 950)
      } else {
        // Wrong answer or timeout -> hang-up
        setStreak(0)
        if (flowTimeLeft <= 0) setFlowMeter(0)
        bullpenAudio.playHangup()
        setShakeKey((k) => k + 1)
        triggerReaction('hangup', 700)
        spawnPopup(timedOut ? 'TIMEOUT · HANG-UP!' : 'HANG-UP! x1', 'bad')

        setResolution({
          outcome: timedOut ? 'timeout' : 'wrong',
          selectedOptionId: option?.id,
          reactionText: timedOut
            ? '"Hello? You still there? Moving on." *CLICK*'
            : (option?.reaction ?? '"Not interested." *CLICK*'),
          booked: false,
          quickDraw: false,
        })

        transitionTimerRef.current = window.setTimeout(() => {
          if (modeRef.current === 'playing') {
            advanceQueue()
          }
        }, 1000)
      }
    },
    [
      advanceQueue,
      callMaxTime,
      callTimeLeft,
      clearPendingTimers,
      currentProspect,
      currentStage,
      flowMeter,
      flowTimeLeft,
      spawnPopup,
      stageIndex,
      startStage,
      streak,
      triggerReaction,
    ],
  )

  // Voice Recognition Hook
  const handleTranscript = useCallback(
    (text: string) => {
      if (modeRef.current !== 'playing') return

      if (callStateRef.current === 'queue') {
        if (/\b(dial|call|ring|next)\b/i.test(text)) {
          handleDial()
        }
        return
      }

      if (callStateRef.current === 'active') {
        const matched = matchTranscriptToOption(text, displayedOptions)
        if (matched) {
          resolveOption(matched, false)
        }
      }
    },
    [displayedOptions, handleDial, resolveOption],
  )

  const { status: micStatus, interimText, resetTranscript } = useVoiceRecognition({
    enabled: micEnabled,
    active:
      mode === 'playing' && (callState === 'active' || callState === 'queue'),
    onTranscript: handleTranscript,
  })

  // Clear transcript whenever call state or stage changes
  useEffect(() => {
    resetTranscript()
  }, [callState, stageIndex, currentProspect?.id, resetTranscript])

  // Shift countdown & Flow State countdown (100ms tick, wall-clock drift-free)
  const finishShiftRef = useRef(finishShift)
  const resolveOptionRef = useRef(resolveOption)
  useEffect(() => {
    finishShiftRef.current = finishShift
    resolveOptionRef.current = resolveOption
  }, [finishShift, resolveOption])

  useEffect(() => {
    if (mode !== 'playing') return
    let lastTick = performance.now()
    let remaining = SHIFT_DURATION_SEC
    const id = window.setInterval(() => {
      const now = performance.now()
      const dt = (now - lastTick) / 1000
      lastTick = now
      remaining = Math.max(0, remaining - dt)
      setSecondsLeft(Number(remaining.toFixed(1)))
      setFlowTimeLeft((prev) =>
        prev > 0 ? Math.max(0, Number((prev - dt).toFixed(1))) : 0,
      )
      if (remaining <= 0) {
        window.clearInterval(id)
        finishShiftRef.current()
      }
    }, 100)
    return () => window.clearInterval(id)
  }, [mode])

  // Active call countdown (50ms tick, wall-clock drift-free)
  useEffect(() => {
    if (mode !== 'playing' || callState !== 'active') return
    let lastTick = performance.now()
    let remaining = callMaxTime
    const id = window.setInterval(() => {
      const now = performance.now()
      const dt = (now - lastTick) / 1000
      lastTick = now
      remaining = Math.max(0, remaining - dt)
      setCallTimeLeft(Number(remaining.toFixed(2)))
      if (remaining <= 0) {
        window.clearInterval(id)
        resolveOptionRef.current(null, true)
      }
    }, 50)
    return () => window.clearInterval(id)
  }, [mode, callState, callMaxTime, stageIndex])

  // Keyboard shortcuts for desktop playability
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (mode === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        startShift()
        return
      }
      if (mode !== 'playing') return
      if (callState === 'queue' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        handleDial()
        return
      }
      if (callState === 'active') {
        const idx = Number.parseInt(e.key, 10) - 1
        if (idx >= 0 && idx < displayedOptions.length) {
          e.preventDefault()
          resolveOption(displayedOptions[idx], false)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mode, callState, displayedOptions, handleDial, resolveOption, startShift])

  // Cleanup pending timers on unmount
  useEffect(() => {
    return () => {
      clearPendingTimers()
      if (reactionResetRef.current !== null) {
        window.clearTimeout(reactionResetRef.current)
      }
    }
  }, [clearPendingTimers])

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev
      bullpenAudio.setMuted(next)
      return next
    })
  }

  const handleToggleMic = () => {
    setMicEnabled((prev) => !prev)
  }

  return (
    <div className="fixed inset-0 flex h-dvh w-full justify-center overflow-hidden bg-slate-950 text-white">
      {/* Portrait mobile-first arcade cabinet container */}
      <div
        key={shakeKey}
        className={`relative flex h-dvh w-full max-w-md flex-col overflow-hidden bg-[#070d1d] shadow-[0_0_60px_rgba(0,0,0,0.9)] sm:border-x sm:border-slate-800 ${
          shakeKey > 0 ? 'bullpen-shake' : ''
        }`}
      >
        {/* Top-down animated bullpen backdrop */}
        <BullpenScene
          reaction={sceneReaction}
          reactionKey={reactionKey}
          onCall={
            mode === 'playing' &&
            (callState === 'ringing' || callState === 'active')
          }
          flowState={inFlow}
          streak={streak}
        />

        {/* Floating Score Popups */}
        <div className="pointer-events-none absolute inset-x-0 top-28 z-40 flex justify-center">
          {popups.map((p) => (
            <div
              key={p.id}
              className={`bullpen-pop absolute left-1/2 whitespace-nowrap rounded-full px-3 py-1 text-xs font-black tracking-wide shadow-xl ${
                p.tone === 'gold'
                  ? 'bg-amber-400 text-slate-950'
                  : p.tone === 'bad'
                    ? 'bg-rose-500 text-white'
                    : 'bg-emerald-400 text-slate-950'
              }`}
            >
              {p.text}
            </div>
          ))}
        </div>

        {/* TITLE SCREEN — centered between top gong and bottom player desk */}
        {mode === 'title' && (
          <div className="relative z-30 flex flex-1 flex-col items-center justify-center gap-4 px-5 pb-28 pt-24">
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-950/85 px-3 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-cyan-300 backdrop-blur-sm">
                SDR COLD-CALL ARCADE
              </span>
              <h1 className="mt-2 text-4xl font-black tracking-tight text-white drop-shadow-[0_4px_20px_rgba(34,211,238,0.35)]">
                THE BULLPEN
              </h1>
              <p className="mx-auto mt-1.5 max-w-xs text-xs font-medium text-slate-300">
                Pitch <span className="font-bold text-cyan-300">Devin</span> on the
                phones. Handle objections fast, stack combos, and ring the gong.
              </p>
            </div>

            <div className="w-full rounded-3xl border border-slate-700/80 bg-slate-950/90 p-4 shadow-2xl backdrop-blur-md">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="flex flex-col items-center rounded-xl bg-slate-900/90 p-2 ring-1 ring-slate-800">
                  <ClockIcon className="h-4 w-4 text-cyan-300" />
                  <div className="mt-1 text-[11px] font-bold text-white">
                    3:00 Shift
                  </div>
                  <div className="text-[10px] text-slate-400">Escalating pace</div>
                </div>
                <div className="flex flex-col items-center rounded-xl bg-slate-900/90 p-2 ring-1 ring-slate-800">
                  <MicIcon className="h-4 w-4 text-emerald-300" />
                  <div className="mt-1 text-[11px] font-bold text-white">
                    Voice + Tap
                  </div>
                  <div className="text-[10px] text-slate-400">Speak cues aloud</div>
                </div>
                <div className="flex flex-col items-center rounded-xl bg-slate-900/90 p-2 ring-1 ring-slate-800">
                  <BoltIcon className="h-4 w-4 text-amber-300" />
                  <div className="mt-1 text-[11px] font-bold text-white">
                    Flow State
                  </div>
                  <div className="text-[10px] text-slate-400">5x combo · 2x pts</div>
                </div>
              </div>

              {highScore > 0 && (
                <div className="mt-2.5 flex items-center justify-center gap-3 rounded-xl bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-slate-300 ring-1 ring-amber-500/20">
                  <span className="inline-flex items-center gap-1">
                    <TrophyIcon className="h-3.5 w-3.5 text-amber-300" />
                    Best:{' '}
                    <span className="font-mono font-bold text-amber-300">
                      {highScore.toLocaleString()}
                    </span>
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <BellIcon className="h-3.5 w-3.5 text-emerald-300" />
                    Meetings:{' '}
                    <span className="font-mono font-bold text-emerald-300">
                      {bestMeetings}
                    </span>
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={startShift}
                className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 via-emerald-500 to-cyan-400 py-3.5 text-base font-black tracking-wider text-slate-950 shadow-[0_0_28px_rgba(16,185,129,0.5)] transition active:scale-[0.98] hover:brightness-110"
              >
                <PhoneIcon className="h-5 w-5" />
                <span>START SHIFT</span>
              </button>

              <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                <button
                  type="button"
                  onClick={handleToggleMic}
                  className="inline-flex items-center gap-1 font-semibold hover:text-white"
                >
                  <MicIcon className="h-3.5 w-3.5" />
                  {micStatus === 'unsupported'
                    ? 'Mic unsupported (Tap)'
                    : micEnabled
                      ? 'Voice input: ON'
                      : 'Voice input: OFF (Tap)'}
                </button>
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="inline-flex items-center gap-1 font-semibold hover:text-white"
                >
                  {muted ? (
                    <VolumeOffIcon className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeOnIcon className="h-3.5 w-3.5" />
                  )}
                  {muted ? 'Sound: OFF' : 'Sound: ON'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PLAYING MODE */}
        {mode === 'playing' && (
          <>
            <HudBar
              secondsLeft={secondsLeft}
              phase={phase}
              score={score}
              comboMultiplier={comboMultiplier}
              streak={streak}
              flowMeter={flowMeter}
              flowTimeLeft={flowTimeLeft}
              meetingsBooked={meetingsBooked}
              muted={muted}
              onToggleMute={handleToggleMute}
              micEnabled={micEnabled}
              micStatus={micStatus}
              onToggleMic={handleToggleMic}
            />

            {/* Flexible middle area lets the top-down bullpen shine through, pinning cards toward thumb reach */}
            <div className="relative z-20 flex flex-1 flex-col justify-end overflow-y-auto pt-3">
              {callState === 'queue' && currentProspect && (
                <QueuePanel
                  current={currentProspect}
                  upNext={queue.slice(1)}
                  onDial={handleDial}
                  flowState={inFlow}
                />
              )}

              {(callState === 'ringing' ||
                callState === 'active' ||
                callState === 'resolving') &&
                currentProspect &&
                currentStage && (
                  <CallOverlay
                    prospect={currentProspect}
                    stage={currentStage}
                    stageIndex={stageIndex}
                    totalStages={currentProspect.stages.length}
                    options={displayedOptions}
                    ringing={callState === 'ringing'}
                    timeLeft={callTimeLeft}
                    maxTime={callMaxTime}
                    resolution={resolution}
                    micEnabled={micEnabled}
                    micStatus={micStatus}
                    interimText={interimText}
                    flowState={inFlow}
                    onSelectOption={(opt) => resolveOption(opt, false)}
                  />
                )}
            </div>
          </>
        )}

        {/* END OF SHIFT SUMMARY */}
        {mode === 'summary' && (
          <SummaryScreen
            score={score}
            highScore={highScore}
            isNewHighScore={isNewHighScore}
            meetingsBooked={meetingsBooked}
            bestMeetings={bestMeetings}
            bestCombo={bestCombo}
            quickDraws={quickDraws}
            correctAnswers={correctAnswers}
            totalAttempts={totalAttempts}
            onRestart={startShift}
          />
        )}
      </div>
    </div>
  )
}
