import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BacteriumLab, CoupledSteps, GramLab, MotorLab, StrainTable, TraitLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 2B.2 Classification and structure of prokaryotic cells: four lessons, in teaching order. */
export const prokaryotes: LearnSubtopic = {
  code: '2B.2',
  hook: 'No nucleus, no organelles, no brain. And still they’ve been running the planet for over three billion years.',
  passages: [
    {
      id: 'strains',
      title: 'Three tubes from the hot spring',
      text: ['A team isolates three single-celled strains without a nucleus. Each is Gram-stained and grown with penicillin. Then the envelope is analyzed (Table 1). All three have 70S ribosomes.'],
      figure: () => h(StrainTable),
    },
  ],
  lessons: [
    {
      id: '2B.2-1',
      title: 'Three great families',
      emoji: '🌋',
      blurb: 'Bacteria, Archaea, Eukarya, and three shapes.',
      covers: [0, 1, 2, 3, 4, 5, 6],
      slides: [
        { kind: 'story', title: 'The false twin', emoji: '♨️', text: ['In a hot spring near boiling, something lives that looks like a **bacterium**: small, no nucleus, one ring of DNA.', 'For decades it was filed as one. Then someone read its genes, and found **our** relatives. They’re the **archaea**.'] },
        { kind: 'teach', title: 'Three domains', text: ['**Bacteria** and **Archaea** are both **prokaryotes**: no nucleus. **Eukarya:** all with a nucleus, you included.', '**Archaea like bacteria:** circular chromosome, division by fission, shape.', '**Archaea like us:** histones, similar RNA polymerase, start with plain **methionine**.', '**Archaea alone:** no peptidoglycan, special membrane lipids. Many live in extremes, but also in the sea, soil and your gut.'], remember: 'Looks like a bacterium, reads its genes like us.' },
        { kind: 'explore', title: 'Who has what?', text: 'Sort six traits.', visual: () => h(TraitLab) },
        { kind: 'teach', title: 'Three shapes', text: ['**Cocci:** spheres. 🔴', '**Bacilli:** rods. 💊', '**Spirilli:** spirals. 🌀', 'The names often give it away: strepto**cocci** are spheres in chains, staphylo**cocci** in clusters, lacto**bacilli** are rods.'], remember: 'Coccus: ball. Bacillus: rod. Spirillum: screw.' },
        { kind: 'mnemonic', title: 'Shapes', phrase: 'Cocoa beans, baseball bats, spiral pasta', parts: [{ cue: 'Cocoa', means: 'Cocci: round' }, { cue: 'bats', means: 'Bacilli: rods' }, { cue: 'spiral', means: 'Spirilli: spirals' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.2-1a', prompt: 'A single-celled organism without a nucleus wraps its DNA around histones. Which domain?', options: ['Archaea', 'Bacteria', 'Eukarya', 'None'], answer: 0, why: ['Prokaryote, but with histones.', 'Those have no true histones.', 'They have a nucleus.', 'It fits archaea.'] } },
      ],
    },
    {
      id: '2B.2-2',
      title: 'A studio apartment',
      emoji: '🏠',
      blurb: 'What’s inside a bacterium, and what isn’t.',
      covers: [7, 8],
      slides: [
        { kind: 'story', title: 'Kitchen, bed and office in one', emoji: '🛏️', text: ['Your cell is a big house with many rooms. A bacterium is a **studio**: everything happens in one room.', 'It’s cramped, but **fast**. Nobody has to carry a message down the hall.'] },
        { kind: 'explore', title: 'Look around', text: 'Tap a part.', visual: () => h(BacteriumLab) },
        { kind: 'teach', title: 'What’s missing', text: ['**No nuclear envelope:** the DNA lies in the **nucleoid**.', '**No membrane-bound organelles:** no mitochondrion, ER or Golgi. The **cell membrane** takes over electron transport and ATP.', '**No mitotic apparatus:** no spindle, no centrioles. They divide by **fission** (**2B.3**).', '**Secreted proteins** go straight through the cell membrane.'], remember: 'No rooms: the membrane does the housework.' },
        { kind: 'animate', title: 'Reading while writing', visual: CoupledSteps, steps: ['No wall between DNA and ribosomes.', 'RNA polymerase begins to write.', 'Ribosomes jump on at once: **transcription and translation at the same time**.', 'With us the envelope lies between. That gives time for **splicing**, but costs speed.'] },
        { kind: 'teach', title: 'Ribosomes and size', text: ['**Bacterium: 30S + 50S = 70S.** **We: 40S + 60S = 80S.** (S measures how fast something sinks, so it doesn’t add up.)', 'Tetracyclines, aminoglycosides and macrolides hit the **70S** ones.', '**Size:** virus 0.02 to 0.3 µm · bacterium 1 to 10 µm · animal cell 10 to 100 µm. A light microscope sees down to about **0.2 µm**.'], remember: '70 for them, 80 for us.' },
        { kind: 'mnemonic', title: 'Ribosomes', phrase: 'Bacteria are odd, eukaryotes are even', parts: [{ cue: 'odd', means: '30, 50, 70: odd tens' }, { cue: 'even', means: '40, 60, 80: even tens' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '2B.2-2a', prompt: 'A drug makes the membrane of a bacterium leaky to protons. What fails first?', options: ['Making ATP by oxidative phosphorylation', 'The nuclear pores', 'The Golgi', 'The spindle'], answer: 0, why: ['The gradient lies across the cell membrane.', 'There are none.', 'There is none.', 'There is none.'] } },
      ],
    },
    {
      id: '2B.2-3',
      title: 'Purple or pink',
      emoji: '🟣',
      blurb: 'The cell wall and the Gram stain.',
      covers: [9],
      slides: [
        { kind: 'story', title: 'Sweater and raincoat', emoji: '🧥', text: ['Two people spill grape juice on themselves. One wears a **thick wool sweater**: the stain stays for good. The other wears a **thin shirt under a raincoat**: rinse, and it’s gone.', 'That’s the entire **Gram stain**.'] },
        { kind: 'teach', title: 'Two envelopes', text: ['**Gram positive:** **thick** peptidoglycan with **lipoteichoic acid**. Purple.', '**Gram negative:** **thin** peptidoglycan, on top an **outer membrane** with **lipopolysaccharide** (LPS), the **periplasm** in between. Pink-red.', 'LPS alarms the immune system strongly: fever, falling blood pressure.', '**Archaea** have no peptidoglycan. Plant walls are cellulose, fungal walls chitin.'], remember: 'Positive: thick and purple. Negative: thin with a raincoat.' },
        { kind: 'explore', title: 'At the staining bench', text: 'What happens if a step is forgotten?', visual: () => h(GramLab) },
        { kind: 'teach', title: 'What each step does', text: ['1. **Crystal violet:** colors everything.', '2. **Iodine:** makes big clumps with the dye, which get stuck.', '3. **Alcohol:** washes it out of thin walls and dissolves the outer membrane.', '4. **Safranin:** colors the pale ones red. The purple ones too, but you don’t see it.'], remember: 'Color, lock, wash, color again.' },
        { kind: 'teach', title: 'Attack on the wall', text: ['Inside, a bacterium has **far more** dissolved than outside. Without a wall, water streams in and it **bursts** (osmosis, **2A.1**).', '**Penicillin:** stops the cross-links. Growing cells burst.', '**Lysozyme** in tears: cuts the sugar chains.', 'Our cells have no wall, so penicillin leaves them alone.'], remember: 'No wall: pop.' },
        { kind: 'mnemonic', title: 'Gram stain', phrase: 'Very Important And Surprising', parts: [{ cue: 'Very', means: 'Violet' }, { cue: 'Important', means: 'Iodine' }, { cue: 'And', means: 'Alcohol' }, { cue: 'Surprising', means: 'Safranin' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.2-3a', prompt: 'You forget the iodine. What do Gram-positive cells look like at the end?', options: ['Red', 'Purple', 'Colorless', 'Black'], answer: 0, why: ['Without the clumps, alcohol washes the violet out; safranin colors them red.', 'The dye isn’t locked in.', 'Safranin comes last.', 'No.'] } },
      ],
    },
    {
      id: '2B.2-4',
      title: 'The smallest motor in the world',
      emoji: '🚤',
      blurb: 'How a flagellum drives.',
      covers: [10],
      slides: [
        { kind: 'story', title: 'An outboard motor', emoji: '⛵', text: ['On a bacterium sits a real **rotary motor**: a rotor, a bearing, a joint, a propeller. It makes over a hundred turns a second.', 'And it runs without gasoline or ATP. It runs on **protons**.'] },
        { kind: 'explore', title: 'Switch the direction', text: 'What does the cell do?', visual: () => h(MotorLab) },
        { kind: 'teach', title: 'Three parts', text: ['**Filament:** a hollow whip of **flagellin**.', '**Hook:** a bendy joint.', '**Basal body:** the **motor**, anchored in the membrane and wall. Protons flow **in** and turn it.', '**Counterclockwise: run.** **Clockwise: tumble.**'], remember: 'Whip, joint, motor.' },
        { kind: 'match', title: 'Theirs and ours', intro: 'Same word, two machines.', pairs: [['Rotates like a propeller', 'Bacterial flagellum'], ['Whips back and forth with dynein', 'Eukaryotic flagellum'], ['Made of flagellin', 'Filament of the bacterium'], ['9 + 2 microtubules', 'Core of a sperm’s tail'], ['The motor in the membrane', 'Basal body']] },
        { kind: 'mnemonic', title: 'Direction', phrase: 'Against the clock: go for it. With the clock: get lost', parts: [{ cue: 'Against the clock', means: 'Counterclockwise: straight run' }, { cue: 'With the clock', means: 'Clockwise: tumble' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.2-4a', prompt: 'A mutation makes the motor turn only counterclockwise. The bacterium', options: ['swims straight and hardly ever changes direction', 'only tumbles on the spot', 'stops', 'swims by myosin'], answer: 0, why: ['It lacks the tumbling.', 'That’s clockwise.', 'The motor is running.', 'It has none.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Prokaryotes', sources: [], note: 'Cells without a nucleus.' },
    { id: 1, parent: 0, label: 'Archaea', sources: [], note: 'Look like bacteria, read genes like us.' },
    { id: 2, parent: 0, label: 'Bacteria', sources: [], note: 'Peptidoglycan, three shapes.' },
    { id: 3, parent: 2, label: 'Gram stain', sources: [], note: 'Thick: purple. Thin: pink-red.' },
    { id: 4, parent: 2, label: 'Shapes', sources: [], note: 'Sphere, rod, spiral.' },
    { id: 5, parent: 0, label: 'One room', sources: [], note: 'No organelles; the membrane makes ATP.' },
    { id: 6, parent: 5, label: '70S ribosomes', sources: [], note: 'A target for antibiotics.' },
    { id: 7, parent: 0, label: 'Flagellum', sources: [], note: 'A proton motor.' },
  ],
  connections: [
    { code: '2A.2', label: 'Organelles', why: 'Mitochondria were once bacteria.' },
    { code: '2A.3', label: 'Cytoskeleton', why: 'Our flagella are built quite differently.' },
    { code: '1B.6', label: 'Translation', why: '70S and 80S, step by step.' },
    { code: '2A.1', label: 'Osmosis', why: 'Why the wall matters.' },
    { code: '2B.3', label: 'Growth', why: 'How they multiply.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 2B.', 'Written with a point list from your Kaplan Biology book (chapter 1), your Examkrackers and McGraw-Hill Biology books and your cell biology question set, all in your Google Drive. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Archaeal membrane lipids and places to live, the flagellum’s speed, plant and fungal walls and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except the classic line) and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
