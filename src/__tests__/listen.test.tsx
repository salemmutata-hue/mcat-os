import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '@/App'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { SUBTOPICS } from '@/features/learn/content'
import { lessonScript, minutes } from '@/features/learn/listen/script'
import { pieces, speakable } from '@/features/learn/listen/speakable'
import { ThemeProvider } from '@/theme/ThemeProvider'
import { Speaker, type SpeakerState } from '@/features/learn/listen/speaker'

class Utterance {
  text: string
  rate = 1
  lang = ''
  voice: { name: string } | null = null
  onend: (() => void) | null = null
  onerror: (() => void) | null = null
  constructor(text: string) {
    this.text = text
  }
}
let spoken: Utterance[] = []
const synth = { speaking: true, pending: false, paused: false, getVoices: () => [], cancel: vi.fn(), speak: (u: Utterance) => void spoken.push(u), addEventListener: vi.fn(), removeEventListener: vi.fn() }
const finish = () => act(() => spoken.at(-1)!.onend?.())

beforeEach(() => {
  spoken = []
  Object.assign(synth, { speaking: true, pending: false, paused: false })
  localStorage.clear()
  vi.stubGlobal('speechSynthesis', synth)
  vi.stubGlobal('SpeechSynthesisUtterance', Utterance)
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('listen: words for symbols', () => {
  it.each([
    ['**Na⁺** flows in, K⁺ out', 'sodium flows in, potassium out.'],
    ['Cu²⁺ + 2 e⁻ → Cu', 'copper 2 plus plus 2 electrons gives copper.'],
    ['HCO₃⁻ and CO₂', 'bicarbonate and C O 2.'],
    ['ΔG = ΔG°′ + RT ln Q', 'delta G equals delta G naught prime plus R T natural log of Q.'],
    ['**KE = ½mv²**', 'K E equals one half m v squared.'],
    ['It accelerates at 9.8 m/s².', 'It accelerates at 9.8 meters per second squared.'],
    ['Ksp = 1.7 × 10⁻⁵', 'K S P equals 1.7 times 10 to the minus 5.'],
    ['It reads 3′ → 5′.', 'It reads 3 prime to 5 prime.'],
    ['Low pressure → more renin', 'Low pressure leads to more renin.'],
    ['Aa × aa', 'big A little A times little A little A.'],
    ['PARAmagnetic: UNPAIRed', 'paramagnetic: unpaired.'],
    ['The C=O of an amide', 'The C double bond O of an amide.'],
    ['Oxalic (2 C)', 'Oxalic (2 carbons)'],
    ['Q = C × V = 0.2 C', 'Q equals C times V equals 0.2 coulombs.'],
    ['$$\\Delta E = hf = \\frac{hc}{\\lambda}$$', 'delta E equals h f equals h c over lambda.'],
    ['$^{14}_{6}\\mathrm{C}$', 'carbon 14.'],
  ])('%s', (text, said) => expect(speakable(text)).toBe(said))

  it('cuts long text into pieces a voice finishes, losing nothing', () => {
    const long = speakable(`${'A fairly long sentence, with a comma in it, goes on. '.repeat(8)}${'word '.repeat(90)}`)
    const parts = pieces(long)
    expect(parts.every((p) => p.length <= 180)).toBe(true)
    expect(parts.join(' ')).toBe(long)
    expect(pieces('0.5 mL is 2.3 times more. Next.')).toEqual(['0.5 mL is 2.3 times more. Next.'])
  })
})

describe('listen: scripts', () => {
  const lessons = SUBTOPICS.flatMap((s) => s.lessons)

  it('reads every lesson of the course without a symbol a voice would skip', () => {
    const odd = new Set<string>()
    for (const l of lessons) {
      const s = lessonScript(l)
      expect(s.lines.length, l.id).toBeGreaterThan(8)
      expect(minutes(s, 8), l.id).toBeLessThan(15)
      for (const x of s.lines) if (/[^\p{L}\d\s.,;:?!()'%&$#-]|[₀-₉⁰-⁹⁺⁻α-ωΑ-Ω]/u.test(x.say)) odd.add(`${l.id}: ${x.say}`)
    }
    // The genotype A_B_ is the one thing read as it is written.
    expect([...odd].filter((x) => !x.includes('A_B_'))).toEqual([])
  }, 30000)

  it('gives time to answer, then the right answer, with the choices always in the same order', () => {
    for (const l of lessons.slice(0, 40)) {
      const s = lessonScript(l)
      expect(lessonScript(l)).toEqual(s)
      for (const slide of l.slides) {
        if (slide.kind !== 'check' || slide.question.visual) continue
        const q = slide.question
        const at = s.lines.findIndex((x) => x.text === `Question. ${q.prompt}`)
        const ask = at + q.options.length + 1
        expect(s.lines[ask].wait).toBe('long')
        const letter = /^The answer is ([A-D]): /.exec(s.lines[ask + 1].text)![1]
        expect(s.lines[at + 1 + 'ABCD'.indexOf(letter)].text).toBe(`${letter}: ${q.options[q.answer]}`)
      }
    }
  })
})

describe('listen: speaker', () => {
  const lines = [
    { text: 'One.', say: 'One.', part: 0 },
    { text: 'Two?', say: 'Two?', part: 0, wait: 'long' as const },
    { text: 'Three.', say: 'Three.', part: 1 },
  ]
  function make() {
    const seen: SpeakerState[] = []
    const ended = vi.fn()
    const s = new Speaker(() => ({ rate: 1, wait: 5, voice: () => null }), (x) => seen.push(x), ended)
    s.load(lines)
    return { s, ended }
  }

  it('waits for the answer, can be told to go on, and ends', () => {
    vi.useFakeTimers()
    const { s, ended } = make()
    s.play()
    finish()
    finish()
    expect(s.state).toMatchObject({ at: 1, left: 5 })
    vi.advanceTimersByTime(3000)
    expect(s.state.left).toBe(2)
    vi.advanceTimersByTime(2100)
    expect(s.state).toMatchObject({ at: 2, left: null })
    s.play(1)
    finish()
    s.answered()
    expect(s.state.at).toBe(2)
    finish()
    expect(ended).toHaveBeenCalledOnce()
    expect(s.state.playing).toBe(false)
  })

  it('ignores the end of a line that was cancelled', () => {
    const { s } = make()
    s.play()
    s.pause()
    finish()
    expect(s.state).toMatchObject({ at: 0, playing: false })
  })

  it('reads the line again after the phone cut it off, and says so when the voice stays silent', () => {
    vi.useFakeTimers()
    const { s } = make()
    s.play()
    synth.speaking = false
    s.back()
    expect(spoken.map((u) => u.text)).toEqual(['One.', 'One.'])
    vi.advanceTimersByTime(20000)
    expect(s.state).toMatchObject({ playing: false, stuck: true })
  })
})

describe('listen: page', () => {
  const [a, b] = SUBTOPICS[0].lessons
  const open = (path: string) =>
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider>
            <MemoryRouter initialEntries={[path]}>
              <AppRoutes />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )

  it('opens from the lesson, plays, remembers the place and records no progress', async () => {
    open(`/learn/lesson/${a.id}`)
    fireEvent.click(await screen.findByRole('link', { name: /Listen/ }, { timeout: 10000 }))
    fireEvent.click(await screen.findByRole('button', { name: 'Play' }, { timeout: 10000 }))
    expect(spoken[0].text).toContain(speakable(a.title).slice(0, 10))
    finish()
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    expect(JSON.parse(localStorage.getItem('mcat-os:listen-place')!)).toEqual({ lesson: a.id, at: 1 })
    expect((await new LocalRepository().getProfile())?.preferences?.learn).toBeUndefined()
    cleanup()
    open(`/learn/lesson/${a.id}/listen`)
    expect(await screen.findByText(/Play carries on from here/, {}, { timeout: 10000 })).toBeInTheDocument()
  }, 30000)

  it('goes on to the next lesson by itself, unless told not to', async () => {
    const last = lessonScript(a).lines.length - 1
    localStorage.setItem('mcat-os:listen-place', JSON.stringify({ lesson: a.id, at: last }))
    open(`/learn/lesson/${a.id}/listen`)
    fireEvent.click(await screen.findByRole('button', { name: 'Play' }, { timeout: 10000 }))
    finish()
    expect(await screen.findByRole('heading', { level: 1, name: b.title })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('checkbox', { name: /Keep going/ }))
    fireEvent.click(screen.getByText('Read along, or tap a line to hear it'))
    fireEvent.click(screen.getAllByRole('button', { name: /That was the lesson/ })[0])
    while (screen.queryByRole('button', { name: 'Pause' })) finish()
    expect(await screen.findByText('You heard the whole lesson')).toBeInTheDocument()
  }, 30000)

  it('the moon dims the page but keeps the words and the controls', async () => {
    open(`/learn/lesson/${a.id}/listen`)
    fireEvent.click(await screen.findByRole('button', { name: 'Play' }, { timeout: 10000 }))
    fireEvent.click(screen.getByRole('button', { name: 'Night view' }))
    const player = screen.getByRole('region', { name: 'Player' })
    expect(player.closest('.listen-night')).not.toBeNull()
    expect(document.documentElement).toHaveClass('dark')
    expect(within(player).getAllByText(a.title).length).toBeGreaterThan(0)
    fireEvent.click(within(player).getByRole('button', { name: 'Pause' }))
    expect(within(player).getByRole('button', { name: 'Play' })).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.getByRole('region', { name: 'Player' }).closest('.listen-night')).toBeNull()
    expect(document.documentElement).not.toHaveClass('dark')
  }, 30000)

  it('the black screen is a choice of its own with a clear way back', async () => {
    open(`/learn/lesson/${a.id}/listen`)
    const black = async () => fireEvent.click(await screen.findByRole('button', { name: 'Turn the screen black' }, { timeout: 10000 }))
    const cover = () => screen.queryByRole('dialog', { name: 'Black screen' })
    await black()
    fireEvent.click(cover()!)
    expect(cover()).toBeInTheDocument()
    fireEvent.click(cover()!)
    expect(cover()).toBeNull()
    await black()
    fireEvent.click(screen.getByRole('button', { name: 'Show the screen' }))
    expect(cover()).toBeNull()
  }, 30000)

  it('says so when the browser has no voice', async () => {
    vi.unstubAllGlobals()
    open(`/learn/lesson/${a.id}/listen`)
    expect(await screen.findByText(/can’t read out loud/, {}, { timeout: 10000 })).toBeInTheDocument()
  }, 30000)
})
