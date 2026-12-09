import { beforeAll, describe, expect, it } from 'vitest'


/** The helpers under test (typed here so the Deno file stays out of the app's type check). */
interface Mod {
  geminiError(status: number, json: unknown): { status: number; body: { error: string; code?: string; retry_after_s?: number | null } }
  toOpenAiSchema(schema: unknown): { schema: Record<string, unknown>; wrapped: boolean }
  cleanMindMap(raw: unknown, valid: Set<number>, title: string): { id: number; parent: number; label: string; sources: number[] }[]
  mindMapOutline(nodes: { id: number; parent: number; label: string; sources: number[] }[]): string
  cleanAudioLines(raw: unknown, valid: Set<number>): { speaker: 'A' | 'B'; text: string; sources: number[] }[]
  audioTranscript(lines: { speaker: 'A' | 'B'; text: string; sources: number[] }[]): string
}
const PATH = '../../supabase/functions/ai/index.ts'
let fn: Mod

beforeAll(async () => {
  ;(globalThis as unknown as { Deno: unknown }).Deno = { serve: () => {}, env: { get: () => undefined } }
  fn = (await import(/* @vite-ignore */ PATH)) as Mod
})

describe('ai function: errors', () => {
  it('reports Gemini prepay problems as billing, not as a used-up free limit', () => {
    const r = fn.geminiError(429, { error: { message: 'Your prepayment credits are depleted. Please go to AI Studio…' } })
    expect(r.status).toBe(402)
    expect(r.body.code).toBe('billing')
    expect(r.body.error).toMatch(/prepayment credits are depleted/)
    expect(r.body.error).toMatch(/aistudio.google.com/)
  })

  it('keeps per-day and per-minute limits apart, even when Google mentions billing', () => {
    const msg = 'You exceeded your current quota, please check your plan and billing details.'
    const daily = fn.geminiError(429, { error: { message: msg, details: [{ violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier' }] }] } })
    expect(daily.body.code).toBe('daily_limit')
    const minute = fn.geminiError(429, { error: { message: msg, details: [{ retryDelay: '17s' }] } })
    expect(minute.body).toMatchObject({ code: 'rate_limit', retry_after_s: 17 })
    expect(fn.geminiError(503, { error: { message: 'The model is overloaded' } }).body.code).toBe('busy')
  })
})

describe('ai function: OpenAI schemas', () => {
  it('turns Gemini-style schemas into strict JSON Schema, wrapping arrays', () => {
    const obj = fn.toOpenAiSchema({ type: 'OBJECT', properties: { a: { type: 'STRING', enum: ['x'] }, b: { type: 'ARRAY', items: { type: 'INTEGER' } } }, required: ['a'] })
    expect(obj).toEqual({
      wrapped: false,
      schema: { type: 'object', properties: { a: { type: 'string', enum: ['x'] }, b: { type: 'array', items: { type: 'integer' } } }, required: ['a', 'b'], additionalProperties: false },
    })
    const arr = fn.toOpenAiSchema({ type: 'ARRAY', items: { type: 'OBJECT', properties: { i: { type: 'INTEGER' } } } })
    expect(arr.wrapped).toBe(true)
    expect(arr.schema).toMatchObject({ type: 'object', required: ['result'], properties: { result: { type: 'array' } } })
  })
})

describe('ai function: mind maps', () => {
  it('keeps a clean tree with only sent pages, and writes an outline', () => {
    const nodes = fn.cleanMindMap(
      [
        { id: 0, parent: -1, label: 'Enzymes', sources: [] },
        { id: 1, parent: 0, label: 'Inhibition', sources: [2, 9] },
        { id: 2, parent: 1, label: 'Competitive', sources: [2] },
        { id: 3, parent: 7, label: 'Orphan', sources: [1] },
        { id: 4, parent: 4, label: 'Loop', sources: [] },
        { id: 1, parent: 0, label: 'Duplicate id', sources: [] },
        { id: 5, parent: 0, label: '   ', sources: [] },
      ],
      new Set([1, 2]),
      'Enzymes',
    )
    expect(nodes.map((n) => n.label)).toEqual(['Enzymes', 'Inhibition', 'Competitive'])
    expect(nodes[1].sources).toEqual([2])
    expect(fn.mindMapOutline(nodes)).toBe('## Enzymes\n- Inhibition [2]\n  - Competitive [2]')
  })
})

describe('ai function: audio lessons', () => {
  it('cleans spoken lines: no markers or markdown, only sources that were sent', () => {
    const lines = fn.cleanAudioLines(
      [
        { speaker: 'A', text: 'A **competitive** inhibitor raises Km [2].', sources: [2, 9] },
        { speaker: 'B', text: 'So Vmax stays the same?', sources: [] },
        { speaker: 'X', text: '   ', sources: [1] },
        'nonsense',
      ],
      new Set([1, 2]),
    )
    expect(lines).toEqual([
      { speaker: 'A', text: 'A competitive inhibitor raises Km.', sources: [2] },
      { speaker: 'B', text: 'So Vmax stays the same?', sources: [] },
    ])
    expect(fn.audioTranscript(lines)).toBe('**Sam:** A competitive inhibitor raises Km. [2]\n\n**Riley:** So Vmax stays the same?')
  })
})
