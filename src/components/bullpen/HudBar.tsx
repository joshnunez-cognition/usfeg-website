import { FLOW_METER_MAX, getPhaseLabel, type ShiftPhase } from '../../data/bullpenCalls'
import { BellIcon, VolumeOffIcon, VolumeOnIcon } from './icons'
import type { MicStatus } from './useVoiceRecognition'

interface HudBarProps {
  secondsLeft: number
  phase: ShiftPhase
  score: number
  comboMultiplier: number
  streak: number
  flowMeter: number
  flowTimeLeft: number
  meetingsBooked: number
  muted: boolean
  onToggleMute: () => void
  micEnabled: boolean
  micStatus: MicStatus
  onToggleMic: () => void
}

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.ceil(totalSeconds))
  const m = Math.floor(clamped / 60)
  const s = clamped % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function HudBar({
  secondsLeft,
  phase,
  score,
  comboMultiplier,
  streak,
  flowMeter,
  flowTimeLeft,
  meetingsBooked,
  muted,
  onToggleMute,
  micEnabled,
  micStatus,
  onToggleMic,
}: HudBarProps) {
  const inFlow = flowTimeLeft > 0
  const lowTime = secondsLeft <= 30
  const meterPct = inFlow
    ? Math.min(100, (flowTimeLeft / 10) * 100)
    : Math.min(100, (flowMeter / FLOW_METER_MAX) * 100)

  const micLabel =
    micStatus === 'unsupported'
      ? 'No Mic'
      : micStatus === 'denied'
        ? 'Mic Blocked'
        : micEnabled
          ? 'Voice On'
          : 'Voice Off'

  return (
    <header className="relative z-30 flex flex-col gap-1.5 border-b border-slate-800/90 bg-slate-950/90 px-3 py-2 backdrop-blur-md">
      {/* Row 1: Clock, Score, Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className={`rounded-md border px-2 py-0.5 font-mono text-sm font-black tabular-nums ${
              lowTime
                ? 'animate-pulse border-rose-500/80 bg-rose-950/80 text-rose-300'
                : 'border-slate-700 bg-slate-900 text-white'
            }`}
          >
            {formatClock(secondsLeft)}
          </div>
          <span
            className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider ${
              phase === 3
                ? 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40'
                : phase === 2
                  ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                  : 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/40'
            }`}
          >
            {getPhaseLabel(phase)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-right">
            <div className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Score
            </div>
            <div className="font-mono text-base leading-none font-black tabular-nums text-white">
              {score.toLocaleString()}
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleMic}
            disabled={micStatus === 'unsupported'}
            title={micLabel}
            className={`flex h-7 items-center gap-1 rounded-md border px-2 text-[10px] font-bold transition ${
              micStatus === 'unsupported' || micStatus === 'denied'
                ? 'border-slate-700 bg-slate-900 text-slate-500'
                : micEnabled
                  ? 'border-emerald-500/60 bg-emerald-950/70 text-emerald-300'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                micStatus === 'listening'
                  ? 'animate-ping bg-emerald-400'
                  : micEnabled && micStatus !== 'unsupported' && micStatus !== 'denied'
                    ? 'bg-emerald-400'
                    : 'bg-slate-500'
              }`}
            />
            {micEnabled && micStatus !== 'unsupported' && micStatus !== 'denied'
              ? 'MIC'
              : 'TAP'}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-slate-500"
          >
            {muted ? (
              <VolumeOffIcon className="h-3.5 w-3.5" />
            ) : (
              <VolumeOnIcon className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Row 2: Meetings, Combo Multiplier, Flow Meter */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 rounded bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-amber-300 ring-1 ring-amber-500/30">
          <BellIcon className="h-3 w-3" />
          <span className="font-mono tabular-nums">{meetingsBooked}</span>
        </div>

        <div
          className={`flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-black transition-all ${
            comboMultiplier >= 5
              ? 'bg-fuchsia-500/25 text-fuchsia-200 ring-1 ring-fuchsia-400/60'
              : comboMultiplier >= 3
                ? 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400/60'
                : comboMultiplier >= 2
                  ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400/60'
                  : 'bg-slate-900 text-slate-400 ring-1 ring-slate-700'
          }`}
        >
          <span>x{comboMultiplier}</span>
          {streak > 0 && (
            <span className="text-[10px] font-semibold opacity-80">
              ({streak})
            </span>
          )}
        </div>

        {/* Flow State Meter */}
        <div className="flex flex-1 items-center gap-1.5">
          <span
            className={`text-[10px] font-black tracking-wider ${
              inFlow ? 'animate-pulse text-amber-300' : 'text-slate-400'
            }`}
          >
            {inFlow ? `FLOW 2X · ${Math.ceil(flowTimeLeft)}s` : 'FLOW'}
          </span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800 ring-1 ring-slate-700/80">
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                inFlow
                  ? 'bg-gradient-to-r from-amber-300 via-yellow-400 to-cyan-300 shadow-[0_0_10px_rgba(250,204,21,0.8)]'
                  : 'bg-gradient-to-r from-cyan-500 to-emerald-400'
              }`}
              style={{ width: `${meterPct}%` }}
            />
          </div>
        </div>
      </div>
    </header>
  )
}
