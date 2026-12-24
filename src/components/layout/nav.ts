import {
  Armchair,
  Factory,
  ScrollText,
  ShieldAlert,
  Atom,
  GitCompareArrows,
  BarChart3,
  BatteryMedium,
  ScanEye,
  ScanSearch,
  LifeBuoy,
  TestTubes,
  Crosshair,
  Microscope,
  Telescope,
  Shuffle,
  BookMarked,
  BookOpen,
  BookOpenText,
  Calculator,
  Dumbbell,
  Brain,
  CalendarDays,
  ClipboardCheck,
  Compass,
  FileQuestion,
  Flag,
  FlaskConical,
  Footprints,
  Clapperboard,
  Gift,
  Gauge,
  Puzzle,
  Rocket,
  GraduationCap,
  Hourglass,
  Layers,
  LayoutDashboard,
  Map as MapIcon,
  Lightbulb,
  Library,
  MonitorPlay,
  ListChecks,
  MessageSquare,
  Network,
  Package,
  NotebookPen,
  PenLine,
  Settings,
  Sigma,
  Tags,
  Timer,
  TriangleAlert,
  Trophy,
  Zap,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  path: string
  label: string
  icon: LucideIcon
  /** `ready` = usable now. `planned` = shows an honest empty state. */
  status: 'ready' | 'planned'
  /** Roadmap phase where the module is planned (see ROADMAP.md). */
  phase?: number
  summary: string
  upcoming?: string[]
  /** Extra words search should match (synonyms, old names). */
  keywords?: string[]
}

export interface NavGroup {
  id: string
  label: string
  /** One line under the group name. */
  blurb: string
  emoji: string
  icon: LucideIcon
  /** 1–6, the study tints (see src/features/notebooks/tints.ts). */
  tint: number
  sections: { label: string; items: NavItem[] }[]
  /** Every page in the group, in order. */
  items: NavItem[]
}

/** Every page, as they were first listed. Grouped for the menu in NAV_GROUPS below. */
const PAGE_LIST: { label: string; items: NavItem[] }[] = [
  {
    label: 'Today',
    items: [
            {
        path: '/planner',
        label: 'Study Planner',
        icon: ListChecks,
        status: 'ready',
        summary: 'Plan study tasks with subject, topic, priority and time estimates.',
      },
      {
        path: '/study-log',
        label: 'Study Log',
        icon: Timer,
        status: 'ready',
        summary: 'Log the time you actually study, with optional timer.',
        upcoming: ['Comparing study methods against later performance'],
      },
      {
        path: '/focus',
        label: 'Focus timer',
        icon: Hourglass,
        status: 'ready',
        summary: 'Pomodoro-style focus blocks with breaks and background sounds; focus time is logged and earns points.',
      },
      {
        path: '/calendar',
        label: 'Calendar',
        icon: CalendarDays,
        status: 'ready',
        summary: 'Your study month with goals, synced to Google Calendar or downloaded as a calendar file.',
      },
    ],
  },
  {
    label: 'Learn',
    items: [
      {
        path: '/learn',
        label: 'Learn step by step',
        icon: Rocket,
        status: 'ready',
        summary: 'The storybook course: lessons with animations, games, mnemonics and mind maps for each AAMC subtopic, then questions that climb to MCAT style.',
        keywords: ['course', 'lessons', 'learning dashboard', 'teach', 'textbook', 'xp', 'worlds', 'listen', 'audio', 'read aloud'],
      },
      {
        path: '/content-map',
        label: 'AAMC Content Map',
        icon: MapIcon,
        status: 'ready',
        summary: 'The official AAMC outline as your study path: status per topic, coverage vs. practice accuracy, and what to study next.',
      },
      {
        path: '/subjects',
        label: 'Subjects & Topics',
        icon: GraduationCap,
        status: 'ready',
        summary: 'The AAMC content outline as subjects, topics and concepts, each with its own workspace.',
        upcoming: ['Four exam sections and ten disciplines', 'Topic workspaces with notes, resources, questions and mistakes', 'Add, edit, merge and reorganize topics'],
      },
      {
        path: '/notebooks',
        label: 'Notebooks',
        icon: BookMarked,
        status: 'ready',
        summary: 'A notebook per subject and subtopic. An AI tutor teaches only from your own read books and cites the pages.',
      },
      {
        path: '/library',
        label: 'Resource Library',
        icon: Library,
        status: 'ready',
        summary: 'Links to your textbooks, notes, slides and videos (Google Drive, YouTube, web), linked to topics.',
        upcoming: ['Private uploads with processing status', 'Search, tags, favorites, bookmarks', 'Source-grounded retrieval with page numbers'],
      },
      {
        path: '/videos',
        label: 'Video library',
        icon: MonitorPlay,
        status: 'ready',
        summary: 'YouTube lessons (videos, course playlists, channels) sorted into AAMC areas and played in the app.',
      },
      {
        path: '/flashcards',
        label: 'Flashcards',
        icon: Layers,
        status: 'ready',
        phase: 5,
        summary: 'Spaced repetition with an evidence-based scheduler (FSRS), Anki import and export, and cards from missed questions.',
      },
      {
        path: '/sheets',
        label: 'Summary Sheets',
        icon: ScrollText,
        status: 'ready',
        summary: 'A one-page review sheet for every topic and subtopic you have lessons for: tables, formulas, traps, pictures and mnemonics. Cover the answers or print it.',
        keywords: ['cheat sheet', 'quicksheet', 'review sheet', 'print', 'pdf', 'overview'],
      },
      {
        path: '/mnemonics',
        label: 'Mnemonics',
        icon: Lightbulb,
        status: 'ready',
        summary: 'Common MCAT mnemonics and your own, with tap-to-reveal pieces, a recall game, and links to AAMC areas, topics and flashcards.',
      },
      {
        path: '/lab',
        label: 'Science Lab',
        icon: Atom,
        status: 'ready',
        summary: 'Interactive simulations: move the variables, predict the outcome, then solve an application challenge. Built on stated textbook equations, no AI.',
      },
      {
        path: '/confusions',
        label: 'Confusion Library',
        icon: GitCompareArrows,
        status: 'ready',
        summary: 'Look-alike concepts side by side, with examples, traps, a sorting challenge and suggestions from your mistakes.',
      },
      {
        path: '/quick-recall',
        label: 'Quick Recall',
        icon: Zap,
        status: 'ready',
        summary: 'A fast quiz game of basic facts for every AAMC subtopic: pick the subtopics, tap the answer, see what you still miss.',
        keywords: ['game', 'quiz', 'amino acid', 'facts', 'terms', 'symbols', 'units', 'memorize'],
      },
      {
        path: '/label',
        label: 'Label from Memory',
        icon: Tags,
        status: 'ready',
        summary: 'Blank diagrams (heart, nephron, neuron, glycolysis and more): drag or type the labels in. Parts you miss come back in your daily review.',
        keywords: ['diagram', 'drawing', 'anatomy', 'blank', 'drag', 'heart', 'nephron', 'brain', 'cell', 'glycolysis', 'krebs', 'eye', 'ear', 'picture'],
      },
      {
        path: '/spot',
        label: 'Spot the Concept',
        icon: ScanSearch,
        status: 'ready',
        summary: 'Psych/Soc as everyday stories: read about someone, spot the concept, see the giveaway line. One story for every starter term.',
      },
      {
        path: '/tutor',
        label: 'AI Tutor',
        icon: MessageSquare,
        status: 'ready',
        phase: 7,
        summary: 'Ask anything; answers come only from your read books, with page citations, in the style you pick.',
      },
      {
        path: '/knowledge-map',
        label: 'Knowledge Map',
        icon: Network,
        status: 'ready',
        phase: 9,
        summary: 'How the AAMC areas build on each other, where you stand in each, and which groundwork to shore up first.',
      },
      {
        path: '/notes',
        label: 'Personal Notes',
        icon: NotebookPen,
        status: 'ready',
        summary: 'Notes attached to topics and concepts.',
      },
    ],
  },
  {
    label: 'Practice',
    items: [
      {
        path: '/practice',
        label: 'Practice Sets',
        icon: PenLine,
        status: 'ready',
        summary: 'Original AAMC-style questions written by AI from your own textbooks, citing the pages they come from.',
      },
      {
        path: '/pipeline',
        label: 'Question Pipeline',
        icon: Factory,
        status: 'ready',
        summary: 'Steady batches of original AI questions aimed at your Brain Model gaps, each checked by an independent blind re-solve before it is saved.',
      },
      {
        path: '/mixed',
        label: 'Mixed Practice',
        icon: Shuffle,
        status: 'ready',
        summary: 'Interleaved sets across topics and sections, weighted toward due redos and weak areas, from your own questions.',
      },
      {
        path: '/puzzles',
        label: 'Puzzles',
        icon: Puzzle,
        status: 'ready',
        summary: 'A daily puzzle and a 3-minute Puzzle Rush, built from questions you missed before. Practice only.',
      },
      {
        path: '/training',
        label: 'Question Training',
        icon: Dumbbell,
        status: 'ready',
        summary: 'Train how you answer: predict before the choices show, and see whether the choices help or mislead you.',
      },
      {
        path: '/recall',
        label: 'Blank-page recall',
        icon: Brain,
        status: 'ready',
        summary: 'Notes hidden: type or draw everything you remember about a topic, then reveal the source and mark what you missed.',
      },
      {
        path: '/cars',
        label: 'CARS Trainer',
        icon: BookOpenText,
        status: 'ready',
        summary: 'CARS passages from your files or AI-written, at AAMC pace, with accuracy by skill and pace over time.',
      },
      {
        path: '/cars/author',
        label: "Author's chair",
        icon: Armchair,
        status: 'ready',
        summary: 'New situations the passage never mentions: decide how the author would most likely respond.',
      },
      {
        path: '/cars/traps',
        label: 'CARS trap training',
        icon: ShieldAlert,
        status: 'ready',
        summary: 'The seven CARS wrong-answer traps: name the trap in every wrong choice, or sort single choices fast.',
      },
      {
        path: '/drills',
        label: 'Timing Drills',
        icon: Gauge,
        status: 'ready',
        summary: 'Short timed sets with a clock for every question, and your pace by section from every timed answer.',
      },
      {
        path: '/research',
        label: 'Research Room',
        icon: Telescope,
        status: 'ready',
        summary: 'Work through studies in 10 steps: question, hypothesis, variables, controls, predictions, figures, conclusions, limitations and next evidence.',
      },
      {
        path: '/experiments',
        label: 'Experiment Passages',
        icon: Microscope,
        status: 'ready',
        summary: 'Original MCAT-style experiment passages written from the abstracts of real recent papers, with the source cited.',
      },
      {
        path: '/data-drills',
        label: 'Data Drills',
        icon: FlaskConical,
        status: 'ready',
        summary: 'Six quick items a day on graphs, tables, experiment design and statistics (AAMC Skills 3 and 4).',
      },
      {
        path: '/problems',
        label: 'Guided Problems',
        icon: Footprints,
        status: 'ready',
        summary: 'Calculation problems in three steps: watch one solved, fill in the missing steps of the next, then do one alone.',
        keywords: ['worked example', 'physics', 'chemistry', 'calculation', 'half-life', 'stoichiometry', 'moles', 'steps', 'how to start'],
      },
      {
        path: '/equations',
        label: 'Equation Drills',
        icon: Sigma,
        status: 'ready',
        summary: 'Pick the right formula for each equation, weakest first, plus the full equation sheet with units.',
      },
      {
        path: '/mental-math',
        label: 'Mental Math',
        icon: Calculator,
        status: 'ready',
        summary: 'No-calculator drills: scientific notation, logs, estimation, units, graphs and more, with timed races, records and adaptive levels.',
      },
      {
        path: '/questions',
        label: 'Question Bank',
        icon: FileQuestion,
        status: 'ready',
        summary: 'Your questions with full attempt history, confidence and timing.',
        upcoming: ['Manual and imported questions', 'Tutor and timed modes', 'Review every attempt, including guessed correct answers'],
      },
      {
        path: '/exam-simulator',
        label: 'Exam Simulator',
        icon: ClipboardCheck,
        status: 'ready',
        phase: 8,
        summary: 'Full-length exams in the AAMC order and timing, built from your question files, with breaks and raw scores per section.',
        upcoming: ['AI-written questions to fill sections your files are short on', 'Import exams you have permission to use, with a manual verification step'],
      },
      {
        path: '/exam-review',
        label: 'My misses',
        icon: BookOpen,
        status: 'ready',
        summary: 'Everything you got wrong in one place: redo missed questions, your mistake notes, and where your points go.',
        keywords: ['exam review', 'missed questions', 'redo', 'wrong'],
      },
      {
        path: '/game-review',
        label: 'Game Review',
        icon: Clapperboard,
        status: 'ready',
        summary: 'Replay a finished set like a chess game review: each answer labelled from your time, confidence and changes, plus a Passage Autopsy.',
      },
      {
        path: '/mistakes',
        label: 'Mistake Notebook',
        icon: TriangleAlert,
        status: 'ready',
        summary: 'Categorized mistakes and the patterns behind them.',
      },
    ],
  },
  {
    label: 'Insights',
    items: [
      {
        path: '/analytics',
        label: 'Performance Analytics',
        icon: BarChart3,
        status: 'ready',
        summary: 'What kinds of questions you keep missing, with the number of answers behind every insight, and a study plan from it.',
      },
      {
        path: '/calibration',
        label: 'Confidence Calibration',
        icon: Crosshair,
        status: 'ready',
        summary: 'Does "sure" mean right for you? Lucky guesses, sure-but-wrong misses, and the areas you under- or over-rate.',
      },
      {
        path: '/endurance',
        label: 'Mental Endurance',
        icon: BatteryMedium,
        status: 'ready',
        summary: 'How accuracy, speed and guessing change across a sitting or full-length: first vs last 20, quarters, breaks, hard passages.',
      },
      {
        path: '/training-load',
        label: 'Training Load',
        icon: Gauge,
        status: 'ready',
        summary: 'Garmin-style: this week’s study load vs your usual, sleep and energy, a readiness call for today, and your weekly accuracy trend.',
      },
      {
        path: '/wrapped',
        label: 'MCAT Wrapped',
        icon: Gift,
        status: 'ready',
        summary: 'Your week or month in study, story style: most improved subject, nemesis, comebacks, records, consistency and badges, with a picture and report to download.',
      },
      {
        path: '/rewards',
        label: 'Rewards',
        icon: Trophy,
        status: 'ready',
        summary: 'Optional: badges, subject awards, weekly challenges, mystery boxes, your own reward list, themes, avatar, streak protection and rest days.',
      },
      {
        path: '/recovery',
        label: 'Point Recovery Center',
        icon: LifeBuoy,
        status: 'ready',
        summary: 'Where you lose questions, from the causes you confirmed: misses by cause, recurring errors, traps, timing, answer changes, lucky guesses, and a training session built from it.',
      },
      {
        path: '/brain',
        label: 'Brain Model',
        icon: Brain,
        status: 'ready',
        summary: 'Your learning profile per AAMC concept: recall, application, experimental evidence, explaining, speed, confidence, retention, pressure, new material and connections, with evidence counts and your next assignment.',
      },
      {
        path: '/blind-spots',
        label: 'Blind Spot Detector',
        icon: ScanEye,
        status: 'ready',
        summary: 'Where your study may look like mastery but isn\'t yet: reading without practice, cards vs passages, familiar questions, untested areas.',
      },
      {
        path: '/methods',
        label: 'Study Method Experiment',
        icon: TestTubes,
        status: 'ready',
        summary: 'Which ways of studying work best for you: new-question accuracy 1, 7 and 14 days after each method, with sample sizes.',
      },
      {
        path: '/aamc',
        label: 'AAMC Materials',
        icon: Package,
        status: 'ready',
        summary: 'Track the official AAMC practice material and schedule it, with your full-lengths saved for the final four weeks.',
      },
      {
        path: '/scores',
        label: 'Score Log',
        icon: Trophy,
        status: 'ready',
        summary: 'Full-length practice exam scores you type in, with your trend against your target and section averages.',
      },
      {
        path: '/coach',
        label: 'AI Study Coach',
        icon: Compass,
        status: 'ready',
        phase: 7,
        summary: 'A daily briefing and next steps worked out from your real planner, flashcards, goals and answers.',
      },
      {
        path: '/goals',
        label: 'Goals & Milestones',
        icon: Flag,
        status: 'ready',
        summary: 'Milestones on the way to your target score.',
      },
    ],
  },
]

export const HOME_ITEM: NavItem = {
  path: '/',
  label: 'Home',
  icon: LayoutDashboard,
  status: 'ready',
  summary: 'Start my day: your routine one step at a time, your pinned pages and your dashboard.',
  keywords: ['dashboard', 'today', 'start my day', 'routine'],
}

const PAGES = new Map(PAGE_LIST.flatMap((g) => g.items).map((i) => [i.path, i]))
const page = (path: string): NavItem => {
  const item = PAGES.get(path)
  if (!item) throw new Error(`nav: no page ${path}`)
  return item
}

type GroupSpec = Omit<NavGroup, 'sections' | 'items'> & { sections: [label: string, paths: string[]][] }

const GROUP_SPECS: GroupSpec[] = [
  {
    id: 'plan',
    label: 'Plan',
    blurb: 'Your day, your calendar and your goals',
    emoji: '🗓️',
    icon: CalendarDays,
    tint: 1,
    sections: [
      ['Today', ['/planner', '/study-log', '/focus', '/calendar']],
      ['Goals and scores', ['/goals', '/scores', '/aamc']],
    ],
  },
  {
    id: 'learn',
    label: 'Learn',
    blurb: 'Content, books, cards and the Lab',
    emoji: '📚',
    icon: GraduationCap,
    tint: 2,
    sections: [
      ['Study path', ['/learn', '/content-map', '/knowledge-map']],
      ['Read, watch, ask', ['/notebooks', '/library', '/videos', '/tutor', '/notes']],
      ['Remember', ['/quick-recall', '/label', '/sheets', '/flashcards', '/mnemonics', '/recall']],
      ['See it', ['/lab', '/confusions', '/spot']],
    ],
  },
  {
    id: 'practice',
    label: 'Practice & review',
    blurb: 'Questions, CARS, drills and your misses',
    emoji: '✍️',
    icon: PenLine,
    tint: 3,
    sections: [
      ['Questions and exams', ['/practice', '/mixed', '/questions', '/exam-simulator', '/puzzles']],
      ['CARS', ['/cars', '/cars/author', '/cars/traps']],
      ['Skill drills', ['/problems', '/training', '/drills', '/data-drills', '/research', '/experiments', '/equations', '/mental-math']],
      ['Review your misses', ['/exam-review', '/game-review']],
    ],
  },
  {
    id: 'progress',
    label: 'Progress',
    blurb: 'Your brain model, stats and rewards',
    emoji: '📈',
    icon: BarChart3,
    tint: 4,
    sections: [
      ['How you learn', ['/brain', '/analytics', '/endurance', '/training-load', '/methods']],
      ['Celebrate', ['/wrapped', '/rewards']],
    ],
  },
]

/** The menu: four groups, each split into short sections. Every page is in exactly one. */
export const NAV_GROUPS: NavGroup[] = GROUP_SPECS.map((g) => {
  const sections = g.sections.map(([label, paths]) => ({ label, items: paths.map(page) }))
  return { ...g, sections, items: sections.flatMap((s) => s.items) }
})

/**
 * Pages that were combined: one menu entry, shown as tabs (PageTabs.tsx). Each
 * tab keeps its own address, so old links, pins and bookmarks still work. The
 * first tab is the menu page.
 */
export interface Hub { title: string; tabs: { path: string; label: string }[] }
export const HUBS: Hub[] = [
  { title: 'Home', tabs: [{ path: '/', label: 'Today' }, { path: '/coach', label: 'AI Study Coach' }] },
  { title: 'AAMC Content Map', tabs: [{ path: '/content-map', label: 'AAMC outline' }, { path: '/subjects', label: 'Subjects & Topics' }] },
  { title: 'Practice Sets', tabs: [{ path: '/practice', label: 'My sets' }, { path: '/pipeline', label: 'Question Pipeline' }] },
  { title: 'My misses', tabs: [{ path: '/exam-review', label: 'Exam Review' }, { path: '/mistakes', label: 'Mistake Notebook' }, { path: '/recovery', label: 'Point Recovery' }] },
  { title: 'Performance Analytics', tabs: [{ path: '/analytics', label: 'What I miss' }, { path: '/calibration', label: 'Confidence' }, { path: '/blind-spots', label: 'Blind spots' }] },
]

/** The combined page an address is a tab of (exact address only: /practice/abc has no tabs). */
export const hubOf = (pathname: string): Hub | undefined => HUBS.find((h) => h.tabs.some((t) => t.path === pathname))

/** The menu page for a tab (/mistakes/… → /exam-review), or the address itself. */
export function menuPathOf(pathname: string): string {
  const hub = HUBS.find((h) => h.tabs.slice(1).some((t) => pathname === t.path || pathname.startsWith(`${t.path}/`)))
  return hub ? hub.tabs[0].path : pathname
}

/** Pages reached through a tab of another menu page. */
export const TAB_PAGES: NavItem[] = HUBS.flatMap((h) => h.tabs.slice(1).map((t) => page(t.path)))

/** Pages that are in the app but not in the menu (one level deeper); search finds them. */
export const EXTRA_PAGES: NavItem[] = [
  ...TAB_PAGES,
  { path: '/planner/phases', label: 'Study phases', icon: Flag, status: 'ready', summary: 'Six adjustable phases fitted to your exam date and weekly hours.', keywords: ['phase', 'schedule', 'catch up'] },
  { path: '/planner/review-schedule', label: 'Review schedule', icon: CalendarDays, status: 'ready', summary: 'Spaced reviews of the topics you studied.', keywords: ['spaced', 'review'] },
  { path: '/training/detective', label: 'Distractor Detective', icon: Dumbbell, status: 'ready', summary: 'Name the trap in wrong answer choices.', keywords: ['trap', 'distractor'] },
  { path: '/training/reverse', label: 'Reverse Flashcards', icon: Layers, status: 'ready', summary: 'Answer to mechanism: work backwards from the result.', keywords: ['reverse', 'cards'] },
]

export const SETTINGS_ITEM: NavItem = {
  path: '/settings',
  label: 'Settings & Integrations',
  icon: Settings,
  status: 'ready',
  summary: 'Profile, exam date, target score, appearance and integrations.',
}

export const SANDBOX_ITEM: NavItem = {
  path: '/sandbox',
  label: 'Sandbox',
  icon: TestTubes,
  status: 'ready',
  summary: 'Test features, questions and exams without touching your real study statistics.',
}

export const ALL_NAV_ITEMS: NavItem[] = [HOME_ITEM, ...NAV_GROUPS.flatMap((g) => g.items), SANDBOX_ITEM, SETTINGS_ITEM]

/** Everything search can open. */
export const SEARCHABLE_PAGES: NavItem[] = [...ALL_NAV_ITEMS, ...EXTRA_PAGES]

/** The group a path belongs to (sub-pages count: /practice/abc → Practice). */
export function groupOf(address: string): NavGroup | undefined {
  const pathname = menuPathOf(address)
  const best = NAV_GROUPS.flatMap((g) => g.items.map((i) => ({ g, p: i.path }))).filter(({ p }) => pathname === p || pathname.startsWith(`${p}/`)).sort((a, b) => b.p.length - a.p.length)[0]
  return best?.g
}

/** The menu page or tab for a path, if it is one (exact match or a page under it). */
export function navItemFor(pathname: string): NavItem | undefined {
  return [...ALL_NAV_ITEMS, ...TAB_PAGES].filter((i) => (i.path === '/' ? pathname === '/' : pathname === i.path || pathname.startsWith(`${i.path}/`))).sort((a, b) => b.path.length - a.path.length)[0]
}

export const BrandIcon = Brain

/** Pages missing from NAV_GROUPS and HUBS, or listed twice (should be none; tested). */
export function misplacedPages(): string[] {
  const placed = [...NAV_GROUPS.flatMap((g) => g.items), ...TAB_PAGES].map((i) => i.path)
  const twice = placed.filter((p, i) => placed.indexOf(p) !== i)
  const missing = [...PAGES.keys()].filter((p) => !placed.includes(p))
  return [...missing, ...twice]
}
