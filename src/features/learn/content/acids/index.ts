import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AcidLab, AcidSteps, AlphaSteps, DecarbSteps, EsterLab, FischerSteps, LactoneSteps, LoserQuiz, PearTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 5D.9 Carboxylic acids: four lessons, in teaching order. */
export const acids: LearnSubtopic = {
  code: '5D.9',
  hook: 'Vinegar, ant bites, sour milk and the smell of pears: one group is behind all of them.',
  passages: [
    {
      id: 'pear',
      title: 'The smell of pears',
      text: [
        'Isoamyl acetate smells of pears and bananas. Students made it from 1 mol of acetic acid and isoamyl alcohol with a drop of sulfuric acid. In all runs, the OH of the alcohol was marked with the heavy oxygen isotope O-18.',
        'They changed the amount of alcohol, removed the water in one run, and used NaOH instead of acid in another. When nothing changed any more, they measured the share of acid that had turned into ester, and where the O-18 was (Table 1).',
      ],
      figure: () => h(PearTable),
    },
  ],
  lessons: [
    {
      id: '5D.9-1',
      title: 'The sour group',
      emoji: '🍋',
      blurb: 'Names, properties and acidity.',
      covers: [0, 1, 2],
      slides: [
        { kind: 'story', title: 'Ants, goats and vinegar', emoji: '🐜', text: ['The first carboxylic acids got their names from where people found them. **Formic** acid comes from ants (*formica*), **acetic** acid from vinegar (*acetum*), **butyric** acid from old butter. **Caproic** acid smells of goats (*caper*).', 'They all taste sour and smell strong. And all share one group: a C=O and an OH on the same carbon.'] },
        { kind: 'animate', title: 'The carboxyl group', visual: AcidSteps, steps: ['**Carb**onyl + hydr**oxyl** = **carboxyl**. The carbon is sp² and flat.', 'Pure acids form pairs, **dimers**, with **two hydrogen bonds**. So they boil higher than alcohols of similar mass. The pairs even survive in vapor: acetic acid then seems to weigh 120 g/mol instead of 60. With water, acids of up to four carbons mix freely. Above ten, hardly anything dissolves.', 'When the H⁺ leaves, the charge is shared by **both oxygens**: resonance. This makes the **carboxylate** stable, and the acid about 10¹¹ times stronger than an alcohol.'] },
        { kind: 'teach', title: 'Names', text: ['The ending is **-oic acid**: ethan**oic acid**, butan**oic acid**. The COOH carbon is always number 1.', 'On a ring: **-carboxylic acid**. With two groups: **-dioic acid**.', 'The salt ends in **-oate** or **-ate**: sodium ethanoate, acetate, lactate, pyruvate.', '**Old names to know:** formic (1 C), acetic (2 C), propionic (3 C), butyric (4 C), benzoic. **Diacids:** oxalic (2 C), malonic (3 C), succinic (4 C).', 'In names, the carboxylic acid has the **highest priority** of the common groups.'], remember: 'Greek letters start next to the COOH: C2 is α, C3 is β.' },
        { kind: 'teach', title: 'What makes it stronger?', text: ['The **pKa is about 4 to 5**. At body pH, carboxylic acids are **negative**.', '**Groups that pull electrons** (F, Cl, NO₂, C=O) help to carry the charge: **stronger acid, lower pKa**. This is the **inductive effect**.', '• **more** of them: stronger', '• **more electronegative**: stronger', '• **closer** to the COOH: stronger. After three bonds, little is left.', '**Diacids:** the first H⁺ leaves easily, because the second COOH pulls. The second leaves less easily, because the molecule is already negative.'], remember: 'A calm anion makes a strong acid.' },
        { kind: 'explore', title: 'Pull the electrons', text: 'Compare the chlorine at positions 2, 3 and 4. Then move the pH.', visual: () => h(AcidLab) },
        { kind: 'teach', title: 'Use it: extraction', text: ['An acid can be moved between two layers by changing its charge:', '• **COOH** is neutral: it stays in the **organic** layer (ether)', '• **COO⁻** is charged: it goes into the **water** layer', '**NaHCO₃** (pKa of its acid 6.4) takes H⁺ from carboxylic acids, but **not** from phenols (10). **NaOH** takes it from both. So you can fish them out one after the other.', 'Bubbles with NaHCO₃ are a classic sign of a carboxylic acid: that is CO₂.'], remember: 'Charge goes to water.' },
        { kind: 'mnemonic', title: 'Diacids in order', phrase: 'Oh My, Such Good Apple Pie', parts: [{ cue: 'O, M, S', means: 'Oxalic (2 C), malonic (3 C), succinic (4 C)' }, { cue: 'G, A, P', means: 'Glutaric (5 C), adipic (6 C), pimelic (7 C)' }], note: 'A classic.' },
        { kind: 'check', question: { id: '5D.9-1a', prompt: 'Why is acetic acid a much stronger acid than ethanol?', options: ['The charge of acetate is shared by two oxygens', 'Acetic acid has more hydrogens', 'Ethanol has no O–H', 'Acetic acid is larger'], answer: 0, why: ['In ethoxide one oxygen carries it all.', 'The number of H doesn’t matter.', 'It has one.', 'Size isn’t the reason.'] } },
      ],
    },
    {
      id: '5D.9-2',
      title: 'Acid seeks partner',
      emoji: '💍',
      blurb: 'Esters, lactones, amides, lactams and anhydrides.',
      covers: [3, 4, 5],
      slides: [
        { kind: 'story', title: 'From stink to perfume', emoji: '🍐', text: ['Butyric acid smells of vomit. Mix it with ethanol and a drop of strong acid, and warm it. Soon the room smells of **pineapple**.', 'Acid plus alcohol gives an **ester** and water. Esters give many fruits their smell. The same bond holds your body fat together.'] },
        { kind: 'animate', title: 'Fischer esterification', visual: FischerSteps, steps: ['A strong acid puts an **H⁺ on the C=O**. Now the carbon is hungry enough for a weak nucleophile, the **alcohol**.', 'After an H⁺ has moved: a **tetrahedral** intermediate with three oxygens.', 'One OH takes an H⁺ and leaves as **water**. The C=O closes again.', 'The **ester**. Its bridging oxygen comes from the **alcohol**, and the water takes its oxygen from the **acid**. All steps are **reversible**.'] },
        { kind: 'explore', title: 'Push the balance', text: 'How do you get more than two thirds?', visual: () => h(EsterLab) },
        { kind: 'teach', title: 'Naming esters', text: ['**First the alcohol part, then the acid part.**', 'Ethanol + acetic acid = **ethyl acetate** (ethyl ethanoate).', '**To find them in a drawing:** the acid part holds the C=O. The other side, behind the single-bonded O, comes from the alcohol.', '**Why not in base?** Base turns the acid into a **carboxylate**. Its carbon isn’t hungry, and O²⁻ would have to leave. Nothing happens.'], remember: 'Acid makes and breaks esters. Base only breaks them.' },
        { kind: 'animate', title: 'Rings: lactones and lactams', visual: LactoneSteps, steps: ['Sometimes acid and OH sit in **one molecule**. The chain bends and bites itself.', 'A **cyclic ester** is a **lactone**. The Greek letter names the carbon that carries the O. **γ** (ring of five) and **δ** (ring of six) form easily.', 'A **cyclic amide** is a **lactam**. β-Lactams, rings of four, are the heart of penicillin.'] },
        { kind: 'teach', title: 'Amides and anhydrides', text: ['**Amide:** acid + amine, minus water. But if you just mix them, they form a **salt**, because the amine takes the H⁺. You need **strong heat**, or you first **activate** the acid (as an acid chloride, or with a helper such as DCC). Cells activate with **ATP**.', '**Anhydride:** two acids, minus water. (*An-hydride* means without water.) Simple acids need strong drying agents. Diacids such as succinic acid close to a ring of five on heating. Anhydrides make **esters** better than the acids do, because the reaction isn’t a balance.', '**Acid chloride:** acid + SOCl₂. The most reactive of all. See 5D.10.'], remember: 'Ester, amide, anhydride: each time, water leaves.' },
        { kind: 'match', title: 'Who is the partner?', intro: 'Match what reacts with the acid and what forms.', pairs: [['Alcohol', 'Ester'], ['Amine (with activation)', 'Amide'], ['A second acid', 'Anhydride'], ['Its own OH', 'Lactone']] },
        { kind: 'mnemonic', title: 'Lactone or lactam', phrase: 'LactONe has an Oxygen (O). LactAM has an AMine', parts: [{ cue: '-one', means: 'Cyclic ester' }, { cue: '-am', means: 'Cyclic amide' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5D.9-2a', prompt: '5-Hydroxypentanoic acid is warmed with a trace of acid. What forms most easily?', options: ['A lactone with a ring of six', 'A lactam', 'A ring of four', 'An acetal'], answer: 0, why: ['C1 to C5 and the oxygen: δ-valerolactone.', 'There is no nitrogen.', 'That is strained and doesn’t form this way.', 'There is no aldehyde.'] } },
      ],
    },
    {
      id: '5D.9-3',
      title: 'Down a rung, or a carbon less',
      emoji: '🎈',
      blurb: 'Reduction and decarboxylation.',
      covers: [6, 7],
      slides: [
        { kind: 'story', title: 'The bubble in the bread', emoji: '🍞', text: ['Bread rises, beer foams, and you breathe out. Behind all of it is one trick: a molecule throws off its carboxyl group as a gas, **CO₂**.', 'Not every acid can do this. It needs a helper **exactly two carbons away**.'] },
        { kind: 'teach', title: 'Reduction', text: ['**LiAlH₄** reduces an acid to a **primary alcohol**: R–COOH becomes R–CH₂OH. An aldehyde forms on the way, but it reacts even faster, so you can’t stop there.', '**NaBH₄** is too weak. The acid only gives it an H⁺, and the carboxylate isn’t hungry.', '**BH₃** reduces acids too, and leaves esters mostly alone.', '**Want the aldehyde?** Reduce to the alcohol, then oxidize with PCC.'], remember: 'Acid to alcohol: LiAlH₄. NaBH₄ watches.' },
        { kind: 'check', question: { id: '5D.9-3a', prompt: 'CH₃–CO–CH₂–CH₂–COOH is treated with NaBH₄, then with mild acid. What do you get first?', options: ['CH₃–CH(OH)–CH₂–CH₂–COOH', 'CH₃–CO–CH₂–CH₂–CH₂OH', 'CH₃–CH(OH)–CH₂–CH₂–CH₂OH', 'No reaction'], answer: 0, why: ['Only the ketone reacts. (It can then close to a lactone.)', 'NaBH₄ prefers the ketone.', 'That needs LiAlH₄.', 'The ketone does react.'] } },
        { kind: 'teach', title: 'Where acids come from', text: ['• **Oxidation:** a primary alcohol or an aldehyde with chromic acid or KMnO₄', '• **Hydrolysis:** esters, amides and also **nitriles** (R–C≡N) in hot acid', '• **Grignard + CO₂:** R–MgBr attacks CO₂, then acid is added. The chain grows by **one carbon**.', 'R–Br to R–CN to R–COOH also adds one carbon.'], remember: 'Longer by one: CO₂ or CN⁻.' },
        { kind: 'animate', title: 'How CO₂ leaves', intro: 'A β-keto acid, seen as a ring.', visual: DecarbSteps, steps: ['The acid has a second C=O in the **β position**. The H of the COOH can reach its oxygen: a **ring of six atoms**.', 'With some heat, **three pairs of electrons** move in a circle.', '**CO₂** breaks off, and an **enol** is left.', 'The enol turns into the stable **ketone**.'] },
        { kind: 'explore', title: 'Will it lose CO₂?', text: 'Decide first, then check.', visual: () => h(LoserQuiz) },
        { kind: 'teach', title: 'Who can do it?', text: ['• **β-keto acids:** a ketone remains', '• **1,3-diacids** (malonic acid type): an acid with one COOH remains', 'The rule: **C=O, CH₂, COOH** in a row. Not one carbon more, not one less.', '**This makes the malonic ester synthesis work** (see Gabriel in 5D.2): put a side chain on the carbon in the middle, then lose one COOH. The same with **acetoacetic ester** gives a **ketone**.', '**An ester can’t do it.** It has no H to hand over. First hydrolyze it to the acid, then heat.', '**In your body:** acetoacetate loses CO₂ and gives acetone. In the citric acid cycle, isocitrate is first oxidized to a β-keto acid, and then CO₂ leaves. α-Keto acids such as pyruvate need a helper, vitamin B₁.'], remember: 'β-keto: bye, CO₂.' },
        { kind: 'mnemonic', title: 'The right distance', phrase: 'COOH, one step (CH₂), C=O: “close enough to hold hands in a ring of SIX”', parts: [{ cue: 'One CH₂ between', means: 'Loses CO₂ with heat' }, { cue: 'Two CH₂ between', means: 'Too far' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Pop what loses CO₂', rounds: [{ target: 'loses CO₂ on gentle heating', hits: ['Acetoacetic acid', 'Malonic acid', 'HOOC–CHR–COOH'], misses: ['Acetic acid', 'Benzoic acid', 'Succinic acid', 'Stearic acid'], lesson: 'Only those with a C=O in the β position. In succinic acid the second COOH is too far away.' }] },
        { kind: 'check', question: { id: '5D.9-3b', prompt: 'Methylmalonic acid, HOOC–CH(CH₃)–COOH, is heated. What remains?', options: ['Propanoic acid', 'Acetic acid', 'Acetone', 'Ethane'], answer: 0, why: ['One CO₂ leaves: CH₃–CH₂–COOH.', 'The methyl side group stays, so there are three carbons.', 'There is no ketone.', 'Only one COOH leaves easily.'] } },
      ],
    },
    {
      id: '5D.9-4',
      title: 'Position two',
      emoji: '✌️',
      blurb: 'Substitution at the carbon next to the COOH.',
      covers: [8],
      slides: [
        { kind: 'story', title: 'The side door again', emoji: '🚪', text: ['You know from 5D.7 that the carbon next to a C=O gives away its H. Acids have such a carbon too: **position 2**, the **α-carbon**.', 'But an acid makes it harder. Before the α-H could go, the much more acidic H of the COOH is gone, and nobody wants to put a second minus on the molecule. So chemists use a small detour.'] },
        { kind: 'animate', title: 'α-Bromination', visual: AlphaSteps, steps: ['Position 2 carries at least one H.', '**Br₂ with a little PBr₃** (the Hell-Volhard-Zelinsky reaction): PBr₃ makes an **acyl bromide**, which forms an **enol** easily. The enol attacks Br₂. Water brings the acid back.', 'Br is a good leaving group. **Much NH₃** replaces it (SN2): an **amino acid**, racemic.'] },
        { kind: 'teach', title: 'What for?', text: ['The α-bromo acid is a crossroads:', '• **NH₃:** α-amino acid', '• **HO⁻:** α-hydroxy acid, such as lactic acid', '• **CN⁻:** a new C–C bond', 'It stops after **one** bromine, because the second enol forms more slowly.', 'The α-Br also makes the acid stronger: it pulls electrons.', '**Another way:** esters have no acidic O–H. With a strong base they give enolates that attack R–Br. Malonic ester is the best known.'], remember: 'Only the α-position. Not β, not γ.' },
        { kind: 'check', question: { id: '5D.9-4a', prompt: 'Which acid does not react with Br₂ and PBr₃ at position 2?', options: ['(CH₃)₃C–COOH', 'CH₃–COOH', 'CH₃CH₂–COOH', '(CH₃)₂CH–COOH'], answer: 0, why: ['Its α-carbon has no H, so there is no enol.', 'It has three α-H.', 'It has two.', 'It has one, which is enough.'] } },
        { kind: 'mnemonic', title: 'HVZ', phrase: 'Halogen Visits the Zone next door', parts: [{ cue: 'Halogen', means: 'Br from Br₂' }, { cue: 'Zone next door', means: 'The α-carbon, position 2' }], note: HOOK_NOTE },
        { kind: 'match', title: 'All reactions at a glance', intro: 'Match each reagent with what it does to an acid.', pairs: [['LiAlH₄', 'Primary alcohol'], ['ROH and H⁺', 'Ester'], ['Br₂ and PBr₃', 'Br at position 2'], ['SOCl₂', 'Acid chloride']] },
        { kind: 'check', question: { id: '5D.9-4b', prompt: 'Which acid is stronger, propanoic acid or 2-bromopropanoic acid?', options: ['2-bromopropanoic acid, because Br pulls electrons', 'Propanoic acid, because it is smaller', 'Both the same', 'Propanoic acid, because Br gives electrons'], answer: 0, why: ['It calms the negative carboxylate next door.', 'Size isn’t the point.', 'The pKa values differ by about 2.', 'Through the bonds, bromine pulls.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Carboxylic acids', sources: [], note: 'C=O and OH on one carbon.' },
    { id: 1, parent: 0, label: 'Properties', sources: [], note: 'Dimers with two hydrogen bonds, high boiling points.' },
    { id: 2, parent: 1, label: 'Acidity', sources: [], note: 'pKa 4 to 5. Pulling groups nearby make it stronger.' },
    { id: 3, parent: 0, label: 'At the carboxyl group', sources: [], note: 'Water leaves, a partner comes.' },
    { id: 4, parent: 3, label: 'Esters, lactones', sources: [], note: 'Acid catalyst, reversible. The bridge O is from the alcohol.' },
    { id: 5, parent: 3, label: 'Amides, lactams', sources: [], note: 'Need heat or activation, else only a salt.' },
    { id: 6, parent: 3, label: 'Anhydrides', sources: [], note: 'Two acids minus water.' },
    { id: 7, parent: 0, label: 'Reduction', sources: [], note: 'LiAlH₄ gives a primary alcohol. NaBH₄ doesn’t.' },
    { id: 8, parent: 0, label: 'Decarboxylation', sources: [], note: 'β-keto acids and 1,3-diacids, a ring of six.' },
    { id: 9, parent: 0, label: 'Position 2', sources: [], note: 'Br₂ and PBr₃, then NH₃: amino acids.' },
  ],
  connections: [
    { code: '5D.10', label: 'Acid derivatives', why: 'Esters, amides and anhydrides, sorted by temper.' },
    { code: '5D.5', label: 'Lipids', why: 'Fatty acids and their esters.' },
    { code: '5D.2', label: 'Amino acids', why: 'Every one carries a COOH, and Gabriel ends with loss of CO₂.' },
    { code: '5A.1', label: 'Acid-base equilibria', why: 'pKa, buffers and the ratio formula.' },
    { code: '5C.1', label: 'Separations', why: 'Extraction by changing the charge.' },
    { code: '1D.5', label: 'Citric acid cycle', why: 'Decarboxylation is how you breathe out carbon.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 5D.', 'Scope and key rules follow a point list made from your books: UWorld Organic Chemistry pp. 138–140, 171–185, 309–310 and 318, Examkrackers Organic Chemistry pp. 64–69 and your question sets. The finished lessons were compared with them, and every answer key was worked by hand.', 'The examples from the body, extraction with NaHCO₃ and the everyday examples are general reference knowledge. The pKa values are rounded from standard tables, and K = 4 is a typical value for simple esters.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice. The numbers are checked by automated tests.'],
}
