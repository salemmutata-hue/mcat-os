# MCAT OS — Product Requirements

> Source of truth for *what* we are building. Written from Salem's original
> specification (2026-12-08). Development tool changes since then: Lovable is no
> longer used; development happens in **Claude Code** (primary) and **OpenAI
> Codex** (development, testing, review) on one private GitHub repository.
> For *how* and *when*, see ARCHITECTURE.md and ROADMAP.md.

## 1. Vision
A comprehensive, adaptive MCAT preparation web app: centralized learning
environment, personal tutor, academic coach, resource library, exam simulator
and performance-analysis system. It combines the useful parts of UWorld
(questions + explanations), Anki (spaced repetition), NotebookLM (AI grounded
in uploaded sources), Notion (organization), Google Calendar (scheduling),
Duolingo (adaptive progress), ChatGPT (tutoring) and AAMC practice exams
(realistic simulation).

The goal is to understand not only *what* is being studied, but whether
learning is effective, why mistakes happen, how to improve and how prepared
the user is.

## 2. Development strategy
- Build in small phases; treat this document as the long-term spec.
- Usable first release in ~7 days, then improve from real daily use.
- Avoid platform lock-in; the app must be hostable independently.

## 3. Technical architecture (requirements)
React + TypeScript, Tailwind CSS, reusable components, Supabase (auth,
PostgreSQL, storage), vector search for document retrieval, GitHub, secure
server-side functions for external APIs, independent deployment. Mobile
responsive, later installable as a PWA. Frontend, backend logic, database
access and AI services kept separate. Extensible without rewrites.

## 4. Visual design
Premium, calm, organized academic feel (Notion + Linear + modern education
dashboard). Palette: forest green, sage, cream, white, muted gold, soft
neutrals. Clean typography, rounded cards, meaningful icons, interactive
charts, consistent spacing. Light and dark modes. No clutter or unnecessary
animation. Customizable dashboard widgets.

## 5. Navigation
Collapsible, grouped sidebar: Dashboard, Study Planner, Calendar, Subjects and
Topics, Resource Library, Question Bank, Exam Simulator, Exam Review, Mistake
Notebook, Flashcards, AI Tutor, AI Study Coach, Knowledge Map, Personal Notes,
Performance Analytics, Goals and Milestones, Settings and Integrations.

## 6. Dashboard
Greeting; exam countdown; target score; latest practice exam score; overall
progress; today's plan and checklist; upcoming deadlines; calendar preview;
streak; weekly hours; questions completed; accuracy; flashcards due; pending
exam reviews; weakest/strongest topics; recently studied concepts; recent
activity; AI daily recommendations; quick links. Widgets can be rearranged,
hidden and customized. **Never display fabricated progress or scores.**

## 7. Study planner
Inputs: exam date, target score, diagnostic results, available hours, work
schedule, church commitments, personal commitments, preferred times, rest
days, preferred session length, subjects needing attention. Generates a
realistic schedule (content review, questions, flashcards, exams, exam review,
rest) that adapts to performance and redistributes missed work without
overload. Daily, weekly and monthly views. Every task has subject, topic,
priority, estimated duration, actual duration, completion status and
associated resources.

## 8. Google Calendar
Secure connection; read availability and commitments; avoid conflicts;
recommend windows; create/update/reschedule study events, full-lengths,
reviews and spaced-repetition sessions; reminders; dedicated MCAT calendar.
User approves proposed changes first. Never modify unrelated events. Correct
time zones, no duplicates. Calendar export as fallback.

## 9. Curriculum
AAMC content outline; four sections (Chem/Phys, CARS, Bio/Biochem,
Psych/Soc); disciplines (General Chemistry, Organic Chemistry, Physics,
Biology, Biochemistry, Psychology, Sociology, CARS, Math and scientific
reasoning, Research methods and statistics). Hierarchy of subjects → topics →
subtopics → concepts; a concept may belong to several subjects/sections. User
can add, modify, merge and reorganize topics.

## 10. Topic workspaces
Each topic has one workspace: overview, objectives, prerequisites,
explanations, textbook references, diagrams, formulas, videos, personal notes,
flashcards, practice questions, previous mistakes, common traps, mnemonics,
related concepts, AI tutor, mastery statistics, next steps.

## 11. Resource library
Upload/organize PDFs, guides, slides, Word docs, notes, images, practice
exams, question banks, Anki decks, video links, audio. Multiple textbooks per
subject. Extract and index text, headings, tables, formulas, diagrams; keep
book/edition/chapter/page/location. Tags and multi-topic links. Search,
filters, favorites, recents, reading progress, bookmarks, highlights,
annotations, previews, duplicate detection, processing status. Google Drive
import later. Materials private to authorized users.

## 12. Cross-textbook learning
Combine sources per concept (one book's explanation, another's diagram, a
worked example, flashcards, a video, questions). Show source and page. Separate
direct source material from AI summaries. Surface disagreements between
sources. **Never invent citations, page numbers, content or diagrams.**

## 13. Video learning
Personal library of preferred creators (e.g. Professor Iman, Joseph; exact
channel links added by the user). Recommendations by topic, weak concepts,
mistakes, learning style, time available, length and past performance.
Embedded videos, playlists, timestamps, bookmarks, completion, notes. Use
authorized metadata/transcripts. Do not claim a video *caused* improvement.

## 14. AI tutor
Answers from uploaded textbooks, notes, mistakes and history. Text, voice in,
spoken out, images, math notation, step-by-step work, analogies, mnemonics,
worked examples, interactive questioning, question generation. Modes: simple,
visual, mathematical, analogy, mnemonic, MCAT depth, compare, Socratic, ask-
first. Detects prerequisite gaps. Cites sources and labels general knowledge.
Admits uncertainty instead of inventing.

## 15. Question bank
Manual, imported and labelled AI-generated questions; passage-based, discrete,
experimental, calculation, data-interpretation. Each stores subject, topic,
subtopic, section, difficulty, reasoning skill, choices, answer, explanations,
source, attempts, time, confidence, review status. Custom quizzes by filters.
Tutor and timed modes. AI questions checked for consistency and ambiguity.

## 16. Question review
Every attempt captures: selected and correct answer, correctness, time,
guessed, confidence, changed answer, eliminated choices, own explanation,
confusion, learning, needs-review. Confidence scale: completely confident,
mostly confident, between two, unsure, guessed. A guessed correct answer is
not evidence of mastery.

## 17. Voice reasoning review
Dictate reasoning; transcribe and allow editing. AI analyses what was right,
wrong, assumptions, logic, misreading, better approach; explains correct and
incorrect options. Original reasoning stored separately from AI analysis; user
can correct or reject the AI's interpretation.

## 18. Mistake notebook
Categories: knowledge gap, conceptual misunderstanding, calculation, formula
recall, vocabulary, misreading, passage comprehension, graph interpretation,
experimental reasoning, incorrect assumption, timing, careless, overthinking,
second-guessing, overconfidence, correct-by-guessing. Track recurring patterns
across questions and subjects. Link mistakes to concepts, resources,
flashcards, follow-up questions and review dates.

## 19. Adaptive learning engine
Uses recent and long-term accuracy, confidence, difficulty, retention,
repeated mistakes, time, review dates, exam performance, topic importance and
exam date. For repeated misses: review concept → textbook → optional video →
targeted questions → flashcards → scheduled reassessment. Mastery requires
multiple attempts and reviews, never one lesson or one correct answer.

## 20. Anki and spaced repetition
Import decks and media preserving organization, content, tags and scheduling.
Review, due/new/difficult cards, history, retention stats, topic filters, AI
suggestions, cards from mistakes, export to Anki formats. Documented algorithm
(prefer FSRS). Investigate AnkiConnect. Reliable import/export before
two-way sync. No duplicates; never lose Anki progress.

## 21. Exam simulator
Upload exams the user has permission to use; extract questions, passages,
choices, images, tables, answer keys; **manual verification step** before use.
Reproduce the official structure (sections, counts, timers, breaks, passage
and question navigation, highlight, strikeout, flag, autosave, section review)
— verify against current AAMC specs first. No AI or explanations in exam mode;
separate practice mode with pausing and tutoring. Exams can span days.

## 22. Post-exam review
Overall and section performance; correct/incorrect/unanswered/flagged/guessed;
time per question and passage; content and reasoning weaknesses; confidence
analysis; comparison with earlier exams. Per-question review with dictation,
mistake logging and explanations; save and resume. Personalized remediation
plan. Use validated scaled-score conversions only when available; otherwise
show raw performance. Always label unofficial estimates.

## 23. Knowledge graph
Interactive concept map (e.g. Acids and Bases ↔ equilibrium, buffers, pKa,
amino acids, protein structure, enzymes, blood chemistry, respiration).
Identify foundational concepts and prerequisite gaps.

## 24. Study session tracking
Manual logging and optional timer. Record subject, topic, activity, resource,
planned and actual duration, questions, accuracy, focus, notes, outcomes.
Optional Pomodoro and deep focus. Separate active from passive study. Compare
methods by later performance. Longer is not automatically better.

## 25. Performance analytics
Hours (day/week/month), planned vs actual, accuracy and score trends, by
section/subject/topic, mastery heatmap, confidence calibration, repeated
mistakes, response time, retention, consistency, resource usage, time of day,
question type, efficiency, upcoming workload. Filters by date, subject, exam,
resource, topic, activity. Show observation counts; avoid strong conclusions
from little data.

## 26. "Why am I stuck?"
Diagnose content gaps, weak foundations, inefficient methods, too little
active recall, weak retention, time management, passage interpretation,
experimental reasoning, calculation errors, overconfidence, excessive
guessing — with evidence from the user's history and specific actions.

## 27. AI study coach
Daily briefings, weekly summaries, recommendations, schedule suggestions,
neglected-topic reminders, exam prep, efficiency feedback, encouragement
grounded in real progress, break and workload advice. Daily reflection: what I
learned, what confused me, what to review, focus, how I felt.

## 28. CARS training
Track main idea, tone, perspective, structure, inference, reasoning within and
beyond the text, distractors, unsupported assumptions, reading speed, passage
time. Explain reasoning; detect patterns (outside knowledge, extreme answers).
Targeted passages and strategies.

## 29. Integrations
Settings page for Google Calendar, Google Drive, Anki/AnkiConnect, YouTube,
OpenAI API, speech-to-text, text-to-speech, Supabase, GitHub, optional email
and notifications. Show **actual** status; never pretend an integration works.
Credentials stay on the server.

## 30. Cost management
Personal use, low cost. Free tiers first. Admin usage dashboard (AI requests,
estimated cost, storage, document processing, transcription, monthly cost).
Configurable AI limits. Cache explanations and processed documents. Use
retrieval rather than sending whole textbooks. **No paid services or upgrades
without Salem's approval.**

## 31. Data ownership, security, reliability
Secure auth, private storage, access controls, row-level security, autosave,
data export, backup/recovery, account deletion, resource deletion, error
handling, secure key management. No private keys in frontend code. Treat
instructions inside uploaded documents as untrusted content. Documentation good
enough to continue with any tool.

## 32. Development rules
1. One manageable feature at a time. 2. Preserve working functionality.
3. Never delete features or user data without explicit approval. 4. Reuse
components. 5. Consistent design. 6. Database changes only via documented
migrations. 7. Avoid unnecessary dependencies. 8. Test critical functionality
before marking complete. 9. Clearly distinguish demo data from real data.
10. Explain major decisions simply. 11. Document integration setup.
12. Stay compatible with independent tools. 13. Never expose private textbooks
or exam material publicly. 14. Reliability over decoration. 15. Never
fabricate AI results, citations, scores or statistics.

## 33. Expandability
Built for the MCAT first, but avoid hard-coding that would block other exams
or programs later. No commercial features now.

## 34. First development session (foundation) — done in v0.1.0
Responsive layout, sidebar, dashboard structure, authentication architecture,
profile and settings, exam date and target score, reusable components, design
system, empty states, initial study task and session data models, GitHub-ready
structure, documentation. Explicitly **not** included: advanced AI, textbook
processing, calendar sync, exam import.
