import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AntibodySteps, BindingLab, KinesinTrip, MyosinSteps } from '../binding/visuals'
import { CloneSteps, RivalLab, SarcomereLab, VirusTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1A.3 Nonenzymatic protein function, the biology side. 5D.4 teaches binding, transport and motors in full. */
export const function1a: LearnSubtopic = {
  code: '1A.3',
  hook: 'Not every protein is an enzyme. Some hold, some guard, some walk. Right now, millions of them walk inside you.',
  passages: [
    {
      id: 'variant',
      title: 'A virus changes its coat',
      text: ['A new variant of a virus has two changed amino acids in the protein that it uses to hold on to our cells. Researchers tested three antibodies from people who had recovered from the old virus.', 'They measured how tightly each one binds to the old and the new protein, and whether it keeps the old virus out of cells in a dish (Table 1).'],
      figure: () => h(VirusTable),
    },
  ],
  lessons: [
    {
      id: '1A.3-1',
      title: 'Holding on, with rivals',
      emoji: '🤝',
      blurb: 'Kd again, and what a competitor does.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The silent gas', emoji: '🚨', text: ['A family falls asleep beside a broken heater. It gives off **carbon monoxide**, which nobody can smell. It binds to hemoglobin at the same place as oxygen, but about **200 times** more tightly.', 'Who gets a seat is a matter of two things: how many come, and how tightly they hold.'] },
        { kind: 'explore', title: 'Refresh: fill the seats', text: 'Find the ligand level at which half of the sites are filled.', visual: () => h(BindingLab) },
        { kind: 'teach', title: 'Kd in ten seconds', text: ['**Share filled = [L] ÷ ([L] + Kd)**', '• [L] = Kd: **50%**', '• [L] = 3 Kd: **75%**', '• [L] = 9 Kd: **90%**', '• [L] = 99 Kd: **99%**', '**Low Kd = tight.** More protein doesn’t change the Kd. It only gives more seats.'], remember: '1, 3, 9 times Kd: 50, 75, 90%.' },
        { kind: 'explore', title: 'Add a rival', text: 'Two molecules, one kind of seat. Compare a normal rival with a tight one.', visual: () => h(RivalLab) },
        { kind: 'teach', title: 'What a rival changes', text: ['A **competitor** for the same site makes the ligand look weaker: you need **more** of it for half of the seats. The **apparent Kd rises**. With enough ligand you still fill them all.', 'You will meet the same idea with enzymes, as **competitive inhibition** (1A.5).', '**Many drugs** are rivals: beta blockers take the seats of adrenaline.', '**CO** does more: it also holds hemoglobin in the **R form**, so that the O₂ still bound is given off poorly. The treatment is pure oxygen: more of the rival’s rival.'], remember: 'Same seat: more ligand wins it back.' },
        { kind: 'mnemonic', title: 'Low is loyal', phrase: 'Low Kd = LOyal. High Kd = HIgh demands', parts: [{ cue: 'Loyal', means: 'Stays bound at little ligand' }, { cue: 'High demands', means: 'Needs a lot of ligand to fill up' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1A.3-1a', prompt: 'A receptor has Kd = 2 nM for its hormone. The hormone is at 18 nM. How many receptors are filled?', options: ['90%', '50%', '18%', '100%'], answer: 0, why: ['18 is 9 times Kd: 18 ÷ 20.', 'That is at 2 nM.', 'The level isn’t the share.', 'It comes close, but never reaches it.'] } },
      ],
    },
    {
      id: '1A.3-2',
      title: 'The guards',
      emoji: '🛡️',
      blurb: 'Antibodies, clones and memory.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'A milkmaid and a boy', emoji: '🐄', text: ['In 1796 the doctor Edward Jenner took pus from the cowpox blister of a milkmaid and scratched it into the arm of a boy. Later he exposed the boy to smallpox. The boy stayed healthy. (No one would be allowed to do this today.)', 'The boy’s body had learned the shape of a protein. That is what a **vaccine** does. The word comes from *vacca*, cow.'] },
        { kind: 'animate', title: 'Refresh: the antibody', visual: AntibodySteps, steps: ['Two **heavy chains**.', 'Two **light chains**. **Disulfide bonds** hold all four.', 'The tips are **variable**. A heavy and a light tip form one binding site, the **paratope**.', 'Each holds an **epitope**, a small part of the **antigen**. The stem (Fc) is constant and calls other cells.'] },
        { kind: 'animate', title: 'The right one is chosen', intro: 'Clonal selection.', visual: CloneSteps, steps: ['Your body makes millions of **B cells** in advance. Each carries **one** kind of antibody on its surface. The variety comes from shuffling gene pieces.', 'An antigen arrives. It fits **by chance** to one of them.', 'This B cell is activated, usually with help from a **T helper cell**, and **divides** many times.', 'Most of its daughters become **plasma cells** and release antibody. Some stay for years as **memory cells**. Next time, the answer is faster and stronger.'] },
        { kind: 'check', question: { id: '1A.3-2a', prompt: 'Does the antigen teach a B cell which antibody to make?', options: ['No, it only selects a cell that already makes a fitting one', 'Yes, it shapes the antibody like wax', 'Yes, it changes the light chains only', 'No, antibodies are all the same'], answer: 0, why: ['Selection, not instruction. Later, small mutations improve the fit.', 'This was an old idea, and it is wrong.', 'It does not.', 'They differ in their tips.'] } },
        { kind: 'teach', title: 'What antibodies do', text: ['They hold and mark. They don’t cut.', '• **Neutralize:** cover the part of a virus or toxin that would touch our cells', '• **Mark (opsonize):** phagocytes grab the Fc stems and eat the target', '• **Clump:** two arms can hold two particles', '• **Call the complement system**, which can punch holes into bacteria', '**Active** immunity: your own cells learn, and it lasts. **Passive:** you get ready-made antibodies (from the mother, or as an injection). It is quick but short.'], remember: 'Block, mark, clump, call.' },
        { kind: 'teach', title: 'Other guard proteins', text: ['• **T cell receptors** look like one arm of an antibody. They only see pieces of protein shown on **MHC** molecules.', '• **MHC I** is on almost all cells with a nucleus and shows what is made **inside**. **MHC II** is on special cells and shows what was **eaten**.', '• **Strength of many hands:** IgM has ten sites. Each holds weakly, together they hold strongly: **avidity**. The strength of one site is its **affinity**.', 'More in 3B.4.'] },
        { kind: 'match', title: 'Who is who?', intro: 'Match each term with its meaning.', pairs: [['Epitope', 'Spot on the antigen'], ['Paratope', 'Site on the antibody'], ['Affinity', 'Strength of one site'], ['Avidity', 'Strength of all sites together']] },
        { kind: 'mnemonic', title: 'MHC and T cells', phrase: 'The rule of 8: MHC I × CD8 = 8, MHC II × CD4 = 8', parts: [{ cue: '1 × 8', means: 'Killer T cells (CD8) look at MHC I' }, { cue: '2 × 4', means: 'Helper T cells (CD4) look at MHC II' }], note: 'A classic.' },
        { kind: 'check', question: { id: '1A.3-2b', prompt: 'Why does a second infection with the same virus often pass unnoticed?', options: ['Memory B cells answer faster and with better antibodies', 'The virus has no epitopes any more', 'Antibodies have become enzymes', 'Red blood cells remember it'], answer: 0, why: ['The clone is already large.', 'It has the same ones.', 'They haven’t.', 'They have no nucleus and no memory.'] } },
      ],
    },
    {
      id: '1A.3-3',
      title: 'Pull and walk',
      emoji: '💪',
      blurb: 'From the myosin head to the whole muscle.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'A tug of war', emoji: '🪢', text: ['In a tug of war, nobody’s arms get longer or shorter. Hand over hand, the rope slides past.', 'A muscle works the same way. Its filaments keep their length and **slide** along each other. Millions of small protein hands pull.'] },
        { kind: 'animate', title: 'Refresh: one stroke', visual: MyosinSteps, steps: ['Without ATP, the head stays stuck on actin (**rigor**).', '**ATP binds:** the head **lets go**.', '**ATP is split:** the head **cocks**.', 'It **grabs** actin again, farther along.', '**Pi leaves:** the **power stroke**. Then ADP leaves.'] },
        { kind: 'explore', title: 'Shorten the sarcomere', text: 'Slide from long to short. Watch the three zones.', visual: () => h(SarcomereLab) },
        { kind: 'teach', title: 'Zones and lines', text: ['The **sarcomere** goes from **Z line** to Z line.', '• **A band:** the length of the **thick** filaments (myosin). **Never changes.**', '• **I band:** only **thin** filaments (actin). Gets shorter.', '• **H zone:** only thick filaments, in the middle. Gets shorter.', '**Force** depends on overlap: too far stretched, and few heads can reach actin.'], remember: 'The A band is Always the same. HI shrinks: H and I.' },
        { kind: 'check', question: { id: '1A.3-3a', prompt: 'A sarcomere shortens from 2.6 to 2.2 µm. The A band was 1.6 µm. How long is it now?', options: ['1.6 µm', '1.2 µm', '2.0 µm', '0.6 µm'], answer: 0, why: ['The thick filaments don’t change.', 'Filaments slide, they don’t shrink.', 'It doesn’t grow.', 'That is the I band now.'] } },
        { kind: 'teach', title: 'The switch', text: ['Muscles must not pull all the time. On the actin lies a cord, **tropomyosin**, and it covers the places for myosin.', '**1.** A nerve signal lets **Ca²⁺** flow out of the **sarcoplasmic reticulum**.', '**2.** Ca²⁺ binds to **troponin**.', '**3.** Troponin pulls **tropomyosin** aside. The heads can grab.', '**4.** Pumps bring Ca²⁺ back, with ATP. The cord slips back, and the muscle relaxes.'], remember: 'Ca²⁺ opens the lock: troponin first, then tropomyosin.' },
        { kind: 'explore', title: 'Refresh: the walkers', text: 'Kinesin and dynein walk on microtubules. How long does a trip take?', visual: () => h(KinesinTrip) },
        { kind: 'teach', title: 'Motors at work', text: ['• **Myosin on actin:** muscles, and the ring that pinches cells in two (**cytokinesis**)', '• **Kinesin:** to the **plus end**, usually outward. Brings vesicles to the end of a nerve cell.', '• **Dynein:** to the **minus end**, inward. It also bends **cilia and flagella**.', 'In people whose dynein in the cilia fails, mucus isn’t cleared from the lungs, and sperm can’t swim.', 'Motors do split ATP. The AAMC still lists them here, because their job is **movement**, not a chemical product.'] },
        { kind: 'mnemonic', title: 'Troponin, tropomyosin', phrase: 'TropoNIN is the bell button (Ca²⁺ presses it). TropoMYosin covers MY seat on actin', parts: [{ cue: 'Troponin', means: 'Binds Ca²⁺' }, { cue: 'Tropomyosin', means: 'Covers the myosin sites' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1A.3-3b', prompt: 'After death, muscles become stiff. Why?', options: ['Without ATP, myosin can’t let go of actin', 'Ca²⁺ disappears', 'The thick filaments shrink', 'Troponin is made in excess'], answer: 0, why: ['And Ca²⁺ leaks in, so that the heads can grab first.', 'It leaks out of its store.', 'They never shrink.', 'Nothing is made any more.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Proteins that don’t catalyze', sources: [], note: 'They hold, guard and move.' },
    { id: 1, parent: 0, label: 'Binding', sources: [], note: 'Share = L ÷ (L + Kd).' },
    { id: 2, parent: 1, label: 'Rivals', sources: [], note: 'Same seat: apparent Kd rises.' },
    { id: 3, parent: 0, label: 'Immune system', sources: [], note: 'Antibodies hold epitopes.' },
    { id: 4, parent: 3, label: 'Clonal selection', sources: [], note: 'The fitting B cell divides. Memory stays.' },
    { id: 5, parent: 0, label: 'Motors', sources: [], note: 'Myosin, kinesin, dynein, all with ATP.' },
    { id: 6, parent: 5, label: 'Sarcomere', sources: [], note: 'A stays, H and I shrink.' },
    { id: 7, parent: 5, label: 'Switch', sources: [], note: 'Ca²⁺, troponin, tropomyosin.' },
  ],
  connections: [
    { code: '5D.4', label: 'Binding in depth', why: 'Hemoglobin, channels, receptors and motors in full.' },
    { code: '3B.4', label: 'Immune system', why: 'All players together.' },
    { code: '3B.8', label: 'Muscle system', why: 'From the sarcomere to the body.' },
    { code: '2A.3', label: 'Cytoskeleton', why: 'The rails of the motors.' },
    { code: '1A.5', label: 'Control of enzymes', why: 'The rival becomes a competitive inhibitor.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1A.', 'Scope and key rules follow a point list made from your books: UWorld Biochemistry pp. 66 and 89–125, Examkrackers Biology and your question sets. The finished lessons were compared with them, and every answer key was worked by hand.', 'Jenner, carbon monoxide, clonal selection, MHC, the sarcomere and the Ca²⁺ switch are general reference knowledge. Filament lengths are typical textbook values.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS, except where a mnemonic is marked as a classic. The passage data are made up for practice. The numbers are checked by automated tests.'],
}
