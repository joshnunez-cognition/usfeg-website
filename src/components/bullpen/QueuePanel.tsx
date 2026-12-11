import type { CallArchetype, ProspectCall, ProspectMood } from '../../data/bullpenCalls'
import { BoltIcon, PhoneIcon } from './icons'

interface QueuePanelProps {
  current: ProspectCall
  upNext: ProspectCall[]
  onDial: () => void
  flowState: boolean
}

const MOOD_STYLES: Record<ProspectMood, { label: string; cls: string }> = {
  curious: {
    label: 'Curious',
    cls: 'bg-emerald-500/20 text-emerald-300 ring-emerald-500/40',
  },
  rushed: {
    label: 'Rushed',
    cls: 'bg-amber-500/20 text-amber-300 ring-amber-500/40',
  },
  skeptical: {
    label: 'Skeptical',
    cls: 'bg-sky-500/20 text-sky-300 ring-sky-500/40',
  },
  guarded: {
    label: 'Guarded',
    cls: 'bg-violet-500/20 text-violet-300 ring-violet-500/40',
  },
  hostile: {
    label: 'Hostile',
    cls: 'bg-rose-500/20 text-rose-300 ring-rose-500/40',
  },
}

const ARCHETYPE_BADGE: Partial<Record<CallArchetype, { label: string; cls: string }>> = {
  gatekeeper: {
    label: 'GATEKEEPER · 2 STAGE',
    cls: 'bg-amber-500/20 text-amber-200 ring-amber-400/50',
  },
  'instant-hangup': {
    label: 'FAST TIMER · BLITZ',
    cls: 'bg-rose-500/25 text-rose-200 ring-rose-400/60',
  },
  'double-objection': {
    label: 'DOUBLE OBJECTION',
    cls: 'bg-fuchsia-500/25 text-fuchsia-200 ring-fuchsia-400/60',
  },
}

export function QueuePanel({
  current,
  upNext,
  onDial,
  flowState,
}: QueuePanelProps) {
  const moodStyle = MOOD_STYLES[current.mood]
  const archBadge = ARCHETYPE_BADGE[current.archetype]

  return (
    <div className="bullpen-slide-up relative z-20 mx-auto flex w-full max-w-md flex-col gap-2.5 px-3 pb-4">
      {/* Main Prospect Card */}
      <div
        className={`rounded-2xl border p-4 shadow-2xl backdrop-blur-md ${
          flowState
            ? 'border-amber-400/70 bg-slate-950/92 shadow-amber-500/15'
            : 'border-slate-700/90 bg-slate-950/92 shadow-black/50'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-black text-slate-950 shadow-inner"
              style={{ backgroundColor: current.avatarColor }}
            >
              {current.initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="text-base font-extrabold leading-tight text-white">
                  {current.name}
                </h2>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${moodStyle.cls}`}
                >
                  {moodStyle.label}
                </span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-slate-300">
                {current.title} ·{' '}
                <span className="font-semibold text-cyan-300">
                  {current.company}
                </span>
              </p>
            </div>
          </div>

          <span className="shrink-0 rounded-md bg-slate-900 px-2 py-1 font-mono text-[11px] font-bold text-amber-300 ring-1 ring-amber-500/30">
            +{current.bookedBonus}
          </span>
        </div>

        {/* Fun stat & archetype row */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-900/90 px-2 py-1 text-[11px] font-medium text-slate-300 ring-1 ring-slate-700/80">
            <BoltIcon className="h-3 w-3 text-amber-300" />
            {current.funStat}
          </span>
          {archBadge && (
            <span
              className={`rounded-md px-2 py-1 text-[10px] font-black tracking-wide ring-1 ${archBadge.cls}`}
            >
              {archBadge.label}
            </span>
          )}
        </div>

        {/* Big Dial Button */}
        <button
          type="button"
          onClick={onDial}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 via-emerald-500 to-cyan-400 py-3.5 text-base font-black tracking-wider text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.45)] transition active:scale-[0.98] hover:brightness-110"
        >
          <PhoneIcon className="h-5 w-5" />
          <span>DIAL {current.name.split(' ')[0].toUpperCase()}</span>
        </button>
      </div>

      {/* Upcoming Queue Preview */}
      {upNext.length > 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-slate-800/90 bg-slate-950/80 px-3 py-2 backdrop-blur-sm">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
            Queue
          </span>
          <div className="flex flex-1 items-center gap-2 overflow-hidden">
            {upNext.slice(0, 2).map((p) => (
              <div
                key={p.id}
                className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg bg-slate-900/90 px-2 py-1 ring-1 ring-slate-800"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: p.avatarColor }}
                />
                <span className="truncate text-[11px] font-semibold text-slate-300">
                  {p.name}
                </span>
                <span className="hidden truncate text-[10px] text-slate-500 sm:inline">
                  · {p.persona}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
