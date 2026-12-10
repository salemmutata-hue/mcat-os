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
