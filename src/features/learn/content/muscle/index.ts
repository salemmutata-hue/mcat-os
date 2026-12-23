import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BathTable, DebtLab, FiberLab, FuelLab, JobLab, NmjSteps, TwitchLab, TypeLab, UnitLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3B.8 Muscle system: three lessons, in teaching order. */
export const muscle: LearnSubtopic = {
  code: '3B.8',
  hook: 'No muscle in your body can push. Not one. They only pull.',
  passages: [
    {
      id: 'bath',
      title: 'Nerve or muscle?',
      text: ['A frog’s calf muscle with its nerve hangs in a salt bath on a force meter. The team stimulates either the nerve or the muscle itself, without and with two drugs. In a third round it stimulates the nerve and adds an inhibitor of the enzyme that breaks down acetylcholine (Table 1).'],
      figure: () => h(BathTable),
    },
  ],
  lessons: [
    {
      id: '3B.8-1',
      title: 'Three kinds of pull',
      emoji: '💪',
      blurb: 'What muscles do, the three types, and who controls them.',
      covers: [0, 1, 2, 3, 4, 11, 16, 17],
      slides: [
        { kind: 'story', title: 'Tug of war', emoji: '🪢', text: ['Try to **push** something with a rope. Doesn’t work. A muscle is a rope.', 'That’s why they come in **pairs**: biceps bends, triceps straightens. When one pulls, the other has to let go.'] },
        { kind: 'explore', title: 'What’s this muscle doing?', text: 'Five situations.', visual: () => h(JobLab) },
        { kind: 'explore', title: 'Under the microscope', text: 'Three types.', visual: () => h(TypeLab) },
        { kind: 'teach', title: 'Who’s the boss?', text: ['**Skeletal:** the **somatic** nervous system. Always acetylcholine, always “go”.', '**Heart:** beats by itself (SA node). **Sympathetic** (norepinephrine): faster and stronger. **Parasympathetic** (vagus, acetylcholine): slower.', '**Smooth:** both parts of the autonomic system, plus hormones and stretch. Gut: parasympathetic on, sympathetic off. Most vessels: only sympathetic.', 'The heart’s long **plateau** (slow Ca²⁺ channels) prevents tetanus: it has to refill.'], remember: 'Somatic: you. Autonomic: it runs by itself.' },
        { kind: 'mnemonic', title: 'Three types', phrase: 'Skeletal is Striped and under Say-so, Cardiac is Connected, Smooth is Stripe-free', parts: [{ cue: 'Say-so', means: 'Skeletal: voluntary, striped' }, { cue: 'Connected', means: 'Cardiac: intercalated discs' }, { cue: 'Stripe-free', means: 'Smooth: no sarcomeres' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.8-1a', prompt: 'Guards who stand still for hours sometimes faint. The best tip?', options: ['Tense the calves again and again', 'Hold your breath', 'Lock the knees', 'Drink nothing'], answer: 0, why: ['The muscles push blood back up to the heart.', 'That makes it worse.', 'Then the pump stands still.', 'Then there’s less blood.'] } },
      ],
    },
    {
      id: '3B.8-2',
      title: 'From thought to pull',
      emoji: '⚡',
      blurb: 'Neuromuscular junction, T tubules, SR, motor units.',
      covers: [5, 6, 7, 8, 13, 14, 15],
      slides: [
        { kind: 'story', title: 'Two hundredths of a second', emoji: '⚡', text: ['You see the ball. You decide. And the hand is already moving.', 'In between lie a nerve, a gap, a tunnel system and a flood. Let’s watch in slow motion.'] },
        { kind: 'animate', title: 'The chain', visual: NmjSteps, steps: ['Action potential, **Ca²⁺** into the nerve ending.', 'Vesicles release **acetylcholine** into the **neuromuscular junction**.', 'It opens channels on the **sarcolemma**, the fiber’s membrane.', '**T tubules** lead the signal inside.', 'The **sarcoplasmic reticulum** (SR) lets **Ca²⁺** out. Now the filaments pull (**3B.9**).', '**Acetylcholinesterase** clears the gap, pumps (SERCA) refill the SR. That costs ATP.'] },
        { kind: 'explore', title: 'Egg or crate?', text: 'Call more units.', visual: () => h(UnitLab) },
        { kind: 'explore', title: 'Twitch, twitch, pull', text: 'Fire faster.', visual: () => h(TwitchLab) },
        { kind: 'teach', title: 'How it’s built', text: ['**Muscle** > bundle (fascicle) > **fiber** (= one cell) > **myofibril** > **sarcomere**.', 'Around everything there’s connective tissue that runs into the **tendon**.', 'Stronger pull: **more units** (recruitment) or **faster signals** (summation, up to tetanus).'], remember: 'A fiber IS a cell.' },
        { kind: 'mnemonic', title: 'The order', phrase: 'A Smart Tiger Sees Cats: ACh, Sarcolemma, T tubule, SR, Calcium', parts: [{ cue: 'A', means: 'Acetylcholine' }, { cue: 'Smart', means: 'Sarcolemma: action potential' }, { cue: 'Tiger', means: 'T tubule' }, { cue: 'Sees', means: 'SR opens' }, { cue: 'Cats', means: 'Calcium' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.8-2a', prompt: 'In myasthenia gravis, antibodies block acetylcholine receptors on muscle. Which drug helps?', options: ['One that slows down acetylcholinesterase', 'One that blocks calcium release in the nerve', 'One that destroys acetylcholine', 'One that empties the SR'], answer: 0, why: ['More acetylcholine for the few receptors left.', 'Then there would be even less.', 'The wrong direction.', 'Then nothing would pull.'] } },
      ],
    },
    {
      id: '3B.8-3',
      title: 'Sprinter or marathoner',
      emoji: '🏃',
      blurb: 'Fiber types, fuel and oxygen debt.',
      covers: [9, 10, 12],
      slides: [
        { kind: 'story', title: 'White meat, dark meat', emoji: '🍗', text: ['Chickens stand around all day and hardly fly: **dark** legs, **pale** breast. Ducks fly for hours: **dark** breast.', 'Color tells you what a muscle does for a living.'] },
        { kind: 'explore', title: 'Three fibers', text: 'Compare.', visual: () => h(FiberLab) },
        { kind: 'explore', title: 'Who pays?', text: 'Seconds at full effort.', visual: () => h(FuelLab) },
        { kind: 'teach', title: 'Fuel in the muscle', text: ['ATP itself lasts only seconds. **Creatine phosphate** stretches that to well under a minute.', 'Then **glycogen**, the muscle’s **own**: with oxygen a lot of ATP, without it little ATP and **lactate**.', '**Myoglobin** stores oxygen. For long efforts **fatty acids** come in as well (**1D.6**).', 'Speed depends on how fast **myosin** splits ATP.'], remember: 'Red: oxygen, stamina. White: sugar, speed.' },
        { kind: 'explore', title: 'Paying back', text: 'Need and breath.', visual: () => h(DebtLab) },
        { kind: 'mnemonic', title: 'Type I', phrase: 'ONE SLOW RED OX', parts: [{ cue: 'ONE', means: 'Type I' }, { cue: 'SLOW', means: 'Slow twitch' }, { cue: 'RED', means: 'Myoglobin' }, { cue: 'OX', means: 'Oxidative: mitochondria' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '3B.8-3a', prompt: 'What do you expect in the back muscles that keep you upright?', options: ['Many mitochondria and much myoglobin', 'Mostly pale, fast fibers', 'No capillaries', 'No myosin'], answer: 0, why: ['Long, quiet work: type I.', 'They’d be tired in minutes.', 'Particularly many.', 'Then nothing would pull.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Muscles', sources: [], note: 'They only pull.' },
    { id: 1, parent: 0, label: 'Types', sources: [], note: 'Skeletal, cardiac, smooth.' },
    { id: 2, parent: 0, label: 'Jobs', sources: [], note: 'Movement, posture, veins, heat.' },
    { id: 3, parent: 0, label: 'Signal', sources: [], note: 'ACh, sarcolemma, T tubule, SR, Ca²⁺.' },
    { id: 4, parent: 3, label: 'Stronger', sources: [], note: 'More units, faster signals.' },
    { id: 5, parent: 0, label: 'Fibers', sources: [], note: 'I, IIa, IIx.' },
    { id: 6, parent: 5, label: 'Fuel', sources: [], note: 'Creatine phosphate, glycogen, oxygen.' },
  ],
  connections: [
    { code: '3B.9', label: 'Muscle cell', why: 'What the filaments do.' },
    { code: '3A.2', label: 'Nerve cell', why: 'Action potential and synapse.' },
    { code: '1D.7', label: 'Respiratory chain', why: 'Where the ATP comes from.' },
    { code: '3B.2', label: 'Circulatory system', why: 'The heart and the vein pump.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3B.', 'Written with a point list from your musculoskeletal answers and your Princeton and UWorld biology books. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Fibers per neuron, chickens and ducks, botulinum toxin, the treatment of myasthenia and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
