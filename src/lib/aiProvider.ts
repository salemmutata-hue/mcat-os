/** Which AI company answers: Gemini (Google) or OpenAI. Saved in this browser. */
export type AiProvider = 'gemini' | 'openai'

const KEY = 'mcat-os:ai-provider'

export const AI_PROVIDERS: { id: AiProvider; name: string }[] = [
  { id: 'gemini', name: 'Gemini (Google)' },
  { id: 'openai', name: 'OpenAI' },
]

export function getAiProvider(): AiProvider {
  try {
    return localStorage.getItem(KEY) === 'openai' ? 'openai' : 'gemini'
  } catch {
    return 'gemini'
  }
}

export function setAiProvider(p: AiProvider) {
  localStorage.setItem(KEY, p)
}
