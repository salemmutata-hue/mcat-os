import {
  BarChart3,
  BookMarked,
  BookOpen,
  BookOpenText,
  Brain,
  CalendarDays,
  ClipboardCheck,
  Compass,
  FileQuestion,
  Flag,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Library,
  ListChecks,
  MessageSquare,
  Network,
  NotebookPen,
  PenLine,
  Settings,
  Timer,
  TriangleAlert,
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
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Today',
    items: [
      { path: '/', label: 'Dashboard', icon: LayoutDashboard, status: 'ready', summary: 'Your daily command center.' },
      {
        path: '/planner',
        label: 'Study Planner',
        icon: ListChecks,
        status: 'ready',
        summary: 'Plan study tasks with subject, topic, priority and time estimates.',
        upcoming: ['Monthly view', 'Google Calendar'],
      },
      {
        path: '/study-log',
        label: 'Study Log',
        icon: Timer,
        status: 'ready',
        summary: 'Log the time you actually study, with optional timer.',
        upcoming: ['Pomodoro and deep-focus modes', 'Comparing study methods against later performance'],
      },
      {
        path: '/calendar',
        label: 'Calendar',
        icon: CalendarDays,
        status: 'planned',
        phase: 4,
        summary: 'See study tasks alongside your real commitments.',
        upcoming: [
          'Google Calendar connection (read availability, create study events)',
          'You approve every proposed calendar change first',
          'Calendar file export as an alternative',
        ],
      },
    ],
  },
  {
    label: 'Learn',
    items: [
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
        path: '/flashcards',
        label: 'Flashcards',
        icon: Layers,
        status: 'ready',
        phase: 5,
        summary: 'Spaced repetition with an evidence-based scheduler (FSRS), Anki import and export, and cards from missed questions.',
        upcoming: ['Anki package (.apkg) import with review history', 'AI-written cards from your read chapters', 'Retention statistics'],
      },
      {
        path: '/tutor',
        label: 'AI Tutor',
        icon: MessageSquare,
        status: 'planned',
        phase: 7,
        summary: 'Explanations grounded in your own textbooks, with citations.',
        upcoming: ['Explanation modes (simple, visual, Socratic, MCAT depth)', 'Cites your sources and flags general knowledge', 'Voice input'],
      },
      {
        path: '/knowledge-map',
        label: 'Knowledge Map',
        icon: Network,
        status: 'planned',
        phase: 9,
        summary: 'How concepts connect, and which prerequisites to shore up.',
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
        path: '/cars',
        label: 'CARS Trainer',
        icon: BookOpenText,
        status: 'ready',
        summary: 'CARS passages from your files or AI-written, at AAMC pace, with accuracy by skill and pace over time.',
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
        label: 'Exam Review',
        icon: BookOpen,
        status: 'ready',
        summary: 'Every question you missed or were unsure of, across practice sets and timed tests, with one-click redo.',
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
        path: '/coach',
        label: 'AI Study Coach',
        icon: Compass,
        status: 'planned',
        phase: 7,
        summary: 'Daily briefings and schedule suggestions grounded in your actual progress.',
      },
      {
        path: '/goals',
        label: 'Goals & Milestones',
        icon: Flag,
        status: 'planned',
        phase: 4,
        summary: 'Milestones on the way to your target score.',
      },
    ],
  },
]

export const SETTINGS_ITEM: NavItem = {
  path: '/settings',
  label: 'Settings & Integrations',
  icon: Settings,
  status: 'ready',
  summary: 'Profile, exam date, target score, appearance and integrations.',
}

export const ALL_NAV_ITEMS: NavItem[] = [...NAV_GROUPS.flatMap((g) => g.items), SETTINGS_ITEM]

export const BrandIcon = Brain
