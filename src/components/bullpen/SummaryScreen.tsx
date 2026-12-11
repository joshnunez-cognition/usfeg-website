import { Link } from 'react-router-dom'
import { BellIcon, BoltIcon, PhoneIcon, TrophyIcon } from './icons'

interface SummaryScreenProps {
  score: number
  highScore: number
  isNewHighScore: boolean
  meetingsBooked: number
  bestMeetings: number
  bestCombo: number
  quickDraws: number
  correctAnswers: number
  totalAttempts: number
  onRestart: () => void
}

function getRank(meetings: number, score: number): { title: string; color: string } {
  if (meetings >= 8 || score >= 14000) {
    return { title: "PRESIDENT'S CLUB LEGEND", color: 'text-amber-300' }
  }
  if (meetings >= 5 || score >= 8000) {
    return { title: 'QUOTA CRUSHER', color: 'text-cyan-300' }
  }
  if (meetings >= 3 || score >= 4000) {
    return { title: 'TOP FLOOR DIALER', color: 'text-emerald-300' }
  }
  return { title: 'BULLPEN ROOKIE', color: 'text-slate-300' }
}

export function SummaryScreen({
  score,
  highScore,
  isNewHighScore,
  meetingsBooked,
  bestMeetings,
  bestCombo,
  quickDraws,
  correctAnswers,
  totalAttempts,
  onRestart,
}: SummaryScreenProps) {
  const accuracy =
    totalAttempts > 0 ? Math.round((correctAnswers / totalAttempts) * 100) : 0
  const rank = getRank(meetingsBooked, score)

  return (
    <div className="bullpen-slide-up relative z-30 mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-6">
      <div className="w-full rounded-3xl border border-slate-700/90 bg-slate-950/95 p-5 text-center shadow-2xl backdrop-blur-md">
        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-400">
          Shift Complete
        </p>
        <h2 className={`mt-1 text-xl font-black tracking-tight ${rank.color}`}>
          {rank.title}
        </h2>

        {isNewHighScore && (
          <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-0.5 text-[11px] font-black tracking-wider text-slate-950 shadow-lg">
            <TrophyIcon className="h-3.5 w-3.5" />
            NEW HIGH SCORE!
          </div>
        )}

        <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/90 py-4">
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Final Score
          </div>
          <div className="mt-1 font-mono text-4xl font-black tabular-nums text-white">
            {score.toLocaleString()}
          </div>
          <div className="mt-1 text-xs font-semibold text-slate-400">
            All-Time Best:{' '}
            <span className="font-mono text-amber-300">
              {highScore.toLocaleString()}
            </span>{' '}
            · Best Meetings:{' '}
            <span className="font-mono text-emerald-300">{bestMeetings}</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Meetings Booked
            </div>
            <div className="mt-0.5 flex items-center justify-center gap-1.5 font-mono text-2xl font-black text-amber-300">
              <BellIcon className="h-5 w-5" />
              {meetingsBooked}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Best Combo
            </div>
            <div className="mt-0.5 font-mono text-2xl font-black text-cyan-300">
              x{bestCombo}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Quick Draws
            </div>
            <div className="mt-0.5 flex items-center justify-center gap-1 font-mono text-xl font-black text-emerald-300">
              <BoltIcon className="h-4 w-4" />
              {quickDraws}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Accuracy
            </div>
            <div className="mt-0.5 font-mono text-xl font-black text-white">
              {accuracy}%
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onRestart}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 via-emerald-500 to-cyan-400 py-3.5 text-base font-black tracking-wider text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.45)] transition active:scale-[0.98] hover:brightness-110"
        >
          <PhoneIcon className="h-5 w-5" />
          <span>DIAL AGAIN</span>
        </button>

        <Link
          to="/"
          className="mt-3 inline-block text-xs font-semibold text-slate-500 transition hover:text-slate-300"
        >
          ← Back to site
        </Link>
      </div>
    </div>
  )
}
