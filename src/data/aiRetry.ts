import { AiLimitError } from './repository'

/** How many times to wait and retry when the per-minute AI limit is hit or Gemini is busy. */
export const AI_RETRIES = 4

export const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * Runs an AI call, waiting and retrying on the per-minute limit or when the
 * provider is busy. Daily limits are rethrown at once. When retries run out,
 * `onBusyExhausted` decides what a still-busy provider turns into.
 */
export async function withAiRetry<T>(
  call: () => Promise<T>,
  opts: { sleep?: (ms: number) => Promise<void>; onStep?: (label: string) => void; onBusyExhausted?: (e: AiLimitError) => Error } = {},
): Promise<T> {
  const sleep = opts.sleep ?? defaultSleep
  for (let attempt = 0; ; attempt++) {
    try {
      return await call()
    } catch (e) {
      if (!(e instanceof AiLimitError) || e.limit === 'day') throw e
      if (attempt >= AI_RETRIES) throw e.limit === 'busy' && opts.onBusyExhausted ? opts.onBusyExhausted(e) : e
      const wait = Math.min(Math.max(e.retryAfterSec ?? 30, 5), 90) + attempt * 10
      opts.onStep?.(e.limit === 'busy' ? `Gemini is busy; trying again in ${wait} s…` : `AI limit for this minute reached; waiting ${wait} s…`)
      await sleep(wait * 1000)
    }
  }
}
