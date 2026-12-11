import { memo } from 'react'

export type SceneReaction = 'idle' | 'streak' | 'gong' | 'hangup'

interface BullpenSceneProps {
  reaction: SceneReaction
  reactionKey: number
  onCall: boolean
  flowState: boolean
  streak: number
}

interface DeskConfig {
  id: number
  row: number
  col: number
  isPlayer: boolean
  shirtColor: string
  hairColor: string
  screenTint: string
  idleDelay: string
  cheerText: string
}

const SHIRT_COLORS = [
  '#38bdf8',
  '#818cf8',
  '#34d399',
  '#fbbf24',
  '#f472b6',
  '#fb923c',
  '#2dd4bf',
  '#a78bfa',
  '#60a5fa',
]

const HAIR_COLORS = ['#1e293b', '#451a03', '#78350f', '#0f172a', '#92400e', '#334155']

const SCREEN_TINTS = [
  'rgba(56, 189, 248, 0.55)',
  'rgba(52, 211, 153, 0.5)',
  'rgba(129, 140, 248, 0.5)',
  'rgba(251, 191, 36, 0.45)',
]

const CHEER_TEXTS = ['NICE!', 'LFG!', 'HOT!', 'BOOM!', 'YES!', 'GONG!', 'SHIP IT']

// 3 columns x 6 rows deep = 18 desks; center-bottom (row 5, col 1) is the player's desk
const DESKS: DeskConfig[] = Array.from({ length: 18 }, (_, i) => {
  const row = Math.floor(i / 3)
  const col = i % 3
  const isPlayer = row === 5 && col === 1
  return {
    id: i,
    row,
    col,
    isPlayer,
    shirtColor: SHIRT_COLORS[i % SHIRT_COLORS.length],
    hairColor: HAIR_COLORS[(i * 7) % HAIR_COLORS.length],
    screenTint: SCREEN_TINTS[i % SCREEN_TINTS.length],
    idleDelay: `${(i % 6) * 0.35}s`,
    cheerText: CHEER_TEXTS[i % CHEER_TEXTS.length],
  }
})

export const BullpenScene = memo(function BullpenScene({
  reaction,
  reactionKey,
  onCall,
  flowState,
  streak,
}: BullpenSceneProps) {
  const isGong = reaction === 'gong'
  const isStreak = reaction === 'streak'
  const isHangup = reaction === 'hangup'

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Office floor grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: '#070d1d',
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.06) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Ambient radial lighting */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: flowState
            ? 'radial-gradient(circle at 50% 82%, rgba(250,204,21,0.22), transparent 55%), radial-gradient(circle at 50% 15%, rgba(34,211,238,0.2), transparent 50%)'
            : 'radial-gradient(circle at 50% 84%, rgba(34,211,238,0.16), transparent 52%), radial-gradient(circle at 50% 12%, rgba(251,191,36,0.08), transparent 45%)',
        }}
      />

      {/* Top Sales Gong Station */}
      <div className="relative z-10 flex flex-col items-center pt-14">
        <div className="relative flex items-center justify-center">
          {/* Gong shockwave flash */}
          {isGong && (
            <div
              key={`flash-${reactionKey}`}
              className="bullpen-gong-flash absolute h-20 w-20 rounded-full border-4 border-amber-300 bg-amber-400/25"
            />
          )}
          {/* Gong stand frame */}
          <div className="flex flex-col items-center">
            <div className="h-1.5 w-16 rounded-full bg-slate-600 shadow" />
            <div className="flex w-14 justify-between px-1">
              <div className="h-2 w-1 bg-slate-500" />
              <div className="h-2 w-1 bg-slate-500" />
            </div>
            <div
              key={`gong-${isGong ? reactionKey : 'rest'}`}
              className={`-mt-1 flex h-10 w-10 items-center justify-center rounded-full border-2 border-amber-300 bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-700 shadow-[0_0_16px_rgba(251,191,36,0.45)] ${
                isGong ? 'bullpen-gong-swing' : ''
              }`}
            >
              <div className="h-3.5 w-3.5 rounded-full bg-amber-200/80 shadow-inner" />
            </div>
          </div>
          {isGong && (
            <span
              key={`gong-lbl-${reactionKey}`}
              className="bullpen-pop absolute -bottom-5 left-1/2 whitespace-nowrap rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black tracking-wider text-slate-950 shadow-lg"
            >
              GONG! BOOKED!
            </span>
          )}
        </div>
      </div>

      {/* Top-down Bullpen Floor: 3 rows/columns of desks, 6 desks deep */}
      <div className="relative z-0 mx-auto mt-3 grid h-[calc(100%-8.5rem)] max-w-md grid-cols-3 gap-x-4 gap-y-2.5 px-4 pb-5">
        {DESKS.map((desk) => {
          const showPopBubble =
            !desk.isPlayer &&
            ((isGong && desk.id % 2 === 0) ||
              (isStreak && streak >= 2 && (desk.id + reactionKey) % 4 === 0))

          let coworkerAnim = 'bullpen-coworker-idle'
          if (!desk.isPlayer) {
            if (isGong) coworkerAnim = 'bullpen-coworker-celebrate'
            else if (isStreak) coworkerAnim = 'bullpen-coworker-pop'
            else if (isHangup) coworkerAnim = 'bullpen-coworker-wince'
          }

          return (
            <div
              key={`${desk.id}-${isStreak || isHangup ? reactionKey : 'base'}`}
              className="relative flex flex-col items-center justify-center"
            >
              {/* Desk surface */}
              <div
                className={`relative flex h-11 w-full max-w-[104px] flex-col items-center justify-between rounded-md border p-1.5 transition-all duration-300 ${
                  desk.isPlayer
                    ? flowState
                      ? 'border-amber-300 bg-slate-800/95 shadow-[0_0_20px_rgba(250,204,21,0.55)]'
                      : 'border-cyan-400 bg-slate-800/95 shadow-[0_0_16px_rgba(34,211,238,0.45)]'
                    : 'border-slate-700/80 bg-slate-900/85'
                }`}
              >
                {/* Monitor(s) at top of desk */}
                <div className="flex w-full items-center justify-center gap-1">
                  <div
                    className="h-2 rounded-xs transition-all duration-300"
                    style={{
                      width: desk.isPlayer ? '42%' : '54%',
                      backgroundColor: desk.isPlayer
                        ? flowState
                          ? '#facc15'
                          : '#22d3ee'
                        : desk.screenTint,
                      boxShadow: desk.isPlayer
                        ? `0 0 8px ${flowState ? '#facc15' : '#22d3ee'}`
                        : `0 0 6px ${desk.screenTint}`,
                    }}
                  />
                  {desk.isPlayer && (
                    <div
                      className="h-2 w-[30%] rounded-xs"
                      style={{
                        backgroundColor: flowState ? '#fde047' : '#34d399',
                        boxShadow: `0 0 8px ${flowState ? '#fde047' : '#34d399'}`,
                      }}
                    />
                  )}
                </div>

                {/* Keyboard + phone indicator */}
                <div className="flex w-full items-center justify-between px-1">
                  <div className="h-1 w-7 rounded-full bg-slate-600/80" />
                  <div
                    className={`h-1.5 w-1.5 rounded-full ${
                      desk.isPlayer && onCall
                        ? 'animate-pulse bg-emerald-400 shadow-[0_0_6px_#34d399]'
                        : 'bg-slate-600'
                    }`}
                  />
                </div>

                {/* Player call pulse ring */}
                {desk.isPlayer && onCall && (
                  <div className="bullpen-ring-pulse absolute -inset-1.5 rounded-lg border-2 border-cyan-400/70" />
                )}
              </div>

              {/* Chair & Coworker / Player Sprite */}
              <div
                className={`relative -mt-1.5 flex flex-col items-center ${coworkerAnim}`}
                style={
                  coworkerAnim === 'bullpen-coworker-idle'
                    ? { animationDelay: desk.idleDelay }
                    : undefined
                }
              >
                {/* Shoulders */}
                <div
                  className={`h-2.5 w-7 rounded-t-full border ${
                    desk.isPlayer
                      ? 'border-cyan-200 bg-cyan-500'
                      : 'border-slate-900/50'
                  }`}
                  style={
                    desk.isPlayer
                      ? undefined
                      : { backgroundColor: desk.shirtColor }
                  }
                />
                {/* Head + headset */}
                <div
                  className={`relative -mt-2 h-3.5 w-3.5 rounded-full border ${
                    desk.isPlayer
                      ? 'border-white bg-amber-200 ring-2 ring-cyan-400/80'
                      : 'border-slate-900/60'
                  }`}
                  style={
                    desk.isPlayer
                      ? undefined
                      : { backgroundColor: desk.hairColor }
                  }
                >
                  {/* Tiny headset mic boom */}
                  <div className="absolute -right-0.5 top-1 h-1 w-1 rounded-full bg-cyan-300" />
                </div>

                {desk.isPlayer && (
                  <span
                    className={`mt-0.5 rounded px-1.5 py-0.2 text-[8px] font-black tracking-widest ${
                      flowState
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-cyan-400 text-slate-950'
                    }`}
                  >
                    YOU
                  </span>
                )}
              </div>

              {/* Micro-reaction popups from coworkers */}
              {showPopBubble && (
                <div
                  className={`bullpen-pop absolute -top-2 left-1/2 z-20 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[9px] font-extrabold shadow ${
                    isGong
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-cyan-400/90 text-slate-950'
                  }`}
                >
                  {desk.cheerText}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Flow state screen-edge neon glow */}
      {flowState && (
        <div className="bullpen-flow-glow pointer-events-none absolute inset-0 z-30" />
      )}
    </div>
  )
})
