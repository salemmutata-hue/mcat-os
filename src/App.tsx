import { lazy, Suspense, type ComponentType } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/auth/AuthProvider'
import { RequireAuth } from '@/auth/RequireAuth'
import { AppShell } from '@/components/layout/AppShell'
import { ALL_NAV_ITEMS, TAB_PAGES } from '@/components/layout/nav'
import { DataProvider } from '@/data/DataProvider'
import { LoginPage } from '@/features/auth/LoginPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { ModulePlaceholder } from '@/features/modules/ModulePlaceholder'
import { NotFound } from '@/features/modules/NotFound'
import { UpdateWatcher } from '@/features/update/UpdateWatcher'
import { ThemeProvider } from '@/theme/ThemeProvider'

/**
 * Pages load when you first open them, so the app starts fast. Home comes with
 * the app itself. AppShell shows a spinner while a page loads, and a message
 * with a reload button if it can't.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- pages take different props; the type of each is kept.
const page = <N extends string, M extends { [K in N]: ComponentType<any> }>(load: () => Promise<M>, name: N) => lazy(async () => ({ default: (await load())[name] }))

const ReviewPage = page(() => import('@/features/review/ReviewPage'), 'ReviewPage')
const FlashcardsPage = page(() => import('@/features/flashcards/FlashcardsPage'), 'FlashcardsPage')
const ExamSimulatorPage = page(() => import('@/features/exam/ExamSimulatorPage'), 'ExamSimulatorPage')
const ExamPage = page(() => import('@/features/exam/ExamPage'), 'ExamPage')
const CanvasNotePage = page(() => import('@/features/canvas/CanvasNotePage'), 'CanvasNotePage')
const NotebookPage = page(() => import('@/features/notebooks/NotebookPage'), 'NotebookPage')
const NotebooksPage = page(() => import('@/features/notebooks/NotebooksPage'), 'NotebooksPage')
const NotesPage = page(() => import('@/features/notes/NotesPage'), 'NotesPage')
const MistakeNotebookPage = page(() => import('@/features/practice/MistakeNotebookPage'), 'MistakeNotebookPage')
const QuestionBankPage = page(() => import('@/features/practice/QuestionBankPage'), 'QuestionBankPage')
const PracticeSetPage = page(() => import('@/features/practice-sets/PracticeSetPage'), 'PracticeSetPage')
const PracticeSetsPage = page(() => import('@/features/practice-sets/PracticeSetsPage'), 'PracticeSetsPage')
const ResourcesPage = page(() => import('@/features/resources/ResourcesPage'), 'ResourcesPage')
const ReaderPage = page(() => import('@/features/reader/ReaderPage'), 'ReaderPage')
const BesidePage = page(() => import('@/features/split/BesidePage'), 'BesidePage')
const PlannerPage = page(() => import('@/features/planner/PlannerPage'), 'PlannerPage')
const AnalyticsPage = page(() => import('@/features/analytics/AnalyticsPage'), 'AnalyticsPage')
const DrillsPage = page(() => import('@/features/drills/DrillsPage'), 'DrillsPage')
const ScoreLogPage = page(() => import('@/features/scores/ScoreLogPage'), 'ScoreLogPage')
const AamcPage = page(() => import('@/features/aamc/AamcPage'), 'AamcPage')
const DataDrillsPage = page(() => import('@/features/data-drills/DataDrillsPage'), 'DataDrillsPage')
const EquationsPage = page(() => import('@/features/equations/EquationsPage'), 'EquationsPage')
const MentalMathPage = page(() => import('@/features/mental-math/MentalMathPage'), 'MentalMathPage')
const PipelinePage = page(() => import('@/features/pipeline/PipelinePage'), 'PipelinePage')
const TrainingPage = page(() => import('@/features/training/TrainingPage'), 'TrainingPage')
const DetectivePage = page(() => import('@/features/training/DetectivePage'), 'DetectivePage')
const ReversePage = page(() => import('@/features/training/ReversePage'), 'ReversePage')
const DebriefPage = page(() => import('@/features/debrief/DebriefPage'), 'DebriefPage')
const CarsPage = page(() => import('@/features/cars/CarsPage'), 'CarsPage')
const AuthorChairPage = page(() => import('@/features/cars/AuthorChairPage'), 'AuthorChairPage')
const TrapTrainingPage = page(() => import('@/features/cars/TrapTrainingPage'), 'TrapTrainingPage')
const CalendarPage = page(() => import('@/features/planner/CalendarPage'), 'CalendarPage')
const GoalsPage = page(() => import('@/features/planner/GoalsPage'), 'GoalsPage')
const LabelPage = page(() => import('@/features/label/LabelPage'), 'LabelPage')
const TutorPage = page(() => import('@/features/tutor/TutorPage'), 'TutorPage')
const CoachPage = page(() => import('@/features/coach/CoachPage'), 'CoachPage')
const KnowledgeMapPage = page(() => import('@/features/knowledge-map/KnowledgeMapPage'), 'KnowledgeMapPage')
const ReviewSchedulePage = page(() => import('@/features/planner/ReviewSchedulePage'), 'ReviewSchedulePage')
const StudyPhasesPage = page(() => import('@/features/planner/StudyPhasesPage'), 'StudyPhasesPage')
const StudyLogPage = page(() => import('@/features/sessions/StudyLogPage'), 'StudyLogPage')
const FocusPage = page(() => import('@/features/focus/FocusPage'), 'FocusPage')
const SettingsPage = page(() => import('@/features/settings/SettingsPage'), 'SettingsPage')
const CalibrationPage = page(() => import('@/features/calibration/CalibrationPage'), 'CalibrationPage')
const EndurancePage = page(() => import('@/features/endurance/EndurancePage'), 'EndurancePage')
const GameReviewListPage = page(() => import('@/features/game-review/GameReviewPage'), 'GameReviewListPage')
const GameReviewPage = page(() => import('@/features/game-review/GameReviewPage'), 'GameReviewPage')
const PuzzlesPage = page(() => import('@/features/puzzles/PuzzlesPage'), 'PuzzlesPage')
const TrainingLoadPage = page(() => import('@/features/load/TrainingLoadPage'), 'TrainingLoadPage')
const BlindSpotsPage = page(() => import('@/features/blindspots/BlindSpotsPage'), 'BlindSpotsPage')
const BrainPage = page(() => import('@/features/brain/BrainPage'), 'BrainPage')
const MethodsPage = page(() => import('@/features/methods/MethodsPage'), 'MethodsPage')
const MixedPage = page(() => import('@/features/mixed/MixedPage'), 'MixedPage')
const ExperimentsPage = page(() => import('@/features/experiments/ExperimentsPage'), 'ExperimentsPage')
const ResearchRoomPage = page(() => import('@/features/research/ResearchRoomPage'), 'ResearchRoomPage')
const TopicsPage = page(() => import('@/features/topics/TopicsPage'), 'TopicsPage')
const TopicWorkspacePage = page(() => import('@/features/topics/TopicWorkspacePage'), 'TopicWorkspacePage')
const VideosPage = page(() => import('@/features/videos/VideosPage'), 'VideosPage')
const BuddyPage = page(() => import('@/features/buddy/BuddyPage'), 'BuddyPage')
const ContentMapPage = page(() => import('@/features/content-map/ContentMapPage'), 'ContentMapPage')
const ContentTopicPage = page(() => import('@/features/content-map/ContentTopicPage'), 'ContentTopicPage')
const RecallPage = page(() => import('@/features/recall/RecallPage'), 'RecallPage')
const MnemonicsPage = page(() => import('@/features/mnemonics/MnemonicsPage'), 'MnemonicsPage')
const GuidedPage = page(() => import('@/features/guided/GuidedPage'), 'GuidedPage')
const GuidedSkillPage = page(() => import('@/features/guided/SkillPage'), 'SkillPage')
const CheckPage = page(() => import('@/features/learn/CheckPage'), 'CheckPage')
const ConceptPage = page(() => import('@/features/learn/ConceptPage'), 'ConceptPage')
const LearnPage = page(() => import('@/features/learn/LearnPage'), 'LearnPage')
const LessonPage = page(() => import('@/features/learn/LessonPage'), 'LessonPage')
const ListenPage = page(() => import('@/features/learn/listen/ListenPage'), 'ListenPage')
const LevelPage = page(() => import('@/features/learn/LevelPage'), 'LevelPage')
const SubtopicPage = page(() => import('@/features/learn/SubtopicPage'), 'SubtopicPage')
const SheetPage = page(() => import('@/features/sheets/SheetPage'), 'SheetPage')
const SheetsPage = page(() => import('@/features/sheets/SheetsPage'), 'SheetsPage')
const LabPage = page(() => import('@/features/lab/LabPage'), 'LabPage')
const LabModulePage = page(() => import('@/features/lab/LabModulePage'), 'LabModulePage')
const ConfusionsPage = page(() => import('@/features/confusions/ConfusionsPage'), 'ConfusionsPage')
const ConfusionPairPage = page(() => import('@/features/confusions/ConfusionPairPage'), 'ConfusionPairPage')
const SpotPage = page(() => import('@/features/spot/SpotPage'), 'SpotPage')
const QuickRecallPage = page(() => import('@/features/quick-recall/QuickRecallPage'), 'QuickRecallPage')
const SandboxPage = page(() => import('@/features/sandbox/SandboxPage'), 'SandboxPage')
const RecoveryPage = page(() => import('@/features/recovery/RecoveryPage'), 'RecoveryPage')
const WrappedPage = page(() => import('@/features/wrapped/WrappedPage'), 'WrappedPage')
const RewardsPage = page(() => import('@/features/rewards/RewardsPage'), 'RewardsPage')

const BUILT: Record<string, React.ReactNode> = {
  '/planner': <PlannerPage />,
  '/study-log': <StudyLogPage />,
  '/focus': <FocusPage />,
  '/settings': <SettingsPage />,
  '/subjects': <TopicsPage />,
  '/notes': <NotesPage />,
  '/notebooks': <NotebooksPage />,
  '/videos': <VideosPage />,
  '/tutor': <TutorPage />,
  '/coach': <CoachPage />,
  '/knowledge-map': <KnowledgeMapPage />,
  '/content-map': <ContentMapPage />,
  '/recall': <RecallPage />,
  '/questions': <QuestionBankPage />,
  '/practice': <PracticeSetsPage />,
  '/pipeline': <PipelinePage />,
  '/mistakes': <MistakeNotebookPage />,
  '/library': <ResourcesPage />,
  '/exam-review': <ReviewPage />,
  '/flashcards': <FlashcardsPage />,
  '/mnemonics': <MnemonicsPage />,
  '/exam-simulator': <ExamSimulatorPage />,
  '/analytics': <AnalyticsPage />,
  '/cars': <CarsPage />,
  '/cars/author': <AuthorChairPage />,
  '/cars/traps': <TrapTrainingPage />,
  '/goals': <GoalsPage />,
  '/calendar': <CalendarPage />,
  '/scores': <ScoreLogPage />,
  '/aamc': <AamcPage />,
  '/data-drills': <DataDrillsPage />,
  '/equations': <EquationsPage />,
  '/mental-math': <MentalMathPage />,
  '/training': <TrainingPage />,
  '/drills': <DrillsPage />,
  '/calibration': <CalibrationPage />,
  '/endurance': <EndurancePage />,
  '/training-load': <TrainingLoadPage />,
  '/game-review': <GameReviewListPage />,
  '/puzzles': <PuzzlesPage />,
  '/blind-spots': <BlindSpotsPage />,
  '/brain': <BrainPage />,
  '/recovery': <RecoveryPage />,
  '/wrapped': <WrappedPage />,
  '/rewards': <RewardsPage />,
  '/methods': <MethodsPage />,
  '/mixed': <MixedPage />,
  '/experiments': <ExperimentsPage />,
  '/research': <ResearchRoomPage />,
  '/learn': <LearnPage />,
  '/sheets': <SheetsPage />,
  '/lab': <LabPage />,
  '/confusions': <ConfusionsPage />,
  '/spot': <SpotPage />,
  '/quick-recall': <QuickRecallPage />,
  '/label': <LabelPage />,
  '/problems': <GuidedPage />,
  '/sandbox': <SandboxPage />,
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/buddy/:token" element={<Suspense fallback={null}><BuddyPage /></Suspense>} />
      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          {[...ALL_NAV_ITEMS, ...TAB_PAGES].filter((i) => i.path !== '/').map((item) => (
            <Route key={item.path} path={item.path.slice(1)} element={BUILT[item.path] ?? <ModulePlaceholder item={item} />} />
          ))}
          <Route path="planner/review-schedule" element={<ReviewSchedulePage />} />
          <Route path="planner/phases" element={<StudyPhasesPage />} />
          <Route path="training/detective" element={<DetectivePage />} />
          <Route path="training/reverse" element={<ReversePage />} />
          <Route path="scores/:logId/debrief" element={<DebriefPage />} />
          <Route path="library/:resourceId/read" element={<ReaderPage />} />
          <Route path="beside" element={<BesidePage />} />
          <Route path="subjects/:topicId" element={<TopicWorkspacePage />} />
          <Route path="content-map/:code" element={<ContentTopicPage />} />
          <Route path="recall/:code" element={<RecallPage />} />
          <Route path="problems/:skill" element={<GuidedSkillPage />} />
          <Route path="learn/concept/:n" element={<ConceptPage />} />
          <Route path="learn/concept/:n/check" element={<CheckPage />} />
          <Route path="learn/lesson/:lessonId" element={<LessonPage />} />
          <Route path="learn/lesson/:lessonId/listen" element={<ListenPage />} />
          <Route path="learn/:code" element={<SubtopicPage />} />
          <Route path="learn/:code/level/:level" element={<LevelPage />} />
          <Route path="learn/:code/skip" element={<LevelPage skip />} />
          <Route path="sheets/:code" element={<SheetPage />} />
          <Route path="lab/:moduleId" element={<LabModulePage />} />
          <Route path="confusions/:pairId" element={<ConfusionPairPage />} />
          <Route path="practice/:setId" element={<PracticeSetPage />} />
          <Route path="game-review/:setId" element={<GameReviewPage />} />
          <Route path="exam-simulator/:examId" element={<ExamPage />} />
          <Route path="notebooks/:notebookId" element={<NotebookPage />} />
          <Route path="notebooks/:notebookId/notes/:noteId" element={<CanvasNotePage />} />
          <Route path="notes/handwritten/:noteId" element={<CanvasNotePage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <BrowserRouter>
            <AppRoutes />
            <UpdateWatcher />
          </BrowserRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
