/** Which AI company answers: Gemini (Google), OpenAI or Claude (Anthropic). Saved in this browser. */
export type AiProvider = 'gemini' | 'openai' | 'claude'

const KEY = 'mcat-os:ai-provider'
const CLAUDE_KEY = 'mcat-os:claude-model'

export const AI_PROVIDERS: { id: AiProvider; name: string }[] = [
  { id: 'gemini', name: 'Gemini (Google)' },
  { id: 'openai', name: 'OpenAI' },
  { id: 'claude', name: 'Claude (Anthropic)' },
]

/** Claude models offered in Settings, with prices per million tokens (in / out), checked 2026-12-10. */
export const CLAUDE_MODELS = [
  { id: 'claude-sonnet-5-5', name: 'Sonnet 5.5', note: 'Fast and smart. Best for everyday use. $2 / $10 per million tokens.' },
  { id: 'claude-opus-5-5', name: 'Opus 5.5', note: 'Strongest, for hard explanations. About twice the price: $4 / $20.' },
  { id: 'claude-haiku-5-5', name: 'Haiku 5.5', note: 'Cheapest and quickest, for simple jobs. $0.10 / $0.50.' },
] as const
export type ClaudeModel = (typeof CLAUDE_MODELS)[number]['id']

export function getAiProvider(): AiProvider {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'openai' || v === 'claude' ? v : 'gemini'
  } catch {
    return 'gemini'
  }
}

export function setAiProvider(p: AiProvider) {
  localStorage.setItem(KEY, p)
}

export function getClaudeModel(): ClaudeModel {
  try {
    const v = localStorage.getItem(CLAUDE_KEY)
    return (CLAUDE_MODELS.find((m) => m.id === v)?.id ?? 'claude-sonnet-5-5') as ClaudeModel
  } catch {
    return 'claude-sonnet-5-5'
  }
}

export function setClaudeModel(m: ClaudeModel) {
  localStorage.setItem(CLAUDE_KEY, m)
}

/** What every AI request sends so the server picks the right company and model. */
export function aiChoice(): { provider: AiProvider; claude_model?: ClaudeModel } {
  const provider = getAiProvider()
  return provider === 'claude' ? { provider, claude_model: getClaudeModel() } : { provider }
}

/** Kinds of AI work that can each use their own company and model (Settings → AI per task). */
export const AI_TASKS = [
  { id: 'reading', name: 'Reading & sorting books', hint: 'Read & tag, question-file import, mnemonics and equations from a PDF. Lots of pages, simple job: a cheap model is fine.', actions: ['tag_sections', 'extract_questions', 'extract_mnemonics', 'extract_equations'] },
  { id: 'teaching', name: 'Teaching & tutor', hint: 'AI Tutor (all personalities), Teach Me Professor Salem, notebooks, lessons, mind maps, audio. Quality matters most here.', actions: ['teach', 'student'] },
  { id: 'writing', name: 'Writing questions & cards', hint: 'Practice sets, CARS passages and drills, experiment passages, question variations, AI flashcards, cards from photos, video notes from a pasted transcript.', actions: ['generate_questions', 'generate_cars', 'cars_drill', 'experiment_passage', 'mutate_question', 'generate_cards', 'video_notes', 'photo_cards'] },
  { id: 'quick', name: 'Quick help', hint: 'Card explain/mnemonic, "Check my reasoning" and "Find my mistake".', actions: ['card_help', 'reasoning_review', 'socratic'] },
] as const
export type AiTask = (typeof AI_TASKS)[number]['id']
export interface AiPick {
  provider: AiProvider
  claude_model?: ClaudeModel
}

const TASK_KEY = 'mcat-os:ai-per-task'

/** Per-task choices; a task that isn't listed uses the main choice. */
export function getTaskPicks(): Partial<Record<AiTask, AiPick>> {
  try {
    const raw = JSON.parse(localStorage.getItem(TASK_KEY) ?? '{}') as Record<string, AiPick>
    const out: Partial<Record<AiTask, AiPick>> = {}
    for (const t of AI_TASKS) {
      const p = raw[t.id]
      if (p && AI_PROVIDERS.some((x) => x.id === p.provider)) {
        out[t.id] = { provider: p.provider, ...(p.provider === 'claude' ? { claude_model: CLAUDE_MODELS.find((m) => m.id === p.claude_model)?.id ?? 'claude-sonnet-5-5' } : {}) }
      }
    }
    return out
  } catch {
    return {}
  }
}

/** Sets (or, with null, clears) the choice for one task. */
export function setTaskPick(task: AiTask, pick: AiPick | null) {
  const all = getTaskPicks()
  if (pick) all[task] = pick
  else delete all[task]
  localStorage.setItem(TASK_KEY, JSON.stringify(all))
}

export function taskOf(action: string | undefined): AiTask | null {
  return AI_TASKS.find((t) => (t.actions as readonly string[]).includes(action ?? ''))?.id ?? null
}

/** The company and model for one AI request: the task's own pick, else the main choice. */
export function aiChoiceFor(action: string | undefined): AiPick {
  const task = taskOf(action)
  const pick = task ? getTaskPicks()[task] : undefined
  return pick ?? aiChoice()
}
