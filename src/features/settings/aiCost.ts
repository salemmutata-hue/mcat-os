import type { AiUsage } from '@/data/types'

/** USD per 1M tokens (input, output), from ai.google.dev/gemini-api/docs/pricing (checked 2026-12-08). */
export const MODEL_PRICES: Record<string, [number, number]> = {
  'gemini-3.5-flash-lite': [0.3, 2.5],
  'gemini-2.5-flash-lite': [0.1, 0.4],
  'gemini-2.5-flash': [0.3, 2.5],
  'gemini-3.1-flash-lite': [0.25, 1.5],
  'gemini-3-flash-preview': [0.5, 3],
  // Expressive voices (text in, audio out; ~25 audio tokens per second). Prices double on 2027-01-01 ($1 / $18).
  'gemini-3.8-flash-tts': [0.5, 9],
  'gemini-3.8-flash-lite-tts': [0.5, 6],
  // OpenAI, from developers.openai.com/api/docs/pricing (checked 2026-12-09).
  'gpt-6.1-terra': [1, 5],
  'gpt-6.2-sol': [2, 10],
  'gpt-6-luna': [0.1, 0.5],
  'gpt-5-mini': [0.25, 2],
  'gpt-5-nano': [0.05, 0.4],
}

/** Estimated cost in USD; null when a model's price is unknown. */
export function estimateCost(rows: Pick<AiUsage, 'model' | 'input_tokens' | 'output_tokens'>[]): number | null {
  let total = 0
  for (const r of rows) {
    const p = MODEL_PRICES[r.model]
    if (!p) return null
    total += (r.input_tokens * p[0] + r.output_tokens * p[1]) / 1_000_000
  }
  return total
}
