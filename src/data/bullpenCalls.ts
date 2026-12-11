export type ProspectMood = 'curious' | 'rushed' | 'skeptical' | 'hostile' | 'guarded'

export type CallArchetype =
  | 'standard'
  | 'gatekeeper'
  | 'instant-hangup'
  | 'double-objection'

export type ShiftPhase = 1 | 2 | 3

export interface ResponseOption {
  id: string
  label: string
  cue: string
  keywords: string[]
  isCorrect: boolean
  reaction: string
}

export interface ObjectionStage {
  speaker: string
  stageLabel?: string
  objection: string
  baseTimerSec: number
  options: ResponseOption[]
}

export interface ProspectCall {
  id: string
  name: string
  title: string
  company: string
  persona: string
  mood: ProspectMood
  archetype: CallArchetype
  minPhase: ShiftPhase
  funStat: string
  pickupLine: string
  stages: ObjectionStage[]
  bookedBonus: number
  avatarColor: string
  initials: string
}

export const SHIFT_DURATION_SEC = 180
export const FLOW_STATE_DURATION_SEC = 10
export const FLOW_METER_MAX = 5

export const BULLPEN_CALLS: ProspectCall[] = [
  {
    id: 'copilot-vp',
    name: 'Marcus Chen',
    title: 'VP of Engineering',
    company: 'Veridian Cloud',
    persona: 'VP Eng',
    mood: 'skeptical',
    archetype: 'standard',
    minPhase: 1,
    funStat: '418 open GitHub issues',
    pickupLine: 'Marcus speaking. Make it quick, I have standup in two.',
    bookedBonus: 500,
    avatarColor: '#0ea5e9',
    initials: 'MC',
    stages: [
      {
        speaker: 'Marcus Chen',
        objection: '"We already pay for GitHub Copilot across the whole org. Why would we need Devin?"',
        baseTimerSec: 12,
        options: [
          {
            id: 'a',
            label: 'Copilot autocompletes lines — Devin is an autonomous AI engineer that plans, runs tests, and opens PRs.',
            cue: 'autonomous PRs',
            keywords: ['autonomous', 'autocomplete', 'plan', 'tests', 'prs', 'pull request', 'engineer', 'end to end'],
            isCorrect: true,
            reaction: '"Okay, autocomplete vs full PRs is a real distinction. Send me a 15-minute slot."',
          },
          {
            id: 'b',
            label: 'You should cancel Copilot right now and switch everyone over to Devin instead.',
            cue: 'cancel Copilot',
            keywords: ['cancel', 'replace', 'rip out', 'switch'],
            isCorrect: false,
            reaction: '"Yeah, we are not ripping out our IDE tooling on a cold call." *CLICK*',
          },
          {
            id: 'c',
            label: 'Devin is basically a faster version of Copilot with a nicer chat sidebar.',
            cue: 'faster sidebar',
            keywords: ['faster', 'sidebar', 'chat'],
            isCorrect: false,
            reaction: '"Then we definitely do not need another sidebar." *CLICK*',
          },
        ],
      },
    ],
  },
  {
    id: 'real-code-director',
    name: 'Elena Rostova',
    title: 'Director of Platform',
    company: 'Kestrel FinTech',
    persona: 'Director',
    mood: 'skeptical',
    archetype: 'standard',
    minPhase: 1,
    funStat: '63 flaky CI tests',
    pickupLine: 'Hello? Who is this?',
    bookedBonus: 500,
    avatarColor: '#8b5cf6',
    initials: 'ER',
    stages: [
      {
        speaker: 'Elena Rostova',
        objection: '"Come on — AI can\'t write real production code. Everything we\'ve tested breaks the build."',
        baseTimerSec: 12,
        options: [
          {
            id: 'a',
            label: 'Devin works inside your real repo, runs your tests and CI, and fixes failures before opening a PR.',
            cue: 'runs your tests',
            keywords: ['real repo', 'tests', 'ci', 'fixes', 'verifies', 'build', 'shell', 'sandbox'],
            isCorrect: true,
            reaction: '"If it actually runs our CI before pinging my team, I\'ll watch a live demo."',
          },
          {
            id: 'b',
            label: 'Our model just scored super high on a synthetic coding benchmark last month.',
            cue: 'synthetic benchmark',
            keywords: ['benchmark', 'synthetic', 'scored', 'leaderboard'],
            isCorrect: false,
            reaction: '"Benchmarks don\'t deploy to prod. Not interested." *CLICK*',
          },
          {
            id: 'c',
            label: 'It writes code so fast your team won\'t even need to run unit tests anymore.',
            cue: 'skip unit tests',
            keywords: ['skip', 'no tests', 'so fast'],
            isCorrect: false,
            reaction: '"Skip unit tests in fintech?! Goodbye." *CLICK*',
          },
        ],
      },
    ],
  },
  {
    id: 'send-email-cto',
    name: 'Devon Brooks',
    title: 'CTO',
    company: 'Northstar Logistics',
    persona: 'CTO',
    mood: 'rushed',
    archetype: 'standard',
    minPhase: 1,
    funStat: '1,240 backlog Jira tickets',
    pickupLine: 'Yeah, Devon here — walking into a meeting.',
    bookedBonus: 500,
    avatarColor: '#f59e0b',
    initials: 'DB',
    stages: [
      {
        speaker: 'Devon Brooks',
        objection: '"Sounds cool, just send me an email and I\'ll look at it when I get a chance."',
        baseTimerSec: 11,
        options: [
          {
            id: 'a',
            label: 'Happy to — so it\'s not fluff, which backlog headache would you want Devin to tackle on a 15-min live demo?',
            cue: 'backlog demo',
            keywords: ['backlog', 'headache', '15', 'live demo', 'specific', 'fluff', 'tackle'],
            isCorrect: true,
            reaction: '"Fair question — our legacy Node upgrades. Book Tuesday afternoon."',
          },
          {
            id: 'b',
            label: 'Sure thing! I\'ll send over our 24-page PDF brochure right now.',
            cue: 'send brochure',
            keywords: ['brochure', 'pdf', 'sure thing', '24 page'],
            isCorrect: false,
            reaction: '"Great, straight to archive." *CLICK*',
          },
          {
            id: 'c',
            label: 'I can\'t email you unless you agree to a 60-minute discovery call first.',
            cue: 'require 60 min',
            keywords: ['60', 'cannot email', 'require', 'discovery'],
            isCorrect: false,
            reaction: '"Hard pass on that attitude." *CLICK*',
          },
        ],
      },
    ],
  },
  {
    id: 'alongside-vp',
    name: 'Priya Nair',
    title: 'SVP of Engineering',
    company: 'Lumina Health',
    persona: 'SVP Eng',
    mood: 'guarded',
    archetype: 'standard',
    minPhase: 1,
    funStat: '29 legacy microservices',
    pickupLine: 'Priya speaking. How did you get my direct line?',
    bookedBonus: 500,
    avatarColor: '#10b981',
    initials: 'PN',
    stages: [
      {
        speaker: 'Priya Nair',
        objection: '"My engineers will revolt if they think I\'m bringing in AI to replace them."',
        baseTimerSec: 12,
        options: [
          {
            id: 'a',
            label: 'Devin works alongside your engineers — taking migrations, bug triage, and tests so they focus on architecture.',
            cue: 'works alongside',
            keywords: ['alongside', 'migrations', 'triage', 'architecture', 'teammate', 'tedious', 'support'],
            isCorrect: true,
            reaction: '"Taking the migration toil off my senior devs? Okay, they\'d actually love that."',
          },
          {
            id: 'b',
            label: 'Most companies use Devin to cut engineering headcount by half in Q1.',
            cue: 'cut headcount',
            keywords: ['headcount', 'cut', 'replace', 'half'],
            isCorrect: false,
            reaction: '"That is the exact opposite of how I run my team." *CLICK*',
          },
          {
            id: 'c',
            label: 'You don\'t have to tell them — just run Devin secretly on the main branch.',
            cue: 'run secretly',
            keywords: ['secretly', 'hide', 'dont tell'],
            isCorrect: false,
            reaction: '"Shadow commits on main? Are you kidding me?" *CLICK*',
          },
        ],
      },
    ],
  },
  {
    id: 'security-ciso',
    name: 'Grant Holloway',
    title: 'VP Security & Infra',
    company: 'Ironclad Pay',
    persona: 'CISO / Infra',
    mood: 'guarded',
    archetype: 'standard',
    minPhase: 1,
    funStat: '0 tolerance for data leaks',
    pickupLine: 'Holloway. This better not be another unvetted AI wrapper.',
    bookedBonus: 550,
    avatarColor: '#6366f1',
    initials: 'GH',
    stages: [
      {
        speaker: 'Grant Holloway',
        objection: '"We\'re regulated. Security will kill any AI tool that touches our source code."',
        baseTimerSec: 12,
        options: [
          {
            id: 'a',
            label: 'Devin is SOC 2 Type II compliant, never trains on your code, and supports enterprise VPC deployment.',
            cue: 'SOC 2 & VPC',
            keywords: ['soc', 'soc2', 'soc 2', 'vpc', 'never trains', 'zero training', 'compliant', 'enterprise', 'isolated'],
            isCorrect: true,
            reaction: '"SOC 2 Type II plus VPC isolation checks our baseline. Loop in my architect."',
          },
          {
            id: 'b',
            label: 'Don\'t worry, you can just paste snippets into a public browser tab.',
            cue: 'paste snippets',
            keywords: ['paste', 'snippets', 'public'],
            isCorrect: false,
            reaction: '"That\'s an instant incident report. Goodbye." *CLICK*',
          },
          {
            id: 'c',
            label: 'We\'re still working on our security roadmap, maybe next year.',
            cue: 'next year',
            keywords: ['roadmap', 'next year', 'working on'],
            isCorrect: false,
            reaction: '"Call me next year then." *CLICK*',
          },
        ],
      },
    ],
  },
  {
    id: 'no-budget-director',
    name: 'Tanya Alvarez',
    title: 'Head of Engineering',
    company: 'Harbor Commerce',
    persona: 'Head of Eng',
    mood: 'rushed',
    archetype: 'standard',
    minPhase: 1,
    funStat: '14 months of tech debt',
    pickupLine: 'Tanya here — what\'s up?',
    bookedBonus: 500,
    avatarColor: '#ec4899',
    initials: 'TA',
    stages: [
      {
        speaker: 'Tanya Alvarez',
        objection: '"We\'re locked on budget until next fiscal year. Zero room for new dev tools."',
        baseTimerSec: 11,
        options: [
          {
            id: 'a',
            label: 'Totally fair — teams start with a small focused pilot on one high-ROI backlog to prove hours saved before budgeting.',
            cue: 'focused pilot ROI',
            keywords: ['pilot', 'roi', 'hours saved', 'small', 'prove', 'backlog', 'focused'],
            isCorrect: true,
            reaction: '"A scoped pilot with hard hours-saved numbers I can take to finance. Let\'s talk."',
          },
          {
            id: 'b',
            label: 'Just put a six-figure annual license on your corporate card today.',
            cue: 'corporate card',
            keywords: ['corporate card', 'six figure', 'annual'],
            isCorrect: false,
            reaction: '"Sure, let me get fired by finance real quick." *CLICK*',
          },
          {
            id: 'c',
            label: 'Okay no problem, I\'ll call you back in 12 months.',
            cue: 'call in 12 months',
            keywords: ['12 months', 'next year', 'call back'],
            isCorrect: false,
            reaction: '"Works for me, bye." *CLICK*',
          },
        ],
      },
    ],
  },
  {
    id: 'pricing-vp',
    name: 'Samir Patel',
    title: 'VP of Product Eng',
    company: 'Gridline Data',
    persona: 'VP Eng',
    mood: 'curious',
    archetype: 'standard',
    minPhase: 1,
    funStat: '84 engineers across 6 squads',
    pickupLine: 'Samir speaking. I saw Devin on X — what\'s the catch?',
    bookedBonus: 550,
    avatarColor: '#14b8a6',
    initials: 'SP',
    stages: [
      {
        speaker: 'Samir Patel',
        objection: '"Before we waste time — how much does Devin cost? Give me the pricing right now."',
        baseTimerSec: 11,
        options: [
          {
            id: 'a',
            label: 'It scales by usage with ACUs so you only pay for actual engineering work — let\'s size your use case in 15 minutes.',
            cue: 'usage-based ACUs',
            keywords: ['usage', 'acu', 'acus', 'scales', 'size', 'use case', '15', 'engineering work'],
            isCorrect: true,
            reaction: '"Usage-based makes way more sense than unused seat licenses. Put time on my calendar."',
          },
          {
            id: 'b',
            label: 'I\'m not allowed to talk about pricing until you sign an NDA.',
            cue: 'sign NDA first',
            keywords: ['nda', 'not allowed', 'secret'],
            isCorrect: false,
            reaction: '"Red flag. I\'m out." *CLICK*',
          },
          {
            id: 'c',
            label: 'It\'s super expensive, probably way more than your team can afford.',
            cue: 'too expensive',
            keywords: ['expensive', 'afford'],
            isCorrect: false,
            reaction: '"Thanks for saving me the time!" *CLICK*',
          },
        ],
      },
    ],
  },
  {
    id: 'migration-staff',
    name: 'Rachel Kim',
    title: 'Principal Engineer',
    company: 'Cobalt Retail',
    persona: 'Principal Eng',
    mood: 'rushed',
    archetype: 'standard',
    minPhase: 1,
    funStat: '2.1M lines still on Python 3.8',
    pickupLine: 'Rachel. Currently knee-deep in a migration, make it snappy.',
    bookedBonus: 550,
    avatarColor: '#06b6d4',
    initials: 'RK',
    stages: [
      {
        speaker: 'Rachel Kim',
        objection: '"Bad timing — we\'re stuck migrating 40 services off legacy versions for the next two quarters."',
        baseTimerSec: 11,
        options: [
          {
            id: 'a',
            label: 'That\'s actually Devin\'s sweet spot — parallelizing repetitive repo migrations and upgrades with verified PRs.',
            cue: 'parallel migrations',
            keywords: ['sweet spot', 'parallel', 'migrations', 'upgrades', 'repetitive', 'verified'],
            isCorrect: true,
            reaction: '"Wait — it can chew through our 40 service upgrades in parallel? Book me tomorrow."',
          },
          {
            id: 'b',
            label: 'Oh, Devin only works on greenfield toy apps from scratch.',
            cue: 'greenfield only',
            keywords: ['greenfield', 'toy', 'scratch'],
            isCorrect: false,
            reaction: '"Useless for a real codebase then." *CLICK*',
          },
          {
            id: 'c',
            label: 'Let\'s reconnect after your two-quarter migration is completely done.',
            cue: 'after migration',
            keywords: ['reconnect', 'after', 'done'],
            isCorrect: false,
            reaction: '"See you in six months maybe." *CLICK*',
          },
        ],
      },
    ],
  },
  {
    id: 'hallucinate-em',
    name: 'Owen Gallagher',
    title: 'Engineering Manager',
    company: 'SignalPath AI',
    persona: 'Eng Manager',
    mood: 'skeptical',
    archetype: 'standard',
    minPhase: 2,
    funStat: '19 revert commits this month',
    pickupLine: 'Owen here. If this is another AI pitch, you\'ve got one shot.',
    bookedBonus: 600,
    avatarColor: '#f97316',
    initials: 'OG',
    stages: [
      {
        speaker: 'Owen Gallagher',
        objection: '"We tried coding agents six months ago and they just hallucinated APIs that didn\'t exist."',
        baseTimerSec: 10,
        options: [
          {
            id: 'a',
            label: 'Devin has its own shell, editor, and browser — it reads your codebase, runs tests, and proves the fix works.',
            cue: 'shell & verifies',
            keywords: ['shell', 'editor', 'browser', 'reads', 'runs tests', 'proves', 'verifies', 'environment'],
            isCorrect: true,
            reaction: '"Having an actual shell to run the suite changes everything. Send the invite."',
          },
          {
            id: 'b',
            label: 'Just write longer prompts and cross your fingers!',
            cue: 'longer prompts',
            keywords: ['prompts', 'fingers', 'hope'],
            isCorrect: false,
            reaction: '"Been there, wasted a sprint." *CLICK*',
          },
          {
            id: 'c',
            label: 'Hallucinations are actually a feature because it sparks creativity.',
            cue: 'sparks creativity',
            keywords: ['creativity', 'feature'],
            isCorrect: false,
            reaction: '"Unreal. Hanging up now." *CLICK*',
          },
        ],
      },
    ],
  },
  {
    id: 'gatekeeper-cto',
    name: 'Victor Sterling',
    title: 'CTO',
    company: 'Apex Quant',
    persona: 'CTO (Gatekeeper)',
    mood: 'guarded',
    archetype: 'gatekeeper',
    minPhase: 2,
    funStat: '310 engineers · 99.99% SLA',
    pickupLine: 'Executive Office of Victor Sterling — who is calling?',
    bookedBonus: 750,
    avatarColor: '#eab308',
    initials: 'VS',
    stages: [
      {
        speaker: 'Gatekeeper — Exec Assistant',
        stageLabel: 'GATEKEEPER',
        objection: '"Victor doesn\'t take unsolicited vendor calls. What is this regarding?"',
        baseTimerSec: 10,
        options: [
          {
            id: 'a',
            label: 'Calling from Cognition about cutting his engineering migration backlog with Devin — is he between meetings?',
            cue: 'Cognition / backlog',
            keywords: ['cognition', 'devin', 'backlog', 'migration', 'between meetings', 'engineering'],
            isCorrect: true,
            reaction: '"He actually mentioned engineering backlog this morning — hold on, transferring you."',
          },
          {
            id: 'b',
            label: 'Tell him it\'s a personal emergency and put me through right now!',
            cue: 'fake emergency',
            keywords: ['emergency', 'personal', 'trick'],
            isCorrect: false,
            reaction: '"I know a sales trick when I hear one. Blocked." *CLICK*',
          },
        ],
      },
      {
        speaker: 'Victor Sterling (CTO)',
        stageLabel: 'CTO ON THE LINE',
        objection: '"You got past my assistant. We have 300 sharp engineers — why do we need an AI software engineer?"',
        baseTimerSec: 10,
        options: [
          {
            id: 'a',
            label: 'Devin multiplies your 300 engineers by clearing the boring backlog — test coverage, upgrades, and bug fixes in parallel.',
            cue: 'multiplies engineers',
            keywords: ['multiplies', 'backlog', 'parallel', 'upgrades', 'tests', 'bug fixes', 'leverage'],
            isCorrect: true,
            reaction: '"Force multiplier for the backlog, not a gimmick. Have your SE set up a technical session."',
          },
          {
            id: 'b',
            label: 'Because 300 humans are slower than one chatbot.',
            cue: 'humans are slower',
            keywords: ['humans', 'slower', 'chatbot'],
            isCorrect: false,
            reaction: '"Don\'t insult my org. Done." *CLICK*',
          },
        ],
      },
    ],
  },
  {
    id: 'instant-hangup-vp',
    name: 'Karen Vance',
    title: 'VP Engineering',
    company: 'Redline Systems',
    persona: 'Impatient VP',
    mood: 'hostile',
    archetype: 'instant-hangup',
    minPhase: 2,
    funStat: 'Hangs up in 7 seconds flat',
    pickupLine: 'Vance. You have seven seconds before I hang up.',
    bookedBonus: 700,
    avatarColor: '#ef4444',
    initials: 'KV',
    stages: [
      {
        speaker: 'Karen Vance',
        stageLabel: 'RAPID HOOK',
        objection: '"Cold call? You\'ve got 7 seconds — why should I care about Devin?"',
        baseTimerSec: 7.5,
        options: [
          {
            id: 'a',
            label: 'Tag Devin in Slack or Linear and it ships tested PRs on your real repos while your engineers build roadmap.',
            cue: 'Slack to tested PR',
            keywords: ['slack', 'linear', 'tested', 'pr', 'prs', 'roadmap', 'ships', 'real repos'],
            isCorrect: true,
            reaction: '"Direct, concrete, no fluff. Fine — 15 minutes Thursday at 10."',
          },
          {
            id: 'b',
            label: 'Hi Karen! How is your week going so far? Crazy weather, right?',
            cue: 'small talk',
            keywords: ['weather', 'week', 'how are you', 'small talk'],
            isCorrect: false,
            reaction: '"Time\'s up." *CLICK*',
          },
        ],
      },
    ],
  },
  {
    id: 'double-platform',
    name: 'Liam O\'Connor',
    title: 'Director of DevEx',
    company: 'Stratos Cloud',
    persona: 'DevEx Director',
    mood: 'skeptical',
    archetype: 'double-objection',
    minPhase: 2,
    funStat: '92 PRs waiting for review',
    pickupLine: 'Liam speaking. Let\'s hear it.',
    bookedBonus: 800,
    avatarColor: '#3b82f6',
    initials: 'LO',
    stages: [
      {
        speaker: 'Liam O\'Connor',
        stageLabel: 'OBJECTION 1 / 2',
        objection: '"We already rolled out Cursor and Copilot. My devs are happy in their IDEs."',
        baseTimerSec: 10,
        options: [
          {
            id: 'a',
            label: 'Devin complements IDE tools — it handles async tasks in parallel from Slack, Linear, and GitHub.',
            cue: 'async in parallel',
            keywords: ['complements', 'async', 'parallel', 'slack', 'linear', 'github', 'background'],
            isCorrect: true,
            reaction: '"Okay, async background agents alongside the IDE makes sense — wait, one more thing..."',
          },
          {
            id: 'b',
            label: 'IDEs are dead, nobody writes code in an editor anymore.',
            cue: 'IDEs are dead',
            keywords: ['dead', 'nobody', 'editor'],
            isCorrect: false,
            reaction: '"Yeah okay, tell that to my staff engineers." *CLICK*',
          },
        ],
      },
      {
        speaker: 'Liam O\'Connor',
        stageLabel: 'OBJECTION 2 / 2',
        objection: '"Even if Devin opens PRs, who reviews all that AI slop? My seniors are already drowning in reviews!"',
        baseTimerSec: 9.5,
        options: [
          {
            id: 'a',
            label: 'Devin follows your repo playbooks, passes CI before pinging anyone, and Devin Review catches bugs automatically.',
            cue: 'playbooks & CI',
            keywords: ['playbooks', 'ci', 'devin review', 'review', 'rules', 'clean', 'passes'],
            isCorrect: true,
            reaction: '"Playbooks plus automated review before my seniors see it? Solid. Book the demo."',
          },
          {
            id: 'b',
            label: 'Just auto-merge straight to production without code review!',
            cue: 'auto-merge prod',
            keywords: ['auto merge', 'without review', 'straight to prod'],
            isCorrect: false,
            reaction: '"Absolutely not. We\'re done." *CLICK*',
          },
        ],
      },
    ],
  },
  {
    id: 'gatekeeper-security',
    name: 'Nadia Al-Mansoor',
    title: 'VP Engineering',
    company: 'Sentinel Bank',
    persona: 'Enterprise VP',
    mood: 'guarded',
    archetype: 'gatekeeper',
    minPhase: 3,
    funStat: 'Strict banking compliance',
    pickupLine: 'IT Procurement Desk, how may I direct your call?',
    bookedBonus: 850,
    avatarColor: '#a855f7',
    initials: 'NA',
    stages: [
      {
        speaker: 'Gatekeeper — IT Procurement',
        stageLabel: 'GATEKEEPER',
        objection: '"All new software vendors have to submit a 90-day RFP portal form first."',
        baseTimerSec: 9,
        options: [
          {
            id: 'a',
            label: 'Understood — we\'re already SOC 2 Type II ready and just want a quick 10-min technical fit check with Nadia first.',
            cue: 'SOC 2 fit check',
            keywords: ['soc', 'soc 2', 'technical', 'fit check', '10', 'nadia', 'compliant'],
            isCorrect: true,
            reaction: '"SOC 2 Type II already done? Okay, let me patch you over to Nadia\'s line."',
          },
          {
            id: 'b',
            label: 'Procurement is a waste of time, just give me her cell phone.',
            cue: 'skip procurement',
            keywords: ['waste', 'cell', 'skip'],
            isCorrect: false,
            reaction: '"Not happening. Have a nice day." *CLICK*',
          },
        ],
      },
      {
        speaker: 'Nadia Al-Mansoor (VP Eng)',
        stageLabel: 'VP ON THE LINE',
        objection: '"Nadia here. How does Devin keep our repos and secrets isolated?"',
        baseTimerSec: 9,
        options: [
          {
            id: 'a',
            label: 'Each session runs in an isolated sandbox with enterprise VPC support, scoped secrets, and zero training on your code.',
            cue: 'isolated VPC sandbox',
            keywords: ['isolated', 'sandbox', 'vpc', 'scoped', 'secrets', 'zero training', 'never trains'],
            isCorrect: true,
            reaction: '"Clean architecture. Send our security engineer and me a calendar invite."',
          },
          {
            id: 'b',
            label: 'Everyone shares one big multi-tenant VM to save on cloud costs.',
            cue: 'shared VM',
            keywords: ['shared', 'multi tenant', 'save costs'],
            isCorrect: false,
            reaction: '"In banking?! Hard no." *CLICK*',
          },
        ],
      },
    ],
  },
  {
    id: 'double-cfo',
    name: 'Arthur Pendelton',
    title: 'CFO & Interim CIO',
    company: 'Meridian Freight',
    persona: 'CFO / CIO',
    mood: 'hostile',
    archetype: 'double-objection',
    minPhase: 3,
    funStat: 'Hiring freeze since Q2',
    pickupLine: 'Pendelton. Make this relevant to my P&L.',
    bookedBonus: 900,
    avatarColor: '#22c55e',
    initials: 'AP',
    stages: [
      {
        speaker: 'Arthur Pendelton',
        stageLabel: 'OBJECTION 1 / 2',
        objection: '"We\'re in a hiring freeze and cutting SaaS spend. Why would I add Devin?"',
        baseTimerSec: 9,
        options: [
          {
            id: 'a',
            label: 'During a hiring freeze, Devin gives your existing team extra engineering capacity on migrations and bugs at a fraction of a hire.',
            cue: 'capacity without hiring',
            keywords: ['capacity', 'existing team', 'fraction', 'freeze', 'migrations', 'roi', 'hire'],
            isCorrect: true,
            reaction: '"Okay, output without headcount speaks my language — but wait..."',
          },
          {
            id: 'b',
            label: 'Every cool startup is buying AI tools right now, you don\'t want FOMO!',
            cue: 'avoid FOMO',
            keywords: ['fomo', 'cool', 'startup'],
            isCorrect: false,
            reaction: '"I am a CFO, not an influencer." *CLICK*',
          },
        ],
      },
      {
        speaker: 'Arthur Pendelton',
        stageLabel: 'OBJECTION 2 / 2',
        objection: '"And how do I know it won\'t turn into shelfware nobody uses?"',
        baseTimerSec: 8.5,
        options: [
          {
            id: 'a',
            label: 'Start with a targeted pilot tied to measurable PRs merged and hours saved — usage-based ACUs mean zero shelfware.',
            cue: 'measurable pilot PRs',
            keywords: ['pilot', 'measurable', 'prs', 'merged', 'hours', 'usage', 'acu', 'shelfware'],
            isCorrect: true,
            reaction: '"Measurable PRs merged and usage-based billing. Put 20 minutes on my calendar."',
          },
          {
            id: 'b',
            label: 'We lock you into a 3-year upfront contract so you\'re forced to use it!',
            cue: '3-year lock-in',
            keywords: ['3 year', 'lock', 'upfront', 'forced'],
            isCorrect: false,
            reaction: '"Get off my phone." *CLICK*',
          },
        ],
      },
    ],
  },
  {
    id: 'instant-founder',
    name: 'Chloe Park',
    title: 'Co-Founder & CTO',
    company: 'VelocityLabs',
    persona: 'Blitz Founder',
    mood: 'rushed',
    archetype: 'instant-hangup',
    minPhase: 3,
    funStat: 'Deploys 40x a day',
    pickupLine: 'Chloe — shipping a launch in 5 minutes, go!',
    bookedBonus: 750,
    avatarColor: '#f43f5e',
    initials: 'CP',
    stages: [
      {
        speaker: 'Chloe Park',
        stageLabel: 'LIGHTNING CLOSE',
        objection: '"My 12 engineers already ship crazy fast. What does Devin actually do for a high-velocity team?"',
        baseTimerSec: 7.5,
        options: [
          {
            id: 'a',
            label: 'Spin up parallel Devins from Slack to crush sentry bugs, unit tests, and customer papercuts while your team ships the launch.',
            cue: 'parallel Slack agents',
            keywords: ['parallel', 'slack', 'bugs', 'sentry', 'tests', 'papercuts', 'launch', 'crush'],
            isCorrect: true,
            reaction: '"Crushing Sentry bugs in parallel from Slack?! Send me a link right after launch."',
          },
          {
            id: 'b',
            label: 'It slows everyone down with extra approval meetings and paperwork.',
            cue: 'extra meetings',
            keywords: ['slows', 'meetings', 'paperwork'],
            isCorrect: false,
            reaction: '"Hard pass, back to shipping." *CLICK*',
          },
        ],
      },
    ],
  },
]

export function getShiftPhase(secondsRemaining: number): ShiftPhase {
  if (secondsRemaining > 120) return 1
  if (secondsRemaining > 60) return 2
  return 3
}

export function getPhaseTimerMultiplier(phase: ShiftPhase): number {
  if (phase === 1) return 1.0
  if (phase === 2) return 0.85
  return 0.72
}

export function getPhaseLabel(phase: ShiftPhase): string {
  if (phase === 1) return 'WARM-UP'
  if (phase === 2) return 'POWER HOUR'
  return 'EOQ BLITZ'
}

export function getComboMultiplier(streak: number): number {
  if (streak >= 6) return 5
  if (streak >= 4) return 3
  if (streak >= 2) return 2
  return 1
}

export function pickNextProspect(
  phase: ShiftPhase,
  recentIds: string[],
): ProspectCall {
  const eligible = BULLPEN_CALLS.filter((call) => call.minPhase <= phase)
  const fresh = eligible.filter((call) => !recentIds.includes(call.id))
  const pool = fresh.length > 0 ? fresh : eligible

  // Weight newer phase archetypes slightly higher as shift escalates
  const weighted: ProspectCall[] = []
  for (const call of pool) {
    const weight = call.minPhase === phase && phase > 1 ? 3 : 1
    for (let i = 0; i < weight; i++) {
      weighted.push(call)
    }
  }
  const index = Math.floor(Math.random() * weighted.length)
  return weighted[index] ?? eligible[0]
}

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const ORDINAL_PATTERNS: Array<RegExp[]> = [
  [/\b(option|number|choice)\s*(1|one)\b/, /\bfirst\s*(one|option)?\b/],
  [/\b(option|number|choice)\s*(2|two|to|too)\b/, /\bsecond\s*(one|option)?\b/],
  [/\b(option|number|choice)\s*(3|three)\b/, /\bthird\s*(one|option)?\b/],
]

/**
 * Forgiving keyword matcher for Web Speech API transcripts against displayed options.
 */
export function matchTranscriptToOption(
  transcript: string,
  options: ResponseOption[],
): ResponseOption | null {
  const norm = normalizeText(transcript)
  if (!norm || options.length === 0) return null

  // Direct ordinal match ("option one", "second one", etc.)
  for (let i = 0; i < Math.min(options.length, ORDINAL_PATTERNS.length); i++) {
    if (ORDINAL_PATTERNS[i].some((re) => re.test(norm))) {
      return options[i]
    }
  }

  const words = new Set(norm.split(' ').filter((w) => w.length >= 3))

  let bestOption: ResponseOption | null = null
  let bestScore = 0
  let secondScore = 0

  for (const opt of options) {
    let score = 0

    for (const kw of opt.keywords) {
      const normKw = normalizeText(kw)
      if (!normKw) continue
      if (normKw.includes(' ')) {
        if (norm.includes(normKw)) {
          score += 4
        } else {
          // Partial credit if all constituent words appear
          const parts = normKw.split(' ').filter((p) => p.length >= 3)
          if (parts.length > 0 && parts.every((p) => words.has(p))) {
            score += 3
          }
        }
      } else if (words.has(normKw) || norm.includes(normKw)) {
        score += normKw.length >= 5 ? 3 : 2
      }
    }

    // Also match cue words
    const cueWords = normalizeText(opt.cue)
      .split(' ')
      .filter((w) => w.length >= 4)
    for (const cw of cueWords) {
      if (words.has(cw)) score += 2
    }

    // Light bonus for distinctive words from the label
    const labelWords = normalizeText(opt.label)
      .split(' ')
      .filter((w) => w.length >= 5)
    for (const lw of labelWords) {
      if (words.has(lw)) score += 1
    }

    if (score > bestScore) {
      secondScore = bestScore
      bestScore = score
      bestOption = opt
    } else if (score > secondScore) {
      secondScore = score
    }
  }

  if (bestOption && bestScore >= 2 && bestScore > secondScore) {
    return bestOption
  }
  return null
}
