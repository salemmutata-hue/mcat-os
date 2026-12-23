import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BlastSteps, CleavageLab, GastruSteps, GraftTable, LayerLab, NeuruSteps, RiskLab, TwinLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 2C.4 Embryogenesis: five lessons, in teaching order. */
export const embryo: LearnSubtopic = {
  code: '2C.4',
  hook: 'A ball becomes a hollow ball, the hollow ball a sandwich, the sandwich a tube. And the tube reads this sentence.',
  passages: [
    {
      id: 'graft',
      title: 'A second back?',
      text: ['In frog embryos the notochord lies under the future back. Researchers remove it, or place a second piece of tissue under the belly skin. Two days later they look for a neural plate (Table 1).'],
      figure: () => h(GraftTable),
    },
  ],
  lessons: [
    {
      id: '2C.4-1',
      title: 'From one to hollow ball',
      emoji: '🫐',
      blurb: 'Zygote, cleavage, morula, blastocyst, twins.',
      covers: [0, 1, 2, 3],
      slides: [
        { kind: 'story', title: 'Cutting a pizza', emoji: '🍕', text: ['Cut a pizza into 2, 4, 8, 16 pieces. More and more slices, but no more **pizza**.', 'That’s how your first days went. After five days you had about 100 cells and were still hardly bigger than on the first.'] },
        { kind: 'explore', title: 'Cleavage', text: 'What grows, what doesn’t?', visual: () => h(CleavageLab) },
        { kind: 'animate', title: 'Becoming hollow', visual: BlastSteps, steps: ['**Morula:** about 16 cells, solid.', 'Cells pump in Na⁺, water follows: the **blastocoel**.', '**Blastocyst:** outside the **trophoblast** (placenta), inside the **inner cell mass** (the baby).', 'At the lining it hatches from the **zona pellucida**.', '**Implantation** in the endometrium, with the trophoblast digging ahead.'] },
        { kind: 'teach', title: 'Fixed or free?', text: ['**Indeterminate cleavage** (us): each early cell could still make a **whole** human. That’s how **identical twins** arise.', '**Determinate cleavage** (snails, for instance): the fate is set from the start. Lose one cell and a part is missing.', '**Membranes:** the **amnion** holds the water, the **chorion** forms the placenta, the **yolk sac** makes the first blood cells, the **allantois** gives vessels for the cord.'], remember: 'Morula: more. Blastula: blown up.' },
        { kind: 'explore', title: 'When does it split?', text: 'Move the day. What do the twins share?', visual: () => h(TwinLab) },
        { kind: 'mnemonic', title: 'The order', phrase: 'Zoe Makes Bread, Grandma Nibbles', parts: [{ cue: 'Zoe', means: 'Zygote' }, { cue: 'Makes', means: 'Morula' }, { cue: 'Bread', means: 'Blastula (blastocyst)' }, { cue: 'Grandma', means: 'Gastrula' }, { cue: 'Nibbles', means: 'Neurula' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.4-1a', prompt: 'What implants in the uterus?', options: ['The blastocyst', 'The zygote', 'The morula', 'The gastrula'], answer: 0, why: ['About day 6 to 7.', 'It’s still in the fallopian tube.', 'It arrives, but doesn’t implant yet.', 'It arises after implantation.'] } },
      ],
    },
    {
      id: '2C.4-2',
      title: 'The most important time of your life',
      emoji: '🥪',
      blurb: 'Gastrulation: a sheet becomes a sandwich.',
      covers: [4, 5, 6],
      slides: [
        { kind: 'story', title: 'Lewis Wolpert’s sentence', emoji: '💬', text: ['The biologist Lewis Wolpert liked to say that the most important time in life isn’t birth, marriage or death, but **gastrulation**.', 'In week 3, cells start to **walk** for the first time. Whoever arrives where becomes something else.'] },
        { kind: 'animate', title: 'Cells dive in', visual: GastruSteps, steps: ['A flat sheet on top of the yolk sac: the **epiblast**.', 'A groove forms, the **primitive streak**. Now it’s clear where front, back, left and right are.', 'The first cells dive in and spread at the bottom: **endoderm**.', 'The next stay in between: **mesoderm**.', 'Whoever stays on top: **ectoderm**. All three layers come from the epiblast.'] },
        { kind: 'teach', title: 'Terms', text: ['**Archenteron:** the primitive gut in animals such as frogs and sea urchins, made by folding inward. **Blastopore:** its opening.', '**Deuterostomes** (us, sea urchins): the opening becomes the **anus**, the mouth comes second. **Protostomes** (insects, snails): the **mouth** first.', 'The moving uses changed adhesion: cells give up E-cadherin and wander (**2A**).'], remember: 'Deutero = second: the mouth comes second.' },
        { kind: 'match', title: 'Name the step', intro: 'What happens?', pairs: [['Many divisions without growth', 'Cleavage'], ['One sheet becomes three layers', 'Gastrulation'], ['A plate rolls up into a tube', 'Neurulation'], ['The trophoblast burrows in', 'Implantation']] },
        { kind: 'mnemonic', title: 'From outside to inside', phrase: 'Ecto exits, meso in the middle, endo at the end', parts: [{ cue: 'exits', means: 'Outside: skin and nerves' }, { cue: 'middle', means: 'Muscle, bone, blood' }, { cue: 'end', means: 'Innermost: linings' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.4-2a', prompt: 'What’s new in gastrulation compared with cleavage?', options: ['Cells move and rearrange', 'Cells divide', 'There’s DNA in the cells', 'The embryo is fertilized'], answer: 0, why: ['The first large migration.', 'They did before, too.', 'They had it before.', 'Long ago.'] } },
      ],
    },
    {
      id: '2C.4-3',
      title: 'Who becomes what?',
      emoji: '🧩',
      blurb: 'The three layers and their organs.',
      covers: [8],
      slides: [
        { kind: 'story', title: 'A doughnut with legs', emoji: '🍩', text: ['Seen simply, you’re a **tube**. Outside is skin, and through the middle runs a tunnel from mouth to anus. The air in your lungs is, strictly speaking, still **outside** you.', 'Outer wall, tunnel wall, and everything **between**. Now you know the three layers.'] },
        { kind: 'teach', title: 'The three layers', text: ['**Ectoderm:** epidermis, hair, nails, lens, enamel, the whole **nervous system**, adrenal **medulla**.', '**Mesoderm:** muscle, bone, heart, vessels, blood, kidneys, gonads, spleen, adrenal **cortex**, and the **muscle** wall of the gut.', '**Endoderm:** the **lining** of gut, lungs and bladder, plus liver, pancreas, thyroid, thymus.'], remember: 'Organs are mixtures: ask about the LINING or the MUSCLE.' },
        { kind: 'explore', title: 'Sort', text: 'Nine tissues. The last two are the boss.', visual: () => h(LayerLab) },
        { kind: 'bubbles', title: 'Mesoderm pop', rounds: [{ target: 'Tap what comes from the MESODERM', hits: ['bone', 'heart', 'kidney', 'red blood cell', 'uterus'], misses: ['liver cells', 'lens', 'thyroid', 'spinal cord'], lesson: 'Liver and thyroid bud off the gut tube, lens and spinal cord come from the ectoderm.' }] },
        { kind: 'mnemonic', title: 'Three verbs', phrase: 'Attract, move, digest', parts: [{ cue: 'Attract', means: 'Ectoderm: skin, hair, eyes (and the nerves that notice)' }, { cue: 'move', means: 'Mesoderm: muscle, bone, blood' }, { cue: 'digest', means: 'Endoderm: gut and its glands' }], note: 'A classic idea, in our own words.' },
        { kind: 'check', question: { id: '2C.4-3a', prompt: 'The stomach consists of a lining and a muscle layer. From which layers?', options: ['Endoderm and mesoderm', 'Both endoderm', 'Ectoderm and endoderm', 'Both mesoderm'], answer: 0, why: ['Lining: endoderm. Muscle: mesoderm.', 'Muscle never is.', 'Ectoderm gives only its nerves.', 'The lining isn’t.'] } },
      ],
    },
    {
      id: '2C.4-4',
      title: 'A plate becomes a tube',
      emoji: '🌮',
      blurb: 'Neurulation and the wandering crest.',
      covers: [7, 9],
      slides: [
        { kind: 'story', title: 'Rolling a taco', emoji: '🌮', text: ['Lay a tortilla flat, press a groove along the middle, lift both edges until they **touch**. Done: a tube with a filling.', 'At the seam a few crumbs always fall off. In the embryo, exactly these **crumbs** build your face.'] },
        { kind: 'animate', title: 'Neurulation', visual: NeuruSteps, steps: ['The **notochord** (mesoderm) calls. The ectoderm above it thickens: **neural plate**.', 'Groove.', '**Folds** rise.', 'They fuse: **neural tube** = brain and spinal cord. The skin closes over it.', 'At the seam, **neural crest** cells break away and wander far.'] },
        { kind: 'teach', title: 'What becomes of the crest?', text: ['**Peripheral nerves** (sensory and autonomic), **Schwann cells**, **adrenal medulla**, **melanocytes**, bones and cartilage of the **face**, C cells of the thyroid (calcitonin), parts of the heart’s outflow.', 'So many different things that some call it the **fourth germ layer**.', '**The tube stays open:** below, **spina bifida**; above, **anencephaly**. **Folate** before and early in pregnancy prevents many cases. The tube closes in week 4!'], remember: 'Tube: CNS. Crest: PNS, pigment, face, adrenal medulla.' },
        { kind: 'match', title: 'Tube or crest?', intro: 'Where does it come from?', pairs: [['Spinal cord', 'Neural tube'], ['Pigment cell', 'Neural crest'], ['Vertebra', 'Mesoderm'], ['Lining of the esophagus', 'Endoderm']] },
        { kind: 'mnemonic', title: 'Neural crest', phrase: 'Crest cells are PASSionate travelers', parts: [{ cue: 'P', means: 'Pigment cells, peripheral nerves' }, { cue: 'A', means: 'Adrenal medulla' }, { cue: 'S', means: 'Schwann cells' }, { cue: 'S (second)', means: 'Skull and face parts' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.4-4a', prompt: 'Why should folate be taken before a pregnancy is even known?', options: ['The neural tube closes in week 4', 'It prevents twins', 'The heart needs it only in month 9', 'It stops the notochord'], answer: 0, why: ['At that point many people know nothing yet.', 'No.', 'No.', 'The notochord is needed.'] } },
      ],
    },
    {
      id: '2C.4-5',
      title: 'Bad timing',
      emoji: '📆',
      blurb: 'How surroundings and genes work together.',
      covers: [10],
      slides: [
        { kind: 'story', title: 'Paint on the ceiling', emoji: '🎨', text: ['Someone kicks over a bucket of paint on a building site. If the walls aren’t up yet, one just wipes it up. If the floor has **just** been poured, it’s ruined. A year later there’s only a stain on the carpet.', 'Same bucket. What counts is **when**.'] },
        { kind: 'explore', title: 'Sensitive weeks', text: 'Move through the pregnancy.', visual: () => h(RiskLab) },
        { kind: 'teach', title: 'Teratogens', text: ['Anything that disturbs development: **alcohol**, isotretinoin, thalidomide, some infections (**rubella, Zika, CMV, toxoplasmosis**), X-rays, high blood sugar.', 'Three questions: **What? How much? When?**', '**No amount of alcohol is known to be safe** in pregnancy.'], remember: 'What, how much, when.' },
        { kind: 'teach', title: 'Genes and environment', text: ['The same dose doesn’t harm every embryo equally: **genes** for breaking substances down differ (in mother and child).', '**Folate** and a gene for folate metabolism (MTHFR) act **together** on the neural tube.', 'In some reptiles even **sex** is decided by the temperature of the nest.', 'Environment can also mark genes **epigenetically** (**1B.9**).'], remember: 'Genes load the dice, surroundings throw them.' },
        { kind: 'mnemonic', title: 'Infections that reach the embryo', phrase: 'TORCH', parts: [{ cue: 'T', means: 'Toxoplasmosis' }, { cue: 'O', means: 'Others: syphilis, Zika' }, { cue: 'R', means: 'Rubella' }, { cue: 'C', means: 'CMV' }, { cue: 'H', means: 'Herpes' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '2C.4-5a', prompt: 'Two embryos get the same dose of a teratogen, one in week 5, one in week 30. Which statement fits best?', options: ['In week 5, organ defects are more likely', 'Both are harmed equally', 'In week 30, the heart is laid out wrongly', 'In week 5, the placenta blocks everything'], answer: 0, why: ['The organs are just being laid out.', 'The timing counts.', 'It’s long finished.', 'Many substances get through.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Ball, hollow, sandwich, tube', sources: [], note: 'The first four weeks.' },
    { id: 1, parent: 0, label: 'Cleavage', sources: [], note: 'More cells, same size.' },
    { id: 2, parent: 0, label: 'Blastocyst', sources: [], note: 'Outside placenta, inside baby.' },
    { id: 3, parent: 0, label: 'Gastrulation', sources: [], note: 'Three layers.' },
    { id: 4, parent: 3, label: 'Ectoderm', sources: [], note: 'Skin and nerves.' },
    { id: 5, parent: 3, label: 'Mesoderm', sources: [], note: 'Muscle, bone, blood, kidney.' },
    { id: 6, parent: 3, label: 'Endoderm', sources: [], note: 'Linings, liver, pancreas.' },
    { id: 7, parent: 0, label: 'Neurulation', sources: [], note: 'Tube and wandering crest.' },
    { id: 8, parent: 0, label: 'Environment', sources: [], note: 'What, how much, when.' },
  ],
  connections: [
    { code: '2C.3', label: 'Gametes', why: 'Where the zygote comes from.' },
    { code: '2C.5', label: 'Mechanisms of development', why: 'How cells know what to become.' },
    { code: '3A.1', label: 'Nervous system', why: 'What the tube becomes.' },
    { code: '3A.6', label: 'Glands', why: 'Adrenal cortex and medulla.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 2C.', 'Written with a point list from your Kaplan, UWorld, Examkrackers, McGraw-Hill and Princeton biology books and your reproduction question set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Twin types by day, sensitive weeks, the list of teratogens, Wolpert’s remark, folate metabolism and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except the classic ones) and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
