# Roadmap

Phases follow dependency order. Phase numbers match the "Planned for phase N"
labels inside the app. Target: a **usable first release around 2026-12-15**,
then improvements based on real daily use.

## Phase 1 — Foundation ✅ (v0.1.0, 2026-12-08)
- [x] Vite + React + TypeScript + Tailwind project, GitHub repo
- [x] Design system (forest/sage/cream/gold, light + dark), reusable components
- [x] Responsive layout, grouped collapsible sidebar, routing, empty states
- [x] Auth architecture (Supabase email/password) + local mode fallback
- [x] Profile and settings: name, exam date, target score, weekly goal, time zone, theme
- [x] Dashboard with real widgets + honest placeholders, show/hide/reorder
- [x] Study tasks (planner, day view, overdue handling) and study sessions (log + timer)
- [x] Database migration with RLS, tested on PostgreSQL
- [x] Data export (JSON); one-tap full backup + restore into any account
- [x] Documentation set

## First release (target ~2026-12-15)
- [x] Run the foundation migrations on Supabase; sign-up works on the live app
- [x] Free hosting with automatic deploys from `main` (Vercel)
- [x] Phase 2 core: AAMC curriculum tables, topics, topic workspaces, notes
- [x] Planner: week view, editing tasks, topic links, minutes logged per task
- [x] PWA install (manifest + icons)
- [x] Question-attempt and mistake logging (manual entry), feeding the dashboard
- [x] Settings: account deletion; scheduled data export reminder

## Phase 2 — Curriculum and topic workspaces (core done)
AAMC Content Map done (outline subtopics, study workflow, Study Next).
Remaining: merge and reorder topics, learning objectives editor, prerequisites.
Sections, disciplines, topics, subtopics, concepts (many-to-many); edit, merge,
reorder; topic workspace pages; personal notes linked to topics.

## Phase 3 — Resource library
Done: links library (Drive/YouTube/web links with type, topic, notes,
favorites, search, bulk paste) and a Resources section in topic workspaces;
Google Drive folder import with suggested type/subject; duplicate finder;
uploads to private storage (50 MB per file on the free plan).
Built (Gemini, paid, $5/month cap): extract PDF text, tag chapters to AAMC
categories with real page references ("Where to read"); original AAMC-style
practice sets from the user's textbooks with page citations (tutor mode).
Next: timed mode and AI practice full-lengths with raw percent only (Phase 8). Never copy third-party question banks such as UWorld.
Remaining:
Supabase Storage (private bucket), uploads with metadata (title, edition,
chapter, pages), tags and topic links, search/filter/favorites/recents,
previews, duplicate detection, video library with preferred creators.
No AI processing yet.

## Phase 4 — Planning and calendar
Done: content review schedule generation (days, hours, rest days, reading
pace, preferred books) with preview before adding to the planner;
redistributing missed tasks (Catch up); month view; weekly availability
(study time per weekday, days off), `.ics` export, goals and milestones, and
Google Calendar (busy times → suggested hours; tasks synced to a dedicated
calendar after you approve the changes).
Availability inputs (work, church, personal, rest days, preferred times),
schedule generation, weekly/monthly views, redistributing missed tasks, goals
and milestones, `.ics` export, then Google Calendar (read availability →
propose → user approves → write to a dedicated MCAT calendar).

## Phase 5 — Questions and flashcards
Already done: manual attempt logging with confidence (first release);
question bank imported from the user's own question files, with tutor-mode
practice sets (raw % only). Timed test mode and Exam Review (PR 32).
Flashcards with FSRS, cards from missed questions, Anki plain-text import
and export (PR "flashcards"). Still to do: .apkg import with review history,
retention statistics. AI-written cards from read chapters done.
Question bank (manual + import), attempts with confidence/guessing/time, tutor
and timed quizzes, full attempt review. Flashcards with FSRS, Anki import and
export (preserving progress), cards from mistakes.

## Phase 6 — Mistakes and analytics
Already done: mistake notebook basics, strongest/weakest topics with minimum data,
Performance Analytics (kinds of misses, by area/section/skill/format, per exam)
with a study plan that adds tasks to the planner; "Why am I stuck?" rule-based
diagnostics. [x] Mental Endurance (accuracy, speed and guessing across a sitting). [x] Blind Spot Detector. [x] Study Method Experiment. [x] Experiment and Research Room (10-step scientific reasoning studies).
Mistake notebook with categories and recurring patterns; performance
analytics with filters and observation counts; strongest/weakest topics;
"Why am I stuck?" rule-based diagnostics.

## Phase 7 — AI (requires Salem's approval for paid API usage)
Notebooks (started 2026-12-09, NotebookLM-style; there is no NotebookLM API,
so MCAT OS has its own): [x] subject/subtopic notebooks with sources,
[x] grounded chat, "Teach me" and study guides with page citations
(full-text page search, not yet pgvector), [x] notes canvas (typing,
pictures, Apple Pencil; endless, paged portrait/landscape, blank; PDF import),
[x] mind maps, [x] audio overviews (device voices).
Edge Functions holding keys, usage limits and cost dashboard, document
extraction + chunking + pgvector retrieval with citations, AI tutor (modes,
Socratic), AI coach and daily reflection ([x] rule-based coach, [x] daily
check-in feeding the briefing, [x] weekly summary), [x] voice input (browser speech-to-text) and [x] reasoning review (Exam Review).

## Phase 8 — Exam simulator and review
Verify current AAMC structure and timing; import with manual verification;
simulator (timers, breaks, highlight, strikeout, flag, autosave); post-exam
review workspace and remediation plan; scores only from validated conversions.
Done: structure and pace verified on the AAMC site; simulator built from the
user's question files (sections, AAMC pace, breaks, highlight/strikeout/flag,
autosave); raw scores; Exam Review. AI-written questions fill short sections
(CARS original passages). Remediation: "What I missed + study plan" from each exam (Performance Analytics).
Score Log for scores typed in from official/third-party full-lengths (trend vs target, section averages); spaced redo of misses; AI reasoning review.

## Phase 9 — Knowledge map, CARS training, polish
Done: CARS Trainer (passages from files or AI, pace per passage, skill and
weekly tracking).
Concept graph and prerequisite gaps, CARS-specific tracking and practice,
adaptive learning engine refinements, account deletion flow, scheduled backups.
- [x] Sandbox mode for testing features, questions and exams without touching real stats (Salem, 2026-12-15).

## Phase 10 — Getting ahead (Salem, 2026-12-14)
- [x] Confidence calibration: sure / unsure / guessed vs results, lucky guesses, under/over-rated areas
- [x] Interleaved mixed sets weighted toward due redos and weak areas
- [x] Pacing heatmap by section and question type, plus a skip-and-return drill
- [x] AI experiment passages from real recent paper abstracts (cited, no invented data)
- [x] Socratic tutor on misses (leading questions before the explanation)

## Phase 11 — Interactive learning laboratory (Salem, 2026-12-14)
Science Lab (/lab): simulations with Explore, Predict and Challenge modes, built on
stated textbook equations in plain app code (no AI). One PR per subject.
- [x] Lab framework, record in profile preferences (no migration)
- [x] Biochemistry: Michaelis–Menten, inhibition, Lineweaver–Burk, protein structure, amino acid charge, metabolic regulation, hemoglobin
- [x] General Chemistry: acid-base, titration, buffers, equilibrium, Le Chatelier, gas laws, thermodynamics, electrochemistry
- [x] Physics: circuits, fluids, optics, lenses and mirrors, waves and sound, forces, work and energy, pressure and buoyancy
- [x] Organic Chemistry: geometry, stereochemistry, functional groups, reactions, spectroscopy, acidity trends
- [x] Biology: membrane transport, osmosis, cardiovascular, endocrine feedback, respiratory, kidney
- [x] Psychology & Sociology: classical and operant conditioning, memory, cognitive biases, research methods, social scenarios
- [x] Confusion Library (/confusions): 10 starting pairs, sorting challenge, suggestions from your mistakes, your own comparisons

## Phase 12 — Question training and math drills (Salem, 2026-12-14)
- [x] Mental math drills: 14 calculation skills, timed races, personal records, adaptive levels
- [x] Predict the Answer: hide the choices, predict first, track whether choices help or hurt
- [x] Distractor Detective: classify why each wrong choice is wrong; track the traps that catch you
- [x] Blind Review after timed sets: re-answer chosen questions before the key, compare timed vs untimed
- [x] Reverse flashcards: see the answer, build the question and the mechanism
- [x] Question Mutation Engine: AI variations of a missed question, labelled as AI-generated, saved for practice
- [x] Point Recovery Center: misses by confirmed cause, recurring errors, traps, timing, answer changes, lucky guesses, corrective exercises and a training session built from them

## Phase 13 — Wrapped and rewards (Salem, 2026-12-15)
- [x] MCAT Wrapped: weekly and monthly recaps from recorded activity, story mode, picture/report export
- [x] Rewards and customization (optional and configurable): badges, subject awards, themes, avatar, mystery rewards, personal reward list, weekly challenges, streak protection, rest days

## Phase 14 — One connected loop (Salem, 2026-12-15, from the competition review)
- [x] Today's Loop: warm up → learn → practise → fix → reflect, filled from real activity
- [x] See it, fix it: every miss links to its Lab simulation, Confusion pair, mnemonic, video and Content Map topic
- [x] Training Load & Readiness (this week vs your usual, sleep and energy)
- [x] Game Review / Passage Autopsy: replay a sitting with recorded time, changes, flags and labels
- [x] Daily Puzzle from your own misses (+ Puzzle Rush)
- [x] AAMC percentiles on the Score Log (AAMC's 2026–27 table)
- [x] Start my day: one button on Home that walks through the daily routine step by step (Salem, 2026-12-24)

## Phase 16 — Digital brain model (Salem, 2026-12-20)
- [x] Brain Model page: per-concept profile over ten dimensions from real activity, with evidence counts
- [x] Next assignment from the biggest gap, one tap into today's plan
- [x] Feed the model into Today's Loop, Mixed Practice weighting, Study Next and Catch up (each pick says why)
- [x] Question Pipeline: steady batches of checked AI questions aimed at the model's gaps (blind re-solve + review, tagged to subtopic and skill)

## Phase 15 — Less back and forth (Salem, 2026-12-15)
- [x] Tagged chapters open your own PDF at the tagged page
- [x] Side by side: notes next to a book or video, in the app or as two iPad windows

## Phase 16 — CARS reasoning (Salem, 2026-12-20)
- [x] Evidence mode: mark the passage lines that prove your answer before submitting; compare them with the explanation's lines in review
- [x] Author's chair: how would the author respond to a new scenario?
- [x] CARS trap training: extreme, unsupported, outside knowledge, half-right, misrepresented author, scope shift, contradicts the passage
- [x] Reading performance: passage time, revisits, highlights, answer times, recommendations, daily passage with progressive difficulty
