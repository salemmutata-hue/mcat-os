import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AcidLab, CommonLab, ComplexLab, ComplexSteps, KspLab, PowderTable, SaturateSteps, SeparateLab, UnitsLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 5A.3 Solubility: four lessons, in teaching order. */
export const solubilityTopic: LearnSubtopic = {
  code: '5A.3',
  hook: 'Kidney stones, limescale and stalactites all follow one rule: too many ions, and something falls out.',
  passages: [
    {
      id: 'powders',
      title: 'Three white powders',
      text: ['Three jars have lost their labels. Each holds a white salt that hardly dissolves: X, Y or Z. One is a chloride, one a fluoride, one a hydroxide.', 'A technician stirs each with four liquids and measures how much goes into solution (Table 1). In the second liquid a strong buffer holds the pH at 3.'],
      figure: () => h(PowderTable),
    },
  ],
  lessons: [
    {
      id: '5A.3-1',
      title: 'How much is in it?',
      emoji: '🧂',
      blurb: 'Molarity, molality, percent, ppm.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Soup for four', emoji: '🍲', text: ['Too salty? You add water. The **amount** of salt stays the same, but the soup tastes milder. Your tongue doesn’t measure salt, it measures **concentration**.', 'For the same thing a doctor says “0.9 percent”, a chemist “0.154 molar” and the water company “9,000 ppm”.'] },
        { kind: 'explore', title: 'One soup, five labels', text: 'Start with 9 g in 1 liter. Then change salt and volume.', visual: () => h(UnitsLab) },
        { kind: 'teach', title: 'The five labels', text: ['• **Molarity (M):** mol ÷ **L of solution**. For almost everything.', '• **Molality (m):** mol ÷ **kg of solvent**. For boiling and freezing points: it doesn’t change with temperature.', '• **Mole fraction (X):** mol ÷ all moles. For vapor pressure.', '• **Mass percent:** g per 100 g', '• **ppm:** mg per kg. In thin water solutions **1 ppm = 1 mg/L**. 1% = 10,000 ppm.', '**Normality (N):** molarity × number of H⁺ (or OH⁻, or electrons) per unit. 1 M H₂SO₄ is 2 N.'], remember: 'MoLarity: Liters. MoLALity: kiLo of solvent.' },
        { kind: 'teach', title: 'Diluting', text: ['The amount stays, the volume grows: **M₁V₁ = M₂V₂**', '**Example:** 50 mL of 6 M HCl to 300 mL: 6 × 50 ÷ 300 = **1 M**.', 'When you **mix two solutions**, both dilute each other. 100 mL + 100 mL: each concentration **halves**. This is the most common trap in Ksp questions.'], remember: 'Mix first, then think.' },
        { kind: 'check', question: { id: '5A.3-1a', prompt: 'You dissolve 1 mol of sugar in 1 liter of WATER. What is it exactly?', options: ['About 1 molal', 'Exactly 1 molar', '1 normal', '1%'], answer: 0, why: ['1 mol per kg of solvent. The solution takes up more than 1 L, so its molarity is a bit lower.', 'Then the finished SOLUTION would have to be 1 L.', 'Sugar has no H⁺ to give.', 'Sugar weighs 342 g per mol.'] } },
        { kind: 'match', title: 'Which unit?', intro: 'Match use and unit.', pairs: [['Freezing point of salt water', 'Molality'], ['Lead in drinking water', 'ppm'], ['Titration in the lab', 'Molarity'], ['Vapor pressure', 'Mole fraction']] },
        { kind: 'mnemonic', title: 'M or m', phrase: 'Big M needs the whole pot. Little m only the water', parts: [{ cue: 'M', means: 'Liters of the finished solution' }, { cue: 'm', means: 'Kilograms of solvent' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5A.3-1b', prompt: 'How many ppm is 0.05% (by mass)?', options: ['500', '50', '5', '5,000'], answer: 0, why: ['1% is 10,000 ppm.', 'A factor of ten too little.', 'A factor of 100 too little.', 'That is 0.5%.'] } },
      ],
    },
    {
      id: '5A.3-2',
      title: 'Full is full',
      emoji: '🫙',
      blurb: 'Saturation, Ksp and the race between Q and Ksp.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'The full bus', emoji: '🚌', text: ['Iced tea with sugar: one spoon, two, three… and suddenly it stays on the bottom. The tea is **full**.', 'It looks as if nothing happens any more. In truth, every second millions get off the bus and millions get on. Only the **number on board** stays the same.'] },
        { kind: 'animate', title: 'From empty to too full', visual: SaturateSteps, steps: ['**Unsaturated:** more would fit in.', '**Saturated:** ions leave the solid as fast as others return. An **equilibrium**.', 'Too many ions at once: a **precipitate** falls until it fits again. (Sometimes the start is missing and the solution stays **supersaturated** for a while.)'] },
        { kind: 'teach', title: 'Ksp', text: ['AgCl(s) ⇌ Ag⁺ + Cl⁻: **Ksp = [Ag⁺][Cl⁻]**', 'PbCl₂(s) ⇌ Pb²⁺ + 2 Cl⁻: **Ksp = [Pb²⁺][Cl⁻]²**', '• The **solid stays out**.', '• The numbers in front become **exponents**.', '• Ksp depends **only on temperature**.', '**Molar solubility x:** how many mol per liter dissolve. For MX: Ksp = **x²**. For MX₂: Ksp = x · (2x)² = **4x³**. The 2 counts **twice**: as a factor and as an exponent!'], remember: 'x², 4x³. For M₂X₃ it would be 108x⁵.' },
        { kind: 'explore', title: 'The Ksp trap', text: 'Which of the five dissolves worst? Is it the one with the smallest Ksp?', visual: () => h(KspLab) },
        { kind: 'check', question: { id: '5A.3-2a', prompt: 'BaSO₄ has Ksp about 1 × 10⁻¹⁰. How much Ba²⁺ is in a saturated solution?', options: ['1 × 10⁻⁵ M', '1 × 10⁻¹⁰ M', '5 × 10⁻¹¹ M', '1 × 10⁻²⁰ M'], answer: 0, why: ['The root. So little that patients can drink it for an X-ray.', 'That is Ksp.', 'Root, not half.', 'Root, not square.'] } },
        { kind: 'teach', title: 'Q against Ksp', text: ['**Q** is calculated like Ksp, but with the concentrations **you have right now**.', '• **Q < Ksp:** more can dissolve', '• **Q = Ksp:** exactly saturated', '• **Q > Ksp:** a solid falls out', '**Example:** 0.001 M Ag⁺ and 0.001 M Cl⁻ after mixing. Q = 10⁻⁶, Ksp = 1.8 × 10⁻¹⁰. Far too much: a white cloud of AgCl.'], remember: 'Q bigger: Quickly falls out.' },
        { kind: 'teach', title: 'Who dissolves at all?', text: ['**Always:** Na⁺, K⁺, NH₄⁺, **NO₃⁻**, acetate, ClO₄⁻', '**Mostly:** Cl⁻, Br⁻, I⁻ (**not with Ag⁺, Pb²⁺, Hg₂²⁺**); SO₄²⁻ (**not with Ba²⁺, Pb²⁺, Sr²⁺**, hardly with Ca²⁺)', '**Mostly not:** OH⁻, CO₃²⁻, PO₄³⁻, S²⁻ (except with group 1 and NH₄⁺; Ba(OH)₂ dissolves too)', '**Temperature:** most salts dissolve better in warm water. **Gases** worse: warm soda goes flat. More **pressure** keeps more gas in (**Henry’s law**).'], remember: 'Sodium, potassium, ammonium, nitrate: never a problem.' },
        { kind: 'mnemonic', title: 'The troublemakers', phrase: 'Silver, Lead and Mercury hate the halogens', parts: [{ cue: 'Silver, lead, mercury(I)', means: 'Solids with Cl⁻, Br⁻, I⁻' }, { cue: 'Barium, strontium, lead', means: 'Solids with sulfate' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5A.3-2b', prompt: 'You mix solutions of Na₂SO₄ and Ba(NO₃)₂. What falls out?', options: ['BaSO₄', 'NaNO₃', 'Both', 'Nothing'], answer: 0, why: ['One of the great exceptions among sulfates.', 'Sodium and nitrate always stay in.', 'NaNO₃ stays in.', 'Q is far above Ksp.'] } },
      ],
    },
    {
      id: '5A.3-3',
      title: 'One more of the same',
      emoji: '🧲',
      blurb: 'The common ion, and how to sort metals with it.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'The party with ten Bens', emoji: '🎉', text: ['Ag⁺ and Cl⁻ are at a party and just drifted apart. Then a bus arrives with **thousands of Cl⁻**. Wherever Ag⁺ turns, there’s a Cl⁻ already holding out a hand.', 'It has no chance: soon it is sitting in the crystal again. That is the **common ion effect**.'] },
        { kind: 'explore', title: 'Push it back', text: 'Add the common ion bit by bit. How much less dissolves?', visual: () => h(CommonLab) },
        { kind: 'teach', title: 'The calculation gets easier', text: ['**PbCl₂ in 0.10 M NaCl**, Ksp 1.7 × 10⁻⁵:', '1. [Cl⁻] is already **0.10**. The little from PbCl₂ (2x) hardly counts.', '2. x · (0.10)² = 1.7 × 10⁻⁵', '3. x = **1.7 × 10⁻³ M**. In pure water it was 1.6 × 10⁻²: ten times more.', '**Ksp stayed the same. The solubility fell.** This difference is asked again and again.'], remember: 'Ksp is fixed, solubility is not.' },
        { kind: 'check', question: { id: '5A.3-3a', prompt: 'In which liquid does CaF₂ dissolve WORST?', options: ['0.1 M NaF', '0.1 M CaCl₂', 'Pure water', '0.1 M NaCl'], answer: 0, why: ['F⁻ counts squared in Ksp, so it pushes hardest.', 'A common ion too, but Ca²⁺ counts only once.', 'No common ion.', 'No common ion.'] } },
        { kind: 'explore', title: 'Separate silver from lead', text: 'Both are 0.010 M. Raise the chloride until silver is out, but lead isn’t.', visual: () => h(SeparateLab) },
        { kind: 'teach', title: 'Sorting in the lab', text: ['An unknown mixture of metals? Add an ion that makes a solid with **only one** of them, then **filter**. Then the next.', '• **Cl⁻** → AgCl, PbCl₂', '• **SO₄²⁻** → BaSO₄, PbSO₄', '• **OH⁻** → Fe(OH)₃, Cu(OH)₂', 'With one common ion for two metals, the salt that needs **less** of it falls out **first**. (Same pattern: the one with the smaller Ksp.)', 'Washing a precipitate? Not with pure water, but with a little of the common ion. So you lose less.'], remember: 'The least soluble goes first.' },
        { kind: 'match', title: 'What do you add?', intro: 'Remove only the first ion from the mixture.', pairs: [['Ag⁺ from Ag⁺ and Cu²⁺', 'NaCl'], ['Ba²⁺ from Ba²⁺ and Mg²⁺', 'Na₂SO₄'], ['Fe³⁺ from Fe³⁺ and Na⁺', 'NaOH'], ['CO₃²⁻ from CO₃²⁻ and Cl⁻', 'Acid']] },
        { kind: 'mnemonic', title: 'What changes?', phrase: 'The Common ion Crowds. The Constant stays Constant', parts: [{ cue: 'Crowds', means: 'Solubility falls' }, { cue: 'Constant', means: 'Ksp changes only with temperature' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5A.3-3b', prompt: 'AgCl (Ksp 10⁻¹⁰) and AgI (Ksp 10⁻¹⁶): you drip Ag⁺ into a mix with equal Cl⁻ and I⁻. What falls first?', options: ['AgI', 'AgCl', 'Both together', 'Neither'], answer: 0, why: ['It needs a million times less Ag⁺.', 'It needs more Ag⁺.', 'Their limits lie far apart.', 'At some point Q goes over Ksp.'] } },
      ],
    },
    {
      id: '5A.3-4',
      title: 'Steal an ion',
      emoji: '🕵️',
      blurb: 'Acid and ligands pull solids into solution.',
      covers: [3, 4, 5],
      slides: [
        { kind: 'story', title: 'Vinegar in the kettle', emoji: '🫖', text: ['White crust in the kettle: **limescale**, CaCO₃. Water alone does nothing. A splash of **vinegar**, and it fizzes and is gone.', 'The vinegar doesn’t attack the solid at all. It **steals** the carbonate from the solution. And the solid keeps sending more, until nothing is left of it.'] },
        { kind: 'explore', title: 'Turn the pH', text: 'Three salts. Which reacts most, which not at all?', visual: () => h(AcidLab) },
        { kind: 'teach', title: 'Whose anion is a base?', text: ['Acid helps whenever the **anion** can catch H⁺, so when it comes from a **weak acid** (or is OH⁻):', '• **yes:** OH⁻, CO₃²⁻, F⁻, S²⁻, PO₄³⁻, oxalate', '• **no:** Cl⁻, Br⁻, I⁻, NO₃⁻ (and as good as no for SO₄²⁻)', 'The teeth: enamel is a calcium phosphate with OH⁻. Acid from bacteria dissolves it below about pH 5.5. **Fluoride** replaces OH⁻, takes H⁺ less eagerly, and the tooth holds longer.', '**The other way:** weak **acids** dissolve better in **base**, because their salt is charged.'], remember: 'Basic anion? Then acid dissolves it.' },
        { kind: 'check', question: { id: '5A.3-4a', prompt: 'Which salt dissolves about the same at pH 2 and pH 7?', options: ['PbCl₂', 'Mg(OH)₂', 'CaCO₃', 'Ca₃(PO₄)₂'], answer: 0, why: ['Cl⁻ comes from a strong acid.', 'H⁺ takes the OH⁻ away.', 'It fizzes.', 'Phosphate catches H⁺.'] } },
        { kind: 'animate', title: 'The metal in a cage', visual: ComplexSteps, steps: ['Above solid AgCl swims hardly any Ag⁺.', 'Ammonia comes. Its N has a free electron pair, and **two** of them grab one Ag⁺: **Ag(NH₃)₂⁺**, a **complex ion**.', 'Now free Ag⁺ is missing: Q < Ksp. More AgCl dissolves.', 'With enough ammonia, all of it is gone. **Ksp hasn’t changed.**'] },
        { kind: 'explore', title: 'How much does ammonia fetch?', text: 'Raise the ammonia. Compare with pure water.', visual: () => h(ComplexLab) },
        { kind: 'teach', title: 'Complex ions', text: ['**Metal ion:** Lewis **acid**. **Ligand:** Lewis **base** with a free pair: NH₃, H₂O, CN⁻, Cl⁻, OH⁻.', 'The balance has its own constant, **Kf** (formation), often huge: for Ag(NH₃)₂⁺ about 10⁷.', 'Added up: AgCl + 2 NH₃ ⇌ Ag(NH₃)₂⁺ + Cl⁻, with **K = Ksp × Kf**.', '**Chelators** grab with several arms at once. **EDTA** has six: it pulls Pb²⁺ out of a poisoned person’s blood, and Ca²⁺ out of a blood tube so that it doesn’t clot. **Heme** holds iron with four.'], remember: 'Add the reactions, multiply the K.' },
        { kind: 'bubbles', title: 'Pop what helps', rounds: [{ target: 'Dissolves MORE Mg(OH)₂', hits: ['HCl', 'Vinegar', 'EDTA', 'NH₄Cl'], misses: ['NaOH', 'MgCl₂', 'Ammonia'], lesson: 'Take away OH⁻ or Mg²⁺, and it dissolves. (NH₄⁺ is an acid and takes OH⁻.) Add one of them, and it falls out.' }] },
        { kind: 'mnemonic', title: 'Two thieves', phrase: 'Acid Abducts Anions, Ligands Lift metaLs', parts: [{ cue: 'Acid', means: 'Takes the basic anion' }, { cue: 'Ligand', means: 'Takes the metal ion' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5A.3-4b', prompt: 'A solid MgCO₃ doesn’t dissolve in water. What do you add so that BOTH its ions are taken away?', options: ['Acid and EDTA', 'NaOH and Na₂CO₃', 'MgCl₂ and water', 'Only NaCl'], answer: 0, why: ['H⁺ takes the carbonate, EDTA the Mg²⁺.', 'Both push the other way.', 'Mg²⁺ is a common ion.', 'It takes neither.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Solubility', sources: [], note: 'How much fits in.' },
    { id: 1, parent: 0, label: 'Units', sources: [], note: 'M, m, X, %, ppm.' },
    { id: 2, parent: 0, label: 'Ksp', sources: [], note: 'x² or 4x³. Solid stays out.' },
    { id: 3, parent: 2, label: 'Q or Ksp', sources: [], note: 'Q larger: a solid falls out.' },
    { id: 4, parent: 0, label: 'Less dissolves', sources: [], note: 'Common ion.' },
    { id: 5, parent: 4, label: 'Separate', sources: [], note: 'The least soluble goes first.' },
    { id: 6, parent: 0, label: 'More dissolves', sources: [], note: 'Someone steals an ion.' },
    { id: 7, parent: 6, label: 'Acid', sources: [], note: 'Takes basic anions.' },
    { id: 8, parent: 6, label: 'Ligand', sources: [], note: 'Takes the metal ion.' },
  ],
  connections: [
    { code: '5A.2', label: 'Ions in solutions', why: 'How dissolving works.' },
    { code: '5A.1', label: 'Acids and bases', why: 'Which anions are bases.' },
    { code: '5C.1', label: 'Separations', why: 'Sorting mixtures with charge.' },
    { code: '3B.10', label: 'Skeletal system', why: 'Bone is a poorly soluble calcium salt.' },
    { code: '4E.3', label: 'Periodic groups', why: 'Transition metals as Lewis acids.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 5A.', 'Scope and key rules follow a point list made from your books: Examkrackers Inorganic Chemistry pp. 78–88, your class slides chapter 17, McGraw-Hill 500 General Chemistry and your Solutions and Electrochemistry set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Warm gases, tooth enamel, the constant of the silver-ammonia complex, uses of EDTA, limescale and the everyday stories are general reference knowledge. Ksp values differ a little between books.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are calculated for practice.'],
}
