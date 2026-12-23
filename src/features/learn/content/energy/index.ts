import { createElement as h } from 'react'
import * as motion from '@/features/lab/physics/motion'
import type { LearnSubtopic } from '../../types'
import { BallSteps, CoasterLab, CrashHeightLab, SpringLab, StairsLab, TendonTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 4A.5 Energy of point object systems: four lessons, in teaching order. */
export const energy: LearnSubtopic = {
  code: '4A.5',
  hook: 'Energy is like money: it changes hands and currency, but not one cent disappears.',
  passages: [
    {
      id: 'tendon',
      title: 'The spring in your heel',
      text: ['When you run, your heel tendon is stretched as the foot lands, and it snaps back as you push off. Part of the energy of the landing is stored in this way and used for the next step.', 'Researchers pull a tendon apart in a machine and measure the force (Table 1). It follows F = kx. When it snaps back, it gives back 90% of the stored energy. The rest warms it.'],
      figure: () => h(TendonTable),
    },
  ],
  lessons: [
    {
      id: '4A.5-1',
      title: 'Energy of motion',
      emoji: '🚗',
      blurb: 'Kinetic energy, and why speed is so dangerous.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'A bullet and a truck', emoji: '🚚', text: ['A truck rolls toward you at walking pace. A tiny bullet flies past. Both can break a wall. One has the **mass**, the other has the **speed**.', 'What a moving thing can do before it comes to rest is its **kinetic energy**.'] },
        { kind: 'teach', title: 'Half m v squared', text: ['**KE = ½mv²**, in **joules** (1 J = 1 kg·m²/s²)', '• twice the **mass**: twice the energy', '• twice the **speed**: **four** times the energy', '• never **negative**: v² has no sign', '• no **direction**: it is a scalar', 'From 4A.4 you know where it comes from: it is exactly the **net work** that brought the thing up to speed.', '**Example:** 1000 kg at 20 m/s: ½ × 1000 × 400 = **200 kJ**.'], remember: 'Mass once, speed twice.' },
        { kind: 'explore', title: 'Like falling from a tower', text: 'At which speed is a crash like a fall from 20 m? And from 80 m?', visual: () => h(CrashHeightLab) },
        { kind: 'check', question: { id: '4A.5-1a', prompt: 'A car goes 40% faster than before (factor 1.4). By how much does its kinetic energy grow?', options: ['It about doubles', 'By 40%', 'By 80%', 'It about quadruples'], answer: 0, why: ['1.4² = 1.96.', 'Speed is squared.', 'Square it, don’t double the percentage.', 'For that the speed must double.'] } },
        { kind: 'teach', title: 'Comparing without a calculator', text: ['The exam loves ratios. Leave out everything that stays the same.', '• half the mass, twice the speed: ½ × 4 = **2 times** the energy', '• same energy, 4 times the mass: **half** the speed', 'The same formula holds for **molecules**. At the same temperature, all gases have the same mean kinetic energy. So light ones are **faster** (4B.3).'], remember: 'Factor by factor.' },
        { kind: 'mnemonic', title: 'Kinetic energy', phrase: 'Half My Velocity, Velocity', parts: [{ cue: 'Half', means: '½' }, { cue: 'My', means: 'm' }, { cue: 'Velocity, Velocity', means: 'v × v, said twice so that you never forget the square' }], note: HOOK_NOTE },
        { kind: 'match', title: 'What happens to KE?', intro: 'Match change and factor.', pairs: [['Speed × 3', '× 9'], ['Mass × 3', '× 3'], ['Speed halved', '× ¼'], ['Driving in the other direction', '× 1']] },
        { kind: 'check', question: { id: '4A.5-1b', prompt: 'A skater (50 kg) and a dog (12.5 kg) have the same kinetic energy. How fast is the dog compared with the skater?', options: ['Twice as fast', 'Four times as fast', 'Equally fast', 'Half as fast'], answer: 0, why: ['A quarter of the mass needs 4 times v², so 2 times v.', 'Then take the root.', 'It has less mass.', 'It is the reverse.'] } },
      ],
    },
    {
      id: '4A.5-2',
      title: 'Energy in waiting',
      emoji: '🏹',
      blurb: 'Height and springs.',
      covers: [1, 2, 3],
      slides: [
        { kind: 'story', title: 'The drawn bow', emoji: '🏹', text: ['An archer draws the bow and holds still. Nothing moves. But everybody steps aside.', 'The energy is there. It is only **waiting**. In the bent bow, in the book on the shelf, in the sugar in your blood. This is **potential energy**: energy because of **position or shape**.'] },
        { kind: 'teach', title: 'Height', text: ['**PE = mgh**', '• **m** in kg, **g** = 10 m/s², **h** in m', '• holds close to the **ground**, where g hardly changes', '**Where is zero?** Wherever you like! The floor, the table, the cellar. Only **changes** count. So PE can also be negative.', 'Pick the **lowest** point of the problem as zero. Then you save minus signs.'], remember: 'Only the change of height counts.' },
        { kind: 'check', question: { id: '4A.5-2a', prompt: 'A 3 kg book lies on a table 1 m high. The table stands on a balcony 9 m above the street. How much PE does the book lose if it falls onto the BALCONY (g = 10)?', options: ['30 J', '300 J', '270 J', '3 J'], answer: 0, why: ['Only this 1 m counts.', 'It doesn’t fall down to the street.', 'That is the balcony above the street.', 'You forgot g.'] } },
        { kind: 'teach', title: 'Springs', text: ['**F = −kx**', '• **k:** the stiffness in N/m', '• **x:** how far from the **rest length**, stretched or pressed', '• the **minus** says: it always pulls **back**', '**PE = ½kx²**', '• twice the way: twice the **force**, but **four** times the energy', '• stretching and pressing by the same x cost the same', 'The ½ comes from the triangle under the force line (4A.4). The force starts at zero and only grows.', 'Chemical **bonds** and **tendons** behave like springs too, as long as you don’t overdo it.'], remember: 'Force with x, energy with x².' },
        { kind: 'explore', title: 'The ball launcher', text: 'Press twice as far. How much higher does the ball fly?', visual: () => h(SpringLab) },
        { kind: 'mnemonic', title: 'Two savings banks', phrase: 'High and Tight', parts: [{ cue: 'High', means: 'mgh, grows evenly with h' }, { cue: 'Tight', means: '½kx², grows with the square' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Which energy waits here?', intro: 'Match thing and energy.', pairs: [['Water behind a dam', 'mgh'], ['Drawn bow', '½kx²'], ['Charged capacitor', '½CV²'], ['Rolling ball', 'None, it is moving: ½mv²']] },
        { kind: 'check', question: { id: '4A.5-2b', prompt: 'A spring launches a ball 1 m high. You press it in three times as far. How high does the ball fly now?', options: ['9 m', '3 m', '6 m', '27 m'], answer: 0, why: ['Nine times the energy, and mgh is proportional to h.', 'The energy goes with x².', 'Square it, don’t double it.', 'That is cubed.'] } },
      ],
    },
    {
      id: '4A.5-3',
      title: 'Nothing gets lost',
      emoji: '🎢',
      blurb: 'Conservation of energy, with and without friction.',
      covers: [4],
      slides: [
        { kind: 'story', title: 'The brave professor', emoji: '🎳', text: ['A professor hangs a bowling ball from the ceiling, pulls it up to the tip of their **nose** and lets go. It swings away, comes back, rushes at their face. They don’t even blink.', 'They have not measured anything. They simply **trust** in one law. (Don’t try this. If you push the ball even a little, it comes back higher.)'] },
        { kind: 'animate', title: 'Why the nose stays whole', visual: BallSteps, steps: ['At the top and at rest: all energy is **height**.', 'At the lowest point: height is used up, all is **speed**.', 'On the other side the speed has become height again.', 'The air has taken a little. So the ball comes back **not quite** as high as it started. Never higher.'] },
        { kind: 'teach', title: 'The law', text: ['**Without friction:** KE + PE stays the same.', '**mgh₁ + ½mv₁² = mgh₂ + ½mv₂²**', 'Dropped from rest: mgh = ½mv², so **v = √(2gh)**.', 'Look what is missing: the **mass** and the **path**. A steep slide and a flat one of the same height give the same speed.', '**Your plan:** where is it at the start, where at the end? Write down both sums. What happens in between doesn’t matter.'], remember: 'Start = end.' },
        { kind: 'explore', title: 'Roller coaster', text: 'Drive the track. Then add friction until the car no longer gets over the second hill.', visual: () => h(CoasterLab) },
        { kind: 'check', question: { id: '4A.5-3a', prompt: 'One slide is h high, the other 2h. How do the speeds at the bottom compare (no friction)?', options: ['1 to 1.4', '1 to 2', '1 to 4', 'They are equal'], answer: 0, why: ['v goes with the ROOT of h.', 'The energies are 1 to 2, not the speeds.', 'You squared instead of taking the root.', 'Only with equal height.'] } },
        { kind: 'teach', title: 'With friction', text: ['**Energy at the start − heat = energy at the end**', 'heat = friction × **length of the path**', '**Example:** 2 kg from 5 m: 100 J. At the bottom 8 m/s, so 64 J. **36 J** have become heat.', '**Mechanical** energy (KE + PE) has shrunk. **Total** energy hasn’t! The missing part sits in warm brakes and warm air. That is the first law of thermodynamics (5E.3).'], remember: 'Friction doesn’t destroy, it warms.' },
        { kind: 'explore', title: 'The block on the ramp', text: 'Raise the friction. How much of the bar turns into heat? (The lab uses g = 9.8.)', visual: () => h(motion.workEnergy.Explore), lab: { id: 'work-energy', label: 'Work and energy' } },
        { kind: 'bubbles', title: 'Pop what is conserved', rounds: [{ target: 'KE + PE stays the same', hits: ['Free fall in a vacuum', 'Pendulum without air', 'Block on a frictionless spring'], misses: ['Car that brakes', 'Skydiver at terminal velocity', 'Clay that hits a wall'], lesson: 'Where heat arises or something is crushed for good, mechanical energy goes.' }] },
        { kind: 'mnemonic', title: 'The law', phrase: 'Before = After + Heat', parts: [{ cue: 'Before', means: 'mgh + ½mv² (+ ½kx²) at the start' }, { cue: 'After', means: 'The same sum at the end' }, { cue: 'Heat', means: 'Friction × path, zero if there is none' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4A.5-3b', prompt: 'A skydiver falls at terminal velocity. Where does their potential energy go?', options: ['Into heat of the air and body', 'Into kinetic energy', 'It stays the same', 'It is destroyed'], answer: 0, why: ['The speed no longer grows. All of mgh becomes heat.', 'The speed is steady.', 'They are falling, so h shrinks.', 'Never.'] } },
      ],
    },
    {
      id: '4A.5-4',
      title: 'How fast you pay',
      emoji: '⚡',
      blurb: 'Power, watts and your own engine.',
      covers: [5],
      slides: [
        { kind: 'story', title: 'Stairs or elevator', emoji: '🏃', text: ['Third floor. You walk up, calmly. Next day you’re late and **run**. At the top your heart pounds.', 'And yet you have done exactly the **same work** both times. The same weight, the same height. What was different was how **fast** you paid.'] },
        { kind: 'teach', title: 'Power', text: ['**P = W ÷ t** = energy per time', '**1 watt = 1 joule per second**', 'And for something in motion: **P = F × v** (F along the way)', '**Examples:**', '• 60 kg up 7.5 m in 11.6 s: 4500 J ÷ 11.6 s ≈ **390 W**', '• car, 500 N against the air at 40 m/s: **20 kW**', '1 **horsepower** is about 750 W.'], remember: 'Work asks how much, power asks how fast.' },
        { kind: 'explore', title: 'Your stairs test', text: 'Enter your own staircase. Can you reach one horsepower?', visual: () => h(StairsLab) },
        { kind: 'check', question: { id: '4A.5-4a', prompt: 'Two cranes lift the same load to the same height. Crane A needs 20 s, crane B 40 s. What is true?', options: ['Same work, A has twice the power', 'A does twice the work', 'Same power, B does more work', 'B has twice the power'], answer: 0, why: ['mgh is equal, the time is halved.', 'The work doesn’t contain the time.', 'The work is equal.', 'It is the reverse.'] } },
        { kind: 'teach', title: 'Traps with units', text: ['**Kilowatt-hour:** sounds like power, but is **energy**. 1000 J/s × 3600 s = **3.6 million J**.', '**Food:** 1 “Calorie” on the label = 1 kcal ≈ 4200 J. A chocolate bar of 250 kcal holds about 1 million joules.', '**You:** at rest you turn over about 100 J per second, so **100 W**. Like a bright old light bulb.', 'In electricity the same power is **P = I × V** (4C.2).'], remember: 'kW is fast, kWh is much.' },
        { kind: 'mnemonic', title: 'Power', phrase: 'Fast Vans are Powerful', parts: [{ cue: 'Fast', means: 'F, the force' }, { cue: 'Vans', means: 'v, the speed' }, { cue: 'Powerful', means: 'P = F × v' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Energy or power?', intro: 'What does each unit measure?', pairs: [['kWh', 'Energy: 3.6 MJ'], ['hp', 'Power: about 750 W'], ['kcal', 'Energy: about 4.2 kJ'], ['J/s', 'Power: 1 W']] },
        { kind: 'check', question: { id: '4A.5-4b', prompt: 'A heart pumps with 1.3 W. How much work does it do in one minute?', options: ['About 80 J', 'About 1.3 J', 'About 0.02 J', 'About 4700 J'], answer: 0, why: ['1.3 J/s × 60 s = 78 J.', 'That is per second.', 'Multiply, don’t divide.', 'That is per hour.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Energy', sources: [], note: 'In joules. Never lost.' },
    { id: 1, parent: 0, label: 'Kinetic', sources: [], note: '½mv². Speed counts squared.' },
    { id: 2, parent: 0, label: 'Potential', sources: [], note: 'Position or shape.' },
    { id: 3, parent: 2, label: 'Height', sources: [], note: 'mgh. Zero is your choice.' },
    { id: 4, parent: 2, label: 'Spring', sources: [], note: '½kx², force −kx.' },
    { id: 5, parent: 0, label: 'Conservation', sources: [], note: 'v = √(2gh): no mass, no path.' },
    { id: 6, parent: 5, label: 'Friction', sources: [], note: 'Turns motion into heat.' },
    { id: 7, parent: 0, label: 'Power', sources: [], note: 'P = W/t = Fv, in watts.' },
  ],
  connections: [
    { code: '4A.4', label: 'Work', why: 'Work moves energy from one form to another.' },
    { code: '4A.6', label: 'Periodic motion', why: 'KE and PE take turns.' },
    { code: '4B.3', label: 'Gas phase', why: 'Temperature is mean kinetic energy.' },
    { code: '4C.2', label: 'Circuit elements', why: 'P = IV.' },
    { code: '5E.3', label: 'Thermodynamics', why: 'The first law, with heat.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 4A.', 'Scope and key rules follow a point list made from your books: Princeton Physics and Math pp. 174–195, McGraw-Hill Chemical and Physical Foundations pp. 27–34 and your Mechanics and Energy question set. The finished lessons were compared with them, and every answer key was worked by hand.', 'The bowling ball, tendons as springs, food energy, the power of the body and the heart, and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice. Lessons and questions use g = 10 m/s². The numbers are checked by automated tests.'],
}
