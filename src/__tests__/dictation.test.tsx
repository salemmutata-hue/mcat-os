import { act, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MicButton } from '@/components/ui'
import { appendSpeech, dictationError, recognitionCtor, type RecognitionLike, type SpeechEventLike } from '@/lib/dictation'

class FakeRecognition implements RecognitionLike {
  static last: FakeRecognition | null = null
  lang = ''
  continuous = false
  interimResults = true
  onresult: ((e: SpeechEventLike) => void) | null = null
  onerror: ((e: { error: string }) => void) | null = null
  onend: (() => void) | null = null
  started = false
  constructor() {
    FakeRecognition.last = this
  }
  start() {
    this.started = true
  }
  stop() {
    this.started = false
    this.onend?.()
  }
  say(text: string, isFinal = true) {
    this.onresult?.({ resultIndex: 0, results: [{ isFinal, 0: { transcript: text } }] })
  }
}

function Box() {
  const [text, setText] = useState('Km is')
  return (
    <>
      <textarea aria-label="Box" value={text} readOnly />
      <MicButton label="Talk" onText={(t) => setText((p) => appendSpeech(p, t))} />
    </>
  )
}

afterEach(() => vi.unstubAllGlobals())

describe('voice typing', () => {
  it('adds spoken words with sensible spacing and capitals', () => {
    expect(appendSpeech('', 'glycolysis makes ATP')).toBe('Glycolysis makes ATP')
    expect(appendSpeech('Km is', 'the substrate level')).toBe('Km is the substrate level')
    expect(appendSpeech('Done.', 'next one')).toBe('Done. Next one')
    expect(appendSpeech('a ', 'b')).toBe('a b')
    expect(appendSpeech('a', '   ')).toBe('a')
  })

  it('explains errors in plain words and ignores a deliberate stop', () => {
    expect(dictationError('not-allowed')).toMatch(/Microphone access is blocked/)
    expect(dictationError('aborted')).toBeNull()
    expect(dictationError('weird')).toBe('Voice typing stopped (weird).')
  })

  it('shows no mic when the browser has no speech recognition', () => {
    vi.stubGlobal('SpeechRecognition', undefined)
    vi.stubGlobal('webkitSpeechRecognition', undefined)
    expect(recognitionCtor()).toBeNull()
    render(<Box />)
    expect(screen.queryByRole('button', { name: 'Talk' })).not.toBeInTheDocument()
  })

  it('listens on tap, types finished phrases, and stops on a second tap', () => {
    vi.stubGlobal('webkitSpeechRecognition', FakeRecognition)
    render(<Box />)
    fireEvent.click(screen.getByRole('button', { name: 'Talk' }))
    const rec = FakeRecognition.last!
    expect(rec.started).toBe(true)
    expect(rec.continuous).toBe(true)
    expect(screen.getByRole('button', { name: 'Talk: stop listening' })).toHaveAttribute('aria-pressed', 'true')
    act(() => rec.say('still thinking', false))
    act(() => rec.say('the substrate concentration at half Vmax'))
    expect(screen.getByLabelText('Box')).toHaveValue('Km is the substrate concentration at half Vmax')
    fireEvent.click(screen.getByRole('button', { name: 'Talk: stop listening' }))
    expect(rec.started).toBe(false)
    expect(screen.getByRole('button', { name: 'Talk' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('says when the microphone is blocked', () => {
    vi.stubGlobal('webkitSpeechRecognition', FakeRecognition)
    render(<Box />)
    fireEvent.click(screen.getByRole('button', { name: 'Talk' }))
    act(() => {
      FakeRecognition.last!.onerror?.({ error: 'not-allowed' })
      FakeRecognition.last!.onend?.()
    })
    expect(screen.getByRole('alert')).toHaveTextContent(/Microphone access is blocked/)
  })
})
