import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BarometerLab, BendsSteps, BoyleLab, HeatLab, MixLab, PistonLab, RaceLab, RealLab, SpeedLab, StickySteps, TankTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 4B.3 Gas phase: four lessons, in teaching order. */
export const gases: LearnSubtopic = {
  code: '4B.3',
  hook: 'The air in your room is a crowd running at 500 meters per second. You only feel it as pressure.',
  passages: [
    {
      id: 'tank',
      title: 'A tank for 30 meters',
      text: ['A diver fills a tank with a gas mix richer in oxygen than air (Table 1). At depth, a valve delivers the gas at the pressure of the surrounding water. Treat the mix as an ideal gas.'],
      figure: () => h(TankTable),
    },
  ],
  lessons: [
    {
      id: '4B.3-1',
      title: 'Hot, cold and the sea of air',
      emoji: '🌡️',
      blurb: 'Kelvin, pressure units and the barometer.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'The coldest cold', emoji: '🥶', text: ['Put a closed balloon in the freezer: it shrinks. Colder, smaller. If you draw this as a line and extend it, it hits **zero volume** at **−273 °C**, for **every** gas.', 'Less than nothing isn’t possible. So there’s a **coldest** temperature. That’s where the **kelvin** scale starts.'] },
        { kind: 'teach', title: 'Kelvin', text: ['**K = °C + 273.** Room: about 300 K. Body: 310 K.', '**Always** compute gases in kelvin. 20 °C is **not** twice as hot as 10 °C: 293 against 283 K.', 'A **difference** is the same in both: 1 K = 1 °C.', 'The kelvin is the SI unit. We say “300 kelvin”, without “degrees”.'], remember: 'First kelvin, then calculate.' },
        { kind: 'check', question: { id: '4B.3-1a', prompt: 'A gas goes from 27 °C to 54 °C at fixed volume. Its pressure rises by about', options: ['9%', '100%', '27%', '50%'], answer: 0, why: ['300 to 327 K.', 'That would be if °C counted.', 'That is the number of degrees.', 'No.'] } },
        { kind: 'story', title: 'You live at the bottom of a sea', emoji: '🌊', text: ['Above you is a sea of **air**, some 100 kilometers high. On every square centimeter rests about **1 kilogram**.', 'You don’t notice, because it pushes from all sides, from inside too. In 1643 **Torricelli** turned over a tube full of mercury and could **see** the weight of the air for the first time.'] },
        { kind: 'explore', title: 'The barometer', text: 'Change the air pressure. Then swap mercury for water.', visual: () => h(BarometerLab) },
        { kind: 'teach', title: 'Units of pressure', text: ['**1 atm = 760 mm Hg = 760 torr = 101.3 kPa** ≈ 10⁵ Pa', 'In the barometer: air pressure = **ρgh** of the column (**4B.1**).', 'What pressure **is** in a gas: countless **hits** on the wall, per area.'], remember: '760 and 101: learn these two.' },
        { kind: 'mnemonic', title: 'To kelvin', phrase: 'Kelvin is Colder by a mile: add 273 with style', parts: [{ cue: 'add 273', means: 'K = °C + 273' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4B.3-1b', prompt: 'A barometer tube is replaced by one twice as WIDE. The column of mercury is', options: ['equally high', 'half as high', 'twice as high', 'a quarter as high'], answer: 0, why: ['P = ρgh knows no width.', 'More mercury, but on more area.', 'No.', 'Width doesn’t count.'] } },
      ],
    },
    {
      id: '4B.3-2',
      title: 'One law for all',
      emoji: '🎈',
      blurb: 'Boyle, Charles, Avogadro and PV = nRT.',
      covers: [2, 3, 4, 5, 6, 7, 8],
      slides: [
        { kind: 'story', title: 'The chip bag in the plane', emoji: '🥔', text: ['High up, the chip bag is **round as a ball**. Nobody blew into it. The air **outside** just presses less.', 'In the car in summer the ball gets hard. In winter the tires go soft. Four quantities play together: **pressure, volume, temperature, amount**.'] },
        { kind: 'explore', title: 'The box with a piston', text: 'Warm it, add gas, lock the piston. What rises when?', visual: () => h(PistonLab), lab: { id: 'gas-laws', label: 'Gas laws lab' } },
        { kind: 'teach', title: 'Three old laws', text: ['**Boyle** (T, n fixed): **P · V** stays. Squeeze it, pressure rises.', '**Charles** (P, n fixed): **V / T** stays. Warm it, it grows.', '**Avogadro** (P, T fixed): **V / n** stays. More particles, more room. No matter **which** gas.', '(And with V fixed, **P / T** stays: Gay-Lussac.)'], remember: 'What’s fixed? Cross it out. The rest is the law.' },
        { kind: 'explore', title: 'Boyle’s curve', text: 'Push the volume together.', visual: () => h(BoyleLab) },
        { kind: 'check', question: { id: '4B.3-2a', prompt: 'You breathe in: your chest gets bigger. The pressure in your lungs', options: ['falls slightly, so air flows in', 'rises, so air flows in', 'stays, muscles suck the air', 'falls to zero'], answer: 0, why: ['Boyle: more volume, less pressure.', 'Then air would flow out.', 'Without a difference nothing flows.', 'Only by a few mm Hg.'] } },
        { kind: 'teach', title: 'The ideal gas law', text: ['**PV = nRT**', 'R = **0.0821** L·atm/(mol·K) = **8.31** J/(mol·K). Units decide which one.', '**Ideal** means: particles are **points**, they **don’t attract** each other and bounce **without loss**.', '**22.4 L per mole**, but only at **0 °C and 1 atm** (STP).', 'Handy: density = **PM / RT**. Two states: **P₁V₁/T₁ = P₂V₂/T₂**.'], remember: '22.4 only at 0 °C and 1 atm.' },
        { kind: 'match', title: 'Whose law?', intro: 'Match situation and law.', pairs: [['Syringe held shut, pushed in', 'Boyle'], ['Balloon in the freezer', 'Charles'], ['Blowing up a balloon', 'Avogadro'], ['Closed spray can in the fire', 'Gay-Lussac']] },
        { kind: 'mnemonic', title: 'Who holds what?', phrase: 'Boyle’s Pressure Valve, Charles’ Volcano Temperature, Avogadro’s Village Number', parts: [{ cue: 'Pressure Valve', means: 'P and V, opposite' }, { cue: 'Volcano Temperature', means: 'V with T' }, { cue: 'Village Number', means: 'V with n' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4B.3-2b', prompt: 'How many liters do 0.5 mol of O₂ take up at 0 °C and 1 atm?', options: ['11.2 L', '22.4 L', '44.8 L', '16 L'], answer: 0, why: ['Half of 22.4.', 'That is a whole mole.', 'That is two moles.', 'Those are the grams.'] } },
      ],
    },
    {
      id: '4B.3-3',
      title: 'The running crowd',
      emoji: '🏃',
      blurb: 'Kinetic theory, speeds, Boltzmann and heat.',
      covers: [9, 10, 11],
      slides: [
        { kind: 'story', title: 'Perfume in the hallway', emoji: '💨', text: ['Someone opens a bottle of perfume. The molecules run at **hundreds of meters per second**, and yet it takes minutes until you smell it at the other end. Why?', 'They **collide** billions of times per second and zigzag. The crowd is fast, but getting ahead is slow.'] },
        { kind: 'teach', title: 'Kinetic theory', text: ['Assumptions: tiny particles, lots of empty space, no attraction, **elastic** collisions, random motion.', 'Result: **average kinetic energy = 3/2 · k · T**', 'It depends **only on T**. At the same temperature **every** gas has the same.', '**k** (Boltzmann) = R per particle = R / Nₐ = 1.38 × 10⁻²³ J/K. So **PV = NkT** with N particles.', 'Speed: v(rms) = **√(3RT / M)**, M in **kg**/mol.'], remember: 'Same T, same energy. Light ones are faster.' },
        { kind: 'explore', title: 'Not all equally fast', text: 'Heat the gas and watch the curve.', visual: () => h(SpeedLab) },
        { kind: 'check', question: { id: '4B.3-3a', prompt: 'What is the average kinetic energy of a gas particle at 200 K?', options: ['4.1 × 10⁻²¹ J', '2.8 × 10⁻²¹ J', '1.4 × 10⁻²¹ J', '2.5 × 10³ J'], answer: 0, why: ['1.5 × 1.38 × 10⁻²³ × 200.', 'The 3/2 was forgotten. In the question set 72% missed one like this.', 'That is half of kT.', 'That is per mole.'] } },
        { kind: 'explore', title: 'The leak race', text: 'Three gases escape through a tiny hole.', visual: () => h(RaceLab) },
        { kind: 'teach', title: 'Graham’s law', text: ['Equal energy: ½m₁v₁² = ½m₂v₂². So:', '**rate₁ / rate₂ = √(M₂ / M₁)**', '**Effusion:** through a tiny hole. **Diffusion:** spreading in space.', '4 times heavier, **half** as fast. A helium balloon goes limp overnight, one with air doesn’t.'], remember: 'Heavy is slow, but only with the root.' },
        { kind: 'explore', title: 'Where does the heat go?', text: '100 joules, once with a locked piston, once with a free one.', visual: () => h(HeatLab) },
        { kind: 'teach', title: 'Cv and Cp', text: ['**Cv:** heat per mole and kelvin at constant **volume**. All of it becomes inner energy.', '**Cp:** at constant **pressure**. Part becomes **work** (P · ΔV).', 'So **Cp > Cv**, for ideal gases by exactly **R**.', 'Single atoms: Cv = 3/2 R. Molecules can also rotate, so they take up more.'], remember: 'Cp Pays for Pushing.' },
        { kind: 'mnemonic', title: 'Who’s ahead?', phrase: 'Everyone gets the same ticket money, the light ones run farther', parts: [{ cue: 'same ticket money', means: 'Same average energy at the same T' }, { cue: 'light ones', means: 'Greater speed with small M' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4B.3-3b', prompt: 'You double the absolute temperature. What happens to kinetic energy and speed (rms)?', options: ['Energy × 2, speed × 1.4', 'Both × 2', 'Energy × 4, speed × 2', 'Energy × 1.4, speed × 2'], answer: 0, why: ['Speed goes with √T.', 'Speed doesn’t.', 'That would be with four times T.', 'Swapped.'] } },
      ],
    },
    {
      id: '4B.3-4',
      title: 'Mixed and real',
      emoji: '🤿',
      blurb: 'Dalton, diving, and when gases aren’t ideal.',
      covers: [12, 13, 14, 15, 16],
      slides: [
        { kind: 'story', title: 'Why you gasp on Everest', emoji: '🏔️', text: ['On the summit the air has **21% oxygen**, just like at the beach. And yet you can hardly put one foot in front of the other.', 'It isn’t the **share** that counts, but the **pressure** of the oxygen. Up there total pressure is only a third, so oxygen has only a third too.'] },
        { kind: 'explore', title: 'Mix your air', text: 'What is each gas’s share of the pressure?', visual: () => h(MixLab) },
        { kind: 'teach', title: 'Dalton', text: ['**Total pressure = sum** of the partial pressures.', '**P(A) = X(A) · P(total)**, X = mole fraction = moles of A / all moles.', 'Each gas behaves as if it were alone. Mass and kind don’t matter.', 'For gases, percent by **volume** = percent by **moles**. Not by mass!'], remember: 'Share of moles = share of pressure.' },
        { kind: 'animate', title: 'Henry and the diver', visual: BendsSteps, steps: ['**Henry’s law:** dissolved gas goes with its **partial pressure**.', 'At 30 m it’s 4 atm. Four times as much N₂ goes into the blood.', 'Up slowly: the gas gets out through the lungs.', 'Up too fast: it bubbles in blood and joints. **The bends.**'] },
        { kind: 'check', question: { id: '4B.3-4a', prompt: 'A vessel holds 28 g of N₂ and 4 g of He at 2 atm in all. Partial pressure of He?', options: ['1 atm', '0.25 atm', '0.125 atm', '1.75 atm'], answer: 0, why: ['1 mol each: X = ½.', 'That goes by grams.', 'That is the mass fraction.', 'That is N₂ by grams.'] } },
        { kind: 'story', title: 'When the crowd gets tight', emoji: '🚇', text: ['In an empty station everyone runs past each other: **ideal**.', 'At rush hour two things change. People **take up room**. And friends **hold on** to each other. That’s exactly what happens to a gas when it is **squeezed** or **cooled**.'] },
        { kind: 'animate', title: 'Two corrections', visual: StickySteps, steps: ['Ideal: no size, no attraction.', '**a** for **attraction**: hits on the wall get softer, pressure is **less** than ideal.', '**b** for **bigness**: less free room, volume is **more** than ideal.', '**(P + a·n²/V²)(V − n·b) = nRT**'] },
        { kind: 'explore', title: 'Which one wins?', text: 'The line at 1 is ideal. Look below and above.', visual: () => h(RealLab), lab: { id: 'gas-laws', label: 'Gas laws lab' } },
        { kind: 'teach', title: 'Real gases, in short', text: ['Strays at **high pressure** and **low temperature**.', '**Middling pressure:** attraction wins, volume **smaller**.', '**Very high pressure:** size wins, volume **larger**.', '**Large a:** sticky (H₂O, NH₃). **Large b:** big molecules.', 'Closest to ideal: **He**.'], remember: 'a = attraction, b = bigness.' },
        { kind: 'bubbles', title: 'Ideal or not?', rounds: [{ target: 'Tap everything that makes a gas LESS ideal', hits: ['Very high pressure', 'Very low temperature', 'Strong H-bonds'], misses: ['Low pressure', 'High temperature', 'Helium'], lesson: 'Close together and slow: then size and attraction count.' }] },
        { kind: 'mnemonic', title: 'When is a gas ideal?', phrase: 'Gases, like vacationers, are ideal when it’s warm and not crowded', parts: [{ cue: 'warm', means: 'High temperature' }, { cue: 'not crowded', means: 'Low pressure' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4B.3-4b', prompt: 'Which gas has the largest a?', options: ['H₂O', 'He', 'Ne', 'H₂'], answer: 0, why: ['H-bonds make it sticky.', 'Hardly any attraction.', 'Hardly any attraction.', 'Little attraction.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Gases', sources: [], note: 'PV = nRT, in kelvin.' },
    { id: 1, parent: 0, label: 'T and P', sources: [], note: '°C + 273. 760 mm Hg = 1 atm.' },
    { id: 2, parent: 0, label: 'Laws', sources: [], note: 'Boyle PV, Charles V/T, Avogadro V/n.' },
    { id: 3, parent: 0, label: 'Kinetic theory', sources: [], note: '3/2 kT. Light is fast.' },
    { id: 4, parent: 3, label: 'Heat', sources: [], note: 'Cp = Cv + R.' },
    { id: 5, parent: 0, label: 'Mixtures', sources: [], note: 'Dalton: X · P. Henry dissolves.' },
    { id: 6, parent: 0, label: 'Real gases', sources: [], note: 'a attraction, b bigness.' },
  ],
  connections: [
    { code: '4B.1', label: 'Fluids', why: 'The barometer is ρgh.' },
    { code: '3B.1', label: 'Respiratory system', why: 'Breathing with Boyle, Dalton and Henry.' },
    { code: '5E.3', label: 'Thermochemistry', why: 'Work and heat of gases.' },
    { code: '5B.2', label: 'Liquid phase and forces', why: 'What a stands for.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 4B.', 'Scope, key rules and several numbers follow a point list made from your McGraw-Hill Chemical and Physical Foundations pp. 46–52, Princeton Physics, McGraw-Hill General Chemistry (questions 183–217) and your gas and fluids question sets. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Cp − Cv = R, van der Waals constants, the distribution of speeds, oxygen limits for divers, Everest and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
