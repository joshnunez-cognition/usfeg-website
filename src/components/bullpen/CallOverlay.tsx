import type {
  ObjectionStage,
  ProspectCall,
  ResponseOption,
} from '../../data/bullpenCalls'
import { BoltIcon, PhoneIcon } from './icons'
import type { MicStatus } from './useVoiceRecognition'

export interface CallResolution {
  outcome: 'correct' | 'wrong' | 'timeout'
  selectedOptionId?: string
  reactionText: string
  booked: boolean
  quickDraw: boolean
}

interface CallOverlayProps {
  prospect: ProspectCall
  stage: ObjectionStage
  stageIndex: number
  totalStages: number
  options: ResponseOption[]
  ringing: boolean
  timeLeft: number
  maxTime: number
  resolution: CallResolution | null
  micEnabled: boolean
  micStatus: MicStatus
  interimText: string
  flowState: boolean
  onSelectOption: (option: ResponseOption) => void
}

export function CallOverlay({
  prospect,
  stage,
  stageIndex,
  totalStages,
  options,
  ringing,
  timeLeft,
  maxTime,
  resolution,
  micEnabled,
  micStatus,
  interimText,
  flowState,
  onSelectOption,
}: CallOverlayProps) {
  const pct = maxTime > 0 ? Math.max(0, Math.min(100, (timeLeft / maxTime) * 100)) : 0
  const timerColor =
    pct > 50
      ? 'from-emerald-400 to-cyan-400'
      : pct > 25
        ? 'from-amber-400 to-orange-400'
        : 'from-rose-500 to-red-500'

  return (
    <div className="bullpen-slide-up relative z-20 mx-auto flex w-full max-w-md flex-col px-3 pb-3">
      <div
        className={`flex flex-col rounded-2xl border p-3.5 shadow-2xl backdrop-blur-md ${
          flowState
            ? 'border-amber-400/80 bg-slate-950/94 shadow-amber-500/20'
            : 'border-cyan-500/40 bg-slate-950/94 shadow-black/60'
        }`}
      >
        {/* Call Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-black text-slate-950"
              style={{ backgroundColor: prospect.avatarColor }}
            >
              {prospect.initials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-extrabold text-white">
                  {stage.speaker}
                </span>
                {stage.stageLabel && (
                  <span className="shrink-0 rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-black tracking-wider text-amber-300 ring-1 ring-amber-400/40">
                    {stage.stageLabel}
                  </span>
                )}
              </div>
              <p className="truncate text-[11px] text-slate-400">
                {prospect.company} · {prospect.persona}
                {totalStages > 1 ? ` · Step ${stageIndex + 1}/${totalStages}` : ''}
              </p>
            </div>
          </div>

          <div
            className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-xs font-black tabular-nums ${
              ringing
                ? 'bg-emerald-500/20 text-emerald-300'
                : pct <= 25
                  ? 'animate-pulse bg-rose-500/25 text-rose-300'
                  : 'bg-slate-900 text-cyan-300'
            }`}
          >
            {ringing ? 'RINGING' : `${timeLeft.toFixed(1)}s`}
          </div>
        </div>

        {/* Shrinking Call Timer Bar */}
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full bg-gradient-to-r transition-[width] duration-75 ${timerColor}`}
            style={{ width: ringing ? '100%' : `${pct}%` }}
          />
        </div>

        {/* Ringing state */}
        {ringing ? (
          <div className="my-5 flex flex-col items-center gap-2 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300 ring-2 ring-emerald-400/60">
              <PhoneIcon className="h-6 w-6" />
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">
              Connecting...
            </p>
            <p className="text-sm italic text-slate-300">"{prospect.pickupLine}"</p>
          </div>
        ) : (
          <>
            {/* Prospect Objection Bubble */}
            <div className="mt-3 rounded-xl border border-slate-700/80 bg-slate-900/95 px-3 py-2.5">
              {stageIndex === 0 && (
                <p className="mb-1 text-[11px] italic text-slate-400">
                  {prospect.pickupLine}
                </p>
              )}
              <p className="text-[13px] leading-snug font-bold text-white">
                {stage.objection}
              </p>
            </div>

            {/* Resolution feedback OR Voice status bar */}
            {resolution ? (
              <div
                className={`mt-2.5 rounded-xl border px-3 py-2 text-xs font-bold ${
                  resolution.outcome === 'correct'
                    ? 'border-emerald-400/60 bg-emerald-950/75 text-emerald-200'
                    : 'border-rose-500/60 bg-rose-950/75 text-rose-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="uppercase tracking-wider">
                    {resolution.booked
                      ? 'GONG! MEETING BOOKED!'
                      : resolution.outcome === 'correct'
                        ? 'OBJECTION HANDLED!'
                        : resolution.outcome === 'timeout'
                          ? 'TIMED OUT — HANG-UP!'
                          : 'PROSPECT HUNG UP!'}
                  </span>
                  {resolution.quickDraw && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                      <BoltIcon className="h-3 w-3" />
                      QUICK DRAW
                    </span>
                  )}
                </div>
                <p className="mt-1 font-medium opacity-95">
                  {resolution.reactionText}
                </p>
              </div>
            ) : (
              <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-slate-900/80 px-2.5 py-1.5 text-[11px] ring-1 ring-slate-800">
                {micEnabled && micStatus === 'listening' ? (
                  <>
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400" />
                      <span className="truncate text-emerald-300">
                        {interimText
                          ? `"${interimText}"`
                          : 'Speak highlighted cue aloud — or tap'}
                      </span>
                    </div>
                  </>
                ) : (
                  <span className="text-slate-400">
                    {micStatus === 'denied'
                      ? 'Mic blocked — tap a response to answer'
                      : micStatus === 'unsupported'
                        ? 'Voice unavailable — tap a response'
                        : 'Tap a response (or enable Mic above)'}
                  </span>
                )}
              </div>
            )}

            {/* Response Options */}
            <div className="mt-2.5 flex flex-col gap-2">
              {options.map((opt, idx) => {
                const isSelected = resolution?.selectedOptionId === opt.id
                const showCorrect = resolution && opt.isCorrect
                const showWrong = isSelected && !opt.isCorrect

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={resolution !== null}
                    onClick={() => onSelectOption(opt)}
                    className={`group flex w-full flex-col gap-1 rounded-xl border px-3 py-2.5 text-left transition active:scale-[0.99] ${
                      showCorrect
                        ? 'border-emerald-400 bg-emerald-950/75 text-emerald-100'
                        : showWrong
                          ? 'border-rose-500 bg-rose-950/75 text-rose-100'
                          : resolution
                            ? 'border-slate-800 bg-slate-900/50 text-slate-500 opacity-60'
                            : 'border-slate-700/90 bg-slate-900/90 text-slate-100 hover:border-cyan-400/80 hover:bg-slate-800/95'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="flex h-4 w-4 items-center justify-center rounded bg-slate-800 font-mono text-[10px] font-black text-cyan-300 ring-1 ring-slate-700">
                          {idx + 1}
                        </span>
                        <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-cyan-300">
                          Say: &ldquo;{opt.cue}&rdquo;
                        </span>
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 group-hover:text-cyan-300">
                        TAP
                      </span>
                    </div>
                    <p className="text-xs leading-snug font-medium">
                      {opt.label}
                    </p>
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
