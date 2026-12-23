import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ChiLab, FlyTable, HardyChart, HardyLab, MapLab, OrderLab, SolveSteps, TestLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1C.4 Analytic methods: four lessons, in teaching order. */
export const geneMaps: LearnSubtopic = {
  code: '1C.4',
  hook: 'With nothing but counting you can uncover hidden alleles, draw a map of a chromosome and estimate how many people carry a disease.',
  passages: [
    {
      id: 'flies',
      title: 'Body color and wings',
      text: ['In fruit flies, gray body is dominant over black, and long wings over short ones. A pure gray, long-winged fly is crossed with a black, short-winged one. The daughters (gray, long wings) are mated with black, short-winged males.', 'The offspring are counted (Table 1).'],
      figure: () => h(FlyTable),
    },
  ],
  lessons: [
    {
      id: '1C.4-1',
      title: 'Unmask it',
      emoji: '🎭',
      blurb: 'P, F1, F2, testcross and backcross.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'The expensive bull', emoji: '🐂', text: ['A breeder wants to buy a black bull for much money. Black is dominant. Is he **BB** or does he hide a red allele, **Bb**?', 'You can’t see it. DNA tests didn’t exist in grandfather’s day.', 'But one could look at his **calves**, if one chose the right cows.'] },
        { kind: 'teach', title: 'The testcross', text: ['Cross the unknown with a **homozygous recessive** partner (tt).', 'This partner gives only **t**, and so hides **nothing**. What the children show is what the **unknown** has given.', '• all dominant → probably **TT**', '• half and half → **Tt**'], remember: 'The recessive partner is a clear window.' },
        { kind: 'explore', title: 'Unmask the plant', text: 'How many offspring do you need to be sure?', visual: () => h(TestLab) },
        { kind: 'teach', title: 'Names of the generations', text: ['**P:** the parents one begins with, mostly pure-bred.', '**F1:** their children. **F2:** children of F1 × F1.', '**Testcross:** with a homozygous **recessive**.', '**Backcross:** with one of the **parents** (or an equal one). If this parent is recessive, it’s both at once.'], remember: 'Testcross: with recessive. Backcross: with a parent.' },
        { kind: 'match', title: 'Which cross?', intro: 'Match cross and name.', pairs: [['T? × tt', 'Testcross'], ['F1 × F1', 'Gives the F2'], ['TT × tt', 'P generation'], ['F1 × TT parent', 'Backcross']] },
        { kind: 'mnemonic', title: 'Testcross', phrase: 'To test, take the least', parts: [{ cue: 'the least', means: 'The partner with only recessive alleles' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.4-1a', prompt: 'The black bull has 8 calves with red cows (bb). All are black. What do you say?', options: ['He is very probably BB', 'He is certainly BB', 'He is Bb', 'Nothing can be said'], answer: 0, why: ['With Bb this would happen in only (1/2)⁸, about 0.4%.', 'A small doubt always remains.', 'Then about half would be red.', 'Quite a lot can.'] } },
      ],
    },
    {
      id: '1C.4-2',
      title: 'A map made by counting',
      emoji: '🗺️',
      blurb: 'Crossover frequencies, map units and gene order.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'A student skips his homework', emoji: '🌙', text: ['New York, 1911. **Alfred Sturtevant**, a student, takes tables with fly counts home. Instead of doing homework he has an idea: genes that are **often** separated must be **far apart**.', 'In the morning he has the **first gene map** in the world. The order of the genes is still right today.'] },
        { kind: 'explore', title: 'Move the genes', text: 'Parent AB/ab. Which gametes does it make?', visual: () => h(MapLab) },
        { kind: 'teach', title: 'From counting to distance', text: ['Testcross with two genes gives four classes:', '• the two **common** ones: **parental**, as in the parent', '• the two **rare** ones: **recombinant**', '**Frequency = recombinants / all**.', '**1% = 1 map unit = 1 centimorgan.**', 'Example: 230, 220, 24, 26 → 50/500 = **10 map units**.'], remember: 'Rare ones over all.' },
        { kind: 'check', question: { id: '1C.4-2a', prompt: '180, 170, 78 and 72 offspring. How many map units?', options: ['30', '15', '70', '50'], answer: 0, why: ['150/500.', 'Only half of the recombinants.', 'Those are the parental ones.', 'Then all four would be alike.'] } },
        { kind: 'teach', title: 'Why never more than 50%?', text: ['Of the four chromatids only **two** swap in one crossover. So even if **every** cell had a crossover, only **half** of the gametes would be new.', '**50%** therefore means: different chromosomes **or** far apart on the same one. By counting you **can’t** tell them apart.', '**Double** crossovers bring the outer genes together again. So far genes look **closer** than they are.'], remember: '50% means: no linkage to be seen.' },
        { kind: 'explore', title: 'Who’s in the middle?', text: 'Three genes, three distances.', visual: () => h(OrderLab) },
        { kind: 'teach', title: 'Coupled or crossed?', text: ['A double heterozygote can be built in two ways:', '**AB/ab** (coupling): common gametes are AB and ab.', '**Ab/aB** (repulsion): common gametes are Ab and aB.', 'So first look: which classes are **common**? They tell you the parent.'], remember: 'The common ones show the parent, the rare ones the distance.' },
        { kind: 'mnemonic', title: 'Gene maps', phrase: 'Rare over all, that’s how far. The longest pair, the ends are there', parts: [{ cue: 'Rare over all', means: 'Recombinants divided by all offspring' }, { cue: 'The longest pair', means: 'The two genes farthest apart are the ends' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.4-2b', prompt: 'Two genes show 50% recombinants. What’s certain?', options: ['They are inherited independently', 'They lie on different chromosomes', 'They lie side by side', 'One is on the X'], answer: 0, why: ['Whether far apart or on two chromosomes stays open.', 'Possible, but not certain.', 'Then it would be near 0.', 'That says nothing about it.'] } },
      ],
    },
    {
      id: '1C.4-3',
      title: 'A population at rest',
      emoji: '⚖️',
      blurb: 'The Hardy-Weinberg principle.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The cricket question', emoji: '🏏', text: ['Cambridge, 1908. If a dominant allele is so strong, why doesn’t it slowly take over **everyone**?', 'The question comes up over dinner, and mathematician **G. H. Hardy** finds the answer so easy that he’s almost ashamed to publish it: **by itself nothing changes at all**.'] },
        { kind: 'teach', title: 'Two equations', text: ['**Alleles:** p + q = 1', '**People:** p² + 2pq + q² = 1', '• p² = AA · 2pq = Aa · q² = aa', 'It’s nothing but a Punnett square for a **whole population**: with chance p an egg brings A, with chance p the sperm does too.'], remember: 'Alleles: p and q. People: squares and 2pq.' },
        { kind: 'explore', title: 'The square of the population', text: 'Move q and watch the carriers.', visual: () => h(HardyLab) },
        { kind: 'animate', title: 'How to solve every problem', visual: SolveSteps, steps: ['Always begin with the **recessive phenotype**: there you know the genotype for sure.', 'Take the **square root**.', 'p = 1 − q.', 'Now anything can be worked out.'] },
        { kind: 'check', question: { id: '1C.4-3a', prompt: 'In 400 people, 16 have a recessive trait. How many are carriers?', options: ['128', '64', '32', '384'], answer: 0, why: ['q² = 0.04, q = 0.2, 2pq = 0.32, × 400.', 'That is pq × 400, the 2 is missing.', 'That is 32%, not the number.', 'That is all who don’t show it.'] } },
        { kind: 'explore', title: 'All values at once', text: 'Where are carriers most common? And where are they far more common than the affected?', visual: () => h(HardyChart) },
        { kind: 'teach', title: 'Five conditions', text: ['The balance only holds if **nothing is going on**:', '1. **no mutation**', '2. **no selection**', '3. **no migration**', '4. **random mating**', '5. a **very large** population (no drift)', 'In nature this is never quite so. The value lies in the **comparison**: if the numbers don’t fit, **something** is going on. **Which** of the five it is, the equation doesn’t tell.'], remember: 'A zero line for evolution.' },
        { kind: 'bubbles', title: 'Does it disturb the balance?', rounds: [{ target: 'Tap what BREAKS Hardy-Weinberg', hits: ['Mating with relatives', 'New arrivals', 'Few survivors of a storm', 'Disease kills aa'], misses: ['A very large population', 'Random mating', 'A dominant allele'], lesson: 'Dominance changes what one sees, not the frequency of alleles.' }] },
        { kind: 'mnemonic', title: 'Five conditions', phrase: 'Large Random Crowds: No Mutants, Migrants or Murder', parts: [{ cue: 'Large, Random', means: 'Very large population, random mating' }, { cue: 'No Mutants, Migrants', means: 'No mutation, no migration' }, { cue: 'Murder', means: 'No selection' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.4-3b', prompt: 'A rare recessive disease: q = 0.01. For every affected person there are about how many carriers?', options: ['200', '2', '100', '20'], answer: 0, why: ['2pq / q² = 2 × 0.99 / 0.01 ≈ 198.', 'Rare alleles hide much more often.', 'The 2 is missing.', 'Off by ten.'] } },
      ],
    },
    {
      id: '1C.4-4',
      title: 'Chance or not?',
      emoji: '📊',
      blurb: 'Biometry: chi-square, p-values and twins.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'Ten coins', emoji: '🪙', text: ['You toss a coin ten times: **7** heads. Is it loaded? Hardly.', 'You toss it a **thousand** times: **700** heads. Now you’d never play with it.', 'Both are 70%. Why does one leave you cold and the other not? Just this can be **calculated**.'] },
        { kind: 'teach', title: 'Chi-square', text: ['**χ² = sum of (observed − expected)² / expected**', '1. Hypothesis: e.g. 3 : 1. From it the **expected** numbers.', '2. For each class: difference, **squared**, divided by expected.', '3. Add up.', '4. Compare with the **critical value** (p = 0.05). It depends on the **degrees of freedom**: number of classes − 1.', 'Always use **counts**, not percentages.'], remember: 'Large χ²: chance alone hardly explains it.' },
        { kind: 'explore', title: 'Try it with peas', text: 'Shift the result, then take ten times as many plants.', visual: () => h(ChiLab) },
        { kind: 'teach', title: 'What p says, and what it doesn’t', text: ['**p-value:** how likely such a large (or larger) deviation would be **if** the hypothesis were true.', '**p < 0.05:** reject the hypothesis (convention).', '**p > 0.05:** keep it. This is **not** proof.', '**Not:** “the hypothesis is 95% false”.'], remember: 'Reject or keep. Never prove.' },
        { kind: 'check', question: { id: '1C.4-4a', prompt: 'A cross gives four classes. How many degrees of freedom?', options: ['3', '4', '2', '1'], answer: 0, why: ['Classes minus one.', 'If you know three, the fourth is fixed.', 'Too few.', 'That is for two classes.'] } },
        { kind: 'teach', title: 'Genes or environment? Ask twins', text: ['**Identical** twins share practically **all** genes, **fraternal** ones on average **half**.', '**Concordance:** in what share of pairs do **both** have the trait?', '• identical far higher than fraternal → **genes** matter', '• both alike → shared **environment** matters', '• identical below 100% → environment or chance play a part **too**', 'More in **7A.1**.'], remember: 'Compare the difference, not one number.' },
        { kind: 'mnemonic', title: 'Chi-square', phrase: 'Off, squared, over what you expected', parts: [{ cue: 'Off', means: 'Observed minus expected' }, { cue: 'over what you expected', means: 'Divided by expected, then add up' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.4-4b', prompt: 'A trait: 60% concordance in identical twins, 58% in fraternal ones. What does it suggest?', options: ['Shared environment matters more than genes', 'It is purely genetic', 'It is X-linked', 'The twins were mixed up'], answer: 0, why: ['Twice as many shared genes hardly change anything.', 'Then identical twins would be near 100%, and fraternal ones far lower.', 'It says nothing about that.', 'Nothing points to that.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Counting reveals', sources: [], note: 'From offspring to genes.' },
    { id: 1, parent: 0, label: 'Testcross', sources: [], note: 'With homozygous recessive.' },
    { id: 2, parent: 0, label: 'Gene map', sources: [], note: '1% recombinants = 1 map unit.' },
    { id: 3, parent: 2, label: 'Ceiling 50%', sources: [], note: 'Far apart or another chromosome.' },
    { id: 4, parent: 0, label: 'Hardy-Weinberg', sources: [], note: 'p² + 2pq + q² = 1. Start with aa.' },
    { id: 5, parent: 4, label: 'Five conditions', sources: [], note: 'If it fails, something is going on.' },
    { id: 6, parent: 0, label: 'Chi-square', sources: [], note: 'Is it only chance?' },
  ],
  connections: [
    { code: '1C.2', label: 'Mendelian concepts', why: 'The crosses themselves.' },
    { code: '1C.3', label: 'Meiosis', why: 'Where recombinants come from.' },
    { code: '1C.5', label: 'Evolution', why: 'When the balance tips.' },
    { code: '7A.1', label: 'Behavioral genetics', why: 'Twin and adoption studies.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1C.', 'Scope and key rules follow a point list made from your genetics class (chapters 4, 6 and 7), your evolution lecture, your genetics question sets, Next Step biology questions and McGraw-Hill Biology. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Sturtevant’s and Hardy’s stories, the bull and the wording on p-values are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
