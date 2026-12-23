import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BirthLab, DialLab, EggLab, FertSteps, PartsLab, SpermSteps, TestisTable, WeekLab, WhoLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 2C.3 Reproductive system: four lessons, in teaching order. */
export const gametes: LearnSubtopic = {
  code: '2C.3',
  hook: 'The egg you came from was already waiting before your mother was born. The sperm was about ten weeks old.',
  passages: [
    {
      id: 'testis',
      title: 'Counting DNA in the testis',
      text: ['A lab stains the DNA of testis cells and measures each cell. A finished sperm counts as 1. Two men, K and L, can’t have children (Table 1).'],
      figure: () => h(TestisTable),
    },
  ],
  lessons: [
    {
      id: '2C.3-1',
      title: 'An assembly line without a break',
      emoji: '🏭',
      blurb: 'How sperm are made.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Sourdough', emoji: '🍞', text: ['A baker never uses up all the sourdough. **Part** goes into the bread, **part** stays in the jar and is fed again. That’s how some starters live for a hundred years.', 'The testis bakes like that: a thousand sperm per heartbeat, and the starter never runs out.'] },
        { kind: 'animate', title: 'Spermatogenesis', visual: SpermSteps, steps: ['**Spermatogonium:** a stem cell, 46 chromosomes.', 'It divides by **mitosis**. One daughter stays, the other becomes a **primary spermatocyte**.', '**Meiosis I:** two **secondary** spermatocytes, **haploid**.', '**Meiosis II:** four **spermatids**.', 'They grow a tail and throw out excess cytoplasm: **sperm**. All in all about 10 weeks.'] },
        { kind: 'explore', title: 'Four dials', text: 'Tap from left to right. Which dial halves when?', visual: () => h(DialLab) },
        { kind: 'teach', title: 'Remember where', text: ['All of it happens in the **seminiferous tubules**. **Sertoli** cells nourish (FSH), **Leydig** cells between the tubules make **testosterone** (LH).', 'In the **epididymis** sperm ripen and learn to swim.', '**Haploid already after meiosis I.** Meiosis II only separates sisters (**1C.3**).'], remember: 'Gonium: mitosis. Primary: meiosis I. Secondary: meiosis II.' },
        { kind: 'mnemonic', title: 'Two cells in the testis', phrase: 'SerTOLi TOiLs for sperm, Leydig LEts testosterone out', parts: [{ cue: 'Sertoli', means: 'Nourishes sperm, listens to FSH' }, { cue: 'Leydig', means: 'Makes testosterone, listens to LH' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.3-1a', prompt: 'Which is the first haploid cell in the row?', options: ['Secondary spermatocyte', 'Primary spermatocyte', 'Spermatid', 'Spermatogonium'], answer: 0, why: ['After meiosis I the pairs are apart.', 'Still in pairs.', 'Haploid, but not the first.', 'Diploid.'] } },
      ],
    },
    {
      id: '2C.3-2',
      title: 'Paused for decades',
      emoji: '⏸️',
      blurb: 'How eggs are made.',
      covers: [1, 2],
      slides: [
        { kind: 'story', title: 'The letter in the drawer', emoji: '✉️', text: ['Someone writes a letter, puts it in an envelope and leaves it in a drawer. **Thirty years** later it’s taken out, stamped, and dropped in the mail. The last line is written only when somebody **opens** it.', 'That’s how an egg lives: two pauses, and the end only with a visitor.'] },
        { kind: 'explore', title: 'The life of an egg', text: 'Move through the years. Where are the two pauses?', visual: () => h(EggLab) },
        { kind: 'teach', title: 'Two pauses', text: ['**Pause 1: prophase I.** From before birth until shortly before ovulation. Diploid, “primary oocyte”.', '**Pause 2: metaphase II.** “Secondary oocyte”. This is what is ovulated.', '**Only a sperm** ends the second pause.', 'From 1 to 2 million at birth, about 400 are ever ovulated.'], remember: 'PRo I: PRimary. Meta II: Meets a sperm.' },
        { kind: 'teach', title: 'One gets everything', text: ['The divisions are **unequal**: one large cell and small **polar bodies** that perish.', 'The egg keeps **cytoplasm, mitochondria, mRNA and stores** for the first days.', 'The long pause has a price: with the mother’s age, pairs part less reliably. **Nondisjunction** and trisomies become more frequent.'], remember: 'One big egg, not four small ones.' },
        { kind: 'mnemonic', title: 'The two pauses', phrase: 'An egg is PROne to wait, then MET by a mate', parts: [{ cue: 'PROne', means: 'Prophase I, before ovulation' }, { cue: 'MET', means: 'Metaphase II, until fertilization' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.3-2a', prompt: 'What does the ovary release at ovulation?', options: ['A secondary oocyte in metaphase II', 'A primary oocyte in prophase I', 'A finished ovum after meiosis II', 'A zygote'], answer: 0, why: ['With its first polar body.', 'Meiosis I has just been finished.', 'It gets there only with a sperm.', 'It takes a sperm.'] } },
      ],
    },
    {
      id: '2C.3-3',
      title: 'The courier and the ship',
      emoji: '🚢',
      blurb: 'Shape and contribution compared.',
      covers: [3, 4],
      slides: [
        { kind: 'story', title: 'Two ways to travel', emoji: '🛵', text: ['A courier carries **one** envelope and has thrown out everything else: back seat, trunk, even the lunch. The other is a **ship** with food for a week, a workshop and a crew.', 'They carry the same amount of mail. But only one of them has a kitchen.'] },
        { kind: 'explore', title: 'The courier', text: 'What’s each part for?', visual: () => h(PartsLab) },
        { kind: 'teach', title: 'Who brings what?', text: ['**Nuclear DNA:** half and half.', '**Cytoplasm, organelles, mitochondria, mRNA:** the egg, practically alone.', '**Centriole:** in humans it comes from the **sperm**.', '**X or Y:** the sperm decides.', '**Size:** the egg is about 0.1 mm, just visible to the naked eye. The sperm’s head is about 5 µm.'], remember: 'DNA half and half, the household from the mother.' },
        { kind: 'explore', title: 'Egg or sperm?', text: 'Sort seven.', visual: () => h(WhoLab) },
        { kind: 'mnemonic', title: 'From head to tail', phrase: 'A New Motor Tail', parts: [{ cue: 'A', means: 'Acrosome: enzymes' }, { cue: 'New', means: 'Nucleus: 23 chromosomes' }, { cue: 'Motor', means: 'Midpiece: mitochondria' }, { cue: 'Tail', means: 'Flagellum' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.3-3a', prompt: 'A father has a disease caused by a mutation in mitochondrial DNA. How likely are his children to inherit it from him?', options: ['Practically not at all', '50%', '100%', 'Only his sons'], answer: 0, why: ['His mitochondria are destroyed in the egg.', 'That holds for nuclear genes.', 'That would be the mother.', 'Sex doesn’t matter here.'] } },
      ],
    },
    {
      id: '2C.3-4',
      title: 'From meeting to birth',
      emoji: '👶',
      blurb: 'Fertilization, implantation, trimesters, birth.',
      covers: [5],
      slides: [
        { kind: 'story', title: 'A long line', emoji: '🚪', text: ['Hundreds of millions set out. A few hundred arrive. **One** gets in. And then the door shuts so firmly that nobody else gets through.', 'Two would be a catastrophe: three sets of chromosomes.'] },
        { kind: 'animate', title: 'Fertilization', visual: FertSteps, steps: ['**Capacitation:** on the way through the uterus, sperm ripen fully.', '**Acrosome reaction:** touching the **zona pellucida** releases the enzymes.', 'The membranes **fuse**. Within seconds the egg’s voltage jumps: the **fast block**. It’s strong in sea urchins, weak in mammals.', '**Cortical reaction:** calcium rises, granules empty, the zona hardens for good: the **slow block**. No second sperm.', 'Only now does the egg finish **meiosis II**. The two pronuclei join: **46**.'] },
        { kind: 'explore', title: 'The first week', text: 'Follow it, day by day.', visual: () => h(WeekLab) },
        { kind: 'teach', title: 'Nine months', text: ['**Implantation** at about day 6 to 7. The embryo sends **hCG**, which keeps the corpus luteum going. That’s what a pregnancy test measures.', '**First trimester:** organs form. From week 9 on: **fetus**. **Second:** it grows and moves. **Third:** weight, brain, lungs ripen.', 'If it implants in the **tube**: ectopic pregnancy, an emergency.'], remember: 'First built, then grown, then ripened.' },
        { kind: 'explore', title: 'Birth', text: 'What happens when nothing says “enough”?', visual: () => h(BirthLab) },
        { kind: 'mnemonic', title: 'Birth', phrase: 'Dilate, Deliver, Discard', parts: [{ cue: 'Dilate', means: 'The cervix opens, the water breaks' }, { cue: 'Deliver', means: 'The baby comes' }, { cue: 'Discard', means: 'The placenta follows' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.3-4a', prompt: 'What’s the right order?', options: ['Fertilization, morula, blastocyst, implantation', 'Implantation, fertilization, morula, blastocyst', 'Fertilization, blastocyst, morula, implantation', 'Morula, fertilization, implantation, blastocyst'], answer: 0, why: ['Solid ball, hollow ball, then the lining.', 'It has to be fertilized first.', 'Solid comes before hollow.', 'Without fertilization there’s no morula.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Two gametes, one child', sources: [], note: '23 + 23.' },
    { id: 1, parent: 0, label: 'Sperm line', sources: [], note: 'Always new, four from one.' },
    { id: 2, parent: 0, label: 'Egg line', sources: [], note: 'Two pauses, one from one.' },
    { id: 3, parent: 0, label: 'Contribution', sources: [], note: 'DNA in halves, household from the mother.' },
    { id: 4, parent: 0, label: 'Fertilization', sources: [], note: 'Acrosome opens, cortex closes.' },
    { id: 5, parent: 0, label: 'First week', sources: [], note: 'Tube to uterus.' },
    { id: 6, parent: 0, label: 'Birth', sources: [], note: 'Oxytocin, positive feedback.' },
  ],
  connections: [
    { code: '1C.3', label: 'Meiosis', why: 'The two divisions in detail.' },
    { code: '2C.4', label: 'Embryogenesis', why: 'What becomes of the hollow ball.' },
    { code: '3A.6', label: 'Glands', why: 'FSH, LH and oxytocin.' },
    { code: '3B.7', label: 'Reproductive system', why: 'Anatomy and cycle.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 2C.', 'Written with a point list from your Kaplan, UWorld, Examkrackers, McGraw-Hill and Princeton biology books and your reproduction question set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The numbers of eggs and sperm, the weak fast block in mammals, the sperm’s centriole, sizes, cell counts by day and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
