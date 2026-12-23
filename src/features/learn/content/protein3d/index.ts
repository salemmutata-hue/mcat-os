import { createElement as h } from 'react'
import { proteinStructure } from '@/features/lab/biochem/protein'
import type { LearnSubtopic } from '../../types'
import { Balance, ChaperoneSteps, EnzymeTables, FunnelSteps, GelLab, OilMerge, SubunitSteps, WaterCage } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 5D.3 The three-dimensional protein structure: four lessons, in teaching order. */
export const protein3d: LearnSubtopic = {
  code: '5D.3',
  hook: 'A boiled egg never turns clear again. The reason is water, grease and a shape that is easy to lose.',
  passages: [
    {
      id: 'enzyme',
      title: 'Taking an enzyme apart',
      text: [
        'Researchers purified an enzyme from a heat-loving fungus. It is made of two kinds of chains, A (60 kDa) and B (40 kDa). They measured the mass of the whole enzyme by size-exclusion chromatography. Then they ran SDS-PAGE with and without DTT, a reducing agent (Table 1).',
        'Next, they heated the enzyme slowly under four conditions and measured the melting temperature, Tm (Table 2). The substrate analog fits the active site, but the enzyme can’t change it.',
      ],
      figure: () => h(EnzymeTables),
    },
  ],
  lessons: [
    {
      id: '5D.3-1',
      title: 'Water does the folding',
      emoji: '💧',
      blurb: 'The hydrophobic effect and the layer of water around a protein.',
      covers: [1, 2],
      slides: [
        { kind: 'story', title: 'The party corner', emoji: '🕺', text: ['At a party everybody dances, except a few people who don’t like to dance. Around each of them the dancers have to line up neatly so that nobody bumps into them. That is no fun for the dancers.', 'Then the non-dancers move into one corner. Fewer dancers have to stand in line, and the rest are free. Nobody pushed the non-dancers together because they love each other. The **dancers** gained their freedom.', 'The dancers are water. The non-dancers are the nonpolar side chains.'] },
        { kind: 'animate', title: 'The cage of water', visual: WaterCage, steps: ['**Free water.** Each molecule makes and breaks hydrogen bonds in all directions. Many arrangements are possible: high **entropy**.', '**Two nonpolar groups come in.** They offer no hydrogen bonds. The water next to them lines up in an ordered shell, the **solvation layer**. Its entropy falls.', '**The groups touch.** Together they show less surface. Part of the shell is released, and the entropy of water **rises**. (Drawing: the number of waters is only an example.)'] },
        { kind: 'explore', title: 'Merge the drops', text: 'Eight drops of oil merge into fewer, larger ones. Watch how the surface shrinks.', visual: () => h(OilMerge) },
        { kind: 'teach', title: 'The hydrophobic effect', text: ['Nonpolar groups gather in water because this **frees ordered water**. That is the **hydrophobic effect**.', 'At room temperature it is mainly driven by **entropy**: ΔS of the water is positive, so −TΔS is negative and ΔG falls.', 'A common mistake is to say that nonpolar groups “bond” with each other. Once they touch, London forces help. But the push comes from the water.', 'The same effect builds **membranes, micelles** and the **core of proteins**.'], remember: 'The oil doesn’t love oil. The water wants its freedom.' },
        { kind: 'teach', title: 'Two layers of a protein', text: ['**Inside:** nonpolar side chains, such as valine, leucine, isoleucine, phenylalanine and methionine.', '**Outside:** charged and polar side chains. Water surrounds them in a solvation layer too, but here it forms **good contacts** with the charges and dipoles. This keeps the protein dissolved.', 'A polar group can sit inside if it has a partner, such as a hydrogen bond or an opposite charge.', '**Membrane proteins** turn the rule around: the belt that touches the fatty membrane is nonpolar.'], remember: 'Look at what touches the protein: water wants polar, fat wants nonpolar.' },
        { kind: 'check', question: { id: '5D.3-1a', prompt: 'Two nonpolar side chains come together in water. Which entropy change is the driving force?', options: ['The entropy of water rises', 'The entropy of the chain rises', 'The entropy of water falls', 'No entropy changes'], answer: 0, why: ['Ordered water is released from the shell.', 'The chain becomes more ordered.', 'That happens when a nonpolar group is exposed.', 'Entropy is the main part of this effect.'] } },
        { kind: 'mnemonic', title: 'Who pushes?', phrase: 'Greasy guys group, water goes wild', parts: [{ cue: 'Greasy guys group', means: 'Nonpolar side chains gather inside' }, { cue: 'Water goes wild', means: 'Released water gains entropy' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5D.3-1b', prompt: 'You find a protein whose surface has a wide band of leucine and valine. Where does it most likely live?', options: ['Across a cell membrane', 'Dissolved in blood plasma', 'Dissolved in the cytosol', 'Inside the DNA double helix'], answer: 0, why: ['The greasy band fits the fatty middle of the membrane.', 'The band would make it clump there.', 'The same problem.', 'There is no room for it there.'] } },
      ],
    },
    {
      id: '5D.3-2',
      title: 'A shape on the edge',
      emoji: '⚖️',
      blurb: 'Conformational stability: what holds a fold and how little it takes to lose it.',
      covers: [0, 4],
      slides: [
        { kind: 'story', title: 'A tent in the wind', emoji: '⛺', text: ['A tent is held up by many small ropes. No single rope is strong. If you loosen a few, the tent sags. If you loosen a few more, it falls all at once.', 'A folded protein is such a tent. Hundreds of weak contacts pull one way, and the wish of the chain to wiggle freely pulls the other way. The fold wins, but only just.'] },
        { kind: 'teach', title: 'Conformation and stability', text: ['A **conformation** is a shape you can reach without breaking covalent bonds. The working shape is the **native** conformation.', '**Conformational stability** is the difference in free energy between the folded and the unfolded form. For most proteins it is small, about **20 to 60 kJ/mol**. That equals only a few hydrogen bonds.', 'This has a benefit. A protein that is not too stiff can **change its shape** when it binds something, and the cell can recycle it.'], remember: 'Two huge forces, a tiny difference.' },
        { kind: 'teach', title: 'The score sheet', text: ['**For the fold:**', '• hydrophobic effect: **the largest part**', '• London forces in the tight core', '• hydrogen bonds: many, but a **small net gain**, because the open chain can bond with water', '• salt bridges: a little, more if they are buried', '• disulfide bonds: they hold the **open** chain on a short leash, so it has less freedom to gain', '**Against the fold:**', '• the chain loses its freedom: **conformational entropy** falls', '• like charges push each other apart', '**One detail:** freed water always pays back part of the entropy the chain loses, and in simple cases more than all of it. Near the melting point the ordered shell is looser, so less is paid back, and the total ΔS of folding is often **negative**. That is why heat can melt a protein.'] },
        { kind: 'explore', title: 'Tip the balance', text: 'Warm the protein, or weaken its contacts. When does the fold lose?', visual: () => h(Balance) },
        { kind: 'check', question: { id: '5D.3-2a', prompt: 'Near the melting point of a typical protein, ΔH and ΔS of folding are both negative (counting chain and water together). When is the protein folded?', options: ['At low temperature', 'At high temperature', 'At every temperature', 'Never'], answer: 0, why: ['Then the unfavorable −TΔS term is small.', 'Then −TΔS wins and it unfolds.', 'It would need a positive ΔS.', 'It would need a positive ΔH.'] } },
        { kind: 'animate', title: 'Down the funnel', intro: 'A chain can’t try all its shapes. That would take longer than the age of the universe. So how does it find the right one?', visual: FunnelSteps, steps: ['At the rim are the **unfolded** forms: many shapes, high free energy.', 'Greasy parts gather and small helices form. Each good contact leaves fewer shapes to try.', 'Some chains fall into a **side pocket**, a wrong fold. They have to open up a bit to go on.', 'At the bottom is the **native** form. Many paths lead to it, and small proteins get there in milliseconds to seconds.'] },
        { kind: 'teach', title: 'Balls, ropes and noodles', text: ['• **Globular** proteins are round and dissolve in water: enzymes, antibodies, hemoglobin.', '• **Fibrous** proteins are long and tough, and hardly dissolve: collagen in tendons, keratin in hair.', '• **Intrinsically disordered** proteins have no fixed shape, or only one when they meet a partner.', '**A healthy protein moves.** Its shape shifts when a **ligand** binds, when pH, salt or temperature change, when a **phosphate** is added, or through a mutation. Cells use this as a switch.'], remember: 'Shape is not a statue. It is a pose.' },
        { kind: 'match', title: 'What does it do?', intro: 'Match each player with its effect on the fold.', pairs: [['Hydrophobic effect', 'Drives folding the most'], ['Conformational entropy', 'Works against folding'], ['Disulfide bond', 'The only covalent helper'], ['Salt bridge', 'Pairs a plus with a minus']] },
        { kind: 'mnemonic', title: 'The forces of the fold', phrase: 'Hungry Hippos Love Salty Donuts', parts: [{ cue: 'Hungry', means: 'Hydrophobic effect (first and largest)' }, { cue: 'Hippos', means: 'Hydrogen bonds' }, { cue: 'Love', means: 'London forces' }, { cue: 'Salty', means: 'Salt bridges' }, { cue: 'Donuts', means: 'Disulfides' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5D.3-2b', prompt: 'A new disulfide bond makes a protein more stable. What is the main reason?', options: ['The unfolded chain has less freedom, so unfolding gains less entropy', 'The bond adds many hydrogen bonds', 'It makes the peptide bonds stronger', 'It lets more water into the core'], answer: 0, why: ['A chain with a bridge can’t open as far.', 'It adds none.', 'They don’t change.', 'That would make it less stable.'] } },
      ],
    },
    {
      id: '5D.3-3',
      title: 'Better together',
      emoji: '🧩',
      blurb: 'Quaternary structure, and how a gel reveals it.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'Four rowers, one boat', emoji: '🚣', text: ['Four rowers can each sit in their own boat. In one boat they feel each other’s stroke and find a common rhythm.', 'Many proteins work the same way. Hemoglobin is a boat with four rowers. When one of them picks up oxygen, the others feel it.'] },
        { kind: 'animate', title: 'Building hemoglobin', visual: SubunitSteps, steps: ['Each chain, or **subunit**, folds on its own first. That is its tertiary structure.', 'On the surface, some nonpolar patches are left. In water they have the same wish as before: to be hidden.', 'The patches meet, and hydrogen bonds and salt bridges help. Four chains make one **tetramer**. This is the **quaternary structure**.'] },
        { kind: 'teach', title: 'The rules', text: ['Quaternary structure exists only with **two or more chains**. Myoglobin has one chain, so it has none.', 'It is held by the **same contacts as tertiary structure**, only between chains. Some proteins, such as antibodies, add disulfide bonds.', '**Names:** dimer (2), trimer (3), tetramer (4). *Homo* means equal chains, *hetero* means different ones. Hemoglobin is a heterotetramer, α₂β₂. You can also see it as a pair of αβ dimers.', '**Not to be confused:** a **domain** is a part of **one** chain that folds by itself. A **subunit** is a whole chain.'], remember: 'More than one chain, or no fourth level.' },
        { kind: 'teach', title: 'Why bother?', text: ['• **Teamwork:** binding at one subunit changes the others (**cooperativity**). See 5D.4.', '• **Control:** a signal can bind to one subunit and switch another.', '• **Stability:** less surface for the same volume.', '• **Saving DNA:** one short gene can make a large structure. A virus shell is built from many copies of a few proteins.'] },
        { kind: 'teach', title: 'Weighing the parts', text: ['**SDS** is a detergent. It unfolds proteins and coats them with negative charge, about the same amount for each gram. So all of them run to the **anode**, and only **size** matters: small ones run farther. This is **SDS-PAGE**.', 'SDS separates subunits that are held by weak contacts. For **disulfide** bonds you also need a **reducing agent**, such as DTT or β-mercaptoethanol.', 'Compare the bands with the mass of the whole protein, and you can work out how it is built.'], remember: 'SDS cuts the ropes, a reducing agent opens the locks.' },
        { kind: 'explore', title: 'Run the gel', text: 'Choose a protein and compare the lanes. Which one changes when the reducing agent is added?', visual: () => h(GelLab) },
        { kind: 'check', question: { id: '5D.3-3a', prompt: 'A protein gives one band at 80 kDa with SDS and one band at 40 kDa with SDS and DTT. What is it?', options: ['Two 40 kDa chains joined by disulfide bonds', 'One 80 kDa chain', 'Two 40 kDa chains held by weak contacts', 'Two 80 kDa chains'], answer: 0, why: ['Only the reducing agent takes them apart.', 'DTT wouldn’t halve it.', 'Then SDS alone would give 40.', 'Then 40 could never appear.'] } },
        { kind: 'mnemonic', title: 'Level four', phrase: 'QUATernary: a QUARTET plays together', parts: [{ cue: 'Quartet', means: 'Several chains, one piece of music' }, { cue: 'Soloist', means: 'Myoglobin, one chain, no fourth level' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5D.3-3b', prompt: 'Which change is most likely to split a dimer without unfolding its chains?', options: ['Changing a leucine in the contact area to lysine', 'Cutting all peptide bonds', 'Boiling it in SDS', 'Changing a lysine far away from the contact area to arginine'], answer: 0, why: ['A charge in the greasy patch spoils the contact.', 'Then nothing would be left.', 'That unfolds the chains too.', 'It is far away and keeps its plus.'] } },
      ],
    },
    {
      id: '5D.3-4',
      title: 'Unfolding and folding back',
      emoji: '🍳',
      blurb: 'Denaturing, melting curves, chaperones and misfolding.',
      covers: [4],
      slides: [
        { kind: 'story', title: 'The egg and the hair iron', emoji: '🥚', text: ['Egg white is clear and runny, because its proteins float around as neat little balls. Heat opens them. Their greasy insides find each other, and all chains tangle into one white net. It never goes back.', 'Lemon juice does the same to raw fish: acid instead of heat. The fish turns white without a stove.'] },
        { kind: 'teach', title: 'What denaturing means', text: ['**Denaturing** is the loss of the native shape: secondary, tertiary and quaternary structure go, and with them the **function**.', 'The **primary structure stays**. No peptide bond is broken. If the chain is cut, that is **hydrolysis**, a different thing.', '**Who breaks what?**', '• **heat:** shaking breaks the weak contacts', '• **extreme pH:** changes charges, so salt bridges and hydrogen bonds go', '• **much salt:** its ions compete for the salt bridges. pH and salt mostly disturb the surface, and the core often stays', '• **urea and guanidinium chloride:** form hydrogen bonds with the chain and are a better home for greasy parts than water', '• **SDS:** wraps around nonpolar parts and adds negative charge', '• **reducing agents:** open **only disulfides**', '• **alcohol:** disturbs the hydrophobic effect and hydrogen bonds'], remember: 'Denatured is a melted snowman, not a chopped one: all the snow is still there.' },
        { kind: 'explore', title: 'Melt it', text: 'Heat the protein, add urea, and tap the treatments to see which levels they break.', visual: () => h(proteinStructure.Explore), lab: { id: 'protein-structure', label: 'Protein structure' } },
        { kind: 'teach', title: 'Reading a melting curve', text: ['The curve is **S-shaped**. Once a few contacts go, the rest have less support and go too. Unfolding is **cooperative**.', 'At **Tm**, half is unfolded, and ΔG of folding is 0. A **higher Tm** means a more stable protein.', '• more salt bridges or disulfides: often a higher Tm', '• urea or a pH far from normal: a lower Tm', '• more urea needed to unfold it: also a sign of a more stable protein', '• a bound **ligand**: usually a higher Tm, because it holds the folded form. Labs search for new drugs this way.'], remember: 'Curve moves right: more stable.' },
        { kind: 'check', question: { id: '5D.3-4a', prompt: 'Wild-type protein melts at 58 °C, a mutant at 47 °C. What follows?', options: ['The mutant is less stable', 'The mutant is more stable', 'The mutant has no peptide bonds', 'The mutant can’t work at 20 °C'], answer: 0, why: ['It loses its fold at a lower temperature.', 'Then its Tm would be higher.', 'Then there would be no protein.', 'At 20 °C it is far below Tm and probably folded.'] } },
        { kind: 'teach', title: 'Anfinsen’s test', text: ['Christian Anfinsen unfolded **ribonuclease** with urea and a reducing agent. Then he removed both. The enzyme **folded back** (it **renatured**) and worked again.', 'Conclusion: the **sequence** holds all the information for the shape.', 'He also removed only the reducing agent first, with urea still there. The four disulfides closed between random partners, and only about 1% of the activity came back. The weak contacts have to bring the right cysteines together **before** the bridges close.', 'The egg can’t do this, because its crowded chains tangle with each other.'] },
        { kind: 'animate', title: 'Help from chaperones', visual: ChaperoneSteps, steps: ['A cell is crowded. New or heated chains show their greasy parts, and those stick to the parts of other chains. This is **aggregation**.', '**Chaperones** cover the greasy parts. Some, the chaperonins, form a barrel in which one chain can fold alone. They use **ATP**.', 'The chaperone gives no plan. The sequence still decides the shape. Heat makes cells produce more of them, so many are called **heat shock proteins**.'] },
        { kind: 'teach', title: 'When folding goes wrong', text: ['Cells mark badly folded proteins with **ubiquitin** and shred them in the **proteasome**. If this is not enough, clumps form.', '• **Amyloid:** proteins stack as long β sheets. Found in Alzheimer’s disease, for example.', '• **Prions:** a misfolded protein makes **normal copies with the same sequence** misfold too. No DNA or RNA is needed. Examples are Creutzfeldt-Jakob disease and mad cow disease.', '• **Cystic fibrosis:** the most common mutation makes a channel fold badly, so the cell destroys it before it reaches the membrane.', 'Prions are the exception to “one sequence, one shape”.'], remember: 'Prion: a bad shape that is catching.' },
        { kind: 'mnemonic', title: 'What denatures?', phrase: 'Hot Pans Usually Spoil Raw Eggs', parts: [{ cue: 'Hot', means: 'Heat' }, { cue: 'Pans', means: 'pH far from normal' }, { cue: 'Usually', means: 'Urea' }, { cue: 'Spoil', means: 'SDS' }, { cue: 'Raw', means: 'Reducing agents (disulfides only)' }, { cue: 'Eggs', means: 'Ethanol' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Pop what breaks', rounds: [{ target: 'lost when heat denatures a protein', hits: ['α helix', 'β sheet', 'Tertiary fold', 'Function'], misses: ['Sequence', 'Peptide bonds', 'Mass of the chain'], lesson: 'Everything above the primary structure goes.' }, { target: 'opens disulfide bonds', hits: ['DTT', 'β-mercaptoethanol'], misses: ['Urea', 'SDS', 'Heat', 'Ethanol', 'Salt'], lesson: 'Only reducing agents turn S–S into two S–H.' }] },
        { kind: 'check', question: { id: '5D.3-4b', prompt: 'What do chaperones change?', options: ['How often chains reach the right fold', 'The amino acid sequence', 'The final native shape', 'The number of peptide bonds'], answer: 0, why: ['They prevent wrong contacts and open wrong folds.', 'The gene sets it.', 'The sequence sets it.', 'They don’t cut or join chains.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: '3D protein structure', sources: [], note: 'A fold held by many weak contacts.' },
    { id: 1, parent: 0, label: 'Hydrophobic effect', sources: [], note: 'The main driving force.' },
    { id: 2, parent: 1, label: 'Solvation layer', sources: [], note: 'Ordered water around nonpolar groups.' },
    { id: 3, parent: 1, label: 'Entropy of water', sources: [], note: 'Rises when nonpolar surface is hidden.' },
    { id: 4, parent: 0, label: 'Stability', sources: [], note: 'Only about 20 to 60 kJ/mol.' },
    { id: 5, parent: 4, label: 'Against the fold', sources: [], note: 'The chain loses its freedom.' },
    { id: 6, parent: 4, label: 'Folding funnel', sources: [], note: 'Many paths, one lowest point.' },
    { id: 7, parent: 0, label: 'Quaternary', sources: [], note: 'Two or more chains.' },
    { id: 8, parent: 7, label: 'SDS-PAGE', sources: [], note: 'Sorts by mass. DTT opens disulfides.' },
    { id: 9, parent: 0, label: 'Denaturing', sources: [], note: '2°, 3° and 4° go. 1° stays.' },
    { id: 10, parent: 9, label: 'Tm', sources: [], note: 'Half unfolded. Higher means more stable.' },
    { id: 11, parent: 0, label: 'Folding in the cell', sources: [], note: 'The sequence decides. Chaperones help.' },
    { id: 12, parent: 11, label: 'Misfolding', sources: [], note: 'Amyloid and prions.' },
  ],
  connections: [
    { code: '5D.2', label: 'Amino acids', why: 'Which side chains hide and which face water.' },
    { code: '5D.4', label: 'Protein function', why: 'Subunits that talk to each other make cooperative binding.' },
    { code: '1A.2', label: 'Structure of proteins', why: 'The same story from the side of biology.' },
    { code: '5B.2', label: 'Forces between molecules', why: 'Hydrogen bonds, London forces and like dissolves like.' },
    { code: '5E.3', label: 'Thermodynamics', why: 'ΔG = ΔH − TΔS decides whether a fold holds.' },
    { code: '5C.1', label: 'Separations', why: 'SDS-PAGE and size exclusion sort proteins.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 5D.', 'Scope and key rules follow a point list made from your books: UWorld Biochemistry pp. 49–77, Examkrackers Biology 1 pp. 4–6 and your question sets. The melting tool is from the Science Lab. The finished lessons were compared with UWorld Biochemistry pp. 55–77, and every answer key was worked by hand.', 'SDS-PAGE, the details of Anfinsen’s test, protein quality control, the size of the stability and the everyday examples are general reference knowledge, because the book chapter on gels could not be read.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice. The numbers are checked by automated tests.'],
}
