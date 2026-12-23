import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { JumpSteps, SpikeSteps } from '../nerve/visuals'
import { DishTable, DrugLab, GliaLab, PartsLab, RefractoryLab, SumLab, SynapseSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3A.2 Nerve cell: four lessons, in teaching order. 4C.5 has already taught the spike and myelin. */
export const neuron: LearnSubtopic = {
  code: '3A.2',
  hook: 'Every thought you have must cross a gap thousands of times thinner than a sheet of paper.',
  passages: [
    {
      id: 'dish',
      title: 'Five baths for one muscle',
      text: ['A small muscle with its nerve lies in a dish. The nerve is stimulated once. Researchers measure how much acetylcholine its terminals release, and how far and how long the voltage in the muscle cell rises.', 'Then they repeat it without Ca²⁺ in the bath, and with three unknown substances (Table 1). In all five baths the spike reaches the end of the nerve.'],
      figure: () => h(DishTable),
    },
  ],
  lessons: [
    {
      id: '3A.2-1',
      title: 'Meet the neuron',
      emoji: '🌳',
      blurb: 'Dendrites, cell body, axon, and the helpers.',
      covers: [0, 1, 2, 12],
      slides: [
        { kind: 'story', title: 'A tree with one long root', emoji: '🌳', text: ['Picture a tree. A thousand twigs catch the light, a trunk gathers it all, and a single root runs a kilometer through the ground to the next tree.', 'This is how strange a neuron is built. If the cell body of one that moves your toe were as big as a **tennis ball**, its axon would be over a **kilometer** long.'] },
        { kind: 'explore', title: 'Tap the parts', text: 'Follow the signal from left to right.', visual: () => h(PartsLab) },
        { kind: 'teach', title: 'Form follows function', text: ['• **Dendrites:** much surface, many contacts. They **receive**.', '• **Cell body:** nucleus, rough ER, Golgi. A neuron needs a lot of protein, so its rough ER is large.', '• **Axon hillock:** adds up and **decides**.', '• **Axon:** no ribosomes to speak of. Everything must be **carried** there: kinesin out, dynein back (2A.3).', '• **Terminals:** many mitochondria, many vesicles.', 'Mature neurons hardly ever divide. What is lost in the brain mostly stays lost.'], remember: 'Dendrites: down to the cell. Axon: away.' },
        { kind: 'check', question: { id: '3A.2-1a', prompt: 'A drug stops all kinesin motors. What will be missing first at the end of a long axon?', options: ['Fresh proteins and vesicles from the cell body', 'Na⁺ ions', 'Dendrites', 'The nucleus'], answer: 0, why: ['They are made in the cell body and travel by motor.', 'They are everywhere outside.', 'They sit at the other end.', 'It is never there.'] } },
        { kind: 'explore', title: 'The helpers', text: 'Neurons are not alone. Tap the six kinds of glia.', visual: () => h(GliaLab) },
        { kind: 'teach', title: 'The guarded brain', text: ['The **blood-brain barrier** keeps the brain’s fluid clean. The wall itself is made by the cells of the **capillaries**, which are joined by **tight junctions** (2A.1). **Astrocytes** help them.', '• gets through by itself: small and **nonpolar** (oxygen, alcohol, nicotine)', '• needs a **carrier**: glucose, amino acids', '• stays out: most proteins, many drugs', 'So a drug for the brain must be fatty, or have a ticket.'], remember: 'Small and fatty gets in.' },
        { kind: 'mnemonic', title: 'Six helpers', phrase: 'A OLd MOuse Eats Swiss Snacks', parts: [{ cue: 'A', means: 'Astrocyte: feeds' }, { cue: 'OLd', means: 'OLigodendrocyte: wraps in the CNS' }, { cue: 'MOuse', means: 'Microglia: mops up' }, { cue: 'Eats', means: 'Ependymal: brain fluid' }, { cue: 'Swiss', means: 'Schwann: wraps in the PNS' }, { cue: 'Snacks', means: 'Satellite: supports ganglia' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Who does it?', intro: 'Match job and cell.', pairs: [['Eats germs in the brain', 'Microglia'], ['Makes brain fluid', 'Ependymal cell'], ['Wraps several axons', 'Oligodendrocyte'], ['Wraps one axon', 'Schwann cell']] },
        { kind: 'check', question: { id: '3A.2-1b', prompt: 'Dopamine is polar and doesn’t reach the brain from the blood. Which trick could work for a patient who lacks it?', options: ['Give a precursor that a carrier takes in', 'Give much more dopamine', 'Block the microglia', 'Give dopamine with salt'], answer: 0, why: ['L-DOPA rides on an amino acid carrier and becomes dopamine inside.', 'The door stays closed.', 'They aren’t the barrier.', 'Salt opens no door.'] } },
      ],
    },
    {
      id: '3A.2-2',
      title: 'The spike, once more',
      emoji: '⚡',
      blurb: 'Recap of the action potential, plus the pause.',
      covers: [3, 4, 7, 8, 9, 10],
      slides: [
        { kind: 'story', title: 'The camera flash', emoji: '📸', text: ['An old flash needs a moment after each picture. Press again too soon and nothing happens. A little later it works, but only if you press really hard.', 'An axon is like that too. You know its spike from **4C.5**. Here is the short version, and then the pause.'] },
        { kind: 'animate', title: 'Recap: one spike', visual: SpikeSteps, steps: ['**Rest**, −70 mV. Much K⁺ inside, much Na⁺ outside. K⁺ leaks out more easily than Na⁺ leaks in.', '**Threshold**, about −55 mV: Na⁺ gates open. The rise is called **depolarization**.', '**Peak**, about +35 mV: Na⁺ gates **plug**, K⁺ gates open.', '**Down again:** K⁺ flows out. This is **repolarization**.', '**A little too far** (**hyperpolarization**), then rest. The pump (3 Na⁺ out, 2 K⁺ in) keeps the gradients going in the background.'] },
        { kind: 'teach', title: 'Three states of a gate', text: ['The voltage-gated Na⁺ channel isn’t simply open or closed:', '• **closed:** at rest. **Can** open.', '• **open:** about a millisecond.', '• **inactivated:** plugged from inside. **Cannot** open, whatever you do.', 'Only when the membrane is negative again does it go from plugged to closed.'], remember: 'Plugged isn’t closed.' },
        { kind: 'explore', title: 'Push twice', text: 'Find the shortest gap that gives two spikes. Then make the second push stronger. Does the limit move?', visual: () => h(RefractoryLab) },
        { kind: 'teach', title: 'Two pauses', text: ['**Absolute refractory period:** Na⁺ channels plugged. No second spike at any strength.', '**Relative refractory period:** some have recovered, but the cell lies **below** −70 mV and K⁺ still flows out. A **stronger** push works.', 'What it is good for:', '• spikes can’t **merge**', '• they run in **one direction** only', '• there is a **top frequency**', 'A stronger stimulus breaks earlier through the relative period. So it gives **more spikes per second**.'], remember: 'Absolute: never. Relative: try harder.' },
        { kind: 'check', question: { id: '3A.2-2a', prompt: 'Why does a spike run only toward the terminals and not back?', options: ['The stretch behind it is refractory', 'Myelin is one-way', 'Dendrites repel it', 'The pump pushes it forward'], answer: 0, why: ['Its Na⁺ channels are still plugged.', 'It insulates in both directions.', 'They have no say in this.', 'It is far too slow.'] } },
        { kind: 'animate', title: 'Recap: the jump', visual: JumpSteps, steps: ['**Schwann cells** (or oligodendrocytes) wrap the axon. The bare gaps are the **nodes of Ranvier**.', 'A spike at one node.', 'The voltage races along inside.', 'At the next node the spike is made new.', 'Node by node: **saltatory** conduction.'] },
        { kind: 'mnemonic', title: 'Order of the gates', phrase: 'Sodium Storms in, Potassium Pours out', parts: [{ cue: 'Storms in', means: 'First, up' }, { cue: 'Pours out', means: 'Then, down' }], note: HOOK_NOTE },
        { kind: 'match', title: 'What is going on?', intro: 'Match moment and cause.', pairs: [['Rise', 'Na⁺ flows in'], ['Fall', 'K⁺ flows out'], ['Absolute pause', 'Na⁺ gates plugged'], ['Undershoot', 'K⁺ gates close late']] },
        { kind: 'check', question: { id: '3A.2-2b', prompt: 'A poison stops the Na⁺/K⁺ pump. What happens to the very NEXT spike?', options: ['It is almost normal', 'It is missing', 'It is half as high', 'It runs backward'], answer: 0, why: ['The gradients last for many spikes. Only after a while do they run down.', 'The pump doesn’t make the spike.', 'The gradients are still there.', 'The pause behind the spike is still there.'] } },
      ],
    },
    {
      id: '3A.2-3',
      title: 'Across the gap',
      emoji: '🌉',
      blurb: 'The synapse and its messengers.',
      covers: [5, 6],
      slides: [
        { kind: 'story', title: 'The dream with the frogs', emoji: '🐸', text: ['In 1921 Otto Loewi dreamed of an experiment. He jumped up, ran to his lab and put two frog hearts in salt water. He stimulated the nerve of the first. It beat more slowly.', 'Then he poured its **water** over the second heart. It slowed down too, without any nerve. So nerves speak **chemistry**! The substance was acetylcholine.'] },
        { kind: 'animate', title: 'Five steps', visual: SynapseSteps, steps: ['The spike reaches the **terminal** (presynaptic).', 'It opens **voltage-gated Ca²⁺ channels**. Ca²⁺ is far more concentrated outside, so it rushes in.', 'Ca²⁺ makes the **vesicles** fuse with the membrane: **exocytosis**. The **neurotransmitter** drifts across the gap, the **synaptic cleft**.', 'It binds to **receptors** of the next cell (postsynaptic). Here a channel opens. If the next cell is a muscle, the whole place is called a **neuromuscular junction**.', 'Now it must go: **reuptake** (serotonin, dopamine, norepinephrine), an **enzyme** (acetylcholine), or it just **diffuses** away.'] },
        { kind: 'check', question: { id: '3A.2-3a', prompt: 'You take all Ca²⁺ out of the fluid around a synapse and stimulate the axon. What happens?', options: ['The spike arrives, but nothing is released', 'There is no spike', 'More transmitter is released', 'The vesicles fuse all at once'], answer: 0, why: ['The spike needs Na⁺ and K⁺. The release needs Ca²⁺.', 'It runs without Ca²⁺.', 'Without the signal none is.', 'Nothing tells them to.'] } },
        { kind: 'teach', title: 'The receptor decides', text: ['No transmitter is “good” or “bad”. What counts is what the **receptor** does:', '• opens for **Na⁺** (or Ca²⁺): plus comes in, **excites** (**depolarization**: less negative)', '• opens for **Cl⁻**: minus comes in, **inhibits** (**hyperpolarization**: more negative)', '• opens for **K⁺**: plus goes out, **inhibits**', '**Ionotropic** receptors ARE a channel: fast. **Metabotropic** ones switch on a **G protein**: slower, longer (3A.4).', 'So acetylcholine makes your leg twitch and slows your heart.'], remember: 'The key doesn’t know what the door leads to.' },
        { kind: 'teach', title: 'Who is who', text: ['• **acetylcholine:** muscles, parasympathetic, memory', '• **glutamate:** the main **gas pedal** of the brain', '• **GABA** (brain), **glycine** (spinal cord): the main **brakes**', '• **dopamine:** movement, reward', '• **serotonin:** mood, sleep, appetite', '• **norepinephrine:** alertness, sympathetic', 'And there is a second way: **electrical** synapses. Ions flow straight through **gap junctions**. Very fast, often in both directions. Chemical synapses run only one way. Your heart muscle uses them.'], remember: 'Glutamate goes, GABA brakes.' },
        { kind: 'explore', title: 'Play the poisoner', text: 'Change one step at a time. Which one gives a long answer, which one none?', visual: () => h(DrugLab) },
        { kind: 'bubbles', title: 'Pop the brakes', rounds: [{ target: 'INHIBITS a neuron', hits: ['Cl⁻ flows in', 'K⁺ flows out', 'GABA', 'Glycine in the cord'], misses: ['Na⁺ flows in', 'Glutamate', 'Ca²⁺ flows in'], lesson: 'Whatever makes the inside more negative takes it farther from threshold.' }] },
        { kind: 'mnemonic', title: 'The five steps', phrase: 'Spikes Can Free Big Cargo', parts: [{ cue: 'Spikes', means: 'Spike arrives' }, { cue: 'Can', means: 'Ca²⁺ in' }, { cue: 'Free', means: 'Fusion of the vesicles' }, { cue: 'Big', means: 'Binding' }, { cue: 'Cargo', means: 'Cleanup' }], note: HOOK_NOTE },
        { kind: 'match', title: 'How does it end?', intro: 'Match messenger and cleanup.', pairs: [['Acetylcholine', 'Cut by an enzyme'], ['Serotonin', 'Reuptake'], ['Nitric oxide', 'Drifts away and decays']] },
        { kind: 'check', question: { id: '3A.2-3b', prompt: 'A common drug against depression blocks the reuptake of serotonin. What is the direct effect?', options: ['More serotonin stays longer in the gap', 'More serotonin is made', 'The receptors are blocked', 'Serotonin is cut faster'], answer: 0, why: ['The vacuum cleaner is off.', 'It doesn’t act on production.', 'They are free.', 'It doesn’t cut anything.'] } },
      ],
    },
    {
      id: '3A.2-4',
      title: 'The vote at the hillock',
      emoji: '🗳️',
      blurb: 'Excite, inhibit, add up, fire.',
      covers: [11, 9],
      slides: [
        { kind: 'story', title: 'A noisy meeting', emoji: '🗳️', text: ['A thousand people talk at one listener at the same time. “Go!” “Stop!” “Go!” The listener doesn’t reply to anyone. They only add up. If the go-voices win clearly, they raise their hand. **Once.** Then they listen again.', 'This is the life of a neuron, several times a second.'] },
        { kind: 'teach', title: 'Small waves', text: ['One synapse makes only a **small** change:', '• **EPSP** (excitatory): a bit up, toward threshold', '• **IPSP** (inhibitory): a bit down', 'Unlike a spike they are **graded**: more transmitter, larger wave. And they **fade** with time and distance.', 'That is why a synapse **near the hillock** has more say than one far out on a twig.'], remember: 'Dendrites: graded. Axon: all or none.' },
        { kind: 'explore', title: 'Count the votes', text: 'How many signals do you need? Now spread them out in time. Now add a brake.', visual: () => h(SumLab) },
        { kind: 'teach', title: 'Two ways to add', text: ['**Temporal summation:** the **same** synapse, several times **quickly**. The second wave rides on the first.', '**Spatial summation:** **several** synapses at **once**.', 'Both happen all the time, and IPSPs are subtracted.', 'Then the hillock decides: **at threshold, or not**. How far above doesn’t change the height of the spike, but the **frequency**.'], remember: 'Time: again and again. Space: all together.' },
        { kind: 'check', question: { id: '3A.2-4a', prompt: 'Two synapses each give +8 mV, 15 mV are needed. They fire 20 ms apart, and each wave fades within 15 ms. Does the neuron fire?', options: ['No, the first wave is gone', 'Yes, 8 + 8 = 16', 'Yes, because of spatial summation', 'Only if both are inhibiting'], answer: 0, why: ['They would have to meet.', 'Only if they were simultaneous.', 'For that they must come together.', 'Then even less.'] } },
        { kind: 'teach', title: 'From strength to beat', text: ['How does the brain know if you are being stroked or squeezed? Every spike looks the same.', '**1. Frequency:** more spikes per second', '**2. Number:** more neurons fire', 'And how does it know that it was **touch** and not light? By **which** cable the spike comes in on. That is why you “see stars” when you get a bump on the eye.'], remember: 'What: which cable. How strong: how often.' },
        { kind: 'mnemonic', title: 'Up or down', phrase: 'Every Penny Sums uP; Insults Push Spirits down', parts: [{ cue: 'EPSP', means: 'Excitatory: up' }, { cue: 'IPSP', means: 'Inhibitory: down' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Graded or all or none?', intro: 'Match the feature.', pairs: [['EPSP', 'Small, fades, can add up'], ['Spike', 'Full height, doesn’t fade'], ['Two synapses at once', 'Spatial summation'], ['One synapse, fast series', 'Temporal summation']] },
        { kind: 'check', question: { id: '3A.2-4b', prompt: 'A drug makes GABA channels stay open longer. What do you expect?', options: ['It calms: fewer neurons reach threshold', 'It wakes you up', 'The spikes get taller', 'Glutamate disappears'], answer: 0, why: ['More Cl⁻ comes in. Many sleeping pills and tranquilizers strengthen GABA receptors.', 'More brake, not more gas.', 'All or none.', 'It is still there, but has a harder time.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Nerve cell', sources: [], note: 'Listens, decides, passes on.' },
    { id: 1, parent: 0, label: 'Parts', sources: [], note: 'Dendrites in, axon away.' },
    { id: 2, parent: 0, label: 'Glia', sources: [], note: 'Six kinds of helper.' },
    { id: 3, parent: 0, label: 'Spike', sources: [], note: 'Na⁺ in, K⁺ out, all or none.' },
    { id: 4, parent: 3, label: 'Refractory', sources: [], note: 'Absolute: plugged. Relative: push harder.' },
    { id: 5, parent: 0, label: 'Synapse', sources: [], note: 'Ca²⁺ in, transmitter out.' },
    { id: 6, parent: 5, label: 'Receptor', sources: [], note: 'It decides: excite or inhibit.' },
    { id: 7, parent: 5, label: 'Cleanup', sources: [], note: 'Reuptake, enzyme, diffusion.' },
    { id: 8, parent: 0, label: 'Summation', sources: [], note: 'In time or in space, at the hillock.' },
  ],
  connections: [
    { code: '4C.5', label: 'Nerve cell as a circuit', why: 'Spike and myelin in detail.' },
    { code: '3A.1', label: 'Nervous system', why: 'Where these cells sit.' },
    { code: '3A.4', label: 'Biosignaling', why: 'Channels and G proteins.' },
    { code: '3B.9', label: 'Muscle cell', why: 'The synapse between nerve and muscle.' },
    { code: '2A.1', label: 'Plasma membrane', why: 'Pump, channels and exocytosis.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3A.', 'Scope and key rules follow a point list made from your books: Kaplan Biology 2026-27, chapter 4, pp. 239–261, your Endocrine and Nervous question set and McGraw-Hill 500 Biology. The finished lessons were compared with them, and every answer key was worked by hand.', 'The curves with two pushes come from the published equations of Hodgkin and Huxley (1952). Loewi’s experiment, L-DOPA, curare, myasthenia gravis, GABA drugs and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data and the numbers in the synapse and hillock drawings are examples made for practice.'],
}
