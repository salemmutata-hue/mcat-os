import { createElement as h } from 'react'
import { acidBase, buffers } from '@/features/lab/genchem/acidbase'
import type { LearnSubtopic } from '../../types'
import { BeakerTable, BloodLab, BufferSteps, DropLab, HotLab, PhLab, ProtonSteps, SaltLab, StrengthLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 5A.1 Acid-base equilibria: five lessons, in teaching order. */
export const acidbase: LearnSubtopic = {
  code: '5A.1',
  hook: 'Why does a lemon taste sour, soap feel slippery, and your blood stay at 7.4 whatever you eat? One tiny particle: H⁺.',
  passages: [
    {
      id: 'beakers',
      title: 'Four beakers and a drop of acid',
      text: ['A student prepares four beakers of 1.0 liter each. One holds pure water, the others hold acetic acid (pKa 4.76), with or without sodium acetate.', 'The student measures the pH, adds 0.010 mol of HCl to each beaker, stirs, and measures again (Table 1). The volume hardly changes.'],
      figure: () => h(BeakerTable),
    },
  ],
  lessons: [
    {
      id: '5A.1-1',
      title: 'Hot potato',
      emoji: '🥔',
      blurb: 'Acids give protons, bases take them.',
      covers: [0, 4],
      slides: [
        { kind: 'story', title: 'Nobody wants to hold it', emoji: '🥔', text: ['A game: a **hot potato** goes around. Whoever has it wants to get rid of it. Whoever has free hands catches it.', 'In water it’s the same. The potato is a **proton**, H⁺. The one that gives is the **acid**. The one that catches is the **base**. And after the throw, the roles are swapped.'] },
        { kind: 'animate', title: 'One throw', visual: ProtonSteps, steps: ['**HF** holds a proton. **Water** has a free electron pair on its O: a free hand.', 'The proton moves over. HF was the **acid**, water the **base**.', 'Now F⁻ has a free hand and H₃O⁺ a potato too many. It can go **back**.', 'HF/F⁻ and H₃O⁺/H₂O are **conjugate pairs**. They differ by exactly **one** H⁺.'] },
        { kind: 'teach', title: 'Three definitions', text: ['• **Arrhenius:** an acid makes H⁺ in water, a base makes OH⁻. The narrowest.', '• **Brønsted-Lowry:** an acid **gives** H⁺, a base **takes** it. The one for daily use.', '• **Lewis:** an acid **takes an electron pair**, a base gives one. The widest. So even AlCl₃ and Fe³⁺ are acids.', '**Careful:** with Lewis, it’s the acid that takes!'], remember: 'Brønsted: Base Binds protons. Lewis: acid Lacks electrons.' },
        { kind: 'check', question: { id: '5A.1-1a', prompt: 'What is the conjugate BASE of HCO₃⁻?', options: ['CO₃²⁻', 'H₂CO₃', 'OH⁻', 'CO₂'], answer: 0, why: ['One H⁺ less, so one charge lower.', 'That is its conjugate ACID.', 'It isn’t related.', 'That arises from H₂CO₃.'] } },
        { kind: 'teach', title: 'Those who can do both', text: ['**Water** can give (→ OH⁻) and take (→ H₃O⁺). Such molecules are **amphoteric** (more exactly: amphiprotic).', 'Others: **HCO₃⁻**, **H₂PO₄⁻**, **HPO₄²⁻** and all **amino acids**.', 'What they do depends on the partner: meeting a stronger acid, they catch. Meeting a stronger base, they give.'], remember: 'An H to give and a hand free: amphoteric.' },
        { kind: 'match', title: 'Find the partner', intro: 'Match acid and conjugate base.', pairs: [['NH₄⁺', 'NH₃'], ['H₂O', 'OH⁻'], ['H₂SO₄', 'HSO₄⁻'], ['H₃O⁺', 'H₂O']] },
        { kind: 'mnemonic', title: 'Who does what?', phrase: 'Acid: A gives Away. Base: B Brings home', parts: [{ cue: 'Away', means: 'The acid loses H⁺, charge falls by 1' }, { cue: 'Brings home', means: 'The base gains H⁺, charge rises by 1' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5A.1-1b', prompt: 'NH₃ + BF₃ → H₃N–BF₃. Who is the Lewis acid?', options: ['BF₃, it takes the electron pair', 'NH₃, it gives the electron pair', 'Both', 'Neither, no H⁺ moves'], answer: 0, why: ['Boron has only six electrons and wants two more.', 'That makes it the Lewis base.', 'One gives, one takes.', 'Lewis needs no H⁺.'] } },
      ],
    },
    {
      id: '5A.1-2',
      title: 'The pH ladder',
      emoji: '🪜',
      blurb: 'Water splits a little, and everything hangs on that.',
      covers: [1, 2, 3],
      slides: [
        { kind: 'story', title: 'Two in a billion', emoji: '💧', text: ['Even the purest water isn’t just H₂O. Now and then one molecule throws its proton at another. Only about **two in a billion** are split at any moment.', 'It sounds like nothing. But if this “nothing” in your blood changes by a factor of three, your life is in danger.'] },
        { kind: 'teach', title: 'Kw', text: ['2 H₂O ⇌ H₃O⁺ + OH⁻', '**Kw = [H⁺][OH⁻] = 1.0 × 10⁻¹⁴** at 25 °C.', 'In pure water both are equal: **10⁻⁷ M** each.', 'If one rises, the other **must** fall: the product stays the same. Even in the strongest acid there is still a little OH⁻.', '(H⁺ is short for H₃O⁺. A bare proton doesn’t exist in water.)'], remember: 'A seesaw: the product stays 10⁻¹⁴.' },
        { kind: 'explore', title: 'Climb the ladder', text: 'From drain cleaner to the stomach. How do the bars move?', visual: () => h(PhLab) },
        { kind: 'teach', title: 'pH = −log[H⁺]', text: ['The **p** means “take −log of it”.', '• [H⁺] = 10⁻³ → pH **3**', '• [H⁺] = 2 × 10⁻³ → a bit more acid than 3: pH **2.7**', '• **pH + pOH = 14** (at 25 °C)', '**Estimating:** for **a × 10⁻ᵇ** the pH lies between b − 1 and b. log 2 ≈ 0.3, log 3 ≈ 0.5, log 5 ≈ 0.7.', '**Reversed:** pH up means H⁺ **down** and OH⁻ **up**.'], remember: 'One pH step is ten times.' },
        { kind: 'check', question: { id: '5A.1-2a', prompt: 'What is the pH of 0.10 M Ca(OH)₂ (strong base) at 25 °C?', options: ['13.3', '1', '13.0', '0.7'], answer: 0, why: ['Two OH⁻ each: 0.20 M, pOH 0.7.', 'That would be the pOH of 0.10 M OH⁻.', 'Forgot the second OH⁻.', 'That is the pOH.'] } },
        { kind: 'explore', title: 'Neutral isn’t always 7', text: 'Heat the water. What happens to pH, and what to the balance?', visual: () => h(HotLab) },
        { kind: 'mnemonic', title: 'Logs by heart', phrase: '2, 3, 5 make .3, .5, .7', parts: [{ cue: '2', means: 'log 2 ≈ 0.3' }, { cue: '3', means: 'log 3 ≈ 0.5' }, { cue: '5', means: 'log 5 ≈ 0.7' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5A.1-2b', prompt: 'The pH of a solution rises from 4 to 6. What happens to [OH⁻]?', options: ['It becomes 100 times larger', 'It becomes 100 times smaller', 'It doubles', 'It stays the same'], answer: 0, why: ['H⁺ falls by 100, OH⁻ rises by 100.', 'That is H⁺.', 'Steps are factors of ten.', 'It hangs on H⁺ through Kw.'] } },
      ],
    },
    {
      id: '5A.1-3',
      title: 'Strong or weak',
      emoji: '💪',
      blurb: 'Ka, pKa, and how to work out the pH.',
      covers: [5, 6, 10],
      slides: [
        { kind: 'story', title: 'Two bottles, same number', emoji: '🧴', text: ['Two bottles, both labeled “0.1 M acid”. One is **vinegar acid**. You could put it on salad. The other is **hydrochloric acid**. It eats holes in your shirt.', 'Same amount of acid, but a very different number of **thrown** protons. That is what **strength** means.'] },
        { kind: 'explore', title: 'Who lets go?', text: 'Compare the acids. Then dilute the acetic acid and watch the share AND the pH.', visual: () => h(StrengthLab) },
        { kind: 'teach', title: 'The strong ones by heart', text: ['**Strong acids:** HCl, HBr, HI, **HNO₃** (nitric), **H₂SO₄** (sulfuric, only its first proton), HClO₄ (perchloric), often HClO₃.', '**Strong bases:** hydroxides of group 1 (NaOH, KOH), and Ca(OH)₂, Sr(OH)₂, Ba(OH)₂.', '**Everything else is weak:** HF, **acetic**, **benzoic**, carbonic acid, H₃PO₄, NH₃, amines.', '**Strong isn’t the same as concentrated.** Strong: all of it splits. Concentrated: there is much of it.'], remember: 'Know the strong ones. The rest is weak.' },
        { kind: 'teach', title: 'Ka, Kb and pKa', text: ['**Ka = [H⁺][A⁻] ÷ [HA]**. Large Ka, **small pKa**: stronger.', '**Kb = [OH⁻][HA] ÷ [A⁻]**. This is the base A⁻ taking a proton from **water**. It is NOT Ka upside down.', '**Water stays out** of both: it is the solvent, and its amount hardly changes.', 'For one conjugate pair: **Ka × Kb = Kw**, so **pKa + pKb = 14**.', 'From this: the **stronger** the acid, the **weaker** its conjugate base. Cl⁻ is so weak that it does nothing at all.'], remember: 'Strong acid, sleepy partner.' },
        { kind: 'check', question: { id: '5A.1-3a', prompt: 'NH₃ has pKb 4.75. What is the pKa of NH₄⁺?', options: ['9.25', '4.75', '−4.75', '18.75'], answer: 0, why: ['14 − 4.75.', 'That is the value of its partner.', 'The two add to 14.', 'Subtract, don’t add.'] } },
        { kind: 'teach', title: 'pH of a weak acid in 20 seconds', text: ['**[H⁺] ≈ √(Ka × c)**', 'Acetic acid, 0.10 M, Ka 1.8 × 10⁻⁵:', '1. Ka × c = 1.8 × 10⁻⁶', '2. root: 1.3 × 10⁻³ (take the root of 1.8 and **halve** the exponent)', '3. pH ≈ **2.9**', 'Allowed when less than about **5%** splits. Here it is 1.3%, fine.', 'For a weak base the same with Kb gives **[OH⁻]**. Then 14 − pOH!'], remember: 'Even exponent first, then halve it.' },
        { kind: 'explore', title: 'All values in one lab', text: 'Change acid and concentration. When does the shortcut fail?', visual: () => h(acidBase.Explore), lab: { id: 'acid-base', label: 'Acid–base equilibrium' } },
        { kind: 'teach', title: 'Why is one stronger?', text: ['The better A⁻ can live with its charge, the easier the proton leaves:', '• **atom size:** HI > HBr > HCl > HF', '• **electronegativity** in one row: HF > H₂O > NH₃', '• **more O:** HClO₄ > HClO₃ > HClO₂ > HClO', '• **resonance** and **pull of neighbors**: carboxylic acids (5D.9)'], remember: 'Happy anion, strong acid.' },
        { kind: 'mnemonic', title: 'Strong acids', phrase: 'So I Brought No Clean Clothes', parts: [{ cue: 'So', means: 'H₂SO₄' }, { cue: 'I, Br', means: 'HI, HBr' }, { cue: 'No', means: 'HNO₃' }, { cue: 'Cl, Cl', means: 'HCl, HClO₄' }], note: 'A classic, widely used mnemonic.' },
        { kind: 'check', question: { id: '5A.1-3b', prompt: 'A 0.010 M solution of an acid has pH 2.0. What do you know about it?', options: ['It is strong', 'It is weak', 'It is concentrated', 'Its Ka is 10⁻²'], answer: 0, why: ['[H⁺] equals the concentration: everything has split.', 'Then the pH would be higher.', '0.010 M is thin.', 'With a Ka of 10⁻², not everything would split.'] } },
      ],
    },
    {
      id: '5A.1-4',
      title: 'Salts take sides',
      emoji: '🧂',
      blurb: 'Why baking soda is basic, and table salt isn’t.',
      covers: [7, 8, 9],
      slides: [
        { kind: 'story', title: 'Children of two parents', emoji: '👪', text: ['Every salt has two parents: an **acid** and a **base**. If both are strong, the child is quiet. If one is weak, the child takes after the **strong** one.', 'Baking soda has carbonic acid (weak) and sodium hydroxide (strong) as parents. So it is slightly **basic**. That’s why it helps against heartburn.'] },
        { kind: 'explore', title: 'The seesaw of the parents', text: 'Try all five. Which side does the pH fall to?', visual: () => h(SaltLab) },
        { kind: 'teach', title: 'Hydrolysis: the ion reacts with water', text: ['**A⁻ of a weak acid:** A⁻ + H₂O ⇌ HA + **OH⁻** → basic', '**BH⁺ of a weak base:** BH⁺ + H₂O ⇌ B + **H₃O⁺** → acidic', '**Cl⁻, NO₃⁻, Na⁺, K⁺:** nothing. **Spectators.**', '**Both weak** (NH₄CN): compare Ka of the cation with Kb of the anion. The larger wins.', '**Al³⁺, Fe³⁺:** small and highly charged. They pull so hard on their water that it loses H⁺: acidic.'], remember: 'The strong parent wins.' },
        { kind: 'check', question: { id: '5A.1-4a', prompt: 'You mix equal moles of NH₃ and HCl. What is the pH of the result?', options: ['Below 7', 'Exactly 7', 'Above 7', 'Exactly 0'], answer: 0, why: ['Only NH₄Cl is left, and NH₄⁺ gives protons.', 'Only with two strong parents.', 'The strong parent is the acid.', 'NH₄⁺ is a weak acid.'] } },
        { kind: 'teach', title: 'pH of a salt, step by step', text: ['**0.10 M sodium acetate.** Ka of acetic acid 1.8 × 10⁻⁵.', '1. Who acts? CH₃COO⁻, a **base**. So **Kb**.', '2. Kb = 10⁻¹⁴ ÷ 1.8 × 10⁻⁵ = **5.6 × 10⁻¹⁰**', '3. [OH⁻] = √(5.6 × 10⁻¹¹) = 7.5 × 10⁻⁶', '4. pOH 5.1 → pH **8.9**', 'The usual trap is stopping at the pOH. Ask at the end: **does it make sense?** A basic salt must lie above 7.'], remember: 'Who, K, root, side.' },
        { kind: 'teach', title: 'With added salt: the common ion', text: ['Acetic acid: HA ⇌ H⁺ + A⁻. Now add **sodium acetate**, so more **A⁻**.', 'Le Châtelier: the balance goes **left**. **Less** HA splits, H⁺ falls, the **pH rises**. In 0.10 M acid from 2.9 to **4.7**.', 'Such an extra ion, already on the other side, is called a **common ion**. **Ka stays the same!**', 'And you’ve just built a **buffer**. On to the next lesson.'], remember: 'Common ion: less splits.' },
        { kind: 'bubbles', title: 'Pop the basic salts', rounds: [{ target: 'Makes water BASIC', hits: ['NaCH₃COO', 'NaF', 'NaHCO₃', 'KCN', 'Na₂CO₃'], misses: ['NaCl', 'NH₄Cl', 'KNO₃', 'AlCl₃'], lesson: 'Look for the anion of a weak acid.' }] },
        { kind: 'mnemonic', title: 'Four steps', phrase: 'Who Keeps Rabbits Safe?', parts: [{ cue: 'Who', means: 'Which ion acts?' }, { cue: 'Keeps', means: 'K: its Ka or Kb (Kw ÷ the other)' }, { cue: 'Rabbits', means: 'Root of K × c' }, { cue: 'Safe', means: 'Side check: acidic or basic?' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5A.1-4b', prompt: 'HF (Ka 6.8 × 10⁻⁴) is a stronger acid than acetic acid. Which 0.1 M salt is more basic?', options: ['Sodium acetate', 'Sodium fluoride', 'Both the same', 'Neither is basic'], answer: 0, why: ['The weaker the acid, the stronger its conjugate base: pH 8.9 against 8.1.', 'F⁻ is the weaker base.', 'Their Kb differ.', 'Both are, a little.'] } },
      ],
    },
    {
      id: '5A.1-5',
      title: 'The shock absorber',
      emoji: '🛡️',
      blurb: 'Buffers, in the beaker and in your blood.',
      covers: [11, 12, 13],
      slides: [
        { kind: 'story', title: 'A sprint and a lemonade', emoji: '🏃', text: ['You sprint up the stairs. Your muscles pour **lactic acid** into the blood. You drink lemonade, pH 2.5. And your blood? **7.40**, a moment later 7.38, then 7.40 again.', 'The same amount of acid in plain water would have made it sour. Something is catching the protons.'] },
        { kind: 'animate', title: 'How a buffer catches', visual: BufferSteps, steps: ['Much **HA** and much **A⁻** in one solution.', '**H⁺** comes: **A⁻** catches it and becomes HA.', '**OH⁻** comes: **HA** gives an H⁺, water forms, A⁻ remains.', 'If all A⁻ is used up, the buffer is **broken**. How much it can take is its **capacity**.'] },
        { kind: 'explore', title: 'Water against buffer', text: 'Add acid and base. At which amount does the buffer give up?', visual: () => h(DropLab) },
        { kind: 'teach', title: 'Henderson-Hasselbalch', text: ['**pH = pKa + log([A⁻] ÷ [HA])**', '• equal amounts: log 1 = 0 → **pH = pKa**', '• ten times more A⁻: pKa **+ 1**', '• ten times more HA: pKa **− 1**', '**Good range: pKa ± 1.** So choose an acid whose pKa is close to the pH you want.', 'The **ratio** sets the pH. The **amount** sets the capacity. Diluting hardly changes the pH, but weakens the buffer.', '**Handy:** you may put in **moles** instead of concentrations. Both share the same volume, so it cancels.'], remember: 'Ratio: pH. Amount: strength.' },
        { kind: 'check', question: { id: '5A.1-5a', prompt: 'You need a buffer for pH 7.2. Which acid do you take?', options: ['H₂PO₄⁻, pKa about 7', 'Acetic acid, pKa 4.8', 'HCl', 'NH₄⁺, pKa 9.3'], answer: 0, why: ['Close to the target. Your cells use it too.', 'Too far below.', 'A strong acid makes no buffer.', 'Too far above.'] } },
        { kind: 'teach', title: 'Making a buffer, two ways', text: ['**1.** Weak acid **and its salt** in similar amounts.', '**2.** Weak acid plus **about half as much strong base**. The base turns half of HA into A⁻. (Or weak base plus half as much strong acid.)', 'Way 2 is exactly what happens in the middle of a **titration**. So its curve has a flat piece there: the **buffer region**. In the middle of it, pH = pKa. More in 5A.4.'], remember: 'Half neutralized is a buffer.' },
        { kind: 'explore', title: 'The buffer of your blood', text: 'Breathe faster (less CO₂). Then let bicarbonate fall and rescue the pH by breathing.', visual: () => h(BloodLab) },
        { kind: 'teach', title: 'Buffers in the body', text: ['• **Blood: bicarbonate.** pKa 6.1, pH 7.4, so 20 times more HCO₃⁻ than CO₂. It lies far from its pKa and still works, because the **lungs** carry CO₂ away and the **kidneys** replace HCO₃⁻.', '• **Cells and urine: phosphate**, H₂PO₄⁻/HPO₄²⁻', '• **Proteins:** above all **histidine**, pKa about 6. Hemoglobin helps too.', '• **Lab:** acetate, ammonia, amino acids'], remember: 'Blood: bicarbonate. Cell: phosphate and proteins.' },
        { kind: 'explore', title: 'Your own buffer', text: 'Change the pKa, the ratio and the amount.', visual: () => h(buffers.Explore), lab: { id: 'buffers', label: 'Buffers' } },
        { kind: 'mnemonic', title: 'Which one on top?', phrase: 'A⁻ is Above, HA is Hidden below', parts: [{ cue: 'Above', means: '[A⁻] in the numerator: more base, higher pH' }, { cue: 'Below', means: '[HA] in the denominator: more acid, lower pH' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5A.1-5b', prompt: 'Which mixture is a buffer?', options: ['0.2 mol acetic acid + 0.1 mol NaOH', '0.1 mol acetic acid + 0.1 mol NaOH', '0.1 mol HCl + 0.1 mol NaCl', '0.1 mol acetic acid + 0.2 mol NaOH'], answer: 0, why: ['Half becomes acetate, half stays acid.', 'Only acetate is left.', 'HCl is strong.', 'Everything is acetate, plus spare NaOH.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'H⁺ moves', sources: [], note: 'Acid gives, base takes.' },
    { id: 1, parent: 0, label: 'Conjugate pair', sources: [], note: 'One H⁺ apart. Strong acid, weak partner.' },
    { id: 2, parent: 0, label: 'Water', sources: [], note: 'Kw = 10⁻¹⁴ at 25 °C. pH + pOH = 14.' },
    { id: 3, parent: 0, label: 'Strength', sources: [], note: 'Ka, pKa. Strong: all of it splits.' },
    { id: 4, parent: 3, label: 'Weak: root', sources: [], note: '[H⁺] ≈ √(Ka × c).' },
    { id: 5, parent: 3, label: 'Salts', sources: [], note: 'The strong parent wins.' },
    { id: 6, parent: 0, label: 'Buffer', sources: [], note: 'Weak acid and partner. pH = pKa + log(A⁻/HA).' },
    { id: 7, parent: 6, label: 'Blood', sources: [], note: 'Bicarbonate, lungs and kidneys.' },
  ],
  connections: [
    { code: '5A.4', label: 'Titration', why: 'Buffer region and pKa on a curve.' },
    { code: '5A.3', label: 'Solubility', why: 'Acid dissolves many salts.' },
    { code: '5D.9', label: 'Carboxylic acids', why: 'What makes an acid stronger.' },
    { code: '1A.1', label: 'Amino acids', why: 'Charge at every pH.' },
    { code: '3B.1', label: 'Respiratory system', why: 'Breathing steers the pH.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 5A.', 'Scope and key rules follow a point list made from your books: Examkrackers Inorganic Chemistry pp. 104–115, your class slides chapters 16 and 17, UWorld Organic lesson 5.1, McGraw-Hill 500 General Chemistry and your Solutions and Electrochemistry set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Water at temperatures other than 25 °C, the pH of everyday things, benzoic acid, histidine, Al³⁺ and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except where noted) and questions are original, written for MCAT OS. pH values are calculated in the app.'],
}
