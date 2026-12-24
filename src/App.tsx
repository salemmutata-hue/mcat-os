import { ReviewPage } from '@/features/review/ReviewPage'
import { FlashcardsPage } from '@/features/flashcards/FlashcardsPage'
import { ExamSimulatorPage } from '@/features/exam/ExamSimulatorPage'
import { ExamPage } from '@/features/exam/ExamPage'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/auth/AuthProvider'
import { RequireAuth } from '@/auth/RequireAuth'
import { AppShell } from '@/components/layout/AppShell'
import { ALL_NAV_ITEMS } from '@/components/layout/nav'
import { DataProvider } from '@/data/DataProvider'
import { LoginPage } from '@/features/auth/LoginPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { ModulePlaceholder } from '@/features/modules/ModulePlaceholder'
import { NotFound } from '@/features/modules/NotFound'
import { CanvasNotePage } from '@/features/canvas/CanvasNotePage'
import { NotebookPage } from '@/features/notebooks/NotebookPage'
import { NotebooksPage } from '@/features/notebooks/NotebooksPage'
import { NotesPage } from '@/features/notes/NotesPage'
import { MistakeNotebookPage } from '@/features/practice/MistakeNotebookPage'
import { QuestionBankPage } from '@/features/practice/QuestionBankPage'
import { PracticeSetPage } from '@/features/practice-sets/PracticeSetPage'
import { PracticeSetsPage } from '@/features/practice-sets/PracticeSetsPage'
import { ResourcesPage } from '@/features/resources/ResourcesPage'
import { ReaderPage } from '@/features/reader/ReaderPage'
import { BesidePage } from '@/features/split/BesidePage'
import { PlannerPage } from '@/features/planner/PlannerPage'
import { AnalyticsPage } from '@/features/analytics/AnalyticsPage'
import { DrillsPage } from '@/features/drills/DrillsPage'
import { ScoreLogPage } from '@/features/scores/ScoreLogPage'
import { AamcPage } from '@/features/aamc/AamcPage'
import { DataDrillsPage } from '@/features/data-drills/DataDrillsPage'
import { EquationsPage } from '@/features/equations/EquationsPage'
import { MentalMathPage } from '@/features/mental-math/MentalMathPage'
import { PipelinePage } from '@/features/pipeline/PipelinePage'
import { TrainingPage } from '@/features/training/TrainingPage'
import { DetectivePage } from '@/features/training/DetectivePage'
import { ReversePage } from '@/features/training/ReversePage'
import { DebriefPage } from '@/features/debrief/DebriefPage'
import { CarsPage } from '@/features/cars/CarsPage'
import { AuthorChairPage } from '@/features/cars/AuthorChairPage'
import { TrapTrainingPage } from '@/features/cars/TrapTrainingPage'
import { CalendarPage } from '@/features/planner/CalendarPage'
import { GoalsPage } from '@/features/planner/GoalsPage'
import { TutorPage } from '@/features/tutor/TutorPage'
import { CoachPage } from '@/features/coach/CoachPage'
import { KnowledgeMapPage } from '@/features/knowledge-map/KnowledgeMapPage'
import { ReviewSchedulePage } from '@/features/planner/ReviewSchedulePage'
import { StudyPhasesPage } from '@/features/planner/StudyPhasesPage'
import { StudyLogPage } from '@/features/sessions/StudyLogPage'
import { FocusPage } from '@/features/focus/FocusPage'
import { SettingsPage } from '@/features/settings/SettingsPage'
import { CalibrationPage } from '@/features/calibration/CalibrationPage'
import { EndurancePage } from '@/features/endurance/EndurancePage'
import { GameReviewListPage, GameReviewPage } from '@/features/game-review/GameReviewPage'
import { PuzzlesPage } from '@/features/puzzles/PuzzlesPage'
import { TrainingLoadPage } from '@/features/load/TrainingLoadPage'
import { BlindSpotsPage } from '@/features/blindspots/BlindSpotsPage'
import { BrainPage } from '@/features/brain/BrainPage'
import { MethodsPage } from '@/features/methods/MethodsPage'
import { MixedPage } from '@/features/mixed/MixedPage'
import { ExperimentsPage } from '@/features/experiments/ExperimentsPage'
import { ResearchRoomPage } from '@/features/research/ResearchRoomPage'
import { ThemeProvider } from '@/theme/ThemeProvider'
import { TopicsPage } from '@/features/topics/TopicsPage'
import { TopicWorkspacePage } from '@/features/topics/TopicWorkspacePage'
import { VideosPage } from '@/features/videos/VideosPage'
import { BuddyPage } from '@/features/buddy/BuddyPage'
import { ContentMapPage } from '@/features/content-map/ContentMapPage'
import { ContentTopicPage } from '@/features/content-map/ContentTopicPage'
import { RecallPage } from '@/features/recall/RecallPage'
import { MnemonicsPage } from '@/features/mnemonics/MnemonicsPage'
import { CheckPage } from '@/features/learn/CheckPage'
import { ConceptPage } from '@/features/learn/ConceptPage'
import { LearnPage } from '@/features/learn/LearnPage'
import { LessonPage } from '@/features/learn/LessonPage'
import { LevelPage } from '@/features/learn/LevelPage'
import { SubtopicPage } from '@/features/learn/SubtopicPage'
import { SheetPage } from '@/features/sheets/SheetPage'
import { SheetsPage } from '@/features/sheets/SheetsPage'
import { LabPage } from '@/features/lab/LabPage'
import { LabModulePage } from '@/features/lab/LabModulePage'
import { ConfusionsPage } from '@/features/confusions/ConfusionsPage'
import { ConfusionPairPage } from '@/features/confusions/ConfusionPairPage'
import { SpotPage } from '@/features/spot/SpotPage'
import { QuickRecallPage } from '@/features/quick-recall/QuickRecallPage'
import { SandboxPage } from '@/features/sandbox/SandboxPage'
import { RecoveryPage } from '@/features/recovery/RecoveryPage'
import { WrappedPage } from '@/features/wrapped/WrappedPage'
import { UpdateWatcher } from '@/features/update/UpdateWatcher'
import { RewardsPage } from '@/features/rewards/RewardsPage'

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
  '/sandbox': <SandboxPage />,
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/buddy/:token" element={<BuddyPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          {ALL_NAV_ITEMS.filter((i) => i.path !== '/').map((item) => (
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
          <Route path="learn/concept/:n" element={<ConceptPage />} />
          <Route path="learn/concept/:n/check" element={<CheckPage />} />
          <Route path="learn/lesson/:lessonId" element={<LessonPage />} />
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
