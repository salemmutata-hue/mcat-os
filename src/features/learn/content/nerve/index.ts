import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BalanceLab, FireLab, JumpSteps, NerveTable, NeuronSteps, RaceLab, SpikeSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 4C.5 Nerve cells as electric cables: three lessons, in teaching order. */
export const nerve: LearnSubtopic = {
  code: '4C.5',
  hook: 'You are a wet electric device. Here is the wiring.',
  passages: [
    {
      id: 'serum',
      title: 'Weak legs',
      text: ['A patient’s legs have become weak within a few days, after an infection. Doctors suspect that antibodies in the blood attack the nerves.', 'Researchers put nerves with myelin from the leg of a rat into different solutions. They stimulate each nerve at one end and measure 10 cm away: when the signal arrives, and how high the spike of a single axon is there (Table 1). Toxin T comes from an animal and paralyzes its prey.'],
      figure: () => h(NerveTable),
    },
  ],
  lessons: [
    {
      id: '4C.5-1',
      title: 'The cell as a battery',
      emoji: '🔋',
      blurb: 'Neuron parts, ion gradients and resting potential.',
      covers: [],
      slides: [
        { kind: 'story', title: 'The hot pan', emoji: '🍳', text: ['You touch a hot pan. Before you know it, your hand has jerked back. A message ran to your spine and another one back, over a meter and a half in all.', 'It ran as an **electric signal**. Everything it needs you know from this unit: batteries, resistors, capacitors and insulation. Only that here they are made of **fat, protein and salt water**.'] },
        { kind: 'animate', title: 'The parts', visual: NeuronSteps, steps: ['**Dendrites** and **cell body** receive messages from other cells.', 'The **axon hillock** adds them all up. If the sum is large enough, it fires.', 'The **axon** is the cable. In your leg it can be a meter long.', 'The **terminals** pass the message on, mostly with a chemical (3A).'] },
        { kind: 'teach', title: 'Two gradients', text: ['Every nerve cell keeps salt sorted:', '• **K⁺**: much **inside** (about 140 mM), little outside (4 mM)', '• **Na⁺**: much **outside** (about 145 mM), little inside (12 mM)', 'The **Na⁺/K⁺ pump** does it: for each ATP, **3 Na⁺ out** and **2 K⁺ in**.', 'You already know what a difference in concentration is: a **concentration cell** (4C.4).'], remember: 'Salty banana: K⁺ inside like a banana, salt outside.' },
        { kind: 'mnemonic', title: 'The pump', phrase: 'Pump K IN: PumpKin', parts: [{ cue: 'K in', means: '2 K⁺ go in' }, { cue: 'The other one', means: '3 Na⁺ go out' }], note: 'A classic.' },
        { kind: 'explore', title: 'Find the balance', text: 'Make K⁺ equal on both sides. Then look at Na⁺.', visual: () => h(BalanceLab) },
        { kind: 'teach', title: 'Why −70 mV?', text: ['The Nernst equation from 4C.4 gives each ion its own balance voltage:', '• **K⁺:** about **−90 mV**', '• **Na⁺:** about **+60 mV**', '(Books round. The slider calculated −95 and +67.)', 'At rest the membrane lets mostly **K⁺** leak. So the inside sits close to the value of K⁺: about **−70 mV**. A little Na⁺ leaking in pulls it up from −90.', 'The pump keeps the gradients going. Its own share of the voltage is small.'], remember: 'The membrane listens to the ion that can pass.' },
        { kind: 'teach', title: 'The circuit', text: ['Physicists draw a membrane like this:', '• the fat layer is a **capacitor**: thin insulation between two conductors', '• the channels are **resistors**', '• the ion gradients are **batteries**', 'If a channel opens, its resistance falls, and its battery takes the lead.'] },
        { kind: 'match', title: 'Part and symbol', intro: 'Match each part.', pairs: [['Lipid bilayer', 'Capacitor'], ['Ion channel', 'Resistor'], ['Ion gradient', 'Battery'], ['Myelin', 'Insulation']] },
        { kind: 'check', question: { id: '4C.5-1a', prompt: 'At rest, a poison suddenly opens many Na⁺ channels. What happens to the voltage?', options: ['It moves toward +60 mV', 'It moves toward −90 mV', 'It stays at −70 mV', 'It moves to exactly 0'], answer: 0, why: ['Now Na⁺ has the say.', 'That is the value of K⁺.', 'The balance has shifted.', 'Zero isn’t the balance of Na⁺.'] } },
      ],
    },
    {
      id: '4C.5-2',
      title: 'All or nothing',
      emoji: '⚡',
      blurb: 'The action potential, just enough of it.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'Dominoes', emoji: '🧱', text: ['Push the first domino a little: it wobbles and stays up. Push harder: it falls, and the whole row follows. It makes no difference **how** hard you pushed.', 'And until someone puts them up again, the row can’t fall a second time. A nerve works just like that.'] },
        { kind: 'animate', title: 'One spike', visual: SpikeSteps, steps: ['**Rest**, −70 mV. The voltage-gated channels are closed.', '**Threshold**, about −55 mV. Na⁺ gates open. Na⁺ flows in and makes the inside more positive, which opens more gates. An avalanche.', '**Peak**, about +35 mV. The Na⁺ channels plug themselves (**inactivated**). The K⁺ channels, which are slower, now open.', '**Repolarization.** K⁺ flows **out, down its gradient**. No pump is needed.', '**Hyperpolarization.** The K⁺ gates close late, so it overshoots a little. Then rest again.'] },
        { kind: 'explore', title: 'Push the axon', text: 'Find the weakest stimulus that gives a spike. Then go up. Does it get higher or more frequent?', visual: () => h(FireLab) },
        { kind: 'teach', title: 'Two rules', text: ['**1. All or none.** Below threshold nothing, above it a **full** spike. Strength is told by **how often** it fires.', '**2. A pause afterward.** While the Na⁺ channels are plugged, **no** stimulus can start a new spike: the **absolute refractory period**. Shortly after, only a strong one can: **relative**.', 'Only a tiny part of the ions moves during a spike. The gradients hardly change.'], remember: 'Loud is often, not high.' },
        { kind: 'check', question: { id: '4C.5-2a', prompt: 'Local anesthetics at the dentist block voltage-gated Na⁺ channels. Why don’t you feel pain?', options: ['No spike can start or travel there', 'The spikes get slower but still arrive', 'The K⁺ gradient disappears', 'The tooth sends no stimulus'], answer: 0, why: ['Without Na⁺ flowing in there is no spike.', 'Without Na⁺ channels they aren’t renewed at all.', 'The gradient stays.', 'It does, but the message doesn’t get through.'] } },
        { kind: 'mnemonic', title: 'In and out', phrase: 'Na⁺ runs IN Now, K⁺ Kicks OUT', parts: [{ cue: 'Now', means: 'Na⁺ comes first, inward: up' }, { cue: 'Kick', means: 'K⁺ comes second, outward: down' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Pop what flows down its gradient', rounds: [{ target: 'happens WITHOUT energy from ATP', hits: ['Na⁺ in during the rise', 'K⁺ out during the fall', 'K⁺ leaking out at rest'], misses: ['3 Na⁺ out', '2 K⁺ in'], lesson: 'Channels need no ATP. Only the pump does.' }] },
        { kind: 'check', question: { id: '4C.5-2b', prompt: 'A cell has fewer working K⁺ channels than normal. What happens?', options: ['It fires more easily and recovers more slowly', 'It fires less easily', 'Its spikes stop at −55 mV', 'Its rest becomes more negative'], answer: 0, why: ['K⁺ calms the cell. Without it, the cell is overexcited.', 'K⁺ flowing out holds it back. Now that is missing.', 'Na⁺ still flows in as before.', 'With less K⁺ leaking out, it is less negative, if anything.'] } },
      ],
    },
    {
      id: '4C.5-3',
      title: 'Wrapped wires',
      emoji: '🧦',
      blurb: 'Myelin, Schwann cells and the jump from node to node.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'The leaky garden hose', emoji: '🪴', text: ['Water runs through a hose full of tiny holes. After a few meters, hardly anything arrives. You could take a much **wider** hose. Or wrap **tape** around it.', 'The squid took the wide one: its giant axon is about **half a millimeter** thick, sometimes more. But a brain with billions of such cables wouldn’t fit through any door. We took the tape.'] },
        { kind: 'animate', title: 'Watch it jump', visual: JumpSteps, steps: ['**Myelin** is glial membrane, wound around the axon many times: mostly **fat**. Between two wraps is a bare gap, a **node of Ranvier**, packed with voltage-gated Na⁺ channels.', 'A spike at one node.', 'The plus charge pushes on **inside** the axon. Under the wrap hardly any is lost, so it gets far, and fast.', 'At the next node it is still strong enough to reach threshold. There the spike is made **new, at full height**.', 'So it seems to **jump**: **saltatory conduction**. It can’t go back, because the node behind is still **refractory**.'] },
        { kind: 'teach', title: 'Why myelin is so fast', text: ['**1. Less leak.** The insulation has a high resistance. The charge stays inside.', '**2. Less capacitance.** The two “plates” (inside and outside) are farther apart. By C = κε₀A ÷ d (4C.2), little charge is needed to change the voltage.', '**3. Fewer stops.** Opening gates takes time. Now it happens only at the nodes, about every millimeter.', '**Saves energy too:** Na⁺ enters only at the nodes, so the pump has less to clean up.', '**What myelin doesn’t change:** the **height** of the spike.'], remember: 'Myelin buys speed, not size.' },
        { kind: 'check', question: { id: '4C.5-3a', prompt: 'What happens in the stretch UNDER the myelin?', options: ['The voltage spreads along the inside, without a new spike', 'Nothing, the signal skips it', 'Many Na⁺ channels open', 'The pump carries the signal'], answer: 0, why: ['Fast but fading. The next node makes it fresh.', 'Nothing is really skipped. The current runs through it.', 'They sit at the nodes.', 'It is far too slow.'] } },
        { kind: 'teach', title: 'Who does the wrapping?', text: ['• **Schwann cells** in the **peripheral** nervous system (arms, legs, organs). Each one wraps **one** stretch of **one** axon.', '• **Oligodendrocytes** in the **central** nervous system (brain, spinal cord). Each one serves **several** axons with its arms.', '**If the wrapping is lost**, the signal slows down or dies on the way:', '• **Multiple sclerosis:** central, oligodendrocytes', '• **Guillain-Barré syndrome:** mostly peripheral, Schwann cells'], remember: 'Schwann: one for one. Oligo: an octopus.' },
        { kind: 'mnemonic', title: 'Where is which?', phrase: 'COPS: Central Oligodendrocytes, Peripheral Schwann', parts: [{ cue: 'CO', means: 'Central: Oligodendrocytes' }, { cue: 'PS', means: 'Peripheral: Schwann cells' }], note: 'A classic.' },
        { kind: 'explore', title: 'The race', text: 'Let the time run until both have arrived. Then make the axon thicker.', visual: () => h(RaceLab) },
        { kind: 'teach', title: 'Thick is fast', text: ['**R = ρL ÷ A** (4C.2): a **wider** axon has less resistance inside, so the voltage spreads farther.', '• **thick, wrapped:** up to about **120 m/s**. Muscles, position, touch.', '• **thin, wrapped:** about 5 to 30 m/s. The first, sharp pain.', '• **thin, bare:** about **1 m/s**. The dull pain afterward.', 'That is why a stubbed toe hurts **twice**: first sharp, then, a second later, dull.'] },
        { kind: 'match', title: 'Match it', intro: 'What belongs together?', pairs: [['Schwann cell', 'One axon, peripheral'], ['Oligodendrocyte', 'Several axons, central'], ['Node of Ranvier', 'Many Na⁺ channels'], ['Saltatory', 'From node to node']] },
        { kind: 'check', question: { id: '4C.5-3b', prompt: 'A patient has lost myelin in the optic nerve, which belongs to the central nervous system. Which cells are affected?', options: ['Oligodendrocytes', 'Schwann cells', 'Microglia', 'Red blood cells'], answer: 0, why: ['COPS: central means oligodendrocytes. This is often a first sign of multiple sclerosis.', 'They work in the peripheral system.', 'These are the immune cells of the brain.', 'They don’t make myelin.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Nerve cell', sources: [], note: 'A cable made of fat and salt water.' },
    { id: 1, parent: 0, label: 'Rest', sources: [], note: '−70 mV. Mostly K⁺ leaks.' },
    { id: 2, parent: 1, label: 'Pump', sources: [], note: '3 Na⁺ out, 2 K⁺ in.' },
    { id: 3, parent: 0, label: 'Spike', sources: [], note: 'All or none. Na⁺ in, K⁺ out.' },
    { id: 4, parent: 3, label: 'Refractory', sources: [], note: 'Na⁺ channels are plugged. One way only.' },
    { id: 5, parent: 0, label: 'Myelin', sources: [], note: 'Less leak, less capacitance.' },
    { id: 6, parent: 5, label: 'Who wraps', sources: [], note: 'COPS: central oligo, peripheral Schwann.' },
    { id: 7, parent: 5, label: 'Nodes of Ranvier', sources: [], note: 'Bare, full of Na⁺ channels.' },
    { id: 8, parent: 7, label: 'Saltatory conduction', sources: [], note: 'A new spike at each node.' },
  ],
  connections: [
    { code: '4C.4', label: 'Concentration cell', why: 'The Nernst equation gives the balance voltages.' },
    { code: '4C.2', label: 'Circuits', why: 'Capacitor, resistor, battery.' },
    { code: '3A.2', label: 'Nerve cell', why: 'Synapses and the whole action potential.' },
    { code: '2A.1', label: 'Plasma membrane', why: 'Channels, pumps and gradients.' },
    { code: '5D.5', label: 'Lipids', why: 'Why fat insulates.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 4C.', 'Scope and key rules follow a point list made from your books: Kaplan Biology pp. 238–257, McGraw-Hill Chemical and Physical Foundations pp. 81–83 and your nerve question set. The finished lessons were compared with them, and every answer key was worked by hand.', 'The spike simulation solves the published equations of Hodgkin and Huxley (Journal of Physiology, 1952) for a squid axon.', 'How many axons an oligodendrocyte serves, the speeds of nerve fibers, the squid axon, the two waves of pain and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS, except where a mnemonic is marked as a classic. The passage data are made up for practice. The numbers are checked by automated tests.'],
}
