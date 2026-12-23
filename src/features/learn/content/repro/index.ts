import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AxisLab, CycleLab, EggPath, FetalLab, GlandLab, MilkSteps, RatTable, SexLab, SpermPath } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3B.7 Reproductive system: four lessons, in teaching order. */
export const repro: LearnSubtopic = {
  code: '3B.7',
  hook: 'Once a month a brake turns into an accelerator, for just two days. Everyone alive owes something to that.',
  passages: [
    {
      id: 'rats',
      title: 'Two brakes',
      text: ['Four groups of male rats: untreated, injected with inhibin, with testes removed, and with testes removed but given enough testosterone to reach the normal level. After two weeks the team measures hormones in the blood (Table 1).'],
      figure: () => h(RatTable),
    },
  ],
  lessons: [
    {
      id: '3B.7-1',
      title: 'Seven up',
      emoji: '🏊',
      blurb: 'The way of the sperm, its helpers, and the nerves.',
      covers: [0, 1, 2, 8],
      slides: [
        { kind: 'story', title: 'A long commute', emoji: '🚇', text: ['A sperm is 0.05 mm long. Before it even starts its race, it has **meters of tube** behind it, with a school, a filling station and a car wash.', 'Let’s ride along.'] },
        { kind: 'animate', title: 'Stop by stop', visual: SpermPath, steps: ['**Seminiferous tubules** in the testis: made here (**2C.3**).', '**Epididymis:** mature and wait.', '**Vas deferens:** up and over the bladder.', '**Ejaculatory duct:** fluid from the **seminal vesicle** is added.', '**Urethra:** the **prostate** adds its fluid.', 'Out.'] },
        { kind: 'mnemonic', title: 'The way', phrase: 'SEVE(N) UP', parts: [{ cue: 'S', means: 'Seminiferous tubules' }, { cue: 'E', means: 'Epididymis' }, { cue: 'V', means: 'Vas deferens' }, { cue: 'E (second)', means: 'Ejaculatory duct' }, { cue: '(N)', means: 'Nothing' }, { cue: 'U', means: 'Urethra' }, { cue: 'P', means: 'Penis' }], note: 'A classic memory line.' },
        { kind: 'explore', title: 'Who does what?', text: 'Five helpers.', visual: () => h(GlandLab) },
        { kind: 'teach', title: 'Cool, and wired', text: ['**Gonads** make gametes and hormones. The testes hang in the **scrotum**, 2 to 4 °C cooler. Muscles pull them up when it’s cold.', '**External** genitals: penis and scrotum. The rest is **internal**.', '**Erection:** **parasympathetic**. Nitric oxide widens arteries (cGMP). **Ejaculation:** **sympathetic**, smooth muscle squeezes. In the female body the same nerves do matching jobs.'], remember: 'Point and Shoot: Parasympathetic, Sympathetic.' },
        { kind: 'check', question: { id: '3B.7-1a', prompt: 'After a vasectomy there’s still semen, but no sperm in it. Why?', options: ['Most of the fluid comes from glands behind the cut', 'The testes stop working', 'Sperm come from the prostate', 'The bladder makes the fluid'], answer: 0, why: ['Seminal vesicles and prostate join later. Testosterone goes by blood and stays normal.', 'They continue; the sperm are broken down.', 'They don’t.', 'No.'] } },
      ],
    },
    {
      id: '3B.7-2',
      title: 'Same start, two ways',
      emoji: '🧬',
      blurb: 'Female anatomy, how the difference arises, and the hormone axis.',
      covers: [3, 4, 5],
      slides: [
        { kind: 'story', title: 'Two sets of pipes', emoji: '🔧', text: ['Up to about week 6 everyone looks the same, and everyone has **both** sets of pipes laid out: one for a uterus, one for a vas deferens.', 'Then a single gene on the Y decides which set stays.'] },
        { kind: 'animate', title: 'The way of the egg', visual: EggPath, steps: ['In the **ovary** each egg sits in a **follicle**.', 'It bursts, and the egg comes out into the abdominal cavity.', 'Fringes and **cilia** catch it: the **oviduct** (fallopian tube).', '**Fertilization** happens in the outer part of the oviduct.', 'The **uterus**: muscle outside, lining inside. Below: **cervix** and **vagina**. Outside: the **vulva**, with **labia** and **clitoris**.'] },
        { kind: 'teach', title: 'Two cells, two matches', text: ['**LH** cells: **Leydig** in the testis, **theca** in the ovary. Both make **androgens**.', '**FSH** cells: **Sertoli** in the testis, **granulosa** in the ovary. Both sit right by the gamete and care for it.', 'The follicle’s trick: theca cells make androgens, and granulosa cells turn them into **estrogen** (enzyme: aromatase).', 'Outside there are matches, too: **penis and clitoris** come from the same structure in the embryo, **scrotum and labia majora** as well.', 'In the skin and prostate testosterone becomes the stronger **DHT**.'], remember: 'LH: raw material. FSH: finishing and care.' },
        { kind: 'explore', title: 'Testis or ovary?', text: 'Sort five steps.', visual: () => h(SexLab) },
        { kind: 'explore', title: 'The axis', text: 'Hypothalamus, pituitary, testis. Add something.', visual: () => h(AxisLab) },
        { kind: 'teach', title: 'Puberty and difference', text: ['At **puberty** GnRH comes in **pulses**. FSH and LH wake the gonads.', '**Testosterone:** muscle, voice, beard, sperm. **Estrogen:** breasts, hips, cycle. Both sexes have both, in different amounts.', '**Sperm:** four per cell, from puberty on, for life. **Eggs:** one per cell, begun **before birth**, then two pauses (**2C.3**).'], remember: 'LH for Leydig and theca, FSH for Sertoli and granulosa.' },
        { kind: 'mnemonic', title: 'Which cell hears whom?', phrase: 'LH talks to Leydig, FSH Feeds Sperm', parts: [{ cue: 'Leydig', means: 'LH: testosterone' }, { cue: 'Feeds Sperm', means: 'FSH: Sertoli cells nourish sperm' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.7-2a', prompt: 'An XX embryo gets AMH from outside early on. What would be missing?', options: ['Uterus and oviducts', 'The ovaries', 'The bladder', 'The X chromosome'], answer: 0, why: ['AMH makes the Müllerian ducts disappear.', 'They don’t come from those ducts.', 'No link.', 'Hormones don’t change that.'] } },
      ],
    },
    {
      id: '3B.7-3',
      title: 'When the brake becomes the gas',
      emoji: '📈',
      blurb: 'The cycle: four hormones, two organs, 28 days.',
      covers: [6],
      slides: [
        { kind: 'story', title: 'Guest room', emoji: '🛏️', text: ['Every month a hotel prepares its **best room**: new carpet, thick pillows, snacks. A guest might come.', 'If nobody has checked in after two weeks, everything is torn out. And they start again.'] },
        { kind: 'explore', title: '28 days', text: 'Move through the days.', visual: () => h(CycleLab) },
        { kind: 'teach', title: 'Four acts', text: ['**1. Follicular** (days 1 to 13): FSH, follicles, estrogen. Lining: bleeding, then building.', '**2. Ovulation** (about day 14): lots of **estrogen** flips to **positive** feedback, and **LH** surges.', '**3. Luteal** (days 15 to 28): the **corpus luteum** makes **progesterone** (and estrogen), and both hold FSH and LH back.', '**4.** No embryo: the corpus luteum dies, progesterone falls, the lining goes.'], remember: 'Estrogen builds it, progesterone keeps it.' },
        { kind: 'match', title: 'Hormone and act', intro: 'Pair them.', pairs: [['FSH', 'Lets follicles grow'], ['Estrogen', 'Builds the lining'], ['LH surge', 'Ovulation'], ['Progesterone', 'Keeps the lining ready'], ['Inhibin', 'Brakes FSH alone']] },
        { kind: 'mnemonic', title: 'Two hormones, one lining', phrase: 'Estrogen Establishes, Progesterone Protects', parts: [{ cue: 'Establishes', means: 'Estrogen: the lining grows' }, { cue: 'Protects', means: 'Progesterone: it stays and gets rich' }], note: 'A classic memory line.' },
        { kind: 'teach', title: 'Menopause', text: ['Between about **45 and 55** the ovary answers less and less. Few follicles are left.', 'Estrogen falls, the brake is missing, **FSH and LH rise**.', 'Bones lose calcium faster, too (**3B.10**).'], remember: 'If nobody answers, you shout louder.' },
        { kind: 'check', question: { id: '3B.7-3a', prompt: 'A cycle takes 35 days. On about which day was ovulation?', options: ['Day 21', 'Day 14', 'Day 28', 'Day 7'], answer: 0, why: ['The luteal phase is fairly steady at 14 days: 35 − 14.', 'Only in a 28-day cycle.', 'Then only 7 days would be left.', 'Far too early.'] } },
      ],
    },
    {
      id: '3B.7-4',
      title: 'Nine months, one breath',
      emoji: '🤱',
      blurb: 'Pregnancy, fetal circulation, birth and milk.',
      covers: [7],
      slides: [
        { kind: 'story', title: 'A telegram', emoji: '✉️', text: ['A tiny ball of cells has landed. In a week the hotel wants to tear out the room. It has to tell **somebody**, fast!', 'It sends **hCG**: “I’m here. Leave everything as it is.” It’s this message that a pregnancy test reads.'] },
        { kind: 'teach', title: 'Who keeps the pregnancy?', text: ['**First trimester:** **hCG** looks like LH and keeps the **corpus luteum** alive. It goes on making progesterone.', '**After that** the **placenta** makes estrogen and progesterone itself, and hCG falls.', 'In the **placenta** oxygen, food and IgG cross over, waste goes back. The two bloods don’t mix.', 'More on the embryo in **2C.4**.'], remember: 'hCG first, then the placenta takes over.' },
        { kind: 'explore', title: 'Three shortcuts', text: 'Before and after the first breath.', visual: () => h(FetalLab) },
        { kind: 'teach', title: 'Birth', text: ['The cervix softens, the waters break. **Prostaglandins** and **oxytocin** make the uterus contract.', 'The head presses on the cervix, more **oxytocin**, stronger contractions: **positive feedback**, until the baby is out.', 'Three stages: **dilation**, **delivery**, **placenta**.'], remember: 'One of the few positive feedbacks in the body.' },
        { kind: 'animate', title: 'Milk', visual: MilkSteps, steps: ['After birth progesterone falls, and milk can come.', 'Sucking sends nerve signals.', '**Prolactin** from the **anterior** pituitary: production.', '**Oxytocin** from the **posterior** pituitary: tiny muscles squeeze (let-down).', 'As long as the baby drinks, more follows.'] },
        { kind: 'mnemonic', title: 'Two milk hormones', phrase: 'PROlactin PROduces, OXytocin pushes it OUt', parts: [{ cue: 'PROduces', means: 'Prolactin: milk is made' }, { cue: 'OUt', means: 'Oxytocin: milk (and baby) come out' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.7-4a', prompt: 'In which fetal vessel is there the most oxygen?', options: ['In the umbilical vein', 'In the umbilical arteries', 'In the pulmonary artery', 'In the pulmonary veins'], answer: 0, why: ['It comes straight from the placenta. A VEIN leads TO the heart.', 'They carry used blood to the placenta.', 'Mixed blood.', 'The lungs don’t breathe yet.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Reproduction', sources: [], note: 'Gametes, hormones, new life.' },
    { id: 1, parent: 0, label: 'Male', sources: [], note: 'SEVE(N) UP, three glands.' },
    { id: 2, parent: 0, label: 'Female', sources: [], note: 'Ovary, oviduct, uterus.' },
    { id: 3, parent: 0, label: 'Axis', sources: [], note: 'GnRH, LH and FSH, gonad.' },
    { id: 4, parent: 2, label: 'Cycle', sources: [], note: 'Estrogen builds, LH bursts, progesterone keeps.' },
    { id: 5, parent: 0, label: 'Pregnancy', sources: [], note: 'hCG, placenta, three shortcuts.' },
    { id: 6, parent: 5, label: 'Birth and milk', sources: [], note: 'Oxytocin: positive feedback.' },
  ],
  connections: [
    { code: '2C.3', label: 'Gametes', why: 'Meiosis, egg and sperm.' },
    { code: '2C.4', label: 'Embryo', why: 'What happens after landing.' },
    { code: '3A.6', label: 'Glands', why: 'Pituitary and gonads.' },
    { code: '3B.2', label: 'Circulatory system', why: 'What’s different before birth.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3B.', 'Written with a point list from your Kaplan, UWorld and Princeton biology books. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Matching outer genitals, aromatase, how the ductus venosus closes, nitric oxide, how the pill works, the 14-day rule, lengths of tubes and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
