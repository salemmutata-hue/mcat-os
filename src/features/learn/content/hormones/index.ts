import { createElement as h } from 'react'
import { endocrine } from '@/features/lab/bio/systems'
import type { LearnSubtopic } from '../../types'
import { CourseLab, KindLab, LaborSteps, ListenLab, SteroidRoad, ThyroidTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3A.7 How hormones act: three lessons, in teaching order. */
export const hormones: LearnSubtopic = {
  code: '3A.7',
  hook: 'Some hormones ring the doorbell. Others have a key, walk right in and rewrite the plans.',
  passages: [
    {
      id: 'thyroid',
      title: 'Where is the fault?',
      text: ['Four patients come to a clinic for hormones. Three are tired and cold, the fourth is restless and sweats. In each, T₄ and TSH are measured in blood.', 'Then they get an injection of TRH, the releasing hormone of the hypothalamus. After 30 minutes TSH is measured again (Table 1).'],
      figure: () => h(ThyroidTable),
    },
  ],
  lessons: [
    {
      id: '3A.7-1',
      title: 'Doorbell or key',
      emoji: '🔔',
      blurb: 'Peptides, steroids and the two children of tyrosine.',
      covers: [0, 4],
      slides: [
        { kind: 'story', title: 'Two visitors', emoji: '🚪', text: ['The mail carrier **rings**. Someone inside hears it, runs, calls the others, and in seconds the whole house is up.', 'The landlord has a **key**. Without a sound they walk into the office and change the **building plans**. You notice it only the next day, but it stays for weeks.', 'Peptides ring. Steroids have the key.'] },
        { kind: 'explore', title: 'Four hormones, two ways', text: 'Compare all four. Which two are twins, although one is made from cholesterol and one from an amino acid?', visual: () => h(KindLab) },
        { kind: 'teach', title: 'The ringers', text: ['**Peptides, epinephrine, norepinephrine:** polar, so they can’t get through the membrane.', '• they wait in **vesicles** and come out at once', '• they swim **freely** in blood, and are gone in minutes', '• receptor on the **surface**', '• inside, **second messengers** take over: **cAMP**, IP₃, Ca²⁺ (3A.4). One hormone molecule becomes thousands.', 'Large peptides are born too long: **preprohormone → prohormone → hormone**. Insulin, for example, is cut twice.'], remember: 'Polar: ring, fast, short, amplified.' },
        { kind: 'check', question: { id: '3A.7-1a', prompt: 'A drug blocks adenylyl cyclase. Which effect gets lost first?', options: ['Glucagon on the liver', 'Cortisol on genes', 'T₃ on metabolic rate', 'Estradiol on the uterus'], answer: 0, why: ['It works through cAMP.', 'It has the key.', 'Its receptor is inside.', 'It has the key.'] } },
        { kind: 'animate', title: 'The way of a steroid', visual: SteroidRoad, steps: ['In blood it sits on a **carrier**. Only when it lets go is it **free**.', 'Nonpolar as it is, it slips through the **membrane**.', 'In the cytosol or nucleus it binds its **receptor**.', 'Together they sit down on the **DNA**, at special places in front of certain genes.', 'Those genes are read more, or less. **New proteins** take hours, but last for days.'] },
        { kind: 'explore', title: 'Seconds to weeks', text: 'Move through time. Who is first, who last?', visual: () => h(CourseLab) },
        { kind: 'mnemonic', title: 'Read the ending', phrase: '-in rings, -one is alone inside', parts: [{ cue: '-in, -ine', means: 'Insulin, epinephrine: mostly ringers. EXCEPTION: thyroxine' }, { cue: '-one, -ol, -oid', means: 'Testosterone, cortisol: mostly steroids' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Pop the key holders', rounds: [{ target: 'Receptor INSIDE the cell', hits: ['Cortisol', 'T₃', 'Estradiol', 'Aldosterone', 'Vitamin D'], misses: ['Insulin', 'Epinephrine', 'ADH', 'TSH'], lesson: 'Steroids and thyroid hormone. TSH only drives the thyroid, it is a peptide!' }] },
        { kind: 'check', question: { id: '3A.7-1b', prompt: 'Why does insulin have to be injected, while an estrogen pill works?', options: ['The gut would digest the peptide', 'Insulin is too greasy', 'Insulin is a steroid', 'Estrogen has no receptor'], answer: 0, why: ['To the gut it is just protein.', 'It is polar.', 'It is a peptide.', 'It has one, inside the cell.'] } },
      ],
    },
    {
      id: '3A.7-2',
      title: 'Who listens, and how loudly?',
      emoji: '👂',
      blurb: 'Transport in blood, target cells and receptors.',
      covers: [1, 2],
      slides: [
        { kind: 'story', title: 'The name on the loudspeaker', emoji: '📢', text: ['An airport. “**Passenger Rivera, gate 12!**” Thousands hear it. One jumps up.', 'The announcement goes to **everyone**. The answer comes only from the one it concerns. That is exactly how a hormone finds its target: it doesn’t find it at all. The target finds **itself**.'] },
        { kind: 'teach', title: 'Specific by receptor', text: ['Only cells with the **right receptor** answer. That is all there is to it.', 'And the **same** hormone can do **different** things: epinephrine opens the airways, but narrows the vessels of the skin. Other receptor, other messenger inside.', 'The hormone is just the ring. What happens is decided by the **cell**.'], remember: 'Hormones go everywhere. Receptors don’t.' },
        { kind: 'explore', title: 'Free or bound', text: 'Add carrier and watch the answer. Then take the receptors away.', visual: () => h(ListenLab) },
        { kind: 'teach', title: 'How strong is the answer?', text: ['Four knobs:', '• how much is **released**', '• how much is **bound to a carrier** (only the **free** part acts)', '• how fast it is **cleared** by liver and kidney (**half-life**)', '• how many **receptors** the cell has, and how well they bind', 'The carrier is also a **store**: thyroid hormone stays in the blood for days, epinephrine for minutes.', 'Cells adjust: too much hormone for a long time, and they pull receptors in (**down-regulation**). Too little, and they put out more (**up-regulation**).'], remember: 'Free hormone times receptors.' },
        { kind: 'check', question: { id: '3A.7-2a', prompt: 'A person has XY chromosomes and much testosterone, but no working receptor for it. How do they develop on the outside?', options: ['Female', 'Male, stronger than average', 'Male, as usual', 'They can’t live'], answer: 0, why: ['The signal is there, but no cell hears it. Without that answer, the outer body develops along the female path.', 'More hormone doesn’t help without a receptor.', 'That would need the receptor.', 'They are healthy people.'] } },
        { kind: 'match', title: 'Turn the right knob', intro: 'Match case and knob.', pairs: [['Liver failure makes less carrier', 'Bound and free part'], ['Type 2 diabetes', 'Answer of the target cell'], ['Type 1 diabetes', 'Release'], ['Kidney failure keeps a peptide longer', 'Clearance']] },
        { kind: 'mnemonic', title: 'The four knobs', phrase: 'Really Big Cats Roar', parts: [{ cue: 'Really', means: 'Release' }, { cue: 'Big', means: 'Bound or free' }, { cue: 'Cats', means: 'Clearance' }, { cue: 'Roar', means: 'Receptors' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3A.7-2b', prompt: 'A drug pushes thyroid hormone off its carrier. What happens at first?', options: ['More free hormone, stronger effect', 'Less free hormone, weaker effect', 'Nothing, the total is the same', 'The hormone can no longer enter cells'], answer: 0, why: ['Later TSH falls and evens it out.', 'It is the reverse.', 'Total isn’t what counts.', 'Only as free hormone does it enter.'] } },
      ],
    },
    {
      id: '3A.7-3',
      title: 'Who watches the boss?',
      emoji: '🌡️',
      blurb: 'Feedback, and how to find the fault.',
      covers: [3, 0],
      slides: [
        { kind: 'story', title: 'The thermostat', emoji: '🌡️', text: ['The heater runs, the room gets warm, the thermostat turns the heater **off**. The room cools, it goes **on** again. Nobody has to think about it.', 'Now put a **candle** under the thermostat. The room is freezing, but the heater stays off. That is exactly what happens to people who take hormones for a long time.'] },
        { kind: 'teach', title: 'Two ways to control', text: ['**The gland measures by itself:** β cells taste the sugar, parathyroids the calcium. Short and simple.', '**Three stages:** hypothalamus → pituitary → gland. The **end hormone** brakes **both** upper stages.', '**Tropic** hormones drive another gland: TSH, ACTH, FSH, LH. **Direct** ones act at once: prolactin, insulin. Some do both: estradiol acts on the uterus AND back on the brain.'], remember: 'The last one in the row brakes the first two.' },
        { kind: 'explore', title: 'Break the axis', text: 'Choose an axis and a fault, then add hormone from outside. What happens to the stage above?', visual: () => h(endocrine.Explore), lab: { id: 'endocrine-feedback', label: 'Endocrine feedback' } },
        { kind: 'teach', title: 'Find the fault', text: ['Always look at **two** values: end hormone and tropic hormone.', '• **both go against each other:** the fault is in the **gland**. Low T₄, high TSH: the thyroid is failing.', '• **both low:** the fault is **above**, in the pituitary or hypothalamus.', '• **both high:** a tumor makes tropic hormone, or the cells don’t hear.', '• **end hormone high, tropic low:** the gland runs wild by itself, or the hormone comes from a **pill**.'], remember: 'Opposite: the gland. The same: above.' },
        { kind: 'check', question: { id: '3A.7-3a', prompt: 'High cortisol, high ACTH. Where do you look for the tumor?', options: ['In the pituitary', 'In the adrenal cortex', 'In the thyroid', 'There is none, it was a pill'], answer: 0, why: ['It pushes on and hardly listens to the brake. (Rarely another tumor makes ACTH.)', 'Then ACTH would be low.', 'It has nothing to do with it.', 'Then ACTH would be low.'] } },
        { kind: 'animate', title: 'Brake or gas', visual: LaborSteps, steps: ['**Negative** feedback is the rule: the product brakes. The value stays steady.', '**Positive** feedback is rare: the head presses on the cervix, oxytocin rises, the uterus squeezes harder, the head presses more.', 'It always needs an **end** from outside. Here: the baby is born. Another case is the LH surge before **ovulation**, set off by high estrogen.'] },
        { kind: 'teach', title: 'Nerve against hormone', text: ['**Nerve:** milliseconds, aimed at one target, over at once.', '**Hormone:** seconds to days, for the whole body, lasting.', 'They work **together**: the hypothalamus is a nerve that commands glands. The adrenal **medulla** gets its order from a nerve and answers with a hormone.', '**A fright:** the nerve makes your heart jump at once. Epinephrine in the blood keeps you shaking for minutes. Cortisol follows and fills up the fuel.'], remember: 'Nerve: phone call. Hormone: a letter to all.' },
        { kind: 'mnemonic', title: 'Reading lab values', phrase: 'Opposites point to the ORGAN, twins point to the TOP', parts: [{ cue: 'Opposites', means: 'One high, one low: the gland itself (or a pill)' }, { cue: 'Twins', means: 'Both low or both high: pituitary or hypothalamus' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3A.7-3b', prompt: 'An athlete injects testosterone. What happens to LH and their own testes?', options: ['LH falls, the testes shrink', 'LH rises, the testes grow', 'LH falls, the testes grow', 'Nothing'], answer: 0, why: ['The candle under the thermostat.', 'High testosterone brakes.', 'Without LH and FSH they wither.', 'The axis notices it.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Hormone action', sources: [], note: 'Doorbell or key.' },
    { id: 1, parent: 0, label: 'Polar', sources: [], note: 'Peptides, epinephrine: surface, second messengers.' },
    { id: 2, parent: 0, label: 'Nonpolar', sources: [], note: 'Steroids, T₃, T₄: carrier, inside, genes.' },
    { id: 3, parent: 0, label: 'Target cell', sources: [], note: 'Whoever has the receptor.' },
    { id: 4, parent: 3, label: 'Strength', sources: [], note: 'Release, free part, clearance, receptors.' },
    { id: 5, parent: 0, label: 'Negative feedback', sources: [], note: 'The end hormone brakes both upper stages.' },
    { id: 6, parent: 5, label: 'Find the fault', sources: [], note: 'Opposite: gland. The same: above.' },
    { id: 7, parent: 0, label: 'Positive feedback', sources: [], note: 'Labor, LH surge. Needs an end.' },
  ],
  connections: [
    { code: '3A.4', label: 'Biosignaling', why: 'The doorbells in detail.' },
    { code: '3A.6', label: 'Glands', why: 'Who sends what.' },
    { code: '3A.5', label: 'Steroids', why: 'Why they can pass the membrane.' },
    { code: '1B.5', label: 'Transcription', why: 'What the key holders change.' },
    { code: '3A.1', label: 'Nervous system', why: 'The fast partner.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3A.', 'Scope and key rules follow a point list made from your Endocrine and Nervous question set, your class slides on signaling, the Kaplan Endocrine sheet, McGraw-Hill 500 Biology and the MCAT Review Sheets. The finished lessons were compared with them, and every answer key was worked by hand.', 'The TRH test, the LH surge, receptors that are missing for testosterone, down-regulation examples and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data, the time curves and the numbers of the free hormone tool are examples made for practice.'],
}
