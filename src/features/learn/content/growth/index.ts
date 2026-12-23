import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { CountTable, CurveLab, FissionSteps, OxygenLab, ResistLab, SwimLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 2B.3 Growth and physiology of prokaryotic cells: five lessons, in teaching order. */
export const growth: LearnSubtopic = {
  code: '2B.3',
  hook: 'One cell at breakfast, over a hundred thousand by lunch, a billion by dinner. If nothing got in the way.',
  passages: [
    {
      id: 'counts',
      title: 'New sugar',
      text: ['E. coli grown on glucose is split into two flasks. Culture A gets fresh medium with only lactose, culture B gets fresh medium with a small amount of glucose. Living cells are counted every 30 minutes (Table 1).'],
      figure: () => h(CountTable),
    },
  ],
  lessons: [
    {
      id: '2B.3-1',
      title: 'One becomes two',
      emoji: '✂️',
      blurb: 'Binary fission, and what endospores are for.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Potato salad in the sun', emoji: '🥔', text: ['At noon you put the potato salad on the picnic table. A few bacteria are on it, harmless in number.', 'They like it warm. **Twenty minutes** later there are twice as many. And again. And again. At four o’clock it’s not a salad anymore.'] },
        { kind: 'animate', title: 'Binary fission', visual: FissionSteps, steps: ['A circular chromosome with **one** origin of replication.', 'Copying runs from there **in both directions**.', 'The cell grows, the copies move apart.', 'Membrane and wall pinch **inward**.', 'Two **identical** cells. No spindle, no mitosis.'] },
        { kind: 'teach', title: 'Keep in mind', text: ['**Asexual:** the daughters are clones. New things come only from **mutation** and **gene transfer** (**2B.4**).', '**Endospores** aren’t children. Some **Gram positives** lock their DNA in a tough shell when times are bad. **One** cell, **one** spore, later **one** cell again.', 'Spores survive boiling and drying out. That’s why hospitals sterilize with steam under pressure.'], remember: 'Fission multiplies. A spore waits.' },
        { kind: 'mnemonic', title: 'Endospore', phrase: 'A sleeping bag, not a crib', parts: [{ cue: 'sleeping bag', means: 'Surviving bad times' }, { cue: 'not a crib', means: 'No multiplication' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.3-1a', prompt: 'How do the two daughters of a fission differ?', options: ['Not at all, apart from rare copying errors', 'Each gets half the genes', 'One is male, one is female', 'One gets the DNA, the other the ribosomes'], answer: 0, why: ['Clones.', 'That would be meiosis.', 'No.', 'Both get both.'] } },
      ],
    },
    {
      id: '2B.3-2',
      title: 'The growth curve',
      emoji: '📈',
      blurb: 'Lag, log, stationary, death, and the math.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'A town in the gold rush', emoji: '⛏️', text: ['At first a few people arrive and put up tents (**lag**). Then the town explodes (**log**). Then gold and space run out, as many leave as come (**stationary**). In the end the houses empty out (**death**).', 'A flask of bacteria has the same story in a day.'] },
        { kind: 'explore', title: 'Four phases', text: 'Move through time. Then switch the axis.', visual: () => h(CurveLab) },
        { kind: 'teach', title: 'The math', text: ['**N = N₀ × 2ⁿ**, with **n = growing time ÷ generation time**.', '**Subtract the lag first.**', '**Example:** 10 cells, 20 minutes each, 3 hours, no lag. n = 180 ÷ 20 = 9. 10 × 512 = **5,120**.', '**Shortcut:** 10 doublings ≈ × 1,000.'], remember: 'Growing time, divided, two to the power of it.' },
        { kind: 'teach', title: 'Read the axis', text: ['On a **log axis** exponential growth is a **straight line**. The steeper, the shorter the generation time.', 'On a **plain** axis it looks as if nothing happens for ages, and then everything.', 'Why the lag? New food often calls for **new enzymes** (**1B.8**).'], remember: 'Straight on the log axis: exponential.' },
        { kind: 'mnemonic', title: 'The phases', phrase: 'Lazy, Lively, Stuck, Dead', parts: [{ cue: 'Lazy', means: 'Lag' }, { cue: 'Lively', means: 'Log' }, { cue: 'Stuck', means: 'Stationary' }, { cue: 'Dead', means: 'Death' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.3-2a', prompt: '100 cells, generation time 30 minutes, no lag. How many after 2 hours?', options: ['1,600', '400', '800', '3,200'], answer: 0, why: ['4 generations: 100 × 16.', 'That’s 2 generations.', 'That’s 3 generations.', 'That’s 5 generations.'] } },
      ],
    },
    {
      id: '2B.3-3',
      title: 'Friends and enemies of oxygen',
      emoji: '🫧',
      blurb: 'Aerobes, anaerobes, and the two in between.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'Why wounds are opened', emoji: '🩹', text: ['A deep, narrow puncture from a rusty nail is more dangerous than a wide scrape. Not because of the rust. Down there, there’s **no air**.', 'That’s where the tetanus bacterium feels at home. **Oxygen** is poison to it.'] },
        { kind: 'explore', title: 'The gel tube', text: 'Oxygen comes only from above. Where does each one grow?', visual: () => h(OxygenLab) },
        { kind: 'teach', title: 'Four types', text: ['**Obligate aerobe:** must have O₂.', '**Facultative anaerobe:** with O₂ it respires, without it it ferments or respires otherwise. (E. coli.)', '**Aerotolerant:** never uses O₂, isn’t harmed by it.', '**Obligate anaerobe:** dies, because it lacks enzymes against **reactive oxygen** (catalase, superoxide dismutase).'], remember: 'Must, can, whatever, mustn’t.' },
        { kind: 'teach', title: 'Without O₂ isn’t always fermentation', text: ['**Anaerobic respiration:** **with** an electron transport chain, but another final acceptor, such as **nitrate** or sulfate.', '**Fermentation:** **no** chain. It only wins NAD⁺ back (**1D.3**).', '**By food:** **auto**troph makes its own carbon compounds from CO₂, **hetero**troph eats them. **Photo**: energy from light, **chemo**: from chemicals.'], remember: 'Chain without O₂: anaerobic respiration.' },
        { kind: 'mnemonic', title: 'Facultative', phrase: 'Faculty get a choice', parts: [{ cue: 'Faculty', means: 'Facultative' }, { cue: 'choice', means: 'With or without O₂' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.3-3a', prompt: 'Yogurt bacteria ferment even in fresh air and aren’t harmed by it. They are', options: ['aerotolerant', 'obligate aerobes', 'obligate anaerobes', 'facultative'], answer: 0, why: ['O₂ doesn’t matter to them.', 'They don’t need it.', 'They’d die.', 'They’d switch to respiring O₂.'] } },
      ],
    },
    {
      id: '2B.3-4',
      title: 'Living together, swimming alone',
      emoji: '🧭',
      blurb: 'Symbiosis and chemotaxis.',
      covers: [4, 5],
      slides: [
        { kind: 'story', title: 'Your lodgers', emoji: '🏘️', text: ['Trillions of bacteria live in your gut. They pay rent: **vitamin K** and **biotin**. And they take up the space where worse guests would like to live.', 'After an antibiotic, rooms are empty. Then the wrong ones sometimes move in.'] },
        { kind: 'teach', title: 'Three relationships', text: ['**Mutualism:** both gain. Gut bacteria; bacteria in roots that fix **nitrogen**.', '**Commensalism:** one gains, the other doesn’t care. Many on the skin.', '**Parasitism:** one gains, the other is harmed. **Pathogens**, some of them living **inside** cells.', '**Symbiosis** is the word for all of it: living closely together.'], remember: 'Both, one, one at the other’s expense.' },
        { kind: 'explore', title: 'How do you find sugar without eyes?', text: 'Follow the path. Then take something away from the cell.', visual: () => h(SwimLab) },
        { kind: 'teach', title: 'Chemotaxis', text: ['**Receptors** in the membrane taste the water. The cell compares **now** with **a moment ago**.', '**Getting better:** fewer tumbles, longer runs. **Getting worse:** tumble soon.', 'It works away from **poison** too.', 'It takes **both**: receptors and a working motor (**2B.2**).'], remember: 'It doesn’t steer. It tumbles less often.' },
        { kind: 'mnemonic', title: 'Chemotaxis', phrase: 'Warmer? Go on. Colder? Turn.', parts: [{ cue: 'Warmer? Go on', means: 'Up the gradient: a long run' }, { cue: 'Colder? Turn', means: 'Down the gradient: tumble' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.3-4a', prompt: 'A mutant swims and tumbles normally, but finds no sugar. What’s broken?', options: ['The receptor or its signal path', 'The filament', 'The basal body', 'The cell wall'], answer: 0, why: ['It moves, but without information.', 'Then it couldn’t swim.', 'Then it couldn’t swim.', 'It would burst.'] } },
      ],
    },
    {
      id: '2B.3-5',
      title: 'The ones that were left over',
      emoji: '💊',
      blurb: 'How resistance spreads.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'The weed killer', emoji: '🌾', text: ['A farmer sprays weeds. 999 of 1,000 wither. **One** happens to tolerate it.', 'Next year its children cover the field. Nobody **taught** the plant anything. The others just made **room** for it.'] },
        { kind: 'explore', title: 'Stop when?', text: 'Move the last day of the antibiotic.', visual: () => h(ResistLab) },
        { kind: 'teach', title: 'Why bacteria adapt so fast', text: ['**Huge numbers** and **short generations:** even rare mutations happen somewhere.', '**One copy of the genes:** a new trait shows at once.', '**Gene transfer** between cells, even between species (**2B.4**): resistance travels on **plasmids**.', 'The antibiotic is the **selection** (**1C.5**), not the cause.'], remember: 'Chance makes it, the drug selects it.' },
        { kind: 'match', title: 'Four tricks', intro: 'How can a bacterium escape?', pairs: [['Cuts the drug apart', 'Enzyme such as beta-lactamase'], ['Pumps it out again', 'Efflux pump'], ['Alters the docking site', 'Changed target'], ['Doesn’t let it in', 'Fewer pores']] },
        { kind: 'mnemonic', title: 'Selection', phrase: 'The sieve doesn’t bake the cookies', parts: [{ cue: 'sieve', means: 'The antibiotic: sorts' }, { cue: 'doesn’t bake', means: 'It doesn’t create the resistance' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.3-5a', prompt: 'Ten small cultures grow separately without antibiotic. Then each is spread on its own antibiotic plate. One plate has many resistant colonies, nine hardly any. What does it suggest?', options: ['The mutation arose by chance, before the drug', 'The drug caused the mutation', 'The plates are broken', 'All cells learned at the same time'], answer: 0, why: ['If the drug caused it, all plates would look alike.', 'Then it would be about the same everywhere.', 'Less likely.', 'Then it would be the same everywhere.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'How bacteria live', sources: [], note: 'Fast, many, adaptable.' },
    { id: 1, parent: 0, label: 'Binary fission', sources: [], note: 'One becomes two, without a spindle.' },
    { id: 2, parent: 1, label: 'Growth curve', sources: [], note: 'Lag, log, stationary, death.' },
    { id: 3, parent: 2, label: 'N = N₀ × 2ⁿ', sources: [], note: 'Subtract the lag first.' },
    { id: 4, parent: 0, label: 'Oxygen', sources: [], note: 'Must, can, whatever, mustn’t.' },
    { id: 5, parent: 0, label: 'Living together', sources: [], note: 'Mutualism to parasitism.' },
    { id: 6, parent: 0, label: 'Chemotaxis', sources: [], note: 'Fewer tumbles when it gets better.' },
    { id: 7, parent: 0, label: 'Resistance', sources: [], note: 'Selection of chance variants.' },
  ],
  connections: [
    { code: '2B.2', label: 'Structure', why: 'The motor behind the swimming.' },
    { code: '2B.4', label: 'Bacterial genetics', why: 'How resistance jumps from cell to cell.' },
    { code: '1C.5', label: 'Evolution', why: 'Resistance is selection in fast forward.' },
    { code: '1D.3', label: 'Fermentation', why: 'Life without a transport chain.' },
    { code: '5E.4', label: 'Rate and order', why: 'Doubling is half-life the other way around.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 2B.', 'Written with a point list from your Kaplan Biology book (chapter 1), your Examkrackers and McGraw-Hill Biology books, your cell biology question set and your Princeton Biology book. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Commensalism, nitrogen fixers, the ways of escaping a drug, how chemotaxis compares over time and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
