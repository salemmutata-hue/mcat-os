# Status

_Last updated: 2026-12-24 (v0.1.0 + unreleased Phase 2–13 work)_

## Working now
- ☀️ Start my day (src/features/day): the routine behind the top card on Home (`DoThisNext.tsx`): lesson → Explain it back → due cards → 10 questions → a CARS passage. `day.ts` works out each step from records, `load.ts` reads only what a step needs (the guide asks again after each answer), `store.ts` keeps today's place and skips in localStorage (`mcat-os:start-my-day`), `DayBar.tsx` is the guide in AppShell, downloaded only while it runs. Cards use the Today's Loop warm-up count. `listAttempts(since)` is new. No migration, no AI.
- 🏷️ Label from Memory (/label, src/features/label): 15 blank diagrams, 161 labels, dragged or typed. Labels are plain text in `parts.ts` (name, spot, blank, clue, accepted spellings), drawings in `art.tsx` (400 wide). Every label is a Quick Recall fact (`LABEL_FACTS`, front `#diagram/part`), so it uses the same saved answers, FSRS schedule, daily review on /flashcards, sheet weak spots and Brain Model link. A test checks that no label overlaps another or hides a spot. No migration, no AI.
- 🧗 Guided Problems (/problems, src/features/guided): watch, fill in, solo for each kind of calculation. A kind is a `Skill` in `skills/` whose problems come from a template function filled with numbers, so steps, answers and recognised slips agree; problem 0 is watched, 1 filled in, 2+ solo. To add one: write it in `skills/`, add its hand-worked answers to `ANSWERS` in guided.test.tsx. `check.ts` reads typed answers. Progress in prefs `guided`; solo answers logged as attempts with source "Guided problems" (again after 7+ days). Learn's look-around mode covers it. `build.ts` has the shared writing helpers. Built: 4E (15 kinds), 4C (11), 4A (11), 5A (6), 4B (7), 5E (6), 4D (7). 5B, 5C and 5D have next to no calculations and have none. A new area also needs a short name in `AREA_NAMES` in GuidedPage.tsx. No migration, no AI.
- 🎧 Listen mode (/learn/lesson/:id/listen, src/features/learn/listen): any lesson read aloud by the browser's free voices with silences to answer in. `script.ts` makes the script from the slides (nothing written twice), `speakable.ts` turns symbols, formulas and units into words (a test sweeps the whole course for symbols a voice would skip; add new ones there), `speaker.ts` plays it. Records no progress; place and settings in localStorage (`mcat-os:listen-place`, `mcat-os:listen-how`). Phones may stop the voice when the screen locks, so it holds a screen wake lock. The moon is a readable night view (borrows the dark theme); the black screen is a separate button. Not yet tried on a real phone. No migration, no AI, no cost.
- 🗂️ Combined pages: `HUBS` in nav.ts lists pages shown as tabs under one menu entry (My misses, Performance Analytics, Practice Sets, Content Map, Home). Each tab keeps its own address; `PageTabs.tsx` draws the title and tabs, and `PageHeader` hides its own title under them. No migration.
- 🧹 Whole-app cleanup: pages and lessons load on demand (`page()` in App.tsx, `useLessons` in learn/content/library.ts; first download 554 KB gzip, was 2,686). After changing lesson content run `npm run outline` (rewrites content/outline.json; a test fails if you forget). `PageFrame.tsx` = spinner, crash message, tab title, scroll position. `shareReads.ts` shares reads in flight; `everyRow` in supabaseRepository.ts reads past Supabase's 1,000-row limit. `useShowMore` for long lists. No migration.
- 📆 Quick Recall facts share the flashcard schedule: `recall.ts` keeps an FSRS memory per played fact (`quickRecall.mem`, via `remember`/`daysUntilDue` in flashcards/schedule.ts) and cards per day (`days`); `DailyFacts.tsx` shows due facts plus up to 10 new ones from finished Learn subtopics on /flashcards. Today's Loop and the coach count due facts. No migration.
- 🎨 Themed quizzes (/quick-recall?theme=groups, src/features/quick-recall/themes): 14 themes with quiz modes, 5 of them Psych/Soc (`mindTables.ts`; `lure` = look-alike always offered, `clash` = pairs never offered together). Content is plain tables in `tables.ts` (subtopic code first; `~` = molecule as SMILES, `@` = lens or mirror, `$` = formula, `{…}` = conditions); `themes.ts` turns column pairs into modes; `smiles.ts` lays molecules out and `Drawings.tsx` draws them. In reaction modes, other reactions that make the same product are never offered as wrong choices. Answers are saved in the same `quickRecall` pref. No migration, no AI.
- ⚡ Quick Recall (/quick-recall, src/features/quick-recall): fast quiz of basic facts for every AAMC subtopic. Facts are plain text in `facts/` (format in facts.ts: `@` set asked both ways, `@>` sorting set asked one way; wrong choices come from the same set, so no line may also be true for another). Last 5 answers per fact in prefs `quickRecall`; known = right the last two times. Feeds the Brain Model as Recall: one observation per fact, its latest answer (`recallResults`); weak recall there links to the game. Nothing is saved while Learn's "Just looking around" is on. No migration, no AI.
- 📖 Learn step by step (/learn, src/features/learn): the course. Content is data in `content/<topic>/` (types.ts: LearnSubtopic → lessons → slides; levels 1–4; mind map; connections); add a subtopic to `BUILT` in content/index.ts and a test checks it covers every AAMC outline point. Progress in prefs `learn`; level answers logged as attempts with source "Learning dashboard · Level n" (first time, then again after 7+ days); XP derived, not stored. Built: every AAMC subtopic of all 31 areas (582 lessons, 2,560 level questions). Learn also has a look-around switch (nothing recorded) and "Start over". Next: Salem's feedback on the lessons. No migration, no AI.
- 🏁 Foundation checkpoints (src/features/learn/check.ts, CheckPage.tsx): a mixed test per foundational concept made from the course's own level questions; saved in prefs `learn.checks` (results, lessons to go back to, unfinished run). Reset and look-around mode cover it.
- 🔄 Self-updating tabs (src/features/update/UpdateWatcher.tsx, src/lib/appVersion.ts): compares the asset names in the live index.html with the running ones; Supabase requests go through `countedFetch`, so a reload never cuts off a save.
- 🩺 Setup health check (src/features/settings/SetupHealthCard.tsx, checks in src/lib/setupChecks.ts): every migration listed with its SQL file; missing ones in order with reasons; `ai`/`notify` versions. New migrations need an entry in SETUP_STEPS (a test enforces it). Needs supabase-setup-check.sql for rules/functions.
- 📄 Summary Sheets (/sheets, src/features/sheets): topic and subtopic review sheets composed from the lesson data (sheet.ts), so new subtopics get one automatically; hand-made tables, formulas and traps per code in extras.ts (4E) and tables.ts (every other subtopic); equation sheet ids per subtopic in equationsFor.ts. Weak spots (weak.ts, WeakSpots.tsx): Quick Recall facts whose latest answer was wrong, listed, marked in the text by word matching, and drilled on the sheet with Quick Recall's own Round. Cover mode, short/full, search, print. No migration.
- 🧠 Brain Model drives study picks (src/features/brain/focus.ts, useBrainFocus): Study Next puts brain-model gaps right after due reviews (category gaps pick a topic inside the category), Today's Loop learn/practise steps follow it, Mixed Practice fills its weak share from the gaps first (🧠 chips + "Picked from your brain model" list), and Catch up puts tasks on a gap ahead of others of the same priority. Each pick shows the finding and its numbers; no clear gap = the old rules. No migration, no AI.
- 💾 One-tap backup + restore (Settings → Back up your data; src/data/backup.ts, `exportAll`/`restoreAll` in both repositories, browser settings via src/lib/backup.ts). Full export of every table with paging, optional book text; restore skips rows already there, remaps ids for another account. Uploaded files not included. No migration.
- 🏠 Home "Do this next" (src/features/dashboard/DoThisNext.tsx, from Today's Loop) + Pinned pages tiles; menu = Search, Home, Pinned, 4 collapsible groups with sections (src/components/layout/nav.ts NAV_GROUPS); page search Ctrl K (PageSearch.tsx, search.ts); pins in src/lib/pins.ts (prefs `pins`, starter set until changed). Every page and URL kept. No migration.
- 🏭 Question Pipeline (/pipeline, src/features/pipeline): batches of 6/9/12 original AI questions (passage + discrete) aimed at Brain Model gaps, then low-accuracy areas, then areas with too little evidence (least-covered Content Map subtopic first); tagged category + subtopic + skill, so answers feed the Brain Model. Each batch is written then independently checked in a fresh request (blind re-solve must match the key + review for flaws); invented sources, repeats and malformed questions are dropped. Optional auto batch once a day. Sets titled "🏭 Question Pipeline · …", labelled AI-written. Log in prefs `questionPipeline`. Needs `ai` redeploy 2026-12-20b; no migration.
- 🧍 Spot the Concept (/spot) + everyday stories for all 170 Psych/Soc starter terms (src/features/flashcards/psychSocStories.ts, giveaway marked in {braces}); stories on term cards, the term list, and Psych/Soc Content Map/topic pages. Prefs `spotConcept`, no migration, no AI.
- 🧠 Brain Model (src/features/brain, /brain): per-concept learning profile (AAMC category + Content Map subtopic) over ten dimensions from practice answers, logged questions, card reviews and Explain it back checks; counts on every figure, "too little" under 5; subject tabs; next assignment from the biggest gap → today's plan. No migration, no AI.
- 📈 CARS reading performance (CARS Trainer): timed CARS tests log reading time, revisits, highlights, answer times per passage (question_training kind `reading`; TestDraft `visits`/`firstPickAt`/`carsLevel`); recommendations from 3 passages; daily passage on a 5-level difficulty ladder (src/features/cars/reading.ts). Needs supabase-cars-training.sql.
- 🪑 Author's chair (/cars/author) and 🪤 CARS trap training (/cars/traps): 4 built-in original passages + AI rounds from your file passages (action `cars_drill`, needs `ai` redeploy 2026-12-20a; rounds in localStorage `mcat-os:cars-workshop`); results in question_training (`author_chair`, `cars_trap`; needs supabase-cars-training.sql).
- 📌 CARS Evidence mode (switch on CARS sets / CARS Trainer): mark the lines that prove your answer before submitting (tutor mode); review compares them with the explanation's lines (shared words + quotes, no AI); accuracy by verdict on the CARS Trainer. Needs migration 20261220000100 → supabase-cars-training.sql.
- 🎯 Practice this topic (src/features/practice-sets/TopicPractice.tsx) on topic and Content Map pages: questions from your files tagged with the topic (tutor/timed), AI-written questions from the tagged book chapters, AI tutor link; replaces the "Not built yet" card. No migration, no `ai` redeploy.
- 📖 Tagged chapters open the PDF at their page (Where to read on topic and Content Map pages, "Read it" tiles, library contents); reader strip for the tagged pages (`?page=13&end=24`). No migration.
- 🪟 Side by side (src/features/split): two copies of the app in frames on one screen, draggable divider, swap, per-side menu, open-in-window, full screen; stacked below 760px; remembered in localStorage `mcat-os:split`. Inside a side there is no music dock, scratch pad or local-mode banner. No migration.
- 🎵 Study music (src/features/music): docked Spotify embed player on every page, pasted links + Spotify's study playlists, keeps playing across pages and when minimized (prefs `music`, no migration, no Spotify login in MCAT OS).
- Score Log shows AAMC percentile ranks (2026–27 table in src/data/aamcPercentiles.ts; replace the values each May 1).
- Experiment and Research Room (/research): 6 original studies over 3 levels, each worked in 10 reasoning steps (background → next evidence) with interactive tasks; results hidden until you predict; reasoning profile per step from real answers (prefs `researchRoom`, no migration, no AI).
- Puzzles (/puzzles): daily puzzle + 3-minute Puzzle Rush from past misses, streak and best (prefs `puzzles`; practice only, no migration).
- Game Review + Passage Autopsy (/game-review, link on finished practice sets): move labels, timeline, recorded details only; replay record of flags/highlights/strikes kept in localStorage `mcat-os:replay:<setId>` from timed tests (device only; no migration).
- Training Load & Readiness (/training-load): 7-day vs 28-day load, sleep/energy log (prefs `recoveryLog`), readiness call, weekly accuracy trend (no migration, no AI).
- See it, then fix it: misses (tutor mode) and Content Map topic pages link to the Lab simulation, Confusion pair, video, mnemonics and topic for the same AAMC code (src/features/seeit, no migration).
- Today's Loop (Dashboard + Coach): five steps (warm up, learn, practise, fix, reflect) filled from today's cards, sessions, Content Map topics, answers, mistakes and check-in; next-step button, 7-day history, loop streak (no migration).
- 🏅 Rewards (/rewards): optional badges, subject awards, weekly challenges, mystery boxes, own reward list, themes, avatar, protected streak with rest days and freezes, celebration style; master switch + per-part switches (prefs `rewards`, no migration).
- 🎁 MCAT Wrapped (/wrapped): weekly/monthly story recaps from real activity (improved section, nemesis, comebacks, power hours, confusions, mastered, records, consistency, retention, badges, methods); story mode, picture/report/share export (no migration).
- Study phases (/planner/phases): six adjustable phases fitted to the exam date, availability, workload capacity and a daily cap; 7-day block preview → planner; current phase on Coach (prefs `phases`, no migration).
- Emergency catch-up: "Most important first" mode in Catch up (due reviews, exams, high priority first; weekly hours; exam-day limit; low-priority overflow skipped; reasons and day loads in the preview). Now also: missed-day summary on the Planner, per-day catch-up limit, make-room for due reviews/exams, remaining minutes of started tasks, untick changes, before/after day bars, undo.
- AI Tutor personalities (8, same AI and grounding; Accountability Coach uses your real study log) and Teach Me, Professor Salem (you teach an AI student at 10-year-old / undergrad / MCAT examiner level; report card = Explain it back check). Needs `ai` redeploy 2026-12-15b; no migration.
- Point Recovery Center (/recovery): misses by confirmed cause, potentially avoidable, recurring errors, distractor types, timing losses, answer changes (exact in timed tests from now on), right-by-guessing, corrective exercises and a one-tap training session (redo set + today's exercises). Answer changes need migration 20261215000200 → supabase-answer-changes.sql.
- CARS Trainer: "Start over" on today's passage and "Reset CARS from my files" (deletes those sets and answers after a confirmation; no migration).
- Sandbox mode (/sandbox): test features, questions and exams apart from real stats (activity kept in a separate browser store, content copy-on-write or read-only, banner + Leave sandbox, Start over; no migration).
- 🧬 Question Mutation Engine: "Make variations" after a miss or unsure answer (tutor mode) and on /training. AI writes original variations (new numbers, context, graph, reverse, cross-subject, experiment, harder), grounded in your read textbook pages when they cover the topic, rejects copied wording, and keeps only variations a blind re-solve agrees with. Saved as practice sets titled "🧬 Variations · …", labelled AI-generated (needs `ai` redeploy 2026-12-15a; no migration).
- Reverse Flashcards (/training/reverse): 30 built-in answer → mechanism cards + your own cards back to front, self-graded (uses the question_training migration).
- Blind Review after timed practice sets (before the answer key): re-answer chosen questions untimed, timed vs untimed on /training (uses the question_training migration).
- Distractor Detective: one-tap trap after a miss (tutor mode), drill at /training/detective, trap chart on /training (uses the question_training migration).
- Predict the Answer (tutor mode switch) + Question Training page (/training): hide choices, predict, match, outcomes and takeaway (needs migration 20261215000100 → supabase-question-training.sql).
- Mental Math (/mental-math): 14 no-calculator skills, practice rounds, 1/2-minute races with personal records, adaptive levels per skill (no migration, no AI).
- Study Method Experiment (/methods): new-question accuracy 1/7/14 days after each of 8 methods, vs your usual, with n and likely ranges; log diagrams/teaching/simulations by hand (prefs `methodLog`, no migration).
- Science Lab (/lab): Biochem simulations (Michaelis–Menten, inhibition, Lineweaver–Burk, protein folding, amino acid charge, metabolic regulation, hemoglobin) and Gen Chem (acid-base, titration, buffers, equilibrium, Le Chatelier, gas laws, thermodynamics, electrochemistry) and Physics (circuits, fluid dynamics, pressure and buoyancy, refraction, lenses and mirrors, waves and sound, forces and motion, work and energy) and Organic Chemistry (molecular geometry, stereochemistry, functional groups, reaction recognition, spectroscopy, acidity trends) and Biology (membrane transport, osmosis, cardiovascular, endocrine feedback, respiratory, kidney), and Psych/Soc (classical and operant conditioning, memory, cognitive biases, research methods, social interaction), each with Explore / Predict / Challenge, equations, assumptions and sources; record saved in profile preferences (no migration).
- Confusion Library (/confusions): 10 look-alike pairs side by side with traps and a sorting challenge, suggestions from your mistake notes ("confused X with Y" → new comparison), your own comparisons; links to Content Map codes and mnemonics (no migration).
- Blind Spot Detector (/blind-spots): 8 plain rules over practice, flashcards, sessions, videos and planner tasks; each finding has its numbers and a one-tap task for today (no migration).
- Mental Endurance (/endurance): first vs last 20, quarters, breaks, hard passages, guessing and speed over a sitting, drop-off point; counts and likely ranges, trends after 3 sittings (no migration).
- CARS passages from question files: each passage now goes with its own questions; scenario questions ("Assume that…") stay whole. Files imported earlier need "Read all again" (no migration).
- Socratic tutor on misses (tutor mode): leading questions before the explanation, uses "Why did I pick that?" (needs `ai` redeploy 2026-12-14d; no migration).
- Experiment Passages (/experiments): passages from real recent paper abstracts via Europe PMC, cited, numbers checked against the abstract (needs `ai` redeploy 2026-12-14c; no migration).
- Timing Drills: pacing heatmap (section × question type/skill) with minute sinks; skip-and-return drill option (no migration).
- Mixed Practice (/mixed): interleaved sets weighted toward due redos and weak topics, filled from your files; tutor or timed (no migration).
- Confidence Calibration (/calibration): confidence vs results per level, lucky guesses, sure-but-wrong misses, under/over-rated areas; one-tap confidence chips in tutor mode (no migration).
- Knowledge Map road map: one global order (all prerequisites, any section), Start here card, per-section tabs, step numbers.
- Weekly debrief on Coach (improved / recurring mistake / one-tap planner adjustment; no migration).
- "Why did I pick that?" before submitting in tutor mode / CARS, shown after the answer and in Exam Review (no migration).
- Blank-page recall at /recall (type or draw, reveal the outline, mark misses; no migration).
- Mistake to mastery ladder on the Mistake Notebook (needs migration 20261214000400 → supabase-mistake-mastery.sql).
- AAMC Content Map (/content-map, topic pages /content-map/1A.4): outline subtopics with status, coverage vs practice accuracy, practice + mistake logging, attachments, add to plan, spaced reviews; Study Next card on the dashboard (needs migration 20261214000200 → supabase-aamc-content-map.sql).
- App shell, navigation, light/dark/system theme, mobile layout.
- Local mode (no Supabase keys): fully usable, data saved in this browser only.
- Supabase mode: sign up, sign in, password reset, sign out, change password.
- Settings: profile, exam date, target score, weekly goal, time zone; one-tap backup + restore
  with a backup reminder; delete account (needs migration 001900).
- Dashboard: countdown, target score, today's plan, weekly time + streak,
  question totals/accuracy (from logged sessions), upcoming tasks, recent
  activity; widgets can be hidden and reordered. Modules not built yet show
  honest placeholders.
- Study Planner: day, week and month views, add/edit/complete/delete tasks, topic links,
  overdue handling, minutes logged per task. Content review schedule builder
  (/planner/review-schedule) from the AAMC outline and your tagged books,
  broken into Content Map subtopics in Knowledge Map order.
  "Catch up" reschedules missed tasks (fit into free time or push the plan back).
- Subjects & Topics: AAMC outline with your topics; topic workspaces with notes.
- Mnemonics (/mnemonics): built-in common MCAT mnemonics + your own, tap-to-reveal tiles, recall game, AI suggestion, links to AAMC areas/topics/flashcards (needs migration 20261214000100). Upload a PDF/photo/text of mnemonics (quick scan, or AI read after the `ai` redeploy 2026-12-14a).
- Personal Notes page. Installable to a phone home screen.
- Resource Library: Google Drive / YouTube / web links per topic (link only,
  no Google sign-in), favorites, search, bulk paste.
- Import from Google Drive (read-only folder scan; Client ID configured).
- AI per task in Settings (reading / teaching / writing / quick help can each use their own provider and Claude model).
- AI provider in Settings: Gemini, OpenAI or Claude (Sonnet 5.5 default; Opus 5.5 and Haiku 5.5 options). Claude needs ANTHROPIC_API_KEY + the `ai` redeploy.
- Study buddy link (Settings → /buddy/:token): progress numbers + this week's plan titles, revocable (needs migration 20261213000100). Opt-in nudges from a buddy: Settings inbox + top-bar count + hourly phone push (needs migration 20261214000300 + `notify` redeploy).
- Settings → Clear blank-page recall (attempts, drawings, logged misses); weekly debrief ignores recall misses.
- Today's Coach: hide a step for today or for good (show again any time); Settings → Clear a plan removes the open tasks of one built plan (done and own tasks kept).
- Flashcards: suspend / unsuspend a whole deck (with nested decks) from its options, like Anki.
- Sync with Anki on the Flashcards page (AnkiConnect add-on on the computer; card text both ways, nothing deleted).
- Video library (/videos): YouTube videos/playlists/channels with real metadata, AI-sorted into AAMC areas (editable), embedded player, watched, add to plan; topic pages list videos (needs migration 002900 + YouTube Data API enabled).
- Cards from a photo on the Flashcards page (AI reads notes/pages/slides; needs `ai` redeploy).
- Equation Drills: upload your own equation sheets (quick scan, or AI read after the `ai` redeploy 2026-12-14b).
- Focus timer (/focus): focus blocks + breaks, browser-made sounds, chime; finished blocks logged to the Study Log; +1 point per 10 logged minutes.
- Video library (/videos): YouTube videos/playlists/channels with real metadata, AI-sorted into AAMC areas (editable), embedded player, watched, add to plan; topic pages list videos (needs migration 002900 + YouTube Data API enabled). AI video notes in the player (summary, timed key points, terms, quiz, → flashcards; needs migration 003100 + `ai` redeploy).
- Phone notifications (web push): Settings → Notifications, morning plan + evening check-in/streak nudge per device; iPhone needs Add to Home Screen (needs migration 002800, `notify` function, 3 secrets and the schedule SQL).
- Book reader: PDFs open in the app with highlights, pinned notes and Pencil ink (needs migration 002700).
- Find duplicates; upload files or whole folders from the computer, into a "MCAT OS" folder in Google Drive (default) or private app storage (≤50 MB each).
- Read & tag (built, not yet verified live): PDF text extraction in the browser,
  Gemini tags chapters to AAMC categories with real page ranges, "Where to
  read" in topic workspaces, AI usage card in Settings.
- Timing Drills: per-question pace clock, pace by section with tips.
- Test-day rhythm on the AI Study Coach (times, rehearsals at test time, coach reminders).
- Score Log: full-length scores you type in, trend vs target, section averages (needs migration 002300).
- Exam Review: spaced redo of missed questions (3 and 7 days), with a coach step when due.
- Exam Review: AI reasoning review of missed questions (explain how you
  chose, get the mistake type and the right path, save to Mistake Notebook).
- Question Bank (manual attempt logging with confidence) and Mistake Notebook;
  dashboard strongest/weakest topics and mistakes-to-review.
- Study Log: timer (survives reloads) and manual session logging.
- Practice Sets (built, not yet verified live): original AAMC-style questions
  from read textbooks with page citations; tutor mode; answers logged to the
  Question Bank. Needs migration 000900 and the updated `ai` function.
- Question Bank from your files (built, not yet verified live): in-browser
  reader for question files (题目/答案 pairing, answer keys, check marks),
  Gemini fallback with a cost estimate, practice sets from those questions.
  Each incomplete set now says why, and whether its answers file needs
  reading or downloading again.
- Subjects & Topics shows library coverage per AAMC area, flags thin areas
  and can add topics from the library.
- Timed test mode and Exam Review (missed/unsure questions, redo sets).
- CARS Trainer: passages from your files or AI-written, pace and skill tracking.
- Flashcards (FSRS): decks, study with flip and ratings, cards from missed
  questions, Anki text import/export, dashboard due count. Needs migration 001600.
  Anki-style deck list, .apkg import with media, AI explain/mnemonic with
  "Add to card" and "Cards you keep missing" with a study-plan button
  (needs the `ai` redeploy).
  AI-written cards from read chapters.
- Exam Simulator: full/half-length exams from your question files, AAMC order
  and pace, breaks, raw scores per section; optional AI fill for short
  sections (needs `ai` redeploy).
  Needs migration 001000 and the updated `ai` function.
- Notebooks (built, not yet verified live): subject and subtopic notebooks,
  sources from tagged chapters and added files, chat / Teach me / study guide
  answered only from your pages with tappable page citations. Needs migration
  001100 and the updated `ai` function. Handwritten notes (pen, highlighter,
  text, pictures, paged or endless paper, PDF import) and mind maps and
  audio lessons (read aloud by the device's voices) built. iPad feedback round 1:
  strict Pencil-only mode, partial eraser, note ↔ topic/book links,
  handwritten notes in Personal notes and topic pages (migration 001300).
  Visual round: colourful study guides (flip-cards, tap-to-reveal self-test),
  colourful clickable mind maps, Games (match/order/sort; migration 001400),
  optional expressive Gemini voices for audio lessons (`speak` action).
  Link chips inside handwritten notes (book + page, topic, note, web link).
  Interactive Teach me lessons (steps, pictures, checks) and typeset math
  (KaTeX); needs `ai` redeploy.
  Link chips open a side-by-side or pop-up preview (Expand for full).
  Mind map drill-down (deeper maps per box, trail, zoom) and optional
  "Fill gaps" with clearly marked general knowledge (needs `ai` redeploy).
- AI Tutor (/tutor, whole library), AI Study Coach (/coach and on the
  Dashboard), Knowledge Map with a road map that orders the review schedule,
  Goals and Calendar pages, Settings → "Reset my test data".
- Daily check-in on the Coach page (mood, learned, confused, review, focus;
  one per day) feeds the next day's briefing and can add the review to
  tomorrow's plan. Migration 002200 (reflections) has been run.
- Voice typing (browser speech-to-text) in the tutor, check-in, notes and
  Mistake Notebook.
- Weekly summary on the Coach page (this week or last vs the week before,
  rule-based tips for next week).
- Full-length review on each exam: time use per section, how sure you were,
  and a score range from your own logged AAMC scores only.
- Weak topics on repeat on Exam Review (1/3/7/14-day spacing from your answers)
  with a coach step.
- Test-day mode for full-length exams (no pause, late breaks cost section time,
  exam-style screen, day timeline).
- Fun layer: Dashboard "Today's wins" (points, levels, small goals, quotes) and
  confetti on finishing sets, tests and exams.
- Predicted score (labelled estimate) on Score Log and exam review.
- Personal colors and icons (task types, decks, notes, notebooks); calendar task chips.
- AAMC Materials tracker and schedule (/aamc).
- Experiment & Data Drills (/data-drills).
- Full-length debrief (Score Log → Debrief), migration 002600.
- AI Tutor: Explain it back (active recall); needs `ai` redeploy.
- Readiness gate on Coach and Score Log.
- Psych/Soc term cards (Flashcards starter deck, 6A–10A). The 99th-percentile road map is complete.
- Settings → Show or hide; level badge in the top bar; daily line with countdown.
- 15 colors and ~80 emoji for looks; notebook look in Notebook settings.
- Equation Drills (/equations).
- Data Drills keep answers, trends, lessons and past days; tutor past questions fold; Today's plan show more.
- Coach: sleep and test-day routine checks.
- Coach: weekly plan reminder (.ics) and shareable week plan.
- CARS Trainer: accuracy and pace by passage type.
- Tests: 422 Vitest tests (logic + UI flows) and database RLS tests pass.
- Morning quiz on yesterday's misses (Coach, Dashboard).

## Blockers / needs Salem
- Run supabase-answer-changes.sql (migration 20261215000200) so timed tests can save answer changes for the Point Recovery Center (needs supabase-question-training.sql first).
- After the CARS passage fix merges: Question Bank → Question files → "Read all again" so imported CARS books get their passages.
- Video library: run supabase-videos.sql and enable "YouTube Data API v3" in Google Cloud (project MCAT OS).
- Notifications: run supabase-push-notifications.sql, deploy `notify` (Verify JWT off), add VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY / CRON_SECRET secrets, then run supabase-push-schedule.sql. See INTEGRATIONS.md → Phone notifications.
- Live app: https://mcat-os.vercel.app (Vercel Hobby, auto-deploys from `main`).
- Run migration 002600 (supabase-fl-debrief.sql) for the full-length debrief.
- Migrations 000100–000400 have been run on Supabase (confirmed 2026-12-08).
- Migrations 000500 and 000600 have been run (2026-12-08).
- Migration 000800 run and `ai` function deployed by Salem (2026-12-08); PR 8 merged.
- After PR 9 merges, redeploy the `ai` function (free-tier limit handling).
- Migration 000700 has been run; Salem uploaded all files (2026-12-08).
- **Migration 000800 (reading + tags)** must be run in the Supabase SQL editor,
  and the Edge Function `ai` deployed with secret `GEMINI_API_KEY`
  (see INTEGRATIONS.md → Gemini) before Read & tag works live.

- **Migration 001100 (notebooks)** must be run in the Supabase SQL editor and
  the `ai` function redeployed before the notebook tutor works live.

- Optional: add `OPENAI_API_KEY` in Supabase secrets to use OpenAI (Settings → AI provider).

- **Migration 001200 (handwritten notes)** must be run in the Supabase SQL editor.


## Not verified yet
- Live Supabase end-to-end (cloud development sandbox cannot reach
  `*.supabase.co`). The same SQL was tested on PostgreSQL 16 with a Supabase
  auth shim.
- The `ai` Edge Function has not been called against the real Gemini API
  from here (sandbox can't reach Supabase); first live run will confirm it.

## Next steps
- Google Calendar sync built. Needs the Calendar API enabled and the scopes
  calendar.app.created + calendar.freebusy added in the Google Cloud project.
- Goals and milestones built (migration 002000; Salem must run it in the SQL
  editor before the planner card works on the live app).
- Planner: study time per weekday and days off (saved in the browser) feed the
  review schedule and Catch up. Next: Google Calendar (needs Salem's OK).
- Flashcards: Anki-style decks (PR 40) and .apkg import with media and
  history built. Media of deleted cards stays in storage (no cleanup yet).
  Next: AI explain/mnemonic and card-trend plans.
- Performance Analytics + study plan from exams is built (no migration).
  "Why am I stuck?" rule-based findings and a week-by-week trend added.
See ROADMAP.md → "First release".
