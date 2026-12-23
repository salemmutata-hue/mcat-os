import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ChainLab, EnergyPaths, GradeSteps, OxidationLab, OxidationSteps, PathLab, ProtectSteps, RouteTable, Sn1Steps, Sn2Steps, TosylateSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 5D.8 Alcohols: four lessons, in teaching order. */
export const alcohols: LearnSubtopic = {
  code: '5D.8',
  hook: 'Hand gel, antifreeze, sugar and cholesterol all carry an OH. It is a door handle: chemists turn it, and the molecule becomes something new.',
  passages: [
    {
      id: 'routes',
      title: 'Two ways to swap an OH',
      text: [
        'Chemists wanted to replace the OH of two chiral alcohols. They first made a tosylate from (R)-2-butanol and then added sodium azide. The tertiary alcohol (R)-3-methyl-3-hexanol was mixed directly with concentrated HCl.',
        'They determined the configuration of each product. For reactions 2 and 3 they also measured what happens to the rate when the concentration of azide or chloride is doubled (Table 1). In reaction 2, the ranking of the groups on the carbon is the same before and after.',
      ],
      figure: () => h(RouteTable),
    },
  ],
  lessons: [
    {
      id: '5D.8-1',
      title: 'A small group with big effects',
      emoji: '💧',
      blurb: 'Names, hydrogen bonds and acidity.',
      covers: [0, 1, 2],
      slides: [
        { kind: 'story', title: 'Half water, half oil', emoji: '🍸', text: ['Salad dressing separates into oil and vinegar. But pour vodka into water, and nothing separates.', 'Ethanol has two faces. One side, the OH, looks just like water. The other side, two carbons, looks like oil. With a short tail the water side wins. With a long tail the oil side does.'] },
        { kind: 'animate', title: 'Primary, secondary, tertiary', visual: GradeSteps, steps: ['Look at the **carbon that holds the OH** and count its **carbon neighbors**. One: **primary** (1°), as in ethanol.', 'Two: **secondary** (2°), as in 2-propanol, rubbing alcohol.', 'Three: **tertiary** (3°), as in tert-butanol. This one number decides about oxidation and substitution.'] },
        { kind: 'teach', title: 'Names', text: ['The ending is **-ol**. Take the longest chain with the OH and give the OH the **lowest number**: 2-butan**ol**.', 'Two OH groups make a **diol**: ethane-1,2-diol is antifreeze, also called ethylene glycol. Three make a **triol**: propane-1,2,3-triol is glycerol.', 'If a more important group is there (acid, aldehyde, ketone), the OH is only a prefix, **hydroxy-**. Lactic acid is 2-hydroxypropanoic acid.'], remember: '-ol if it rules, hydroxy- if it serves.' },
        { kind: 'explore', title: 'Make the tail longer', text: 'Add carbons and compare boiling point and solubility.', visual: () => h(ChainLab) },
        { kind: 'teach', title: 'Hydrogen bonds', text: ['O–H can **give** and **accept** hydrogen bonds. So alcohols:', '• boil **much higher** than alkanes, ethers or aldehydes of similar mass', '• mix with water if the chain is short (up to 3 carbons, also tert-butanol)', '**More OH groups:** higher boiling point. Glycerol is thick like syrup.', '**More branches:** lower boiling point, because the molecules touch less.'] },
        { kind: 'teach', title: 'How acidic?', text: ['Alcohols are **weak acids**, about as weak as water. **pKa:**', '• phenol: **10** (the ring shares the charge)', '• water: **15.7**', '• ethanol: **16**', '• tert-butanol: **18** (its bulky alkoxide is hard for the solvent to surround, and its carbon groups push electrons toward the O)', 'So the order is methanol, primary, secondary, tertiary, from more to less acidic.', 'Groups that **pull** electrons, such as CF₃, make an alcohol more acidic.', 'To take the H⁺ off completely you need a strong base such as NaH. NaOH is not enough for an alcohol, but it is enough for **phenol**. The product, RO⁻, is an **alkoxide**: a strong base and a nucleophile.'], remember: 'Phenol 10, alcohols 16 to 18.' },
        { kind: 'mnemonic', title: 'Count the neighbors', phrase: 'OH lives on a carbon. How many carbon neighbors does its HOUSE have?', parts: [{ cue: '1 neighbor', means: 'Primary' }, { cue: '2 neighbors', means: 'Secondary' }, { cue: '3 neighbors', means: 'Tertiary: no room for an H' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5D.8-1a', prompt: 'Diethyl ether and 1-butanol have the same formula, C₄H₁₀O. Which boils higher, and why?', options: ['1-butanol, because it can give hydrogen bonds', 'Diethyl ether, because it is symmetric', 'Both the same, because they are isomers', 'Diethyl ether, because it has more C–O bonds'], answer: 0, why: ['118 °C against 35 °C. The ether has no O–H.', 'Symmetry doesn’t raise the boiling point like that.', 'Isomers can differ a lot.', 'This doesn’t give hydrogen bonds.'] } },
      ],
    },
    {
      id: '5D.8-2',
      title: 'Up the oxidation ladder',
      emoji: '🪜',
      blurb: 'What oxidants make of each alcohol, and the way back.',
      covers: [3, 4],
      slides: [
        { kind: 'story', title: 'From wine to vinegar', emoji: '🍷', text: ['Leave a bottle of wine open for some weeks, and it turns sour. Bacteria have oxidized ethanol to acetic acid.', 'In your liver, the same happens in two steps. The first gives acetaldehyde, which causes much of a hangover. The second gives harmless acetate. Two rungs of a ladder.'] },
        { kind: 'animate', title: 'What an oxidation needs', intro: 'Here with a chromium reagent. You don’t have to draw this, but you should see the point.', visual: OxidationSteps, steps: ['The oxygen of the alcohol binds to **chromium**, which is hungry for electrons.', 'The **H on the carbon** leaves as H⁺. Its electrons form the new C=O bond, and chromium takes the electrons of the O–Cr bond.', 'So the carbon needs **at least one H**. That is the whole secret of the table on the next slides.'] },
        { kind: 'teach', title: 'The ladder', text: ['**Primary:** alcohol, then **aldehyde**, then **carboxylic acid**', '**Secondary:** alcohol, then **ketone**. End.', '**Tertiary:** nothing.', '**How far does a primary alcohol go?**', '• **PCC** (mild, no water): stops at the **aldehyde**', '• **Chromic acid** (Na₂Cr₂O₇ or CrO₃ in acid), **KMnO₄**: on to the **acid**', 'With water, the aldehyde becomes a hydrate with two OH groups. This hydrate still has an H on its carbon, so it is oxidized again.'], remember: 'PCC: Primary to Carbonyl, then Cut.' },
        { kind: 'explore', title: 'Try all six', text: 'Choose an alcohol and an oxidant. Watch the number of H on the carbon.', visual: () => h(OxidationLab) },
        { kind: 'check', question: { id: '5D.8-2a', prompt: 'An unknown C₄H₁₀O turns orange chromic acid green and becomes a ketone. Which alcohol is it?', options: ['2-butanol', '1-butanol', 'tert-butanol', '2-methyl-1-propanol'], answer: 0, why: ['Secondary alcohols give ketones.', 'Primary: it gives an acid.', 'Tertiary: no reaction.', 'It is primary and gives an acid.'] } },
        { kind: 'teach', title: 'In the body', text: ['Cells oxidize alcohols with **NAD⁺**. It takes a hydride (H⁻) from the carbon, and an H⁺ goes to water. NAD⁺ becomes NADH.', '• ethanol to acetaldehyde (alcohol dehydrogenase)', '• lactate to pyruvate', '• malate to oxaloacetate', 'Old **breath tests** for drivers used orange dichromate. Ethanol turned it green.'], remember: 'More bonds to O, fewer to H: oxidized.' },
        { kind: 'teach', title: 'Where alcohols come from', text: ['The way back down the ladder is a **reduction**:', '• **NaBH₄:** aldehydes and ketones', '• **LiAlH₄:** these and also acids and esters', '**Building a longer chain:** a Grignard reagent (R–MgBr) attacks a C=O. With formaldehyde you get a primary alcohol, with other aldehydes a secondary, with ketones a tertiary one.', '**From an alkene:** add water with acid.'] },
        { kind: 'match', title: 'What do you get?', intro: 'Match each start with its product.', pairs: [['1° alcohol + PCC', 'Aldehyde'], ['1° alcohol + chromic acid', 'Carboxylic acid'], ['2° alcohol + PCC', 'Ketone'], ['3° alcohol + PCC', 'No reaction']] },
        { kind: 'mnemonic', title: 'Stop signs', phrase: 'Primary may climb twice, secondary once, tertiary stays on the ground', parts: [{ cue: 'Twice', means: 'Two H: aldehyde, acid' }, { cue: 'Once', means: 'One H: ketone' }, { cue: 'Ground', means: 'No H' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5D.8-2b', prompt: 'Glycerol has two primary OH groups and one secondary. Which product forms if only the secondary OH is oxidized?', options: ['Dihydroxyacetone', 'Glyceraldehyde', 'Glyceric acid', 'Propane'], answer: 0, why: ['A ketone in the middle.', 'That comes from oxidizing one end.', 'That comes from oxidizing one end twice.', 'That would be a reduction.'] } },
      ],
    },
    {
      id: '5D.8-3',
      title: 'Swap partners: SN1 and SN2',
      emoji: '🔄',
      blurb: 'Two ways to replace a leaving group.',
      covers: [5],
      slides: [
        { kind: 'story', title: 'Two ways to change a tenant', emoji: '🏠', text: ['A flat has a tenant, and someone new wants to move in.', '**Way one:** the new one pushes in through the back door while the old one falls out the front. All in one moment. (SN2)', '**Way two:** the old tenant moves out first. The flat stands empty for a while. Then anyone who comes by moves in, by either door. (SN1)'] },
        { kind: 'animate', title: 'SN2: all at once', visual: Sn2Steps, steps: ['The nucleophile attacks **from behind**, opposite to the leaving group X.', '**One step.** Both molecules meet here, so the rate depends on **both**: rate = k[substrate][nucleophile].', 'The other three groups flip over like an umbrella in the wind: **inversion**.'] },
        { kind: 'animate', title: 'SN1: one after the other', visual: Sn1Steps, steps: ['**Slow step:** the leaving group goes alone. The rate depends **only on the substrate**: rate = k[substrate].', 'What remains is a **carbocation**, flat and open on both sides. More carbon neighbors make it more **stable**: tertiary is best.', '**Fast step:** the nucleophile comes from either side. From a chiral start you get **mostly racemic** product. If the molecule has a second chiral center, the two products are **diastereomers** instead. Before that, the carbocation may **rearrange**: an H or CH₃ moves over if this gives a more stable cation.'] },
        { kind: 'teach', title: 'What decides?', text: ['**1. The carbon.** SN2 needs room: **methyl > primary > secondary**, never tertiary. SN1 needs a stable cation: **tertiary > secondary**. Benzylic and allylic carbons can do both.', '**2. The nucleophile.** SN2 wants a **strong** one (HO⁻, N₃⁻, CN⁻, I⁻). SN1 doesn’t care.', '**3. The solvent.** Both need a polar one. **Aprotic** (acetone, DMSO, DMF) leaves the nucleophile naked: SN2. **Protic** (water, alcohols) calms the ions: SN1.', '**4. The leaving group.** Both need a good one: a weak base, such as I⁻, Br⁻, Cl⁻, water or a sulfonate.'] },
        { kind: 'explore', title: 'Two hills or one?', text: 'Compare the energy along both paths.', visual: () => h(EnergyPaths) },
        { kind: 'teach', title: 'The rival: elimination', text: ['The attacker can also grab an **H from the neighbor carbon**. Then the leaving group goes and a **C=C** forms. This is **elimination**.', '**E2:** one step, with a **strong base**. Bulky bases such as tert-butoxide only do this.', '**E1:** the leaving group goes first, as in SN1. Heat favors it.', '**Alcohols:** hot **concentrated acid** takes water out, mostly by E1. Tertiary alcohols do it most easily. The **alkene with more carbon groups** on its C=C wins (**Zaitsev’s rule**).', '**The way back:** cold **dilute** acid adds water to an alkene again.'], remember: 'Hot and concentrated: water out. Cold and dilute: water in.' },
        { kind: 'explore', title: 'Be the judge', text: 'Set the scene and read the verdict. When does a secondary carbon change sides?', visual: () => h(PathLab) },
        { kind: 'teach', title: 'And alcohols?', text: ['**HO⁻ is a strong base and a terrible leaving group.** An alcohol doesn’t react with NaBr.', '**Trick 1: acid.** H⁺ on the OH turns it into **H₂O**, a good leaving group. With HBr or HCl, tertiary alcohols then react by SN1, primary ones by SN2.', '**Trick 2: a sulfonate.** See the next lesson.', '**Trick 3:** SOCl₂ or PBr₃ make R–Cl or R–Br in mild conditions. PBr₃ works by **SN2**: it **inverts**, and it fails with tertiary alcohols.', '**The Lucas test** (ZnCl₂ and HCl) uses SN1 to tell alcohols apart. **Tertiary:** cloudy at once. **Secondary:** after some minutes. **Primary:** nothing at room temperature.', 'With strong acid, heat and no good nucleophile, water leaves for good, and an **alkene** forms.'], remember: 'No OH⁻ leaves. Give it an H⁺ first.' },
        { kind: 'teach', title: 'The alcohol as attacker', text: ['The oxygen has lone pairs, so an alcohol can also be the **nucleophile**. As an **alkoxide** (RO⁻) it is a strong one.', '• alkoxide + **primary** halide: an **ether**, by SN2 (Williamson)', '• alcohol + carboxylic acid: an **ester** (5D.9)', '• alcohol + phosphoric acid: a **phosphate ester**, as in DNA', 'Look at which bond breaks. **O–H breaks:** the alcohol was the nucleophile. **C–O breaks:** its carbon was attacked.'], remember: 'O–H breaks: attacker. C–O breaks: attacked.' },
        { kind: 'mnemonic', title: 'One or two', phrase: 'SN1: ONE in the rate, a pause, tertiary, racemic. SN2: TWO in the rate, TWOgether, back door, flipped', parts: [{ cue: '1', means: 'Rate depends on one: the substrate' }, { cue: '2', means: 'Rate depends on two: substrate and nucleophile' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Which camp?', rounds: [{ target: 'favors SN2', hits: ['Primary carbon', 'Strong nucleophile', 'DMSO', 'Methyl'], misses: ['Tertiary carbon', 'Water as solvent', 'Carbocation'], lesson: 'Room, a strong attacker and a solvent that doesn’t cage it.' }, { target: 'belongs to SN1', hits: ['Carbocation', 'Racemic mixture', 'Rearrangement', 'Tertiary carbon'], misses: ['Inversion only', 'One step', 'Back door'], lesson: 'The pause with a cation explains all of them.' }] },
        { kind: 'check', question: { id: '5D.8-3a', prompt: 'Doubling the nucleophile doesn’t change the rate, and the product is racemic. Which mechanism is it?', options: ['SN1', 'SN2', 'Oxidation', 'Can’t be told'], answer: 0, why: ['The nucleophile comes after the slow step, from both sides.', 'Then the rate would double.', 'No.', 'Both hints point to the same answer.'] } },
      ],
    },
    {
      id: '5D.8-4',
      title: 'New clothes for OH',
      emoji: '🧥',
      blurb: 'Mesylates, tosylates and protecting groups.',
      covers: [6, 7],
      slides: [
        { kind: 'story', title: 'The guest who won’t leave', emoji: '🛋️', text: ['Some guests never go home. OH is like that. But put a warm coat on such a guest and call a taxi, and they leave happily.', 'Other times you want the guest to stay and **not take part** in the work. Then you put them under a cover for a while. Coats for leaving, covers for waiting: that is this lesson.'] },
        { kind: 'animate', title: 'The coat: a tosylate', visual: TosylateSteps, steps: ['With **TsCl** (tosyl chloride) and a weak base such as pyridine, the **oxygen** attacks **sulfur**. Chloride leaves.', 'The result is a **tosylate**. The C–O bond was **not broken**, so the **configuration stays**.', 'A sulfonate shares its minus over three oxygens. It is a very weak base and a **great leaving group**. An SN2 reaction now **inverts** the carbon.'] },
        { kind: 'teach', title: 'Mesylate or tosylate', text: ['• **Mesylate (OMs):** from **MsCl**, with a CH₃ on sulfur', '• **Tosylate (OTs):** from **TsCl**, with a methylbenzene ring on sulfur', 'Both do the same job.', '**Why not just use acid?** Strong acid can cause carbocations, rearrangements and damage to other groups. The way through a sulfonate is mild and gives **clean inversion**.', '**Count the flips:** making the sulfonate 0, SN2 1.'], remember: 'Coat on: nothing flips. Coat off by SN2: one flip.' },
        { kind: 'check', question: { id: '5D.8-4a', prompt: 'You want to turn (R)-2-butanol into (R)-2-butanol with another oxygen isotope, keeping the configuration. How many SN2 steps do you need?', options: ['Two', 'One', 'None, a tosylate is enough', 'Three'], answer: 0, why: ['Each SN2 inverts, so two bring you back.', 'One gives S.', 'Making a tosylate doesn’t replace the oxygen.', 'An odd number inverts.'] } },
        { kind: 'animate', title: 'The cover: a protecting group', visual: ProtectSteps, steps: ['An OH has an acidic H. It destroys Grignard reagents and strong bases, and oxidants attack it.', 'Cover it as a **silyl ether** (with TMS-Cl or TBS-Cl). Now it is quiet.', 'Do the other reaction.', 'Take the cover off with **fluoride** (F⁻ loves silicon) or with acid and water. The OH is back.'] },
        { kind: 'teach', title: 'Other covers', text: ['• **THP ether:** made with acid and dihydropyran. It is an **acetal**, so it is stable in base and goes off in aqueous acid.', '• **Benzyl ether:** goes off with H₂ and a palladium catalyst.', '• **Diols** can be covered by acetone and acid, as a cyclic **acetal**.', 'A good cover goes **on easily**, **survives** the reaction and comes **off gently**. And every cover costs two extra steps.'], remember: 'On, wait, off.' },
        { kind: 'match', title: 'Coat or cover?', intro: 'Match each group with its purpose.', pairs: [['Tosylate', 'Good leaving group'], ['Silyl ether', 'Cover, off with fluoride'], ['THP ether', 'Cover, off with acid and water'], ['Free OH', 'Poor leaving group']] },
        { kind: 'mnemonic', title: 'Ms and Ts', phrase: 'Mesyl is for METHYL, Tosyl is for TOLuene. Both say: “Time to go!”', parts: [{ cue: 'Mesyl', means: 'CH₃–SO₂–' }, { cue: 'Tosyl', means: 'CH₃–C₆H₄–SO₂–' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5D.8-4b', prompt: 'Which step sets a silyl-protected alcohol free?', options: ['Adding a fluoride salt', 'Adding NaBH₄', 'Adding PCC', 'Adding NaOH in the cold for a minute'], answer: 0, why: ['Silicon forms a very strong bond with fluorine.', 'It reduces C=O groups.', 'It oxidizes free alcohols.', 'Silyl ethers survive this.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Alcohols', sources: [], note: 'C–OH: half water, half oil.' },
    { id: 1, parent: 0, label: 'Properties', sources: [], note: 'High boiling points, short ones mix with water.' },
    { id: 2, parent: 1, label: 'Acidity', sources: [], note: 'pKa 16 to 18, phenol 10.' },
    { id: 3, parent: 0, label: 'Oxidation', sources: [], note: 'Needs an H on the carbon.' },
    { id: 4, parent: 3, label: 'PCC', sources: [], note: 'Primary stops at the aldehyde.' },
    { id: 5, parent: 3, label: 'Chromic acid', sources: [], note: 'Primary goes on to the acid.' },
    { id: 6, parent: 0, label: 'Substitution', sources: [], note: 'OH⁻ never leaves by itself.' },
    { id: 7, parent: 6, label: 'SN2', sources: [], note: 'One step, inversion, needs room.' },
    { id: 8, parent: 6, label: 'SN1', sources: [], note: 'Carbocation, mostly racemic, tertiary.' },
    { id: 9, parent: 6, label: 'Mesylate, tosylate', sources: [], note: 'Good leaving groups, made with retention.' },
    { id: 10, parent: 0, label: 'Protection', sources: [], note: 'Silyl ether, off with fluoride.' },
  ],
  connections: [
    { code: '5D.7', label: 'Aldehydes and ketones', why: 'One rung up the ladder.' },
    { code: '5D.9', label: 'Carboxylic acids', why: 'The top rung, and partners in esters.' },
    { code: '5D.11', label: 'Phenols', why: 'An OH on a benzene ring plays by other rules.' },
    { code: '5B.1', label: 'Covalent bond', why: 'R and S, and what inversion means.' },
    { code: '5E.4', label: 'Kinetics', why: 'Where the rate laws of SN1 and SN2 come from.' },
    { code: '5D.6', label: 'Carbohydrates', why: 'Sugars are full of OH groups.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 5D.', 'Scope and key rules follow a point list made from your books: UWorld Organic Chemistry pp. 133–135, 197–229 and 301–321, Examkrackers Organic Chemistry pp. 44–50 and your question sets. The finished lessons were compared with them, and every answer key was worked by hand.', 'The examples from the body and from everyday life are general reference knowledge. Boiling points and solubilities are rounded values from standard tables.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice. The rules and numbers are checked by automated tests.'],
}
