import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { DiveLab, FloatLab, HoseLab, LiftLab, MeniscusLab, MeterTable, PipeLab, PitotLab, ReynoldsLab, TankLab, VenturiLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 4B.1 Fluids: four lessons, in teaching order. */
export const fluids: LearnSubtopic = {
  code: '4B.1',
  hook: 'Why does steel float, why does a hose shoot farther when you pinch it, and why does half a radius leave you with a sixteenth?',
  passages: [
    {
      id: 'meter',
      title: 'A flow meter',
      text: ['An engineer measures water in a level pipe with a narrow throat. Three gauges show the pressure before, in and after the throat (Table 1).'],
      figure: () => h(MeterTable),
    },
  ],
  lessons: [
    {
      id: '4B.1-1',
      title: 'Under pressure',
      emoji: '🤿',
      blurb: 'Density, depth and Pascal’s trick.',
      covers: [0, 2, 3, 4],
      slides: [
        { kind: 'story', title: 'Ears in the pool', emoji: '🏊', text: ['You dive to the bottom of the pool, and your **ears** press. Turn your head left, right, up: it makes no difference. It pushes from **all sides** equally.', 'And whether it’s a narrow pool or the open sea: at 3 meters, your ears feel the same. Only **depth** counts. Why?'] },
        { kind: 'teach', title: 'Density', text: ['**Density** ρ = mass / volume. Water: **1,000 kg/m³ = 1 g/cm³ = 1 kg/L**.', '**Specific gravity** = density / density of water. No unit. Blood: about 1.06.', 'So one liter of oil with 0.9 weighs 0.9 kg, that is 9 N.', 'A **fluid** is anything that flows: liquids **and** gases.'], remember: 'Learn one number: water, 1,000 kg/m³.' },
        { kind: 'teach', title: 'Why depth presses', text: ['**Pressure** P = force / area. Unit **pascal** = N/m². It has no direction.', 'At depth h the water **above** you rests on you. Its weight per area is **ρgh**.', '**Gauge pressure** = ρgh (only the fluid).', '**Total (absolute) pressure** = P₀ + ρgh. P₀ is usually air: **1 atm ≈ 100,000 Pa**.', 'The shape of the container **doesn’t matter**.'], remember: '10 m of water: 1 atm more.' },
        { kind: 'explore', title: 'Go down', text: 'What doubles when you double the depth?', visual: () => h(DiveLab), lab: { id: 'pressure-buoyancy', label: 'Pressure and buoyancy lab' } },
        { kind: 'check', question: { id: '4B.1-1a', prompt: 'You go from 10 m to 20 m deep. The TOTAL pressure becomes', options: ['1.5 times as large (2 to 3 atm)', 'twice as large', 'the same', '10 times as large'], answer: 0, why: ['Only the water part doubles, the air stays.', 'That is true only of gauge pressure.', 'You have more water above you.', 'It goes with 1 + h/10.'] } },
        { kind: 'story', title: 'The dentist’s chair', emoji: '🦷', text: ['The assistant steps lightly on a pedal, and you go up, chair and all.', 'The trick: a liquid can hardly be compressed. Push somewhere, and the pressure rises **everywhere** by the same amount. That’s **Pascal’s law**.'] },
        { kind: 'explore', title: 'Lift with a finger', text: 'Make the big piston bigger.', visual: () => h(LiftLab) },
        { kind: 'mnemonic', title: 'Depth', phrase: 'Pressure = Row, Gee, Aitch', parts: [{ cue: 'Row (ρ)', means: 'Density of the FLUID' }, { cue: 'Gee (g)', means: '10 m/s²' }, { cue: 'Aitch (h)', means: 'Depth below the surface, not height above the floor' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4B.1-1b', prompt: 'Water stands 2 m deep. What is the gauge pressure 0.7 m ABOVE the floor?', options: ['13,000 Pa', '7,000 Pa', '20,000 Pa', '113,000 Pa'], answer: 0, why: ['The depth is 1.3 m.', '0.7 is the height above the floor, not the depth.', 'That is at the floor.', 'That is total, with air.'] } },
      ],
    },
    {
      id: '4B.1-2',
      title: 'Float or sink',
      emoji: '🚢',
      blurb: 'Archimedes, ships, ice and apparent weight.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'Eureka', emoji: '🛁', text: ['The king had a suspicion: was his crown really pure gold? **Archimedes** was to find out without scratching it.', 'As the story goes, he stepped into the bath, water spilled over, and he understood: the displaced water tells you the **volume**. Weight and volume give density, and density gives away a cheat.'] },
        { kind: 'teach', title: 'Where buoyancy comes from', text: ['The **bottom** of an object lies deeper than its **top**. So pressure pushes harder from below. The difference is **buoyancy**, upward.', '**Archimedes:** buoyancy = **weight of the displaced fluid**', 'F = **ρ(fluid) · V(under) · g**', 'Note: density of the **fluid**, volume **under** the surface.', 'Fully under, it doesn’t matter how deep you are.'], remember: 'Fluid density, volume under.' },
        { kind: 'explore', title: 'The float tank', text: 'Change the block and the fluid. Compare the two arrows.', visual: () => h(FloatLab), lab: { id: 'pressure-buoyancy', label: 'Pressure and buoyancy lab' } },
        { kind: 'teach', title: 'Three cases', text: ['**Floats:** buoyancy **= weight**. Share under = **ρ(object) / ρ(fluid)**. Ice in water: 92% under.', '**Hovers:** equal densities. If you give it a push, it just goes on (almost no net force).', '**Sinks:** weight > buoyancy. A scale shows the **apparent weight** = weight − buoyancy.', '**Steel ships** float because most of the hull is **air**. The average counts.'], remember: 'Floating means equal. Always.' },
        { kind: 'check', question: { id: '4B.1-2a', prompt: 'Two balls float: one with 20% under, one with 80%. Both have the same MASS. Which has more buoyancy?', options: ['Both the same', 'The one with 80%', 'The one with 20%', 'It depends on the color'], answer: 0, why: ['Both float: buoyancy = weight, and that’s equal. (31% get this kind right.)', 'It is smaller, so the same water is 80% of it.', 'It has the same weight.', 'No.'] } },
        { kind: 'bubbles', title: 'What counts?', rounds: [{ target: 'A stone lies fully under water. What changes its BUOYANCY?', hits: ['A denser fluid', 'A bigger stone', 'Stronger gravity'], misses: ['Going deeper', 'A heavier stone, same size', 'A wider pool'], lesson: 'F = ρ(fluid) · V · g. The mass of the stone and the depth aren’t in it.' }] },
        { kind: 'mnemonic', title: 'Archimedes', phrase: 'You get back the weight of what you push away', parts: [{ cue: 'push away', means: 'Displaced volume of fluid' }, { cue: 'get back', means: 'Buoyant force upward' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4B.1-2b', prompt: 'A bone feels 4 N of buoyancy fully under in alcohol (0.8). How much in water?', options: ['5 N', '3.2 N', '4 N', '8 N'], answer: 0, why: ['4 / 0.8. Same volume, denser fluid.', 'It rises, because water is denser.', 'The fluid counts.', 'Not twice as dense.'] } },
      ],
    },
    {
      id: '4B.1-3',
      title: 'Flow, rush, whirl',
      emoji: '🚿',
      blurb: 'Continuity, Poiseuille, and when it gets turbulent.',
      covers: [5, 6, 7],
      slides: [
        { kind: 'story', title: 'The thumb on the hose', emoji: '🌻', text: ['The far flowers stay dry. You hold your **thumb** over the end of the hose, and the water shoots to the back.', 'You added no pump. But the same water now has to get through a **smaller hole**.'] },
        { kind: 'explore', title: 'Continuity', text: 'Change the width on the right and watch the dots.', visual: () => h(HoseLab), lab: { id: 'fluid-dynamics', label: 'Fluid dynamics lab' } },
        { kind: 'teach', title: 'What goes in comes out', text: ['**Flow rate** Q = volume per second = **A · v**.', 'A liquid can’t be squeezed, so Q is **the same everywhere** in the pipe:', '**A₁v₁ = A₂v₂**', 'Area = πr². Half the **diameter** → a quarter of the area → **4 × the speed**.', 'If a pipe splits into many, add up **all** the areas.'], remember: 'Narrow: fast. Wide: slow.' },
        { kind: 'story', title: 'Honey through a straw', emoji: '🍯', text: ['Water through a straw: easy. Honey: hopeless. The layers of honey cling to each other and to the wall. That inner friction is **viscosity (η)**.', 'And with a really **thin** straw even water gets hard. How much harder?'] },
        { kind: 'explore', title: 'The power of four', text: 'Same pressure drop, different radius.', visual: () => h(PipeLab) },
        { kind: 'teach', title: 'Poiseuille', text: ['**Q = π · ΔP · r⁴ / (8 · η · L)**', 'More pressure, more flow. Longer or thicker fluid, less flow. And radius to the **fourth**.', 'Holds for smooth flow in a stiff tube.', '**Two questions, two rules:**', '• “How **fast** in the narrow part, flow being given?” → **continuity**: faster.', '• “How **much** gets through, pressure being given?” → **Poiseuille**: less.'], remember: 'Is Q fixed, or is ΔP fixed? Ask that first.' },
        { kind: 'check', question: { id: '4B.1-3a', prompt: 'An artery narrows by 50% in radius along its length, pressure drop unchanged. Flow becomes', options: ['1/16', '1/4', '4 times as large', '1/2'], answer: 0, why: ['(½)⁴.', 'That is the area.', 'That is the speed if the flow were fixed.', 'It isn’t linear.'] } },
        { kind: 'explore', title: 'Smooth or wild?', text: 'Raise the speed until the lines break.', visual: () => h(ReynoldsLab) },
        { kind: 'teach', title: 'Laminar and turbulent', text: ['**Laminar:** smooth layers, fastest in the middle, zero at the wall.', '**Turbulent:** whirls. Costs extra energy and makes **noise**.', '**Reynolds number** Re = ρvD / η, no unit. Below about 2,000 smooth, above about 4,000 turbulent.', 'So **fast, wide, dense, thin** (low viscosity) favors whirls.', 'When taking your blood pressure, one listens for exactly these whirls.'], remember: 'Turbulence can be heard.' },
        { kind: 'match', title: 'Which rule?', intro: 'Match situation and rule.', pairs: [['Speed in a narrower pipe', 'Continuity'], ['Flow through a thinner needle', 'Poiseuille'], ['Will it whirl?', 'Reynolds number'], ['Pressure at a given depth', 'ρgh']] },
        { kind: 'check', question: { id: '4B.1-3b', prompt: 'Water flows at 4 m/s through 6 m² and then through 2 m². How fast is it there?', options: ['12 m/s', '1.3 m/s', '8 m/s', '36 m/s'], answer: 0, why: ['24 m³/s through 2 m².', 'Upside down.', 'It doesn’t go by the difference.', 'Areas are given, don’t square again.'] } },
      ],
    },
    {
      id: '4B.1-4',
      title: 'Speed costs pressure',
      emoji: '🪂',
      blurb: 'Bernoulli, Venturi, pitot and the skin of water.',
      covers: [8, 9, 10],
      slides: [
        { kind: 'story', title: 'The shower curtain', emoji: '🚿', text: ['You turn on the shower and the curtain sneaks up and **sticks to your leg**.', 'Moving air plays a part, along with whirls and warmth. A cleaner example: blow **between** two sheets of paper hanging side by side. They don’t fly apart, they come **together**.'] },
        { kind: 'teach', title: 'Energy per liter', text: ['**Bernoulli** is energy conservation (**4A**), per volume:', '**P + ½ρv² + ρgh = the same everywhere**', '• **P:** energy from being pushed', '• **½ρv²:** energy from motion', '• **ρgh:** energy from height', 'Applies to an **ideal** fluid: no friction, not compressible, smooth and steady.'], remember: 'Three pots, one sum.' },
        { kind: 'explore', title: 'The Venturi pipe', text: 'The columns show the pressure. Where is it lowest?', visual: () => h(VenturiLab), lab: { id: 'fluid-dynamics', label: 'Fluid dynamics lab' } },
        { kind: 'teach', title: 'Venturi effect', text: ['Narrow → fast (**continuity**) → low pressure (**Bernoulli**).', 'Many people guess the opposite, because it’s “tight”. But the fluid must be **sped up**, so there has to be more pressure behind than ahead.', 'Used in **oxygen masks** that draw in air, in sprayers and in lab pumps.'], remember: 'Narrow, fast, low pressure.' },
        { kind: 'check', question: { id: '4B.1-4a', prompt: 'Water goes from 1 m/s to 3 m/s in a level pipe. The pressure falls by', options: ['4,000 Pa', '1,000 Pa', '2,000 Pa', '8,000 Pa'], answer: 0, why: ['½ × 1,000 × (9 − 1).', 'Square first, then subtract.', '(3 − 1)² is wrong: 9 − 1, not 4.', 'The ½ is missing.'] } },
        { kind: 'explore', title: 'The leaking barrel', text: 'Where would you drill the hole for the fastest jet?', visual: () => h(TankLab) },
        { kind: 'explore', title: 'The pitot tube', text: 'One opening looks up, the other faces the flow.', visual: () => h(PitotLab) },
        { kind: 'story', title: 'The skin of water', emoji: '🦟', text: ['Fill a glass to the rim and drop in coins, one by one. The water **bulges** above the edge and doesn’t spill.', 'Inside, each molecule is pulled from all sides. At the **surface** no one pulls from above, so the surface draws itself together like a skin: **surface tension**.'] },
        { kind: 'explore', title: 'Climb or duck', text: 'Three liquids in a thin glass tube.', visual: () => h(MeniscusLab) },
        { kind: 'teach', title: 'Surface tension', text: ['**Force per length** (N/m). It comes from **cohesion**: molecules hold on to their own kind. Water has a lot, thanks to H-bonds (**5B**).', '**Adhesion:** hold on to something else, such as glass.', 'Small drops become **balls**: least surface for the volume.', '**Surfactant** lowers it. In your lungs it keeps the small **alveoli** from collapsing. Very premature babies have too little (**3B**).'], remember: 'Cohesion: among ourselves. Adhesion: to others.' },
        { kind: 'mnemonic', title: 'Venturi', phrase: 'When speed is HIGH, pressure says BYE', parts: [{ cue: 'HIGH', means: 'Narrow part, fast flow' }, { cue: 'BYE', means: 'Low pressure there' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4B.1-4b', prompt: 'In a pitot tube the height difference rises to 4 times. The speed is now', options: ['twice as large', '4 times as large', '16 times as large', 'the same'], answer: 0, why: ['h goes with v².', 'Then h would be 16 times.', 'Upside down: v = √(2gh).', 'Then h would stay.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Fluids', sources: [], note: 'At rest: depth. In motion: energy.' },
    { id: 1, parent: 0, label: 'Pressure', sources: [], note: 'P₀ + ρgh. Pascal: same everywhere.' },
    { id: 2, parent: 0, label: 'Buoyancy', sources: [], note: 'ρ(fluid)·V(under)·g. Floating: = weight.' },
    { id: 3, parent: 0, label: 'Continuity', sources: [], note: 'A·v fixed. Narrow is fast.' },
    { id: 4, parent: 0, label: 'Poiseuille', sources: [], note: 'ΔP fixed: flow with r⁴.' },
    { id: 5, parent: 4, label: 'Turbulence', sources: [], note: 'High Re: fast, wide, dense, thin.' },
    { id: 6, parent: 0, label: 'Bernoulli', sources: [], note: 'Fast: low pressure. Venturi, pitot.' },
    { id: 7, parent: 0, label: 'Surface tension', sources: [], note: 'Cohesion. Surfactant lowers it.' },
  ],
  connections: [
    { code: '4B.2', label: 'Circulatory system', why: 'The same rules in your vessels.' },
    { code: '4A.5', label: 'Energy', why: 'Bernoulli is energy per volume.' },
    { code: '3B.1', label: 'Respiratory system', why: 'Surfactant in the alveoli.' },
    { code: '4B.3', label: 'Gas phase', why: 'Air shrinks under pressure.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 4B.', 'Scope, key rules and several numbers follow a point list made from your McGraw-Hill Chemical and Physical Foundations pp. 35–44, Princeton Physics (fluids at rest) and your fluids question set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Work on the hydraulic lift, surfactant, oxygen masks, limits of Reynolds numbers and the everyday stories are general reference knowledge. The story of Archimedes and the crown is a legend.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. g is rounded to 10 m/s². Measured passage values are made up for practice.'],
}
