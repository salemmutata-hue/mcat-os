/**
 * Reads multiple-choice questions out of the saved page text of the user's own
 * question files (UWorld 题目/答案 exports, Examkrackers, practice exams…),
 * in the browser, with no AI. The text is untrusted data: it is only split
 * into parts, never followed as instructions.
 */

export interface ParsedQuestion {
  /** The file's own label, e.g. "Question Id: 12345" or "Q7". */
  ref: string | null
  /** Question number in the file, when it has one. */
  number: number | null
  /** UWorld-style id, when the file has one. */
  qid: string | null
  passage: string | null
  stem: string
  options: string[]
  /** Index of the correct option, or null when the file does not say. */
  answer: number | null
  explanation: string | null
  /** Pages the question text is on (page 1 = first page). */
  pages: number[]
}

export interface ParsedAnswer {
  answer: number | null
  explanation: string | null
}

interface Line {
  text: string
  page: number
}

const LETTERS = 'ABCDEFGHIJ'
/** "A. text", "(B) text", with an optional check mark or radio button in front (answer files mark the right choice). */
const OPTION_START = /^([^\p{L}\p{N}\s(（]{1,3}|O(?=\s+[A-J]\s*[.)]))?\s*[(（]?([A-J])\s*[.)）:、]\s*(.*)$/u
const CHECK = /[✓✔√☑●◉⦿]/
/** "[34%]" after a choice: how many users picked it (UWorld answer exports). Not the answer. */
const PERCENT = /\s*[[（(]\s*\d{1,3}(?:\.\d+)?\s*%\s*[\]）)]\s*$/
const PERCENT_LINE = /^[[（(]\s*\d{1,3}(?:\.\d+)?\s*%\s*[\]）)]$/
/** Watermarks such as "微信xxx" printed on shared PDFs. */
const WATERMARK = /微信\s*[\w-]+/g
const INLINE_SPLIT = /(?:^|\s)[(（]?([A-J])\s*[.)）]\s+/g
const QID = /Question\s*(?:Id|ID|id)\s*[:#：]?\s*(\d{2,9})/
const QWORD = /^(?:Question|QUESTION)\s*#?\s*(\d{1,4})\b[.):]?\s*(.*)$/
const QNUM = /^(?:Q\s*)?(\d{1,4})(?:\s*[.)、:]\s*([\p{L}"“(].*)|\.\s+(\d.*)|\.)$/u
const QCN = /^第\s*(\d{1,4})\s*题\s*[.:：、]?\s*(.*)$/
const NOISE = /^(?:(?:page\s*)?\d{1,4}(?:\s*(?:of|\/)\s*\d{1,4})?|Item\s+\d+\s+of\s+\d+.*|Previous|Next|Mark|Full Screen|Tutorial|Lab Values|Calculator|Notes|Feedback|Suspend|End Block)$/i
/** "1. B  2. C  3. A" or "12 D" lines in an answer key. */
const KEY_LINE = /^(?:\s*\d{1,4}\s*[.):\-–]?\s*[A-J]\b[.,;]?\s*)+$/
const KEY_PAIR = /(\d{1,4})\s*[.):\-–]?\s*([A-J])\b/g
/** "Answer Key", "Answers and Explanations", "Solutions", "答案"… on a line of their own. */
const ANSWER_HEADING = /^(?:(?:chapter|section|part|unit)\s*\d+\s*[:.-]?\s*)?(?:answer\s*keys?(?:\s*(?:w\/|with|and|&)\s*(?:full[\s-]*length\s+)?explanations?)?|answers?(?:\s*(?:and|&|w\/|with)\s*(?:full[\s-]*length\s+)?explanations?)?|(?:answers?|solutions?|explanations?)\s+(?:to|for)\s+.{1,60}|answer\s+explanations?|solutions?|explanations?|参考答案|答案(?:与解析)?)\s*[:.]?\s*\d{0,4}\s*$/i
/** In an answer section: "12. C The enzyme…", "12 (C)", "12. C." */
const KEY_ENTRY = /^(\d{1,4})\s*[.):]?\s*[(（]?([A-J])[)）]?(?=$|[\s.:,;—–-])[.:,;—–-]?\s*(.*)$/
/** What follows the letter in a sure answer entry: "is correct.", "is the best answer", or nothing. */
const SURE_ENTRY = /^(?:is\s+(?:the\s+)?(?:correct|right|best)\b|$)/i
/** In an answer section: "12. The correct answer is C…" */
const KEY_ENTRY_TEXT = /^(\d{1,4})\s*[.):]\s*(.*)$/
/** "Passage I", "Passage 3 (Questions 12-17)", "Questions 5-9 are based on the following passage." */
const PASSAGE_HEADING = /^(?:Passage\s*(?:[IVXL]{1,6}|\d{1,3})\b(?!\s*(?:is|was|describes|states|suggests)\b)|Questions?\s+\d{1,4}\s*(?:[-–—]|to|through)\s*\d{1,4}\s+(?:are|is|refer)\b.*\bpassage\b)/i
/** A question that sets up its own scenario: "Assume that…", "Suppose…". Its first sentences are the question, not a passage. */
const SCENARIO = /^(?:Assume|Suppose|Imagine|Consider|If\b|Given\b|Based on|According to|In the passage|The author|Which of the following)/
const NO_PASSAGE = /(?:not|n't)\s+(?:based on|refer to|related to)\s+(?:a|any)\s+(?:descriptive\s+)?passage|independent of any passage|discrete question/i
const ANSWER_PATTERNS: RegExp[] = [
  /(?:^|\n)\s*Correct\s*(?:answer)?\s*[-–—:=]\s*[(（]?([A-J])[)）]?(?![A-Za-z])/,
  /(?:[Cc]orrect\s+[Aa]nswer|CORRECT\s+ANSWER|[Aa]nswer|ANSWER|答案|正确答案)\s*(?:is|was|[:：=\-–])?\s*(?:[Cc]hoice\s*)?[(（]?([A-J])[)）]?(?![A-Za-z])/,
  /[Cc]hoice\s*[(（]?([A-J])[)）]?\s+is\s+(?:the\s+)?(?:correct|right|best)/,
  /(?:^|\n)[(（]?([A-J])[)）]?\s+is\s+(?:the\s+)?(?:correct|right|best)/,
]

function clip(s: string, max: number): string {
  return s.length > max ? s.slice(0, max - 1) + '…' : s
}

function joinLines(lines: Line[]): string {
  return lines
    .map((l) => l.text)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Copyright footers printed on every page. */
const FOOTER = /^©.*|.*\bAll rights reserved\b.*/i

function toLines(pages: string[]): Line[] {
  const out: Line[] = []
  pages.forEach((text, i) => {
    for (const raw of (text ?? '').split('\n')) {
      const t = raw.replace(WATERMARK, '').trim()
      if (t && (NOISE.test(t) || FOOTER.test(t))) continue
      out.push({ text: t, page: i + 1 })
    }
    out.push({ text: '', page: i + 1 })
  })
  return out
}

export interface KeyEntry {
  answer: number
  explanation: string | null
}

/**
 * Pulls answer keys out of the text: "1. B 2. C" lines anywhere, and numbered
 * entries ("12. C The enzyme…") in an answer section at the back of a book or
 * after each chapter. An "entry" that turns out to be a question (it is followed
 * by A, B… choices) is put back.
 */
function takeAnswerKey(lines: Line[]): { lines: Line[]; key: Map<number, KeyEntry[]> } {
  // Entries per question number, in order: books restart numbering in each chapter or section.
  const key = new Map<number, KeyEntry[]>()
  const add = (n: number, e: KeyEntry) => key.set(n, [...(key.get(n) ?? []), e])
  const rest: Line[] = []
  let inKey = false
  let pending: { n: number; answer: number | null; first: string; lines: Line[]; sure: boolean } | null = null
  const flush = () => {
    if (!pending) return
    const body = [pending.first, ...pending.lines.slice(1).map((l) => l.text)].join('\n').trim()
    const answer = pending.answer ?? findAnswer(body)
    if (answer != null && answer >= 0) add(pending.n, { answer, explanation: body ? clip(body, 20000) : null })
    else rest.push(...pending.lines)
    pending = null
  }
  const looksLikeQuestion = (ls: Line[]) => {
    let next = 0
    for (const l of ls) {
      // "B: The Tm is wrong here…" discusses a choice in an explanation; real choices use "B." or "(B)".
      if (/^[(（]?[A-J]\s*[:：]/.test(l.text)) continue
      const m = OPTION_START.exec(l.text)
      if (m && m[2] === LETTERS[next]) next++
      if (next >= 2) return true
    }
    return false
  }
  for (const l of lines) {
    if (l.text && KEY_LINE.test(l.text)) {
      for (const m of l.text.matchAll(KEY_PAIR)) add(Number(m[1]), { answer: LETTERS.indexOf(m[2]), explanation: null })
      continue
    }
    if (l.text && ANSWER_HEADING.test(l.text)) {
      // "Answers" printed again at the top of each page: the entry before it goes on.
      if (inKey && pending) {
        rest.push(l)
        continue
      }
      flush()
      inKey = true
      rest.push(l)
      continue
    }
    if (!inKey) {
      rest.push(l)
      continue
    }
    const entry = l.text ? KEY_ENTRY.exec(l.text) : null
    const textEntry = !entry && l.text ? KEY_ENTRY_TEXT.exec(l.text) : null
    if (entry || textEntry) {
      flush()
      // "12. C is correct." / "12) Correct - C": an answer for sure, even if its explanation then discusses "A) … B) …".
      pending = entry
        ? { n: Number(entry[1]), answer: LETTERS.indexOf(entry[2]), first: entry[3], lines: [l], sure: SURE_ENTRY.test(entry[3]) }
        : { n: Number(textEntry![1]), answer: null, first: textEntry![2], lines: [l], sure: /^Correct\s*(?:answer)?\s*[-–—:=]\s*[(（]?[A-J]\b/i.test(textEntry![2]) }
      continue
    }
    if (pending) {
      pending.lines.push(l)
      if (!pending.sure && looksLikeQuestion(pending.lines)) {
        // These were questions after all (e.g. "Answer Key" in a table of contents).
        rest.push(...pending.lines)
        pending = null
        inKey = false
      } else if (pending.lines.length > (pending.sure ? 200 : 60)) flush()
      continue
    }
    rest.push(l)
  }
  flush()
  return { lines: rest, key }
}

interface QStart {
  number: number | null
  qid: string | null
  /** Text after the marker on the same line. */
  rest: string
}

function questionStart(text: string): QStart | null {
  const id = QID.exec(text)
  if (id) {
    const after = text.slice(id.index + id[0].length).trim()
    return { number: null, qid: id[1], rest: after }
  }
  const m = QWORD.exec(text) ?? QCN.exec(text) ?? QNUM.exec(text)
  if (m) return { number: Number(m[1]), qid: null, rest: (m[2] ?? m[3] ?? '').trim() }
  return null
}

function hasAnswerMarker(text: string): boolean {
  return ANSWER_PATTERNS.some((re) => re.test(text)) || /(?:^|\n)(?:Explanation|EXPLANATION|解析)\b/.test(text)
}

/** "Figure 1 …" / "Table 2 …" captions (the figure itself is an image the text doesn't have). */
const CAPTION = /^(?:Figure|Fig\.|Table|Graph|Chart)\s*\d+/i
const ROMAN_ITEM = /^(?:I|II|III|IV|V)\s*[.)]\s/

/** Index of the line where the question sentence starts, walking back over wrapped lines. */
function stemStart(ls: Line[]): number {
  let i = ls.length - 1
  while (i > 0) {
    const prev = ls[i - 1].text
    const cur = ls[i].text
    if (ROMAN_ITEM.test(cur) || ROMAN_ITEM.test(prev)) {
      i--
      continue
    }
    if (/[.?!:"”)\]]$/.test(prev) || CAPTION.test(prev)) break
    if (/^[A-Z"“(]/.test(cur)) {
      // Is the line above part of a figure caption?
      let j = i - 1
      while (j > 0 && /^[a-z(]/.test(ls[j].text)) j--
      if (CAPTION.test(ls[j].text) || /^[a-z(]/.test(ls[j].text)) break
    }
    i--
  }
  return i
}

/** Moves `cut` back to a scenario sentence ("Suppose…") just before the question, when there is one. */
function scenarioStart(ls: Line[], cut: number): number {
  for (let j = cut - 1; j >= 0; j--) {
    if (joinLines(ls.slice(j, cut)).length >= 700) break
    if (SCENARIO.test(ls[j].text) && (j === 0 || /[.?!:"”)\]]$/.test(ls[j - 1].text))) return j
  }
  return cut
}

/** "Time spent: 0 sec QID:400059" ends a UWorld export block; Subject/System/Topic labels follow it. */
const QID_LINE = /\bQID\s*[:：]\s*(\d{3,9})/
const META_LABEL = /^(?:Subject|System|Topic|Subtopic)\s*[:：]\s*(.*)$/

/** Letters of the choices an explanation discusses as "(Choice A)", "(Choices B and C)"… */
function choicesDiscussed(text: string): Set<number> {
  const out = new Set<number>()
  for (const m of text.matchAll(/\(\s*Choices?\s+([A-J](?:\s*(?:,|and|&|or)\s*(?:and\s+)?[A-J])*)\s*\)/g)) {
    for (const l of m[1].matchAll(/[A-J]/g)) out.add(LETTERS.indexOf(l[0]))
  }
  return out
}

/** Splits "A. x B. y C. z D. w" on one line; null if the letters are not all there in order. */
function splitInline(text: string): string[] | null {
  const marks = [...text.matchAll(INLINE_SPLIT)]
  if (marks.length < 3) return null
  const opts: string[] = []
  for (let i = 0; i < marks.length; i++) {
    if (marks[i][1] !== LETTERS[i]) return null
    const start = marks[i].index! + marks[i][0].length
    const end = i + 1 < marks.length ? marks[i + 1].index! : text.length
    opts.push(text.slice(start, end).trim())
  }
  if (marks[0].index !== 0 || opts.some((o) => !o)) return null
  return opts
}

interface Run {
  start: number
  /** Index just after the last option line. */
  end: number
  options: string[]
  /** Option marked with a check in the file, if any. */
  marked: number | null
  /** "[34%]" after each choice: the share of users who picked it (UWorld). */
  percents: (number | null)[]
}

function percentOf(o: string): number | null {
  const m = /[[（(]\s*(\d{1,3}(?:\.\d+)?)\s*%\s*[\]）)]\s*$/.exec(o)
  return m ? Number(m[1]) : null
}

/**
 * The option an answer file marks as correct: one with a check mark, or the
 * only one whose symbol in front differs from all the others (a filled radio
 * button, or a check drawn with an icon font).
 */
function markedOption(prefixes: string[]): number | null {
  const checks = prefixes.flatMap((p, i) => (CHECK.test(p) ? [i] : []))
  if (checks.length === 1) return checks[0]
  if (prefixes.length < 3) return null
  for (let i = 0; i < prefixes.length; i++) {
    const others = prefixes.filter((_, j) => j !== i)
    if (others.every((o) => o === others[0]) && prefixes[i] !== others[0] && prefixes[i].replace(/[○◯O]/g, '') !== '') return i
  }
  return null
}

function stripPercent(o: string): string {
  return o.replace(PERCENT, '').trim()
}

/** "1. Alanine" … "4. Leucine": choices numbered instead of lettered (some books). Same shape as OPTION_START's match. */
const NUM_OPTION = /^()(10|[1-9])\s*[.)]\s+(\S.*)$/

function numberedOption(text: string): RegExpExecArray | null {
  const m = NUM_OPTION.exec(text)
  if (m) m[2] = LETTERS[Number(m[2]) - 1]
  return m
}

/**
 * A wrapped choice can go on with a capital ("…a DNA-dependent DNA\npolymerase, while … an\nRNA-dependent RNA
 * polymerase."). Allowed only after a full-width line, and only when the next choice follows soon after
 * or the line ends the sentence, so a new passage or heading isn't pulled into the last choice.
 */
function wrapsUpper(lines: Line[], j: number, count: number, optionAt: (t: string) => RegExpExecArray | null, ended: boolean): boolean {
  const prev = lines[j - 1]?.text ?? ''
  const t = lines[j].text
  if (/\?/.test(t) || /^\d{1,4}\.\s/.test(t)) return false
  // The next choice follows within a few lines: everything up to it belongs to this one (even a second sentence).
  for (let k = j + 1; k <= j + 4 && k < lines.length; k++) {
    const next = optionAt(lines[k].text)
    if (next && next[2] === LETTERS[count]) return true
    if (!lines[k].text || questionStart(lines[k].text) || optionAt(lines[k].text)) break
  }
  // Possibly the last choice: only a full-width line cut mid-sentence, finished by this line.
  return !ended && prev.length >= 35 && !/[:;]$/.test(prev) && /[.!]$/.test(t)
}

/**
 * Finds the A, B, C… option lists. With numbered = true, finds "1. 2. 3. 4." lists instead; the
 * caller uses those only when a file has more of them than lettered lists.
 */
function findRuns(lines: Line[], numbered = false): { runs: Run[]; pictures: number } {
  const optionAt = (t: string) => (numbered ? numberedOption(t) : OPTION_START.exec(t))
  const runs: Run[] = []
  let pictures = 0
  let i = 0
  while (i < lines.length) {
    const inline = !numbered && lines[i].text ? splitInline(lines[i].text) : null
    if (inline) {
      runs.push({ start: i, end: i + 1, options: inline.map(stripPercent), marked: null, percents: inline.map(percentOf) })
      i++
      continue
    }
    const m = optionAt(lines[i].text)
    if (!m || m[2] !== 'A') {
      i++
      continue
    }
    const options = [m[3]]
    const prefixes = [m[1] ?? '']
    let j = i + 1
    let gap = 0
    let end = i + 1
    while (j < lines.length) {
      const t = lines[j].text
      const next = optionAt(t)
      if (next && next[2] === LETTERS[options.length]) {
        prefixes.push(next[1] ?? '')
        options.push(next[3])
        gap = 0
        j++
        end = j
        continue
      }
      // The same choice printed again at the top of the next page.
      if (next && next[2] === LETTERS[options.length - 1] && stripPercent(next[3]) === stripPercent(options[options.length - 1])) {
        j++
        end = j
        continue
      }
      if (!t) {
        // A blank line ends the last option; between options it is allowed once.
        if (++gap > 1) break
        j++
        continue
      }
      // "[29%]" wrapped onto its own line (sometimes printed twice across a page break).
      if (PERCENT_LINE.test(t)) {
        gap = 0
        j++
        end = j
        continue
      }
      if (gap > 0 || questionStart(t) || hasAnswerMarker(t) || (numbered && OPTION_START.exec(t))) break
      const cur = options[options.length - 1]
      // The last line of a wrapped choice, ending in its "[4%]" (it can start with a capital: "Neighborhood B. [4%]").
      if (cur && !PERCENT.test(cur) && PERCENT.test(t) && cur.length <= 400) {
        options[options.length - 1] = `${cur} ${t}`
        j++
        end = j
        continue
      }
      // A wrapped option line continues mid-sentence (lower-case start, no full stop before it).
      if (!cur || cur.length > 400) break
      // " !" is an arrow glyph the PDF text lost ("DNA ! chromatin !"), not the end of a sentence.
      const ended = /[.?]$|\S!$/.test(cur)
      const lower = /^[a-z0-9(,;–-]/.test(t)
      if (!(lower && !ended) && !wrapsUpper(lines, j, options.length, optionAt, ended)) break
      options[options.length - 1] = `${cur} ${t}`
      j++
      end = j
    }
    if (options.length >= 3 && options.every((o) => o.length > 0)) {
      runs.push({ start: i, end, options: options.map(stripPercent), marked: markedOption(prefixes), percents: options.map(percentOf) })
      i = end
    } else if (options.length >= 3 && options.every((o) => !stripPercent(o))) {
      // "A." "B." "C." with no text: the choices are pictures the text doesn't have.
      pictures++
      i = end
    } else {
      i++
    }
  }
  return { runs, pictures }
}

function findAnswer(text: string): number | null {
  for (const re of ANSWER_PATTERNS) {
    const m = re.exec(text)
    if (m) return LETTERS.indexOf(m[1])
  }
  return null
}

function cleanExplanation(text: string): string | null {
  const t = text.replace(/^(?:Explanation|EXPLANATION|解析)\s*[:：]?\s*/, '').trim()
  return t ? clip(t, 20000) : null
}

/** Index in `region` where the next question's own text starts. */
function splitPoint(region: Line[]): number {
  // UWorld exports: the block ends at "QID:…" and its Subject/System lines (checked first: explanations have numbered lists).
  for (let k = region.length - 1; k >= 0; k--) {
    if (!QID_LINE.test(region[k].text)) continue
    let e = k + 1
    while (e < region.length) {
      const m = META_LABEL.exec(region[e].text)
      if (!region[e].text) e++
      else if (m) e += m[1] ? 1 : 2
      else break
    }
    return Math.min(e, region.length)
  }
  for (let k = region.length - 1; k >= 0; k--) {
    if (!region[k].text || !questionStart(region[k].text)) continue
    // A new passage between the last question's choices and this question belongs to this one, not to the
    // last question's explanation: from its "Passage II" heading, or all of it when it has no answer in it.
    for (let h = k - 1; h >= 0; h--) if (region[h].text && PASSAGE_HEADING.test(region[h].text)) return h
    const head = region.slice(0, k)
    const text = joinLines(head)
    if (text.length >= 200 && !hasAnswerMarker(text) && !NO_PASSAGE.test(text)) return 0
    return k
  }
  // No marker: if the region has an answer marker, the explanation runs to the end of that paragraph.
  for (let k = 0; k < region.length; k++) {
    if (region[k].text && hasAnswerMarker(region[k].text)) {
      let e = k
      while (e < region.length && region[e].text) e++
      return e
    }
  }
  return 0
}

export interface ParseReport {
  questions: ParsedQuestion[]
  /** Questions skipped because their choices are pictures (no text). */
  pictureChoices: number
  /** Pages with an "Answer key" / "Answers" heading. */
  answerHeadingPages: number[]
  /** Entries read from answer keys ("12. C …"). */
  keyEntries: number
}

/** Reads every multiple-choice question in a file's saved page text. */
export function parseQuestions(pages: string[]): ParsedQuestion[] {
  return parseWithReport(pages).questions
}

/** Like parseQuestions, plus what the reader noticed (for explaining missing answers). */
export function parseWithReport(pages: string[]): ParseReport {
  const all = toLines(pages)
  const answerHeadingPages = [...new Set(all.filter((l) => l.text && ANSWER_HEADING.test(l.text)).map((l) => l.page))]
  const { lines, key } = takeAnswerKey(all)
  const lettered = findRuns(lines)
  const numbered = findRuns(lines, true)
  const pictures = lettered.pictures
  let runs = lettered.runs
  if (numbered.runs.length > lettered.runs.length) {
    // A book that numbers its choices "1. 2. 3. 4." (keep any lettered lists that don't overlap).
    const overlaps = (r: Run) => numbered.runs.some((n) => r.start < n.end && n.start < r.end)
    runs = [...numbered.runs, ...lettered.runs.filter((r) => !overlaps(r))].sort((a, b) => a.start - b.start)
  }
  const out: ParsedQuestion[] = []
  let passage: string | null = null
  let prevEnd = 0
  const posts: Line[][] = []
  const runOf: number[] = []

  runs.forEach((run, k) => {
    const region = lines.slice(prevEnd, run.start)
    const split = k === 0 ? 0 : splitPoint(region)
    if (k > 0) posts[k - 1] = region.slice(0, split)
    const pre = region.slice(split)
    prevEnd = run.end

    // Question marker (number / id) and the text before it.
    let markerAt = -1
    let start: QStart | null = null
    for (let m = pre.length - 1; m >= 0; m--) {
      const s = pre[m].text ? questionStart(pre[m].text) : null
      if (s) {
        markerAt = m
        start = s
        break
      }
    }
    let before: Line[]
    let stemLines: Line[]
    if (start) {
      before = pre.slice(0, markerAt)
      stemLines = [{ text: start.rest, page: pre[markerAt].page }, ...pre.slice(markerAt + 1)]
    } else {
      // No marker: the last paragraph is the question, anything long before it is a passage.
      let lastBlank = -1
      for (let m = pre.length - 1; m >= 0; m--) {
        if (!pre[m].text && pre.slice(m + 1).some((l) => l.text)) {
          lastBlank = m
          break
        }
      }
      before = lastBlank >= 0 ? pre.slice(0, lastBlank) : []
      stemLines = pre.slice(lastBlank + 1)
    }
    // A passage sits on the question's page or the page before it, not further back (cover pages, contents…).
    const firstPage = (stemLines.find((l) => l.text) ?? lines[run.start]).page
    before = before.filter((l) => l.page >= firstPage - 1)
    // Exports often put the passage (and figure captions) right before the question: keep only the question itself.
    const textLines = stemLines.filter((l) => l.text)
    // A numbered question's text starts at its number ("1. Assume that…"): nothing after it is a passage.
    // Without a number, a scenario ("Suppose…") is still part of the question.
    const cut = start?.rest ? 0 : scenarioStart(textLines, stemStart(textLines))
    if (cut > 0) {
      const head = textLines.slice(0, cut)
      if (joinLines(head).length >= 200 || CAPTION.test(head[0].text) || before.some((l) => l.text)) {
        before = [...before, ...head]
        stemLines = textLines.slice(cut)
      }
    }
    let stem = joinLines(stemLines)
    const beforeText = joinLines(before)
    if (NO_PASSAGE.test(joinLines(region))) passage = null
    // A new "Passage II" heading: the last passage is over, even if this one's text is a picture.
    if (before.some((l) => l.text && PASSAGE_HEADING.test(l.text))) passage = null
    if (beforeText.length >= 200) {
      passage = beforeText.replace(/^(?:Passage\s*[IVXL\d]*\s*(?:\([^)]*\))?|Questions?\s+\d{1,4}\s*(?:[-–—]|to|through)\s*\d{1,4}\s+(?:are|is|refer)\b.*\bpassage\b[^\n]*)\s*/i, '').trim()
    } else if (!stem && beforeText) {
      stem = beforeText
    }
    if (start?.qid) {
      // Exported question banks repeat the passage with every question.
      if (beforeText.length < 200) passage = null
    }
    if (!stem) return
    const pageSet = new Set<number>([...stemLines, ...lines.slice(run.start, run.end)].map((l) => l.page))
    runOf.push(k)
    out.push({
      ref: start?.qid ? `Question Id: ${start.qid}` : start?.number != null ? `Q${start.number}` : null,
      number: start?.number ?? null,
      qid: start?.qid ?? null,
      passage: passage ? clip(passage, 20000) : null,
      stem: clip(stem, 5000),
      options: run.options.slice(0, 10).map((o) => clip(o, 2000)),
      answer: null,
      explanation: null,
      pages: [...pageSet].sort((a, b) => a - b).slice(0, 30),
    })
  })
  if (runs.length) posts[runs.length - 1] = lines.slice(prevEnd)

  const seenNumbers = new Map<number, number>()
  out.forEach((q, idx) => {
    const post = joinLines(posts[runOf[idx]] ?? [])
    const marked = runs[runOf[idx]].marked
    const found = marked ?? findAnswer(post)
    q.answer = found != null && found < q.options.length ? found : null
    const qid = QID_LINE.exec(post)
    if (qid && !q.qid) {
      q.qid = qid[1]
      q.ref = `Question Id: ${qid[1]}`
    }
    const body = post.split(/\n?Time spent\s*:/)[0].replace(/^(?:Correct|Incorrect|Omitted)\s*\n(?:\d+%\s*answered correctly\s*\n?)?/, '')
    q.explanation = body && hasAnswerMarker(body) ? cleanExplanation(body.replace(/^[\s\S]*?(?:^|\n)(?=Explanation|EXPLANATION|解析)/, '')) : null
    // UWorld explanations discuss every wrong choice as "(Choice X)": the one left out is the answer.
    if (q.answer == null && q.explanation) {
      const discussed = choicesDiscussed(q.explanation)
      if (discussed.size === q.options.length - 1 && [...discussed].every((i) => i < q.options.length)) {
        q.answer = q.options.findIndex((_, i) => !discussed.has(i))
      }
    }
    // The k-th question numbered n takes the k-th answer numbered n (numbering restarts per chapter).
    const seen = q.number != null ? (seenNumbers.get(q.number) ?? 0) : 0
    if (q.number != null) seenNumbers.set(q.number, seen + 1)
    const k = q.number != null ? key.get(q.number)?.[seen] : undefined
    if (q.answer == null && k && k.answer < q.options.length) {
      q.answer = k.answer
      q.explanation = q.explanation ?? k.explanation
    }
    // UWorld: "87% answered correctly" is the share who picked the right choice, printed after it as "[87%]".
    // Used only when exactly one choice matches (within 1 point) and no other is close.
    const correctPct = /(\d{1,3})%\s*answered correctly/.exec(post)
    const pcts = runs[runOf[idx]].percents
    if (q.answer == null && correctPct && pcts.every((x) => x != null)) {
      const target = Number(correctPct[1])
      const near = pcts.map((x, i) => [Math.abs(x! - target), i]).sort((a, b) => a[0] - b[0])
      if (near[0][0] <= 1 && (near[1]?.[0] ?? 99) >= 3) q.answer = near[0][1]
    }
  })
  return { questions: out, pictureChoices: pictures, answerHeadingPages, keyEntries: [...key.values()].reduce((n, l) => n + l.length, 0) }
}

function stemKey(stem: string): string {
  return 's:' + stem.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '').slice(0, 160)
}

/** How a question is matched with its answer: its id, its number, or (files without either) its wording. */
export function answerKeyOf(q: Pick<ParsedQuestion, 'qid' | 'number' | 'stem'>): string | null {
  return q.qid ? `id:${q.qid}` : q.number != null ? `n:${q.number}` : q.stem ? stemKey(q.stem) : null
}

/** Every way a question can be matched with its copy in an answers file: id, number, wording, choices. */
export function answerKeysOf(q: Pick<ParsedQuestion, 'qid' | 'number' | 'stem' | 'options'>): string[] {
  const keys: string[] = []
  if (q.qid) keys.push(`id:${q.qid}`)
  if (q.number != null) keys.push(`n:${q.number}`)
  if (q.stem) keys.push(stemKey(q.stem))
  const opts = q.options.map((o) => o.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')).join('|')
  if (opts.replace(/\|/g, '').length >= 12) keys.push('o:' + opts)
  return keys
}

/** Reads answers and explanations from an answers file (e.g. a UWorld 答案 export). */
export function parseAnswers(pages: string[]): Map<string, ParsedAnswer> {
  const { lines, key } = takeAnswerKey(toLines(pages))
  const out = new Map<string, ParsedAnswer>()
  // A number used twice (restarted per chapter) can't identify a question on its own.
  for (const [n, list] of key) if (list.length === 1) out.set(`n:${n}`, { answer: list[0].answer, explanation: list[0].explanation })
  // Full questions with answers count too.
  const counts = new Map<string, number>()
  const full = parseQuestions(pages).filter((q) => q.answer != null || q.explanation)
  for (const q of full) for (const k of answerKeysOf(q)) counts.set(k, (counts.get(k) ?? 0) + 1)
  for (const q of full) {
    // A wording or choice list shared by two questions can't identify either.
    for (const k of answerKeysOf(q)) if (counts.get(k) === 1 || k.startsWith('id:') || k.startsWith('n:')) out.set(k, { answer: q.answer, explanation: q.explanation })
  }
  // Answer-only blocks: "Question Id: 123 … Correct answer: B … Explanation …"
  let current: { key: string; lines: Line[] } | null = null
  const flush = () => {
    if (!current) return
    const text = joinLines(current.lines)
    const answer = findAnswer(text)
    if (answer != null && !out.has(current.key)) out.set(current.key, { answer, explanation: cleanExplanation(text) })
    current = null
  }
  for (const l of lines) {
    const s = l.text ? questionStart(l.text) : null
    if (s && (s.qid || s.number != null)) {
      flush()
      current = { key: s.qid ? `id:${s.qid}` : `n:${s.number}`, lines: s.rest ? [{ text: s.rest, page: l.page }] : [] }
      continue
    }
    current?.lines.push(l)
  }
  flush()
  return out
}

/** Fills in answers and explanations from a separate answers file. */
export function mergeAnswers(questions: ParsedQuestion[], answers: Map<string, ParsedAnswer>): { merged: ParsedQuestion[]; matched: number } {
  let matched = 0
  const merged = questions.map((q) => {
    const k = answerKeysOf(q).find((x) => answers.has(x))
    const a = k ? answers.get(k) : undefined
    if (!a) return q
    matched++
    return {
      ...q,
      answer: q.answer ?? (a.answer != null && a.answer < q.options.length ? a.answer : null),
      explanation: q.explanation ?? a.explanation,
    }
  })
  return { merged, matched }
}

const PAIR_WORDS = /\(\s*Q\s*&\s*A\s*\)|\(\s*Q\s*\)|\bQ\s*&\s*A\b|题目|答案|解析|questions?|answers?|answer key|\bkey\b|solutions?|explanations?/gi

/** Title without its "questions"/"answers" words and counts, for matching 题目/答案/(Q)/(Q&A) copies of one set. */
export function pairKey(title: string): string {
  return title
    .replace(/\.[a-z0-9]{2,4}$/i, '')
    .replace(/[【[][^】\]]*[】\]]/g, ' ')
    .replace(PAIR_WORDS, ' ')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '')
}

/** True when a file is the answers half of a set: 答案, (Q&A), "answers", "answer key"… */
export function isAnswerFile(title: string): boolean {
  const t = title.replace(/[【[][^】\]]*[】\]]/g, ' ')
  return /答案|解析|\(\s*Q\s*&\s*A\s*\)|\bQ\s*&\s*A\b|answers?\b|answer key|solutions?\b|explanations?\b/i.test(t)
}

/** True when a file is the questions-only half of a set: 题目 or "(Q)". */
export function isQuestionsOnlyFile(title: string): boolean {
  const t = title.replace(/[【[][^】\]]*[】\]]/g, ' ')
  return !isAnswerFile(title) && /题目|\(\s*Q\s*\)/.test(t)
}
