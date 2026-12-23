import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ActinSteps, BendSteps, CiliumLab, FilamentLab, MotorLab, TrafficTable, TubeSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 2A.3 Cytoskeleton: three lessons, in teaching order. */
export const cytoskeleton: LearnSubtopic = {
  code: '2A.3',
  hook: 'Inside your cells, tiny feet are walking on rails right now. Really.',
  passages: [
    {
      id: 'traffic',
      title: 'Rush hour in the axon',
      text: ['The giant axon of a squid is so thick that its contents can be pressed out like toothpaste. Under the microscope vesicles are still moving in it, as long as there is ATP.', 'Researchers measure how fast they go in both directions, first without and then with additions (Table 1). Colchicine makes microtubules fall apart. Cytochalasin does the same with actin. Antibody A binds one single protein.'],
      figure: () => h(TrafficTable),
    },
  ],
  lessons: [
    {
      id: '2A.3-1',
      title: 'Ropes, rods and rails',
      emoji: '🏗️',
      blurb: 'Three filaments, actin and keratin.',
      covers: [0, 1, 3],
      slides: [
        { kind: 'story', title: 'A tent in the wind', emoji: '⛺', text: ['A tent needs **poles** that hold it up, **ropes** that hold it together, and **cords** you can pull. Without them it is just a sack.', 'A cell has all three. Only that it can take its poles down every minute and put them up elsewhere. That is how it crawls, divides and carries things around.'] },
        { kind: 'explore', title: 'Compare the three', text: 'Tap each one. Where in the cell is it, and how thick is it?', visual: () => h(FilamentLab) },
        { kind: 'mnemonic', title: 'Sorted by size', phrase: 'MICRO, INTER, TUBE: Mice In Tunnels', parts: [{ cue: 'Mice', means: 'MICROfilament, 7 nm, actin' }, { cue: 'In', means: 'INTERmediate filament, about 10 nm, keratin and others' }, { cue: 'Tunnels', means: 'MicroTUBule, 25 nm, tubulin, hollow like a tunnel' }], note: HOOK_NOTE },
        { kind: 'animate', title: 'What actin can do', visual: ActinSteps, steps: ['**Holding up:** bundles of actin stiffen the **microvilli** of the gut.', '**Crawling:** actin grows at the front and pushes the membrane forward. White blood cells hunt this way.', '**Pinching:** at the end of division a ring of **actin and myosin** makes the **cleavage furrow**. In muscle the same pair does the pulling (3B).'] },
        { kind: 'teach', title: 'Intermediate filaments', text: ['The calm ones. They are not put up and taken down all the time, and **no motor** walks on them.', 'Their job: **take the pull**.', '• **keratin:** skin, hair, nails. Holds at the **desmosomes** (2A.1).', '• **vimentin:** connective tissue', '• **desmin:** muscle', '• **lamins:** a net under the nuclear envelope', 'What they are made of depends on the **tissue**. Actin and tubulin are nearly the same everywhere.'], remember: 'Intermediate means: rope.' },
        { kind: 'match', title: 'Who does it?', intro: 'Match each task.', pairs: [['Cleavage furrow', 'Actin'], ['Pulling apart chromosomes', 'Microtubules'], ['Hair and nails', 'Keratin'], ['Net under the nuclear envelope', 'Lamins']] },
        { kind: 'check', question: { id: '2A.3-1a', prompt: 'Which filament would you strengthen so that cells resist tearing?', options: ['Intermediate filaments', 'Microtubules', 'Microfilaments', 'Flagella'], answer: 0, why: ['They are the ropes.', 'They are stiff and break more easily.', 'They help, but they are quickly rebuilt all the time.', 'They serve movement.'] } },
        { kind: 'check', question: { id: '2A.3-1b', prompt: 'A cell has finished mitosis but stays ONE cell with two nuclei. What probably failed?', options: ['The ring of actin and myosin', 'The spindle', 'The lamins', 'The cilia'], answer: 0, why: ['It pinches the cell in two.', 'It worked: there are two nuclei.', 'The nuclei are there.', 'They aren’t needed for this.'] } },
      ],
    },
    {
      id: '2A.3-2',
      title: 'Walking on rails',
      emoji: '🚂',
      blurb: 'Microtubules, motors and the center.',
      covers: [2, 5],
      slides: [
        { kind: 'story', title: 'The longest delivery', emoji: '📦', text: ['A nerve cell in your lower back makes a protein. It is needed in your **big toe**, a meter away. Would it get there by drifting? In a cell, that would take **centuries**.', 'So it is packed in a vesicle, and a protein with two feet carries it. Step by step, 8 nanometers each. It arrives after about **two weeks**.'] },
        { kind: 'animate', title: 'Rails that grow and shrink', visual: TubeSteps, steps: ['Pairs of **α- and β-tubulin** form a hollow tube. The **minus end** is in the center of the cell, and it grows at the **plus end**, toward the edge.', 'Each new pair brings a **GTP**. As long as the end still has GTP, it is held together: the **GTP cap**.', 'If GTP is split faster than new pairs arrive, the cap is gone, and the tube collapses. So it searches the cell: grow, shrink, grow again (**dynamic instability**).'] },
        { kind: 'explore', title: 'Two motors', text: 'Let both run. Which one brings swallowed cargo to the center?', visual: () => h(MotorLab) },
        { kind: 'mnemonic', title: 'In or out?', phrase: 'KINesin takes it to the KIN far away. DYNein comes home to DINE', parts: [{ cue: 'Kin far away', means: 'Outward, plus end' }, { cue: 'Home to dine', means: 'Inward, minus end' }], note: HOOK_NOTE },
        { kind: 'teach', title: 'Two words for passages', text: ['**Anterograde:** forward, toward the axon ending. **Kinesin.** Fresh vesicles, mitochondria.', '**Retrograde:** back, toward the cell body. **Dynein.** Used material, signals, and some viruses.', 'You have met “retrograde” before: from the Golgi back to the ER (2A.2).'], remember: 'Antero is forward, retro is back.' },
        { kind: 'teach', title: 'The center', text: ['The **centrosome** beside the nucleus is the main **microtubule-organizing center** (MTOC). The minus ends sit there.', 'In animals it contains two **centrioles**, at a right angle to each other: each **9 triplets** in a ring.', 'Before mitosis it doubles. The two centrosomes move apart and build the **spindle** between them. It takes hold of the chromosomes at the **kinetochores** (2C.1).', 'Plants have **no centrioles** and still divide. So they aren’t strictly necessary.'], remember: 'Minus in the middle, plus at the periphery.' },
        { kind: 'check', question: { id: '2A.3-2a', prompt: 'A virus gets into an axon ending in the skin and wants to reach the cell body. Which motor does it use?', options: ['Dynein', 'Kinesin', 'Myosin', 'Flagellin'], answer: 0, why: ['It walks to the minus end, near the nucleus. Herpes and rabies do this.', 'It walks the other way.', 'It walks on actin.', 'That isn’t a motor.'] } },
        { kind: 'teach', title: 'Poisons for the skeleton', text: ['• **Colchicine, vinblastine:** no new microtubules', '• **Taxol:** microtubules can’t be taken down', '• **Cytochalasin:** no new actin', '• **Phalloidin** (death cap mushroom): actin can’t be taken down', 'The first two groups work in opposite ways, but the result is the same: **mitosis stops**. So some are used against cancer. Cells that divide a lot suffer first, also in hair and gut.', 'Taxol can also damage nerves. No wonder: the axon needs its rails.'], remember: 'A frozen spindle is as bad as none.' },
        { kind: 'bubbles', title: 'Pop what belongs to microtubules', rounds: [{ target: 'belongs to MICROTUBULES', hits: ['Spindle', 'Kinesin', 'GTP cap', 'Cilia'], misses: ['Microvilli', 'Myosin', 'Desmosome', 'Cleavage furrow'], lesson: 'Microvilli and the furrow are actin, desmosomes are keratin.' }] },
        { kind: 'check', question: { id: '2A.3-2b', prompt: 'A drug lowers the amount of free tubulin with GTP sharply. What happens to the microtubules?', options: ['They lose their caps and shrink', 'They grow faster', 'Nothing', 'They turn around'], answer: 0, why: ['New pairs no longer arrive fast enough.', 'The material for it is missing.', 'They depend on fresh supplies.', 'The direction is built in.'] } },
      ],
    },
    {
      id: '2A.3-3',
      title: 'Lashes that row',
      emoji: '🚣',
      blurb: 'Cilia, flagella and basal bodies.',
      covers: [4, 5],
      slides: [
        { kind: 'story', title: 'The escalator in your throat', emoji: '🌬️', text: ['All day you breathe in dust, pollen and germs. They stick to the slime of your airways. And then the slime moves **upward**, about a centimeter per minute, until you swallow it unnoticed.', 'Millions of tiny lashes do this. They all beat in one direction, like rowers in a boat. Cigarette smoke paralyzes them. That is where the smoker’s cough comes from.'] },
        { kind: 'explore', title: 'Cut one open', text: 'Compare all three. Where are there pairs, where triplets?', visual: () => h(CiliumLab) },
        { kind: 'mnemonic', title: '9 + 2', phrase: 'Nine friends dance around two in the middle', parts: [{ cue: 'Nine around', means: 'Nine pairs of microtubules' }, { cue: 'Two in the middle', means: 'Only where it beats' }], note: HOOK_NOTE },
        { kind: 'animate', title: 'How sliding becomes bending', visual: BendSteps, steps: ['Two neighboring pairs, joined by **dynein** arms.', 'Dynein walks and splits **ATP**. Without anything else, the pairs would just slide past each other.', 'But **links** hold them together, and at the bottom they are fixed in the **basal body**. So the whole thing **bends**.'] },
        { kind: 'teach', title: 'Cilium or flagellum?', text: ['**The same structure**, only different use:', '• **cilia:** short, many, move **fluid past** the cell. Airways, fallopian tube.', '• **flagellum:** long, mostly one, moves the **cell itself**. Sperm.', '• **primary cilium:** 9 + 0, doesn’t beat, is an **antenna**.', '**Bacteria** have flagella too, but only the name is the same:', '• made of **flagellin**, not tubulin', '• it **turns** like a propeller, and doesn’t bend', '• driven by **protons** flowing in, not directly by ATP'], remember: 'Ours whips, theirs spins.' },
        { kind: 'match', title: 'Sort them', intro: 'Match each description.', pairs: [['9 + 2', 'Moving cilium'], ['9 + 0', 'Primary cilium'], ['9 triplets', 'Centriole, basal body'], ['Flagellin', 'Bacterial flagellum']] },
        { kind: 'check', question: { id: '2A.3-3a', prompt: 'The links between the outer pairs are dissolved with an enzyme. Then ATP is added. What does the flagellum do?', options: ['The pairs slide apart', 'It bends more strongly', 'It turns like a propeller', 'Nothing'], answer: 0, why: ['Dynein still walks, but nothing turns the sliding into bending.', 'Without links there is no bending.', 'Only bacterial ones do.', 'Dynein and ATP are still there.'] } },
        { kind: 'check', question: { id: '2A.3-3b', prompt: 'Women with defective dynein in their cilia are often less fertile. Why?', options: ['The cilia of the fallopian tube don’t move the egg well', 'The egg has no flagellum', 'The ovary makes no eggs', 'The uterus can’t contract'], answer: 0, why: ['They help to bring it toward the uterus.', 'It never has one.', 'It needs no beating cilia for that.', 'Actin and myosin do that.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Cytoskeleton', sources: [], note: 'Shape, holding, movement.' },
    { id: 1, parent: 0, label: 'Actin', sources: [], note: '7 nm. Microvilli, crawling, furrow.' },
    { id: 2, parent: 0, label: 'Intermediate', sources: [], note: '10 nm. Ropes. No motors.' },
    { id: 3, parent: 0, label: 'Microtubules', sources: [], note: '25 nm, hollow. Rails and spindle.' },
    { id: 4, parent: 3, label: 'Kinesin', sources: [], note: 'Out, to the plus end.' },
    { id: 5, parent: 3, label: 'Dynein', sources: [], note: 'In, to the minus end.' },
    { id: 6, parent: 3, label: 'Centrosome', sources: [], note: 'Two centrioles, 9 triplets each.' },
    { id: 7, parent: 3, label: 'Cilia, flagella', sources: [], note: '9 + 2. Dynein bends them.' },
    { id: 8, parent: 7, label: 'Bacteria differ', sources: [], note: 'Flagellin. Turns.' },
  ],
  connections: [
    { code: '1A.3', label: 'Proteins at work', why: 'Motors change shape with ATP.' },
    { code: '2A.1', label: 'Plasma membrane', why: 'Desmosomes hang on keratin.' },
    { code: '2C.1', label: 'Mitosis', why: 'Spindle and cleavage furrow.' },
    { code: '4C.5', label: 'Nerve cells', why: 'The longest rails.' },
    { code: '2B.2', label: 'Prokaryotic cells', why: 'The other kind of flagellum.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 2A.', 'Scope and key rules follow a point list made from your files: Kaplan Biology pp. 65–69, your cell biology lectures 13 and 14 and your Cellular Biology question set. The finished lessons were compared with them, and every answer key was worked by hand.', 'The proton motor of bacteria, the smoker’s cough, travel times in axons, the viruses that use dynein and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice. The numbers are checked by automated tests.'],
}
