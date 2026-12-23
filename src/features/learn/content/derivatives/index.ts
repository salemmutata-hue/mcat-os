import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AcylSteps, FamilySteps, LactamTables, PenicillinSteps, PropertyBars, ResonanceSteps, Slide, SoapSteps, StericLab, StrainLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 5D.10 Acid derivatives: four lessons, in teaching order. */
export const derivatives: LearnSubtopic = {
  code: '5D.10',
  hook: 'Aspirin, nylon, soap, penicillin and every protein in you: one reaction makes and breaks them all.',
  passages: [
    {
      id: 'penicillin',
      title: 'The ring that kills bacteria',
      text: [
        'Bacteria build their cell wall with the help of an enzyme that links its strands. Penicillin stops this enzyme. Researchers asked what makes its β-lactam ring special. They measured the C=O stretch in the infrared spectrum of three amides and how much of each was hydrolyzed at pH 10 in 24 hours (Table 1).',
        'Then they mixed penicillin with the enzyme, or with a version in which one serine had been changed to alanine. They counted the penicillin molecules bound per enzyme and measured the activity left, compared with the normal enzyme without penicillin. One sample was washed for a long time first (Table 2).',
      ],
      figure: () => h(LactamTables),
    },
  ],
  lessons: [
    {
      id: '5D.10-1',
      title: 'One family, four tempers',
      emoji: '👪',
      blurb: 'Structures, names and properties.',
      covers: [0, 1, 2],
      slides: [
        { kind: 'story', title: 'Same head, different hats', emoji: '🎩', text: ['Take a carboxylic acid and remove its OH. What is left, R–C=O, is an **acyl group**. Now put a new hat on it.', 'With chlorine it becomes a hothead that smokes in moist air. With nitrogen it becomes so calm that your body builds muscles from it. The head is the same. The hat decides.'] },
        { kind: 'animate', title: 'The four hats', visual: FamilySteps, steps: ['**Acid chloride:** Cl takes the place of the OH.', '**Anhydride:** two acids minus water.', '**Ester:** an OR group. A ring makes it a lactone.', '**Amide:** a nitrogen, with H or carbon groups on it. A ring makes it a lactam.'] },
        { kind: 'teach', title: 'Names', text: ['Start from the acid and change the ending. For acetic (ethanoic) acid:', '• **-yl chloride:** acetyl chloride, ethanoyl chloride', '• **anhydride:** acetic anhydride. With two different acids, name both.', '• **-ate:** ethyl acetate. The **alcohol part comes first**, as a separate word.', '• **-amide:** acetamide. Groups on nitrogen get an ***N*-**: *N*-methylacetamide.', '**Ranking in names:** acid, anhydride, ester, acid chloride, amide, then aldehyde, ketone, alcohol.'], remember: 'Ester: alcohol first, acid last.' },
        { kind: 'match', title: 'Name it', intro: 'Match each formula with its name.', pairs: [['CH₃–CO–Cl', 'Acetyl chloride'], ['CH₃–CO–O–CH₃', 'Methyl acetate'], ['CH₃–CO–NH–CH₃', 'N-Methylacetamide'], ['HCO–O–CH₂CH₃', 'Ethyl formate']] },
        { kind: 'explore', title: 'Who boils highest?', text: 'All four come from acetic acid. Compare mass and boiling point.', visual: () => h(PropertyBars) },
        { kind: 'teach', title: 'Properties', text: ['• **Amides** with N–H give and accept hydrogen bonds: high boiling points. With **no** H on nitrogen this drops.', '• **Esters, anhydrides and acid chlorides** can’t give any. They boil lower than acids and amides of similar mass.', '• **Small esters** smell of fruit.', '• **Amides are not basic**, unlike amines. The lone pair of N is busy with the C=O.', '• **Acid chlorides and anhydrides** react with water. Keep them dry.'], remember: 'Amide N: flat, busy and not basic.' },
        { kind: 'mnemonic', title: 'The family by rank', phrase: 'CLever ANts Eat AMazing CARrots', parts: [{ cue: 'CL, AN', means: 'Acid CHLoride, ANhydride: hot' }, { cue: 'E', means: 'Ester: medium' }, { cue: 'AM, CAR', means: 'AMide, CARboxylate: calm' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5D.10-1a', prompt: 'Which is the ester made from butanoic acid and ethanol?', options: ['Ethyl butanoate', 'Butyl ethanoate', 'Ethyl butanamide', 'Butanoyl ethane'], answer: 0, why: ['Alcohol part first, acid part with -oate.', 'Here the roles are swapped.', 'An amide needs nitrogen.', 'This isn’t an ester name.'] } },
      ],
    },
    {
      id: '5D.10-2',
      title: 'In, then out',
      emoji: '🚪',
      blurb: 'Nucleophilic acyl substitution, step by step.',
      covers: [3, 4],
      slides: [
        { kind: 'story', title: 'The revolving door', emoji: '🌀', text: ['A hotel has a revolving door. One guest pushes in, and for a moment the door is crowded. Then someone is pushed out on the other side.', 'A carbonyl carbon works like that. The new group comes in **first**. Only then does the old one leave.'] },
        { kind: 'animate', title: 'The one mechanism', intro: 'X is the leaving group, Nu the nucleophile.', visual: AcylSteps, steps: ['**Addition.** The nucleophile attacks the δ+ carbon, and the electrons of the C=O go to oxygen.', 'The **tetrahedral intermediate**. Four partners is one too many for a carbon that wants its C=O back.', '**Elimination.** The electrons come back down, and the **weakest base** of the partners leaves.'] },
        { kind: 'teach', title: 'Why not with aldehydes?', text: ['Aldehydes and ketones stop after the first step, the **addition**. They would have to throw out H⁻ or R⁻, which are far too strong as bases.', 'Acid derivatives have a group that **can** go. So: **addition, then elimination = substitution**.', '**It isn’t SN2.** Here the carbon is flat and first gains a fourth partner. In SN2, in and out happen at the same moment.'], remember: 'Leaving group there? Substitution. None? Addition.' },
        { kind: 'teach', title: 'Who comes in?', text: ['The nucleophile decides what you get:', '• **water:** a carboxylic acid (hydrolysis)', '• **alcohol:** an ester', '• **ammonia or an amine:** an amide', '• **carboxylate:** an anhydride (from an acid chloride)', '**With acid chlorides, HCl forms.** Amines catch it as a salt. So take **two equivalents** of the amine, or add pyridine.'] },
        { kind: 'animate', title: 'Making soap', intro: 'Saponification: an ester and HO⁻.', visual: SoapSteps, steps: ['HO⁻ attacks, and a tetrahedral intermediate forms (skipped here).', 'RO⁻ leaves. But next to it floats a carboxylic acid, and RO⁻ takes its H⁺ at once.', 'The **carboxylate** doesn’t react with alcohols. So the reaction runs to the **end**. With fats, the carboxylates are **soap**.'] },
        { kind: 'teach', title: 'Three reactions to know', text: ['**Transesterification:** ester + another alcohol = new ester. With acid or an alkoxide as catalyst. Use much of the new alcohol. Biodiesel is made from fats this way.', '**Hydrolysis of an ester:** in acid **reversible**, in base **complete**.', '**Hydrolysis of an amide:** hard. It takes strong acid or base and **hours of heat**. In acid you get the carboxylic acid and an **ammonium** ion, in base the **carboxylate** and an amine.', 'Your stomach and gut do it at 37 °C. They have enzymes, the **proteases**.'], remember: 'Ester: warm water with acid or base. Amide: boil for hours, or have an enzyme.' },
        { kind: 'check', question: { id: '5D.10-2a', prompt: 'N-Methylacetamide is boiled for hours in strong acid. What forms?', options: ['Acetic acid and CH₃NH₃⁺', 'Acetate and CH₃NH₂', 'Acetaldehyde and CH₃NH₂', 'Acetyl chloride and NH₃'], answer: 0, why: ['In acid, the acid is neutral and the amine has its H⁺.', 'That is the result in base.', 'Nothing is reduced.', 'This would be uphill.'] } },
        { kind: 'mnemonic', title: 'The order of events', phrase: 'Up go the electrons, in comes the guest. Down go the electrons, out goes the rest', parts: [{ cue: 'Up, in', means: 'Addition: C=O opens' }, { cue: 'Down, out', means: 'Elimination: C=O returns, X leaves' }], note: HOOK_NOTE },
        { kind: 'match', title: 'What comes out?', intro: 'Acetic anhydride meets four guests. Match each with the main product.', pairs: [['Water', 'Acetic acid'], ['Ethanol', 'Ethyl acetate'], ['Ammonia', 'Acetamide'], ['Salicylic acid (its phenol OH)', 'Aspirin']] },
        { kind: 'check', question: { id: '5D.10-2b', prompt: 'In the tetrahedral intermediate from an ester and an amine, which group leaves in the end?', options: ['RO⁻ (or ROH), the weaker base', 'The R group on carbon', 'The oxygen of the C=O', 'H⁻'], answer: 0, why: ['After the amine has lost an H⁺, RO⁻ is a better leaving group than R₂N⁻.', 'A carbon group is a far too strong base.', 'It only takes up electrons and gives them back.', 'There is no H on this carbon.'] } },
      ],
    },
    {
      id: '5D.10-3',
      title: 'Who reacts first?',
      emoji: '🛝',
      blurb: 'Reactivity, electrons and crowding.',
      covers: [5, 6, 7, 8],
      slides: [
        { kind: 'story', title: 'Only downhill', emoji: '⛷️', text: ['A ski slope has five huts. From the top hut you can reach all others. From the bottom hut you reach none, unless you pay for the lift.', 'The acid derivatives stand on such a slope. The most reactive is at the top.'] },
        { kind: 'explore', title: 'Slide down', text: 'Choose a start and a goal. Which trips work without a lift?', visual: () => h(Slide) },
        { kind: 'teach', title: 'The order', text: ['**acid chloride > anhydride > ester ≈ carboxylic acid > amide > carboxylate**', 'Two reasons, and both point the same way:', '**1. The leaving group.** The weaker the base, the better it leaves. pKa of its acid: HCl −7, RCOOH about 5, ROH 16, NH₃ 38.', '**2. Resonance.** A lone pair that flows into the C=O makes the carbon less hungry. N gives much, O less, Cl hardly any.', '**A lift up the slope:** SOCl₂ makes acid chlorides. Cells use **ATP**.'], remember: 'Weak base on it: reactive. Strong base on it: calm.' },
        { kind: 'animate', title: 'Why amides are so calm', visual: ResonanceSteps, steps: ['Nitrogen is less electronegative than oxygen, so it **gives** its lone pair readily.', 'The C–N bond gets **part of a double bond**. The group is flat, doesn’t rotate freely, and its carbon isn’t hungry. This is the **peptide bond** (5D.3).'] },
        { kind: 'check', question: { id: '5D.10-3a', prompt: 'Which is attacked faster by water, acetyl chloride or acetamide, and why?', options: ['Acetyl chloride: Cl leaves well and gives little to the C=O', 'Acetamide: nitrogen pulls more', 'Acetamide: it has more hydrogen bonds', 'Both the same'], answer: 0, why: ['Both reasons point the same way.', 'Nitrogen mostly gives electrons here.', 'They don’t speed up the attack.', 'They differ enormously.'] } },
        { kind: 'teach', title: 'Electronic effects', text: ['The nucleophile looks for a **δ+** carbon.', '• Groups that **pull** electrons (Cl, F, NO₂) nearby make it **more** δ+: **faster**', '• Groups that **push** electrons (alkyl, OCH₃ on a ring) make it less δ+: **slower**', 'The same holds for the leaving group: with a **nitro** group on it, a phenoxide leaves more easily.', '**In your cells:** in a **thioester** such as acetyl-CoA, sulfur gives its lone pair to the C=O only poorly. So it hands on its acetyl group gladly.'] },
        { kind: 'explore', title: 'Steric effects', text: 'Put CH₃ groups next to the C=O and watch the speed.', visual: () => h(StericLab) },
        { kind: 'teach', title: 'Use the crowd', text: ['The nucleophile needs room, and the intermediate has **four** groups where there were three. So **bulk slows** the reaction, on the acyl side, on the leaving group and on the nucleophile.', '• With one primary and one tertiary OH, an anhydride reacts with the **primary** one.', '• **Bulky esters** (such as tert-butyl) survive HO⁻ for long. Chemists use them as covers for acids.', '• Some long-acting drugs are bulky esters that the body splits slowly.'], remember: 'Pull: faster. Push or crowd: slower.' },
        { kind: 'mnemonic', title: 'Where does it slide?', phrase: 'You can always ski DOWN: Cl, An, Es, Am, Carb', parts: [{ cue: 'Down', means: 'Just add the right nucleophile' }, { cue: 'Up', means: 'Needs a lift: SOCl₂ or ATP' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Faster or slower?', rounds: [{ target: 'speeds up the attack on C=O', hits: ['Cl on the α-carbon', 'Better leaving group', 'Nitro group on the ring', 'H⁺ on the C=O'], misses: ['tert-Butyl next door', 'N in place of O', 'OCH₃ on the ring'], lesson: 'More δ+ on carbon and an easy exit make it fast. Bulk and electron giving slow it.' }] },
        { kind: 'check', question: { id: '5D.10-3b', prompt: 'How do you turn acetic acid into acetamide quickly at low temperature?', options: ['SOCl₂ first, then ammonia', 'Just add ammonia', 'Add NaOH, then ammonia', 'Add NaBH₄, then ammonia'], answer: 0, why: ['Up to the chloride by lift, then down to the amide.', 'That gives a salt.', 'The carboxylate is at the bottom of the slope.', 'It doesn’t reduce acids.'] } },
      ],
    },
    {
      id: '5D.10-4',
      title: 'A ring under tension',
      emoji: '💊',
      blurb: 'Strain, β-lactams and penicillin.',
      covers: [9],
      slides: [
        { kind: 'story', title: 'A mold and a dirty dish', emoji: '🧫', text: ['In 1928, Alexander Fleming came back from a holiday and found mold on a dish of bacteria. Around the mold, the bacteria were gone.', 'The mold made **penicillin**. Its secret is a tiny square of atoms, an amide bent into a ring of four, set like a mousetrap.'] },
        { kind: 'explore', title: 'Relaxed or bent?', text: 'Compare a normal amide with the square one.', visual: () => h(StrainLab) },
        { kind: 'teach', title: 'Two reasons to snap', text: ['**1. Angle strain.** An sp² carbon wants 120°. In a ring of four it gets about 90°. In the tetrahedral intermediate it wants only 109°, so the attack brings relief. Opening the ring brings even more.', '**2. Poor resonance.** In penicillin a second ring is fused to the square. The N is pushed out of the plane into a **pyramid**, and its lone pair no longer lines up with the C=O. The amide has lost its calm.', 'So a β-lactam reacts far more easily than other amides. Rings of five and six (γ- and δ-lactams) are relaxed, and quite stable.'], remember: 'Square and bent: ready to snap.' },
        { kind: 'animate', title: 'How penicillin works', visual: PenicillinSteps, steps: ['The enzyme that links the bacterial cell wall has a **serine** in its active site. Penicillin looks like its substrate, and the serine attacks the ring.', 'The ring **opens** (the tetrahedral step in between is left out here). The enzyme now carries an acyl group: an **ester** on its serine.', 'Normally, the next partner would free the serine. Here it hardly happens. The enzyme is **blocked for good**, and the growing bacterium bursts.'] },
        { kind: 'teach', title: 'Attack and defense', text: ['This is a **covalent, irreversible inhibitor**: washing doesn’t help (more in 5E.1).', '**Resistance:** some bacteria make **β-lactamase**. It opens the ring too, but water then frees its serine **fast**, so one enzyme destroys many penicillins.', '**Counterattack:** clavulanic acid, itself a β-lactam, blocks the β-lactamase. It is given together with amoxicillin.', '**Why not our cells?** They have no such cell wall.'], remember: 'Blocked enzyme: penicillin wins. Freed enzyme: the bacterium wins.' },
        { kind: 'check', question: { id: '5D.10-4a', prompt: 'Which bond of penicillin breaks when the serine reacts?', options: ['The C–N bond of the amide in the ring of four', 'The C=O bond, for good', 'A C–S bond', 'A C–H bond'], answer: 0, why: ['N is the leaving group and stays attached through the rest of the ring.', 'It opens only for a moment and comes back.', 'The sulfur ring isn’t attacked.', 'No.'] } },
        { kind: 'teach', title: 'The same trick in you', text: ['Your **serine proteases**, such as trypsin and chymotrypsin, cut proteins in two rounds of this very reaction:', '**Round 1:** the serine attacks the peptide bond. One half leaves, the other sits on the enzyme as an ester.', '**Round 2:** water attacks this ester, and the enzyme is free.', 'A **histidine** and an **aspartate** help: they take the H⁺ from serine and hand it on. And two N–H groups calm the O⁻ of the tetrahedral intermediate.', '**Aspirin** does it too: it puts its acetyl group on a serine of the enzyme COX.'] },
        { kind: 'match', title: 'Who does what?', intro: 'Match each with its role.', pairs: [['Penicillin', 'Acylates the wall enzyme'], ['β-Lactamase', 'Opens penicillin with water'], ['Clavulanic acid', 'Blocks β-lactamase'], ['Trypsin', 'Cuts peptide bonds']] },
        { kind: 'mnemonic', title: 'The mousetrap', phrase: 'β-Lactam = a loaded mousetrap: small, square, under tension. The serine steps in, SNAP', parts: [{ cue: 'Square', means: 'Angles of 90°, strain' }, { cue: 'Snap', means: 'The ring opens and the enzyme is caught' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5D.10-4b', prompt: 'Which lactam is opened by water most easily?', options: ['A β-lactam fused to a second ring', 'A γ-lactam', 'A δ-lactam', 'A lactam with a ring of seven'], answer: 0, why: ['Strain and poor resonance together.', 'A relaxed ring of five.', 'A relaxed ring of six.', 'Almost like an open amide.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Acid derivatives', sources: [], note: 'An acyl group with different hats.' },
    { id: 1, parent: 0, label: 'Family', sources: [], note: 'Acid chloride, anhydride, ester, amide.' },
    { id: 2, parent: 1, label: 'Properties', sources: [], note: 'Amides boil high. Small esters smell of fruit.' },
    { id: 3, parent: 0, label: 'Acyl substitution', sources: [], note: 'Addition, tetrahedral intermediate, elimination.' },
    { id: 4, parent: 3, label: 'Hydrolysis', sources: [], note: 'Esters: complete in base. Amides: hard.' },
    { id: 5, parent: 3, label: 'Transesterification', sources: [], note: 'One alcohol part for another.' },
    { id: 6, parent: 0, label: 'Reactivity', sources: [], note: 'Chloride > anhydride > ester > amide > carboxylate.' },
    { id: 7, parent: 6, label: 'Electronic effects', sources: [], note: 'Pulling speeds up, giving slows down.' },
    { id: 8, parent: 6, label: 'Steric effects', sources: [], note: 'Bulk near the C=O slows the attack.' },
    { id: 9, parent: 6, label: 'Strain', sources: [], note: 'β-Lactams snap open: penicillin.' },
  ],
  connections: [
    { code: '5D.9', label: 'Carboxylic acids', why: 'Where they come from and where hydrolysis leads.' },
    { code: '5D.7', label: 'Aldehydes and ketones', why: 'The same attack, but nothing can leave.' },
    { code: '5D.3', label: 'Protein structure', why: 'The calm, flat peptide bond is an amide.' },
    { code: '5D.5', label: 'Lipids', why: 'Fats are esters, soap is what NaOH makes of them.' },
    { code: '5E.1', label: 'Enzymes', why: 'Serine proteases and irreversible inhibitors.' },
    { code: '4D.3', label: 'Molecular structure and spectra', why: 'The C=O stretch tells how much resonance there is.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 5D.', 'Scope and key rules follow a point list made from your books: UWorld Organic Chemistry pp. 140–150 and 226–229, Examkrackers Organic Chemistry pp. 65–69 and your question sets. The finished lessons have not been compared with the books line by line yet.', 'Resistance to penicillin, serine proteases, aspirin and the everyday examples are general reference knowledge. Boiling points are rounded from standard tables, and the steric speeds come from Taft’s steric constants.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice. The rules and numbers are checked by automated tests.'],
}
