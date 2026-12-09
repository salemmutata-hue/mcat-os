import { zipSync, strToU8 } from 'fflate'
import initSqlJs, { type SqlJsStatic } from 'sql.js'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { FlashcardsPage } from '@/features/flashcards/FlashcardsPage'
import { ThemeProvider } from '@/theme/ThemeProvider'
import { LocalRepository } from '@/data/localRepository'
import { ankiHtmlToText, ankiSchedule, importApkg, linkMedia, readApkg, readProtobuf, renderCloze, renderTemplate } from '@/features/flashcards/apkg'
import { flashcardMediaKey } from '@/data/repository'

vi.mock('@/features/flashcards/apkg', async (orig) => ({ ...(await orig<typeof import('@/features/flashcards/apkg')>()), loadSql: () => initSqlJs() }))

let SQL: SqlJsStatic
let zstdCompressSync: (b: Uint8Array) => Uint8Array
beforeAll(async () => {
  SQL = await initSqlJs()
  const zlibName = 'node:zlib'
  ;({ zstdCompressSync } = (await import(/* @vite-ignore */ zlibName)) as { zstdCompressSync(b: Uint8Array): Uint8Array })
})

const NOW = new Date('2026-12-09T12:00:00Z')
const CRT = Math.floor(Date.parse('2026-01-01T04:00:00Z') / 1000)
const dayOf = (iso: string) => Math.floor((Date.parse(iso) / 1000 - CRT) / 86400)
const PNG = new Uint8Array([137, 80, 78, 71, 1, 2, 3])

// Minimal protobuf writer for the test packages.
function varint(n: number): number[] {
  const out: number[] = []
  while (n > 127) {
    out.push((n & 127) | 128)
    n = Math.floor(n / 128)
  }
  out.push(n)
  return out
}
function pb(fields: [number, number | string | Uint8Array][]): Uint8Array {
  const out: number[] = []
  for (const [f, v] of fields) {
    if (typeof v === 'number') out.push(...varint(f * 8), ...varint(v))
    else {
      const b = typeof v === 'string' ? strToU8(v) : v
      out.push(...varint(f * 8 + 2), ...varint(b.length), ...b)
    }
  }
  return new Uint8Array(out)
}

const CARD_COLS = 'id integer, nid integer, did integer, ord integer, mod integer, usn integer, type integer, queue integer, due integer, ivl integer, factor integer, reps integer, lapses integer, left integer, odue integer, odid integer, flags integer, data text'

function fillCommon(db: InstanceType<SqlJsStatic['Database']>, basicMid: number, clozeMid: number, decks: [number, number]) {
  db.run('create table notes (id integer, guid text, mid integer, mod integer, usn integer, tags text, flds text, sfld text, csum integer, flags integer, data text)')
  db.run(`create table cards (${CARD_COLS})`)
  db.run('create table revlog (id integer, cid integer, usn integer, ease integer, ivl integer, lastIvl integer, factor integer, time integer, type integer)')
  db.run("insert into notes values (1, 'g1', ?, 0, 0, ' bio cells ', ?, '', 0, 0, '')", [basicMid, 'What is the <b>powerhouse</b>?\x1fMitochondria<br><img src="cell.png">'])
  db.run("insert into notes values (2, 'g2', ?, 0, 0, '', ?, '', 0, 0, '')", [clozeMid, '{{c1::ATP}} is made by {{c2::ATP synthase::enzyme}}\x1fExtra info'])
  db.run("insert into notes values (3, 'g3', ?, 0, 0, '', ?, '', 0, 0, '')", [basicMid, 'Paused?\x1fYes [sound:tone.mp3]'])
  // A review card due on 2026-12-12 with interval 10 and ease 250%.
  db.run('insert into cards values (101, 1, ?, 0, 0, 0, 2, 2, ?, 10, 2500, 5, 1, 0, 0, 0, 0, ?)', [decks[0], dayOf('2026-12-12T12:00:00Z'), ''])
  db.run('insert into cards values (102, 2, ?, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, ?)', [decks[1], ''])
  db.run('insert into cards values (103, 2, ?, 1, 0, 0, 2, 2, ?, 30, 2300, 9, 0, 0, 0, 0, 0, ?)', [decks[1], dayOf('2026-12-20T12:00:00Z'), '{"s":31.5,"d":4.2,"dr":0.9}'])
  db.run('insert into cards values (104, 3, ?, 0, 0, 0, 0, -1, 2, 0, 0, 0, 0, 0, 0, 0, 0, ?)', [decks[0], ''])
  const t = Date.parse('2026-12-02T12:00:00Z')
  db.run('insert into revlog values (?, 101, 0, 3, 1, 0, 2500, 8000, 0)', [t - 5 * 86400000])
  db.run('insert into revlog values (?, 101, 0, 1, -600, 4, 2500, 12000, 1)', [t - 86400000])
  db.run('insert into revlog values (?, 101, 0, 3, 10, 1, 2500, 6000, 2)', [t])
  db.run('insert into revlog values (?, 101, 0, 0, 0, 0, 0, 0, 4)', [t + 1000])
}

function legacyPackage(): Uint8Array {
  const db = new SQL.Database()
  db.run('create table col (id integer, crt integer, models text, decks text)')
  const models = {
    10: { type: 0, flds: [{ name: 'Front', ord: 0 }, { name: 'Back', ord: 1 }], tmpls: [{ ord: 0, qfmt: '{{Front}}', afmt: '{{FrontSide}}<hr id=answer>{{Back}}' }] },
    20: { type: 1, flds: [{ name: 'Text', ord: 0 }, { name: 'Extra', ord: 1 }], tmpls: [{ ord: 0, qfmt: '{{cloze:Text}}', afmt: '{{cloze:Text}}{{#Extra}}<br>{{Extra}}{{/Extra}}' }] },
  }
  db.run('insert into col values (1, ?, ?, ?)', [CRT, JSON.stringify(models), JSON.stringify({ 1: { name: 'Default' }, 5: { name: 'MCAT::Bio' }, 6: { name: 'MCAT::Biochem' } })])
  fillCommon(db, 10, 20, [5, 6])
  const bytes = db.export()
  db.close()
  return zipSync({ 'collection.anki2': bytes, media: strToU8(JSON.stringify({ 0: 'cell.png', 1: 'unused.jpg' })), 0: PNG, 1: new Uint8Array([1]) })
}

function modernPackage(): Uint8Array {
  const db = new SQL.Database()
  db.run('create table col (id integer, crt integer)')
  db.run('insert into col values (1, ?)', [CRT])
  db.run('create table notetypes (id integer, name text, mtime_secs integer, usn integer, config blob)')
  db.run('create table fields (ntid integer, ord integer, name text, config blob)')
  db.run('create table templates (ntid integer, ord integer, name text, mtime_secs integer, usn integer, config blob)')
  db.run('create table decks (id integer, name text)')
  db.run("insert into notetypes values (10, 'Basic', 0, 0, ?)", [pb([[1, 0]])])
  db.run("insert into notetypes values (20, 'Cloze', 0, 0, ?)", [pb([[1, 1]])])
  db.run("insert into fields values (10, 0, 'Front', x''), (10, 1, 'Back', x''), (20, 0, 'Text', x''), (20, 1, 'Extra', x'')")
  db.run("insert into templates values (10, 0, 'Card 1', 0, 0, ?)", [pb([[1, '{{Front}}'], [2, '{{FrontSide}}<hr id=answer>{{Back}}']])])
  db.run("insert into templates values (20, 0, 'Cloze', 0, 0, ?)", [pb([[1, '{{cloze:Text}}'], [2, '{{cloze:Text}}<br>{{Extra}}']])])
  db.run("insert into decks values (5, 'MCAT\x1fBio'), (6, 'MCAT\x1fBiochem')")
  fillCommon(db, 10, 20, [5, 6])
  const bytes = db.export()
  db.close()
  const mediaList = pb([[1, pb([[1, 'cell.png'], [2, PNG.length]])], [1, pb([[1, 'tone.mp3'], [2, 3]])]])
  return zipSync({
    'collection.anki2': new Uint8Array([1, 2, 3]), // the "please update Anki" stub
    'collection.anki21b': new Uint8Array(zstdCompressSync(bytes)),
    media: new Uint8Array(zstdCompressSync(mediaList)),
    0: new Uint8Array(zstdCompressSync(PNG)),
    1: new Uint8Array(zstdCompressSync(new Uint8Array([9, 9, 9]))),
  })
}

describe('Anki templates', () => {
  it('renders fields, sections and cloze, and keeps media as tokens', () => {
    expect(renderTemplate('{{Front}}{{#Hint}} ({{Hint}}){{/Hint}}{{^Hint}}!{{/Hint}}', { Front: 'Q', Hint: '' }, { side: 'q', cloze: null })).toBe('Q!')
    expect(renderTemplate('{{Front}}{{#Hint}} ({{hint:Hint}}){{/Hint}}', { Front: 'Q', Hint: 'h' }, { side: 'q', cloze: null })).toBe('Q (h)')
    expect(renderTemplate('{{FrontSide}}<hr id=answer>{{Back}}{{type:Back}}', { Back: 'A' }, { side: 'a', cloze: null })).toBe('<hr id=answer>A')
    expect(renderCloze('{{c1::ATP}} by {{c2::synthase::enzyme}}', 2, 'q')).toBe('ATP by [enzyme]')
    expect(renderCloze('{{c1::ATP}} by {{c2::synthase::enzyme}}', 1, 'a')).toBe('[ATP] by synthase')
    expect(ankiHtmlToText('<div>Hi<br><img src="a%20b.png"></div><style>.x{}</style>[sound:s.mp3]<img src="https://x/y.png">')).toBe('Hi\n\n[image:a b.png]\n\n[audio:s.mp3]')
    expect(linkMedia('x [image:a.png] [audio:b.mp3]', new Map([['a.png', 'storage:u/a']]))).toBe('x [image:storage:u/a] [audio:b.mp3]')
    expect(flashcardMediaKey('my pic (1).png')).toMatch(/^[0-9a-f]{8}-my_pic_1_.png$/)
    expect(readProtobuf(pb([[1, 5], [2, 'hi']])).map((f) => f.field)).toEqual([1, 2])
  })

  it('turns Anki scheduling into FSRS, using Anki FSRS values when present', () => {
    const s = ankiSchedule({ type: 2, queue: 2, due: 10, ivl: 20, factor: 2500, reps: 4, lapses: 0, left: 0, data: '' }, CRT, null, NOW)
    expect(s.due).toBe(new Date((CRT + 10 * 86400) * 1000).toISOString())
    expect(s).toMatchObject({ state: 2, stability: 20, difficulty: 5, scheduled_days: 20 })
    expect(ankiSchedule({ type: 2, queue: 2, due: 10, ivl: 20, factor: 1300, reps: 4, lapses: 0, left: 0, data: '{"s":7,"d":8.5}' }, CRT, null, NOW)).toMatchObject({ stability: 7, difficulty: 8.5 })
    expect(ankiSchedule({ type: 1, queue: 1, due: 1_800_000_000, ivl: 0, factor: 0, reps: 1, lapses: 0, left: 1002, data: '' }, CRT, null, NOW)).toMatchObject({ state: 1, due: new Date(1_800_000_000_000).toISOString(), learning_steps: 2 })
    expect(ankiSchedule({ type: 0, queue: 0, due: 3, ivl: 0, factor: 0, reps: 0, lapses: 0, left: 0, data: '' }, CRT, null, NOW)).toMatchObject({ state: 0, due: NOW.toISOString(), last_review: null })
  })
})

describe('reading packages', () => {
  for (const [label, make, format] of [['older format', legacyPackage, 'anki2'], ['current format (zstd)', modernPackage, 'anki21b']] as const) {
    it(`reads cards, decks, history and media (${label})`, () => {
      const p = readApkg(make(), SQL, NOW)
      expect(p.format).toBe(format)
      expect(p.decks).toEqual(['MCAT::Bio', 'MCAT::Biochem'])
      const [basic, cloze1, cloze2, paused] = p.cards
      expect(basic).toMatchObject({ deck: 'MCAT::Bio', front: 'What is the powerhouse?', source: 'anki', source_ref: 'anki:1:0', tags: ['bio', 'cells'], state: 2, scheduled_days: 10 })
      expect(basic.back).toContain('Mitochondria')
      expect(basic.back).toContain('[image:cell.png]')
      expect(basic.media).toEqual(['cell.png'])
      expect(basic.due).toBe(new Date((CRT + dayOf('2026-12-12T12:00:00Z') * 86400) * 1000).toISOString())
      expect(basic.last_review).toBe(new Date(Date.parse('2026-12-02T12:00:00Z')).toISOString())
      expect(cloze1.front).toBe('[...] is made by ATP synthase')
      expect(cloze1.back).toContain('[ATP] is made by ATP synthase')
      expect(cloze2.front).toBe('ATP is made by [enzyme]')
      expect(cloze2).toMatchObject({ stability: 31.5, difficulty: 4.2, source_ref: 'anki:2:1' })
      expect(paused.suspended).toBe(true)
      expect(paused.back).toBe('Yes\n[audio:tone.mp3]')
      expect(p.reviews.map((r) => [r.ankiCardId, r.rating, r.state, r.duration_ms])).toEqual([[101, 3, 0, 8000], [101, 1, 2, 12000], [101, 3, 3, 6000]])
      expect(p.media.get('cell.png')).toBe(PNG.length)
      expect([...p.readMedia('cell.png')!]).toEqual([...PNG])
      expect(p.readMedia('nope.png')).toBeNull()
    })
  }

  it('rejects a file that is not an Anki package', () => {
    expect(() => readApkg(zipSync({ 'x.txt': strToU8('hi') }), SQL)).toThrow(/not an Anki package/)
  })
})

describe('importing', () => {
  it('uploads media, saves cards with links and history, and skips cards already imported', async () => {
    const local = new LocalRepository()
    const uploads: string[] = []
    const repo = {
      createFlashcards: local.createFlashcards.bind(local),
      importFlashcardReviews: local.importFlashcardReviews.bind(local),
      uploadFlashcardMedia: async (name: string) => {
        uploads.push(name)
        if (name === 'tone.mp3') throw new Error('too big')
        return `storage:u/flashcards/${name}`
      },
    }
    const p = readApkg(modernPackage(), SQL, NOW)
    const steps: string[] = []
    const r = await importApkg(p, repo, new Set(), { media: true }, (s) => steps.push(s.step))
    expect(r).toMatchObject({ cards: 4, reviews: 3, media: 1, alreadyHad: 0, mediaFailed: ['tone.mp3'] })
    expect(new Set(steps)).toEqual(new Set(['media', 'cards', 'history']))
    const cards = await local.listFlashcards()
    expect(cards.find((c) => c.source_ref === 'anki:1:0')!.back).toContain('[image:storage:u/flashcards/cell.png]')
    expect(cards.find((c) => c.source_ref === 'anki:3:0')!.back).toContain('[audio:tone.mp3]')
    expect(cards.find((c) => c.source_ref === 'anki:3:0')!.suspended).toBe(true)
    const history = await local.listFlashcardReviews()
    expect(new Set(history.map((h) => h.card_id))).toEqual(new Set([cards.find((c) => c.source_ref === 'anki:1:0')!.id]))

    const again = await importApkg(p, repo, new Set(cards.map((c) => c.source_ref!)), { media: false })
    expect(again).toMatchObject({ cards: 0, reviews: 0, alreadyHad: 4 })
    expect(uploads).toHaveLength(2)
  })
})

describe('Anki package on the Flashcards page', () => {
  it('previews a package and imports it without media in local mode', async () => {
    localStorage.clear()
    const repo = new LocalRepository()
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={['/flashcards']}>
              <FlashcardsPage />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    const input = await screen.findByLabelText('Anki file')
    fireEvent.change(input, { target: { files: [new File([legacyPackage() as BlobPart], 'MCAT.apkg')] } })
    expect(await screen.findByText(/past reviews, which carry over/)).toBeInTheDocument()
    expect(screen.getByText('MCAT › Bio')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('checkbox', { name: /Include pictures and sounds/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Import 4 cards' }))
    expect(await screen.findByText(/Imported 4 cards, 3 past reviews and 0 pictures/)).toBeInTheDocument()
    await waitFor(async () => expect(await repo.listFlashcards()).toHaveLength(4))
  })
})
