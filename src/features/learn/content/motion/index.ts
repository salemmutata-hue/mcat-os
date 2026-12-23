import { createElement as h } from 'react'
import { forces as forcesLab } from '@/features/lab/physics/motion'
import type { LearnSubtopic } from '../../types'
import { BrakeLab, GraphLab, PlanetTable, ThrowLab, TossSteps, VectorLab, WalkSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 4A.1 Translational motion: four lessons, in teaching order. */
export const motion: LearnSubtopic = {
  code: '4A.1',
  hook: 'A thrown ball knows only one thing: down. Everything else follows from that.',
  passages: [
    {
      id: 'planet',
      title: 'A ball falls on planet X',
      text: ['A probe lands on a planet that has no air. It lets a steel ball fall from rest in front of a measuring rod and films it. Table 1 shows how far the ball has fallen after 1, 2, 3 and 4 seconds.', 'The pull of the planet is the same at all these heights.'],
      figure: () => h(PlanetTable),
    },
  ],
  lessons: [
    {
      id: '4A.1-1',
      title: 'Arrows',
      emoji: '🏹',
      blurb: 'Units, vectors and how to add them.',
      covers: [0, 1, 2],
      slides: [
        { kind: 'story', title: 'A probe lost to a unit', emoji: '🛰️', text: ['In 1999 a probe reached Mars after nine months, and was lost. It had come far too close. One team had given the thrust in **pounds**, another had read it as **newtons**.', 'It cost over a hundred million dollars. On the MCAT it will only cost you a point. But checking units takes three seconds and catches a surprising number of errors.'] },
        { kind: 'teach', title: 'Units are your guard dog', text: ['Three units are enough for all of mechanics: **meter, kilogram, second**.', '• velocity: m/s', '• acceleration: m/s²', '• force: kg·m/s² = **newton**', '• energy: kg·m²/s² = **joule**', '**The trick:** both sides of an equation must have the same units. You don’t remember whether it is v = √(2gh) or 2gh? √(m/s² × m) = m/s. So the root is right.', '**Prefixes:** kilo 10³, centi 10⁻², milli 10⁻³, micro 10⁻⁶, nano 10⁻⁹. **km/h to m/s:** divide by 3.6.'], remember: 'If the units don’t fit, the formula is wrong.' },
        { kind: 'teach', title: 'Number or arrow?', text: ['**Scalar:** only a size. Mass, time, temperature, energy, speed.', '**Vector:** size **and** direction. Displacement, velocity, acceleration, force.', 'You draw a vector as an arrow: its length is the size.', '**Splitting into parts:** any slanted arrow is one step sideways and one step up:', '• **x = v cos θ** (sideways)', '• **y = v sin θ** (up)', 'θ is measured from the **horizontal**.'], remember: 'Cosine lies cozy beside the angle.' },
        { kind: 'explore', title: 'Tip to tail', text: 'Leave the two at a right angle: 8 and 6. Then point them the same way, then against each other.', visual: () => h(VectorLab) },
        { kind: 'teach', title: 'Adding', text: ['Put the second arrow at the **tip** of the first. The sum goes from start to end.', '• **same direction:** add. 8 + 6 = 14', '• **opposite:** subtract. 8 − 6 = 2', '• **right angle:** Pythagoras. √(64 + 36) = 10', '• **otherwise:** split into parts, add x with x and y with y', 'So the sum always lies **between** 2 and 14. That alone often rules out two answers.', '**Know by heart:** 3-4-5, 6-8-10, 5-12-13. sin 30° = 0.5, cos 30° = 0.87, sin 45° = 0.71.'] },
        { kind: 'mnemonic', title: 'Sine and cosine', phrase: 'COS is ClOSe to the angle, SINe Stands In the distaNce', parts: [{ cue: 'Close', means: 'The side that touches the angle: v cos θ' }, { cue: 'In the distance', means: 'The side across from it: v sin θ' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Scalar or vector?', intro: 'Match each quantity.', pairs: [['20 °C', 'Scalar: temperature'], ['5 m/s to the east', 'Vector: velocity'], ['3 kg', 'Scalar: mass'], ['10 N down', 'Vector: force']] },
        { kind: 'check', question: { id: '4A.1-1a', prompt: 'Two forces of 5 N and 12 N act on a body. Which sum is IMPOSSIBLE?', options: ['18 N', '17 N', '13 N', '7 N'], answer: 0, why: ['17 N is the most, when both point the same way.', 'In the same direction.', 'At a right angle.', 'Opposite each other.'] } },
      ],
    },
    {
      id: '4A.1-2',
      title: 'Far, but where to?',
      emoji: '🗺️',
      blurb: 'Displacement, velocity and graphs.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'The Sunday walk', emoji: '🚶', text: ['Your phone reports proudly: **8 kilometers** today! And yet you are sitting on the same sofa as before.', 'Both are true. You have a **distance** of 8 km and a **displacement** of zero. Physics uses both words, and the MCAT likes to swap them.'] },
        { kind: 'animate', title: 'Two ways to measure', visual: WalkSteps, steps: ['You walk 300 m north.', 'Then 400 m east.', '**Distance:** everything you walked, 700 m. In 100 s that is a **speed** of 7 m/s.', '**Displacement:** the straight arrow from start to finish, 500 m. So a **velocity** of 5 m/s, in this direction.'] },
        { kind: 'teach', title: 'Average and at this moment', text: ['**Average speed** = distance ÷ time', '**Average velocity** = displacement ÷ time', '**Instantaneous velocity:** at this very moment, like on the speedometer (with a direction).', 'After a full lap the average velocity is **zero**, however fast you ran.', '**Trap:** 60 km/h there and 30 km/h back is **not** 45 km/h on average. You spend twice as long on the slow way: it is 40.'], remember: 'Speed counts steps, velocity counts progress.' },
        { kind: 'check', question: { id: '4A.1-2a', prompt: 'A swimmer goes 50 m there in 25 s and 50 m back in 25 s. What are average speed and average velocity?', options: ['2 m/s and 0', '0 and 2 m/s', '2 m/s and 2 m/s', '4 m/s and 0'], answer: 0, why: ['100 m in 50 s, but back at the start.', 'It is the reverse.', 'The displacement is zero.', '100 ÷ 50 is 2.'] } },
        { kind: 'explore', title: 'Two graphs, one story', text: 'Move the time. Find the moment when it turns around. What do both graphs do there?', visual: () => h(GraphLab) },
        { kind: 'teach', title: 'Reading graphs', text: ['**Position-time graph:** the **slope** is the velocity.', '• flat: at rest', '• straight: even speed', '• curved: accelerating', '**Velocity-time graph:**', '• the **slope** is the acceleration', '• the **area** is the displacement. Below the axis it counts as **negative**.', '**Acceleration-time graph:** the area is the change in velocity.', 'Always look at the **axis** first. The same line means something else on each.'], remember: 'Slope goes down the list, area goes up: x, v, a.' },
        { kind: 'mnemonic', title: 'Up and down the list', phrase: 'x, v, a: SLIDE down (slope), AREAch back up', parts: [{ cue: 'Slide down', means: 'Slope of x gives v, slope of v gives a' }, { cue: 'Areach up', means: 'Area under a gives change in v, area under v gives x' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4A.1-2b', prompt: 'A velocity-time graph is a flat line at 5 m/s from 0 to 4 s. What is true?', options: ['It moved 20 m and didn’t accelerate', 'It stood still', 'It accelerated at 5 m/s²', 'It moved 5 m'], answer: 0, why: ['Area 5 × 4, slope 0.', 'Then the line would be at zero.', 'Then the line would rise.', 'That is only the first second.'] } },
      ],
    },
    {
      id: '4A.1-3',
      title: 'Pressed into the seat',
      emoji: '🚗',
      blurb: 'Acceleration and the four equations.',
      covers: [4],
      slides: [
        { kind: 'story', title: 'What you really feel', emoji: '✈️', text: ['In an airplane at 900 km/h you calmly drink your tomato juice. At takeoff, at much lower speed, you are pressed into your seat.', 'You can’t feel **velocity**. You feel only its **change**.'] },
        { kind: 'teach', title: 'Acceleration', text: ['**a = change of velocity ÷ time**, in m/s².', 'a = 3 m/s² means: **every second** 3 m/s more.', 'A velocity is an arrow. So it changes also when only its **direction** changes: a car in a bend accelerates, even at a steady 50.', '**Faster or slower?** Don’t look at the sign of a alone:', '• a and v in the **same** direction: faster', '• a and v **opposite**: slower'], remember: 'Same signs speed up, different signs slow down.' },
        { kind: 'check', question: { id: '4A.1-3a', prompt: 'Which one does NOT accelerate?', options: ['A train going straight at a steady 200 km/h', 'A child on a merry-go-round', 'A car that brakes', 'A stone falling freely'], answer: 0, why: ['Neither size nor direction changes.', 'The direction changes all the time.', 'It gets slower.', 'It gets faster.'] } },
        { kind: 'teach', title: 'Four equations', text: ['Only for **constant** acceleration:', '**1.** v = v₀ + at (no d)', '**2.** d = v₀t + ½at² (no v)', '**3.** v² = v₀² + 2ad (no t)', '**4.** d = ½(v₀ + v)t (no a)', '**How to choose:** write down what you have and what you want. Take the equation in which the fifth one, which **nobody asked about**, is missing.', '**Example:** from rest at 2 m/s² over 25 m. How fast? Time isn’t mentioned, so number 3: v² = 2 × 2 × 25 = 100, v = **10 m/s**.'], remember: 'Look for the one that isn’t mentioned.' },
        { kind: 'mnemonic', title: 'Which one is missing?', phrase: 'Did Violet Take Apples? No d, no v, no t, no a', parts: [{ cue: 'Did', means: '1: without d' }, { cue: 'Violet', means: '2: without v' }, { cue: 'Take', means: '3: without t' }, { cue: 'Apples', means: '4: without a' }], note: HOOK_NOTE },
        { kind: 'explore', title: 'Why 30 zones exist', text: 'Compare the two cars. By how much is the second bar longer?', visual: () => h(BrakeLab) },
        { kind: 'match', title: 'Which equation?', intro: 'What is given and what is wanted?', pairs: [['Speeds and time, want a', 'v = v₀ + at'], ['Start speed, a and time, want d', 'd = v₀t + ½at²'], ['Speeds and distance, want a', 'v² = v₀² + 2ad'], ['Speeds and time, want d', 'd = ½(v₀ + v)t']] },
        { kind: 'check', question: { id: '4A.1-3b', prompt: 'From rest, a car covers 10 m in the first 2 s at constant acceleration. How far is it after 4 s?', options: ['40 m', '20 m', '30 m', '80 m'], answer: 0, why: ['d grows with t²: twice the time, four times the distance.', 'Only at an even speed.', 'That is what it covers from second 2 to 4.', 'The factor is 4.'] } },
      ],
    },
    {
      id: '4A.1-4',
      title: 'Everything falls',
      emoji: '🍎',
      blurb: 'Free fall and projectiles.',
      covers: [1, 3, 4],
      slides: [
        { kind: 'story', title: 'A feather on the Moon', emoji: '🌕', text: ['In 1971 an astronaut on the Moon held out a hammer and a falcon’s feather, and let both go. They hit the ground **at the same time**.', 'On Earth, only the air gets in the way. Without it, everything falls equally fast: 10 m/s more, every second.'] },
        { kind: 'animate', title: 'Up and down', visual: TossSteps, steps: ['Thrown up at 30 m/s. Blue is the **velocity**, orange the **acceleration**. Each second it loses 10 m/s.', 'At the top the velocity is zero for a moment. But the acceleration is still **10 m/s² down**. Otherwise the ball would hang there forever.', 'Now it gets faster by 10 m/s each second, downward.', 'Same height, same speed, other direction. The way up took as long as the way down.'] },
        { kind: 'teach', title: 'Free fall in your head', text: ['With **g = 10 m/s²** (more precisely 9.8) from rest:', '• after 1 s: 10 m/s, **5 m**', '• after 2 s: 20 m/s, **20 m**', '• after 3 s: 30 m/s, **45 m**', '• after 4 s: 40 m/s, **80 m**', '**Height of a throw:** h = v² ÷ 2g. At 30 m/s: 900 ÷ 20 = 45 m.', '**Mass doesn’t matter**, as long as air doesn’t.'], remember: '5, 20, 45, 80.' },
        { kind: 'check', question: { id: '4A.1-4a', prompt: 'You throw a ball up at 20 m/s. When is it back in your hand (g = 10)?', options: ['After 4 s', 'After 2 s', 'After 20 s', 'After 1 s'], answer: 0, why: ['2 s up, 2 s down.', 'Then it is at the top.', 'Divide by 10.', 'Then it still has 10 m/s upward.'] } },
        { kind: 'teach', title: 'Two motions in one', text: ['A thrown ball does **two things at once** that know nothing of each other:', '• **sideways:** no force, so vₓ **always the same**', '• **up and down:** free fall, only v_y changes', '**Plan:** split the start speed. Get the **time** from up and down. Then **distance = vₓ × time**.', '**At the top** v_y = 0, but vₓ is still there. The speed is smallest, not zero.', '**From a plane:** a dropped package keeps the plane’s speed forward and lands below the plane (without air).'], remember: 'Vertical tells the time, horizontal uses it.' },
        { kind: 'explore', title: 'Throw it', text: 'Which angle goes farthest? Then compare 30° with 60°.', visual: () => h(ThrowLab) },
        { kind: 'explore', title: 'Earth, Moon, Mars', text: 'Now change the planet, too. (This lab uses 9.8.)', visual: () => h(forcesLab.Explore), lab: { id: 'forces-motion', label: 'Forces and motion' } },
        { kind: 'mnemonic', title: 'The hunter and the monkey', phrase: 'Aim AT the monkey that lets go: both fall alike', parts: [{ cue: 'The dart', means: 'Falls below its straight line by ½gt²' }, { cue: 'The monkey', means: 'Falls by ½gt² as well: they meet' }], note: 'A classic thought experiment. (With a soft banana, please.)' },
        { kind: 'check', question: { id: '4A.1-4b', prompt: 'A ball rolls off a table at 2 m/s. It takes 0.4 s to reach the floor. At which speed does it hit the floor SIDEWAYS?', options: ['2 m/s', '0', '4 m/s', '6 m/s'], answer: 0, why: ['Nothing changes the sideways part.', 'Then something would have to brake it.', 'That is the downward part.', 'You can’t simply add the two parts.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Motion', sources: [], note: 'Where, how fast, how it changes.' },
    { id: 1, parent: 0, label: 'Vectors', sources: [], note: 'x: cos θ. y: sin θ.' },
    { id: 2, parent: 0, label: 'Velocity', sources: [], note: 'Displacement per time.' },
    { id: 3, parent: 0, label: 'Acceleration', sources: [], note: 'Change of v, also in direction.' },
    { id: 4, parent: 3, label: 'Four equations', sources: [], note: 'Choose the one without the unmentioned.' },
    { id: 5, parent: 0, label: 'Graphs', sources: [], note: 'Slope down the list, area up.' },
    { id: 6, parent: 3, label: 'Free fall', sources: [], note: 'g down, at the top as well.' },
    { id: 7, parent: 6, label: 'Projectiles', sources: [], note: 'vₓ stays. Vertical tells the time.' },
  ],
  connections: [
    { code: '4A.2', label: 'Force', why: 'What makes things accelerate.' },
    { code: '4A.5', label: 'Energy', why: 'Falling speed without any time.' },
    { code: '4C.1', label: 'Electrostatics', why: 'A charge in an even field moves like a thrown ball.' },
    { code: '4C.3', label: 'Magnetism', why: 'Only the direction changes.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 4A.', 'Scope and key rules follow a point list made from your books: Princeton Physics and Math pp. 46–77, McGraw-Hill Chemical and Physical Foundations pp. 14–17, Examkrackers Physics and your Mechanics and Energy question set. The finished lessons were compared with them, and every answer key was worked by hand.', 'The Mars probe, the feather on the Moon and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS, except where one is marked as a classic. The passage data are made up for practice. Lessons and questions use g = 10 m/s². The numbers are checked by automated tests.'],
}
