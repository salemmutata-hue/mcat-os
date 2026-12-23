import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BeetleSteps, BottleSteps, ClockLab, FoxTable, InbreedLab, SelectLab, ShapeLab, SickleLab, SplitSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1C.5 Evolution: four lessons, in teaching order. */
export const evolution: LearnSubtopic = {
  code: '1C.5',
  hook: 'Nobody plans, nobody chooses, and yet in the end there’s an eye, a wing and you.',
  passages: [
    {
      id: 'foxes',
      title: 'Foxes on an island',
      text: ['About 100 years ago a handful of foxes reached an island. In recent years many of their pups have died. Biologists then released six foxes from the mainland on the island.', 'They measured heterozygosity (the average share of heterozygous loci) and how many pups live to be one year old (Table 1).'],
      figure: () => h(FoxTable),
    },
  ],
  lessons: [
    {
      id: '1C.5-1',
      title: 'Selection without a selector',
      emoji: '🐞',
      blurb: 'Natural selection, fitness and adaptation.',
      covers: [0, 1, 2, 4, 7],
      slides: [
        { kind: 'story', title: 'The moth in the soot', emoji: '🏭', text: ['England, around 1850. Factories blacken the tree trunks. The light **peppered moth**, once well hidden, is suddenly easy to see. A rare **dark** form isn’t.', 'Fifty years later, almost all moths near the cities are dark. After clean air laws the light ones came back.', 'Not one single moth changed color.'] },
        { kind: 'animate', title: 'Four steps', visual: BeetleSteps, steps: ['**Variety**, and it is **inherited**.', 'Not all **survive** and mate equally well.', 'The better hidden have **more offspring**: **differential reproduction**.', 'The allele becomes **more common** in the gene pool.'] },
        { kind: 'teach', title: 'Evolution in one sentence', text: ['**Evolution:** the **allele frequencies** of a **population** change over generations.', '**Natural selection** needs three things: **variation**, **heritability**, **unequal reproduction**.', '**Mutation** supplies new alleles, and recombination mixes them. Both by **chance**.', '**Selection is not chance**: it sorts. Only it produces **adaptation**.'], remember: 'Chance proposes, selection sorts.' },
        { kind: 'teach', title: 'Fitness', text: ['**Fitness** = **relative reproductive success**: what share of the next generation’s genes comes from you?', '**Not** strength. **Not** a long life. **Not** health.', 'A mosquito with 200 offspring in two weeks beats a childless one that lives a year.', 'That’s why selection hardly sees diseases that strike only in **old age**.'], remember: 'Fit is who leaves genes behind.' },
        { kind: 'explore', title: 'How fast does it go?', text: 'A small advantage, a hundred generations.', visual: () => h(SelectLab) },
        { kind: 'check', question: { id: '1C.5-1a', prompt: 'Which sentence is right?', options: ['Giraffes with longer necks had more offspring', 'Giraffes stretched, and their children got longer necks from it', 'Giraffes grew long necks because they needed them', 'A giraffe evolved in its lifetime'], answer: 0, why: ['Variety, then unequal reproduction.', 'What is acquired in life isn’t in the germ cells.', 'Need makes no mutations.', 'Populations evolve.'] } },
        { kind: 'teach', title: 'Adaptation has limits', text: ['**Adaptation:** a trait that has spread because it raised fitness **here and now**.', '**Specialization:** very well adapted to **one** niche. Koalas eat almost only eucalyptus. Great, until it disappears.', 'Selection has **no goal** and can only work with **what’s there**. Everything has its price: a peacock’s tail attracts females **and** tigers.', '**Homologous:** same origin (arm, wing, flipper). **Analogous:** same job, different origin (bird wing, fly wing).'], remember: 'Good enough here, not perfect everywhere.' },
        { kind: 'mnemonic', title: 'What selection needs', phrase: 'VIP: Vary, Inherit, Procreate', parts: [{ cue: 'Vary', means: 'Differences in the population' }, { cue: 'Inherit', means: 'The differences are passed on' }, { cue: 'Procreate', means: 'Some have more offspring than others' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.5-1b', prompt: 'A trait helps survival but isn’t heritable, such as a bought coat. Can natural selection spread it?', options: ['No, inheritance is missing', 'Yes, because it helps', 'Yes, but slowly', 'Only in small populations'], answer: 0, why: ['Without genes behind it nothing reaches the gene pool.', 'Helping alone isn’t enough.', 'It isn’t a question of speed.', 'Size doesn’t matter for this.'] } },
      ],
    },
    {
      id: '1C.5-2',
      title: 'Shapes of selection',
      emoji: '📈',
      blurb: 'Three patterns, polymorphism, relatives and groups.',
      covers: [3, 6],
      slides: [
        { kind: 'story', title: 'Why there are two', emoji: '🩸', text: ['Sickle cell disease is grave. So selection should have wiped out the allele long ago.', 'But where **malaria** is common, in some places 1 person in 5 carries it. What keeps such a harmful allele alive?'] },
        { kind: 'explore', title: 'Three patterns', text: 'Dashed: before. Solid: after.', visual: () => h(ShapeLab) },
        { kind: 'check', question: { id: '1C.5-2a', prompt: 'On dark and on light rock, dark and light mice are hidden, medium ones nowhere. Which selection?', options: ['Disruptive', 'Stabilizing', 'Directional', 'None'], answer: 0, why: ['Both extremes win.', 'Then medium would win.', 'Then one extreme would win.', 'Medium ones get eaten.'] } },
        { kind: 'explore', title: 'The riddle of the sickle cell', text: 'Raise and lower malaria.', visual: () => h(SickleLab) },
        { kind: 'teach', title: 'Polymorphism', text: ['**Polymorphism:** two or more forms (alleles) are **both common** in the same population. Blood types are an example.', 'What keeps them?', '• **heterozygote advantage** (AS and malaria)', '• being **rare** is an advantage (a predator looks for the common form)', '• changing environments', '• or the difference is simply **neutral**'], remember: 'Several forms, side by side, for long.' },
        { kind: 'teach', title: 'For whom does selection act?', text: ['**Individual selection** is the usual case.', '**Inclusive fitness** (kin selection): I also spread my alleles by helping **relatives**. That’s why bees and ground squirrels take risks.', '**Group selection:** groups with many helpers do better than groups of egoists. The idea is **debated**, because a selfish one within the group usually has the advantage.', '**Sexual selection:** who gets a mate? By fighting (antlers) or by pleasing (peacock).', '**Artificial selection:** people choose. From wolf to poodle.'], remember: 'Self, relatives, group (debated), mate, breeder.' },
        { kind: 'match', title: 'Which selection?', intro: 'Match them.', pairs: [['Antlers and bright feathers', 'Sexual'], ['Cows with ever more milk', 'Artificial'], ['Warning call for siblings', 'Kin'], ['Medium birth weight', 'Stabilizing']] },
        { kind: 'mnemonic', title: 'Three patterns', phrase: 'Stable stays, direct drives, disrupt divides', parts: [{ cue: 'Stable stays', means: 'Stabilizing: the middle wins' }, { cue: 'direct drives', means: 'Directional: the curve moves' }, { cue: 'disrupt divides', means: 'Disruptive: two humps' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.5-2b', prompt: 'Malaria is wiped out in a region. What becomes of the sickle cell allele over many generations?', options: ['It becomes rarer', 'It becomes more common', 'It becomes dominant', 'It vanishes in one generation'], answer: 0, why: ['The advantage of the heterozygotes is gone, the harm for SS stays.', 'Nothing favors it any more.', 'Dominance doesn’t change by that.', 'It hides in the heterozygotes.'] } },
      ],
    },
    {
      id: '1C.5-3',
      title: 'When few are left',
      emoji: '🍾',
      blurb: 'Bottleneck, founders, inbreeding and outbreeding.',
      covers: [8, 9, 10],
      slides: [
        { kind: 'story', title: 'The seals that were left', emoji: '🦭', text: ['Around 1890, hunters had killed nearly all **northern elephant seals**. Perhaps a few dozen were left.', 'Today there are well over 100,000. Yet genetically they are strikingly **alike**.', 'The number came back. The **variety** didn’t.'] },
        { kind: 'animate', title: 'The bottleneck', visual: BottleSteps, steps: ['Every color is an allele.', '**Chance** decides who gets through, not quality.', 'Some alleles are **lost**, others are more common than before.', 'New variety comes only slowly, through **mutation** or **migration**.'] },
        { kind: 'teach', title: 'Two kinds of strong drift', text: ['**Bottleneck:** many **die**, a few remain (hunting, volcano, disease).', '**Founder effect:** a few **leave** and found something new. Rare alleles can become common this way.', 'Both are **genetic drift**: chance in **small** populations (**1C.3**). Both lower variety and can make harmful alleles common.'], remember: 'Bottleneck: the rest die. Founders: the rest stay home.' },
        { kind: 'check', question: { id: '1C.5-3a', prompt: 'In a community founded by 200 people a rare disease is a hundred times more common than elsewhere. Most likely?', options: ['Founder effect', 'Heterozygote advantage', 'High mutation rate', 'Disruptive selection'], answer: 0, why: ['One of the few founders had the allele.', 'One would need a hint of an advantage.', 'It isn’t higher there.', 'No two extremes in sight.'] } },
        { kind: 'explore', title: 'Inbreeding', text: 'The strongest form: self-fertilization.', visual: () => h(InbreedLab) },
        { kind: 'teach', title: 'Inbreeding and outbreeding', text: ['**Inbreeding** (relatives mate): more **homozygotes**. Hidden recessive alleles come to light: **inbreeding depression**.', 'By itself it changes **genotypes**, not **allele** frequencies.', '**Outbreeding** (non-relatives mate): more **heterozygotes**, harmful alleles are covered. Often stronger offspring: **hybrid vigor**.', 'Zoos exchange animals for this reason.'], remember: 'Inbreeding uncovers, outbreeding covers.' },
        { kind: 'bubbles', title: 'What lowers variety?', rounds: [{ target: 'Tap what LOWERS genetic variety', hits: ['Bottleneck', 'Drift', 'Founder effect', 'Strong stabilizing selection'], misses: ['Mutation', 'Immigration', 'Crossing over'], lesson: 'Mutation and migration bring in alleles. Chance and strict selection throw some out.' }] },
        { kind: 'mnemonic', title: 'Bottleneck or founder', phrase: 'Bottle: Bodies fall. Founder: a Few Flee', parts: [{ cue: 'Bodies fall', means: 'Many die, a few remain' }, { cue: 'a Few Flee', means: 'A few leave and start anew' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.5-3b', prompt: 'After five generations of selfing, what has changed most?', options: ['The share of heterozygotes', 'The frequency of allele A', 'The number of genes', 'The mutation rate'], answer: 0, why: ['From 50% down to about 1.6%.', 'It stays at 50% as long as nothing selects.', 'No.', 'No.'] } },
      ],
    },
    {
      id: '1C.5-4',
      title: 'One becomes two',
      emoji: '🌿',
      blurb: 'Speciation, barriers and the molecular clock.',
      covers: [5, 11],
      slides: [
        { kind: 'story', title: 'Two squirrels and a canyon', emoji: '🐿️', text: ['On the north rim of the **Grand Canyon** lives a squirrel with a white tail. On the south rim one with a gray belly and a darker tail.', 'Many count them as two **subspecies**, so perhaps we’re watching a split halfway. Their ancestors were one population. No squirrel climbs through 1.5 kilometers of heat to go on a date.'] },
        { kind: 'animate', title: 'How species split', visual: SplitSteps, steps: ['Genes flow freely.', 'A barrier stops **gene flow**.', 'Each side goes its own way for thousands of generations.', '**Reproductive isolation:** now they are two species. This is **allopatric** speciation (“other homeland”).'] },
        { kind: 'teach', title: 'Same place, still two species', text: ['**Sympatric:** without a geographic barrier.', '• **Polyploidy** (plants): doubled chromosomes, a barrier **in one step**.', '• Different food or mating times.', '**Adaptive radiation:** **one** ancestor, many niches, many species in a short time (Darwin’s finches).', '**Convergent:** unrelated ones become similar. **Coevolution:** two species shape each other (flower and bee).'], remember: 'Allo: apart. Sym: together.' },
        { kind: 'teach', title: 'Barriers before and after', text: ['**Prezygotic** (no zygote arises):', '• other **place** · other **time** · other **behavior** (song) · parts **don’t fit** · gametes **don’t fuse**', '**Postzygotic** (a zygote, but …):', '• hybrid **dies** · hybrid is **sterile** (mule) · grandchildren are **weak**'], remember: 'Prezygotic: they don’t meet. Postzygotic: it doesn’t go on.' },
        { kind: 'match', title: 'Which barrier?', intro: 'Match them.', pairs: [['Fireflies with different flash codes', 'Behavior'], ['One blooms in spring, one in fall', 'Time'], ['The mule', 'Hybrid sterility'], ['Sea urchin sperm doesn’t bind to the egg', 'Gametes']] },
        { kind: 'check', question: { id: '1C.5-4a', prompt: 'What must stop first so that two populations can become two species?', options: ['Gene flow', 'Mutation', 'Selection', 'Reproduction'], answer: 0, why: ['As long as genes are exchanged, differences are evened out.', 'It supplies the differences.', 'It drives them apart.', 'Then they would die out.'] } },
        { kind: 'explore', title: 'The clock in DNA', text: 'Two lines, both tick.', visual: () => h(ClockLab) },
        { kind: 'teach', title: 'The molecular clock', text: ['**Neutral** changes gather at a roughly **steady rate**. So the number of differences measures **time**.', '**Time = differences / (2 × rate)**, because both lines change.', 'One sets the clock with **fossils** of known age.', 'Important genes (histones) tick **slowly**: nearly every change does harm. Unimportant stretches tick **fast**.'], remember: 'More differences: longer apart. Divide by two lines.' },
        { kind: 'mnemonic', title: 'Allopatric and sympatric', phrase: 'Allo: Away. Sym: Same place', parts: [{ cue: 'Away', means: 'Allopatric: separated by geography' }, { cue: 'Same place', means: 'Sympatric: without a barrier of land or water' }], note: 'A classic word link.' },
        { kind: 'check', question: { id: '1C.5-4b', prompt: 'Human and chimpanzee differ less in a gene than human and mouse. What follows?', options: ['The split from the mouse was earlier', 'The mouse is more highly evolved', 'Humans descend from chimpanzees', 'The gene doesn’t work in the mouse'], answer: 0, why: ['More time, more differences.', 'There’s no ladder.', 'They share an ancestor.', 'Differences don’t mean broken.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Evolution', sources: [], note: 'Allele frequencies change.' },
    { id: 1, parent: 0, label: 'Selection', sources: [], note: 'Variation, heritability, unequal offspring.' },
    { id: 2, parent: 1, label: 'Three patterns', sources: [], note: 'Stabilizing, directional, disruptive.' },
    { id: 3, parent: 1, label: 'Fitness', sources: [], note: 'Genes in the next generation.' },
    { id: 4, parent: 0, label: 'Chance', sources: [], note: 'Drift, bottleneck, founders.' },
    { id: 5, parent: 0, label: 'Mating', sources: [], note: 'Inbreeding uncovers, outbreeding covers.' },
    { id: 6, parent: 0, label: 'New species', sources: [], note: 'Gene flow stops.' },
    { id: 7, parent: 0, label: 'Molecular clock', sources: [], note: 'Differences / (2 × rate).' },
  ],
  connections: [
    { code: '1C.3', label: 'Genetic variability', why: 'Mutation and drift.' },
    { code: '1C.4', label: 'Hardy-Weinberg', why: 'The zero line.' },
    { code: '1B.1', label: 'DNA', why: 'How alike are two species?' },
    { code: '8C.3', label: 'Social behavior', why: 'Altruism and inclusive fitness.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1C.', 'Scope and key rules follow a point list made from your evolution lecture and slides, your review sheets (Biology, p. 36), your genetics and evolution question set and Next Step biology questions. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Peppered moth, elephant seals, canyon squirrels, polymorphism as a term, group selection beyond relatives and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. Curves come from simple models, and the passage data are made up for practice.'],
}
