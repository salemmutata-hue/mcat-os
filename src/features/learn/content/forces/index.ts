import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ChainExplorer, DipoleDance, ForceFinder, GeckoTable, HalogenExplorer, HBondSteps, HydrideChart, LondonSteps, PentaneShapes, SameMassBars, StrengthLadder } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 5B.2 Intermolecular forces: four lessons, in teaching order. */
export const intermolecularForces: LearnSubtopic = {
  code: '5B.2',
  hook: 'Why is water wet, why does oil float, and why does DNA open like a zipper? Because molecules hold on to each other, some tightly and some barely.',
  passages: [
    {
      id: 'gecko',
      title: 'How a gecko walks up a wall',
      text: [
        'A gecko’s toe carries millions of fine hairs, and each hair splits into hundreds of flat tips. The tips are about 0.2 micrometers wide. As the toe slides a little, the tips turn flat against the surface.',
        'Two ideas have been proposed. In the first, a thin film of water sticks the tips to the surface, which works only where water can spread. In the second, the tips are held by London forces, which depend on how easily the electron clouds of the surface distort. Silicon distorts about as easily as glass or more. Fluorocarbons distort very little.',
        'Students measured the holding force of single toes (Table 1). Unless noted, the toe was first slid a short way.',
      ],
      figure: () => h(GeckoTable),
    },
  ],
  lessons: [
    {
      id: '5B.2-1',
      title: 'Why things stick',
      emoji: '🧲',
      blurb: 'The ladder of forces, ions in water and dipoles.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'Velcro and glue', emoji: '🧷', text: ['A jacket is sewn together with thread. Its pocket closes with Velcro. You open the pocket a hundred times a day, and the seams never notice.', 'Molecules have both. **Covalent bonds** are the seams inside a molecule. **Intermolecular forces** are the Velcro between molecules. When water boils, only the Velcro opens.'] },
        { kind: 'animate', title: 'The ladder', intro: 'From the weakest contact to the strongest.', visual: StrengthLadder, steps: ['**London dispersion:** in every molecule. One contact is weak.', '**Dipole–dipole:** between two polar molecules.', '**Hydrogen bond:** a special, strong dipole contact with H on N, O or F. The strongest between neutral molecules.', '**Ion–dipole:** a full charge holds the opposite end of a polar molecule.', '**Ion–ion:** two full charges. In proteins it is called a **salt bridge**.'] },
        { kind: 'teach', title: 'Compare fairly', text: ['The ladder compares **one contact** with one contact. A large molecule has many contacts, so weak forces can add up and win.', 'Even a hydrogen bond has only about a tenth of the strength of a covalent bond. That is just right for life: strong enough to give shape, weak enough to open again.', 'Dipole–dipole, dipole–induced dipole and London forces together are often called **van der Waals forces**. On the MCAT the name usually means London forces.'], remember: 'Covalent bonds hold a molecule together. Intermolecular forces hold molecules to each other.' },
        { kind: 'animate', title: 'Dipoles line up', visual: DipoleDance, steps: ['The δ+ end of one polar molecule attracts the δ− end of the next. The closer they are and the larger the dipoles, the stronger it is.', 'In a cool liquid most neighbors sit plus to minus.', 'Heat makes them tumble. When the motion wins, molecules escape: the liquid **boils**.'] },
        { kind: 'teach', title: 'How water dissolves salt', text: ['A crystal of NaCl is held by ion–ion forces, the strongest on the ladder. Still, it falls apart in water.', 'Each Na⁺ is surrounded by several water molecules with their **oxygens (δ−)** pointing in. Each Cl⁻ sees their **hydrogens (δ+)**. Many ion–dipole contacts together pay for the broken crystal.', 'This coat of water is called a **hydration shell**. An ion must drop it before it can pass through a selective channel.'], remember: 'Oxygen faces cations, hydrogen faces anions.' },
        { kind: 'explore', title: 'Who holds whom?', text: 'Choose two partners and find the strongest contact between them. Try acetone with acetone, then acetone with water.', visual: () => h(ForceFinder) },
        { kind: 'mnemonic', title: 'The ladder in one line', phrase: 'I Imagine Happy Dogs Lying down', parts: [{ cue: 'I', means: 'Ion–ion' }, { cue: 'Imagine', means: 'Ion–dipole' }, { cue: 'Happy', means: 'Hydrogen bond' }, { cue: 'Dogs', means: 'Dipole–dipole' }, { cue: 'Lying down', means: 'London, the lowest' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5B.2-1a', prompt: 'How do water molecules turn around a chloride ion?', options: ['Hydrogens toward the ion', 'Oxygen toward the ion', 'At random', 'They give the ion an electron'], answer: 0, why: ['Cl⁻ is negative, and the hydrogens are δ+.', 'That is the way around a cation.', 'The charge lines them up.', 'It is an attraction, not a transfer.'] } },
        { kind: 'check', question: { id: '5B.2-1b', prompt: 'What is the strongest force between two molecules of CH₂O?', options: ['Dipole–dipole', 'Hydrogen bond', 'Ion–dipole', 'London only'], answer: 0, why: ['It is polar, but its hydrogens sit on carbon.', 'It has no H on N, O or F.', 'There is no ion.', 'It is polar, so there is more than London.'] } },
      ],
    },
    {
      id: '5B.2-2',
      title: 'The flickering cloud',
      emoji: '☁️',
      blurb: 'London dispersion forces: size, shape and many weak contacts.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'The gecko on the ceiling', emoji: '🦎', text: ['A gecko runs across a ceiling. It has no glue, no suction cups and no claws that would hold on glass.', 'Its toes end in millions of tiny hairs, so fine that they come extremely close to the surface. There the weakest force of all takes over. One contact is nothing. Millions of them hold an animal.'] },
        { kind: 'animate', title: 'An attraction out of nothing', visual: LondonSteps, steps: ['A nonpolar atom has an evenly spread cloud. On average.', 'But electrons move. For an instant there are more on one side: a **temporary dipole**.', 'It pushes the electrons of its neighbor aside. Now that one has an **induced dipole**, and the two attract.', 'The next instant it all flips, but both flip together. So the attraction stays.'] },
        { kind: 'teach', title: 'What makes it stronger', text: ['**A larger, softer cloud.** More electrons, farther from the nucleus, are easier to push around. This is called **polarizability**.', '**More contact surface.** Long, flat molecules touch at many places. Ball-shaped ones touch at one.', '**Closeness.** The force fades extremely fast with distance.', 'Molar mass is a handy sign for this, but it isn’t the cause. The cloud is.'], remember: 'Bigger, softer, flatter, closer: stronger London forces.' },
        { kind: 'explore', title: 'Four halogens, four pots', text: 'Slide the temperature. At 25 °C, which are gas, liquid and solid?', visual: () => h(HalogenExplorer) },
        { kind: 'check', question: { id: '5B.2-2a', prompt: 'Which noble gas has the highest boiling point?', options: ['Xe', 'Ar', 'Ne', 'He'], answer: 0, why: ['The largest cloud, so the strongest London forces.', 'Fewer electrons than xenon.', 'Fewer still.', 'The lowest of all substances, about −269 °C.'] } },
        { kind: 'explore', title: 'Stick or ball', text: 'Three molecules with the same formula. Change the shape and look at the boiling point.', visual: () => h(PentaneShapes) },
        { kind: 'teach', title: 'Weak forces build your body', text: ['Fatty acid tails lie side by side in the **cell membrane** and are held there by London forces, together with the push of water around them. Longer tails hold tighter. A cis double bond makes a kink, which costs contacts, so the membrane is more fluid.', 'In the center of a **protein** and between the stacked bases of **DNA**, nonpolar parts touch closely. Thousands of weak contacts give a stable shape.'], remember: 'Many weak contacts beat a few strong ones.' },
        { kind: 'mnemonic', title: 'London crowd', phrase: 'In London everyone is there, and the bigger the crowd, the bigger the squeeze', parts: [{ cue: 'Everyone is there', means: 'All molecules have London forces' }, { cue: 'Bigger crowd', means: 'More electrons' }, { cue: 'Bigger squeeze', means: 'Higher boiling point' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5B.2-2b', prompt: 'Why does candle wax (about 25 carbons) melt higher than hexane (6 carbons)?', options: ['Its long chains have many more London contacts', 'Wax is polar', 'Its C–C bonds are stronger', 'Wax forms hydrogen bonds'], answer: 0, why: ['Both are nonpolar. Only size and contact differ.', 'It consists of carbon and hydrogen, almost nonpolar.', 'They are the same, and melting doesn’t break them.', 'It has no O, N or F.'] } },
      ],
    },
    {
      id: '5B.2-3',
      title: 'The special handshake',
      emoji: '🤝',
      blurb: 'Hydrogen bonds: donors, acceptors, water and DNA.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Ice that floats', emoji: '🧊', text: ['Almost every solid sinks in its own liquid. Ice floats. If it didn’t, lakes would freeze from the bottom up, and fish would have nowhere to go.', 'The reason is a small, stubborn attraction: the **hydrogen bond**. It also makes sweat cool you and holds your genes together.'] },
        { kind: 'animate', title: 'What is so special about it', visual: HBondSteps, steps: ['Oxygen pulls the electrons away from hydrogen. H has no inner electrons, so it is left **almost bare**, small and δ+.', 'This bare H comes very close to a **lone pair** of the next molecule. That is the hydrogen bond, drawn as a dashed line.', 'Water has two H to give and two lone pairs to take. So one molecule can hold **up to four** neighbors.'] },
        { kind: 'teach', title: 'Donor and acceptor', text: ['**Donor:** has an H bonded directly to **N, O or F**.', '**Acceptor:** has a lone pair on **N, O or F**.', 'You need **one of each**.', '• Alcohols, amines with N–H, carboxylic acids: both roles.', '• Ethers, ketones, aldehydes, esters: **only accept**. They hydrogen bond with water but not with themselves.', '• C–H doesn’t count.', 'It is strongest when the three atoms lie in a line.'], remember: 'H-bond with FON: F, O, N.' },
        { kind: 'check', question: { id: '5B.2-3a', prompt: 'Which pure liquid has hydrogen bonds between its own molecules?', options: ['CH₃CH₂OH', 'CH₃OCH₃', 'CH₃CHO', 'CH₃Cl'], answer: 0, why: ['O–H gives, and the lone pair of O takes.', 'It has an acceptor but no donor.', 'Its H atoms are on carbon.', 'Chlorine doesn’t count, and all H are on carbon.'] } },
        { kind: 'explore', title: 'Water breaks the line', text: 'Three families of molecules, from period 2 to 5. Who doesn’t follow the family?', visual: () => h(HydrideChart) },
        { kind: 'teach', title: 'What hydrogen bonds do for water', text: ['• **High boiling point:** water is a liquid at body temperature.', '• **High heat capacity:** it takes a lot of energy to warm it, so your temperature stays steady.', '• **High heat of vaporization:** each gram of sweat that evaporates carries off a lot of heat.', '• **Surface tension and cohesion:** drops, and water rising in plants.', '• **Ice floats:** in ice every molecule holds four neighbors at a fixed distance, which leaves open space.'], remember: 'Water’s odd habits are all hydrogen bonds.', deeper: { title: 'Within one molecule', text: 'A hydrogen bond can also form inside a molecule. In ortho-nitrophenol the O–H reaches its own nitro group. It then has less to offer to neighbors, so it boils lower than para-nitrophenol. Protein helices are held by such bonds along the backbone, from each C=O to the N–H four residues further on.' } },
        { kind: 'teach', title: 'Hydrogen bonds in you', text: ['**DNA:** A pairs with T by **two** hydrogen bonds, G with C by **three**. Each is weak, so enzymes can open the two strands. Together they are safe. Stacking of the bases helps too.', '**Proteins:** hydrogen bonds between backbone N–H and C=O make **α helices and β sheets**.', '**Drugs and enzymes:** a drug fits its target when its donors face the target’s acceptors.'], remember: 'A–T two, G–C three.' },
        { kind: 'mnemonic', title: 'FON', phrase: 'Pick up the FON: hydrogen only calls F, O and N', parts: [{ cue: 'FON', means: 'Fluorine, oxygen, nitrogen' }, { cue: 'Caller', means: 'Donor, H on F, O or N' }, { cue: 'Receiver', means: 'Acceptor, a lone pair on F, O or N' }], note: 'FON is a classic; the phone call is ours.' },
        { kind: 'bubbles', title: 'Donor pop', rounds: [{ target: 'can donate a hydrogen bond', hits: ['CH₃OH', 'NH₃', 'HF', 'CH₃COOH'], misses: ['CH₃OCH₃', 'CH₃F', 'CH₄', 'N(CH₃)₃'], lesson: 'Look for H directly on N, O or F. An N or O somewhere else in the molecule isn’t enough.' }] },
        { kind: 'check', question: { id: '5B.2-3b', prompt: 'Why does sweating cool the body?', options: ['Evaporating water takes heat to overcome its hydrogen bonds', 'Sweat breaks its O–H bonds', 'Sweat is colder than the skin when it forms', 'Water vapor pushes heat back in'], answer: 0, why: ['That heat comes from your skin.', 'Water vapor is still H₂O.', 'It comes out at about body temperature.', 'It carries heat away.'] } },
      ],
    },
    {
      id: '5B.2-4',
      title: 'Predict like a chemist',
      emoji: '🔮',
      blurb: 'Boiling points, vapor pressure, solubility and what it means for cells.',
      covers: [0, 1, 2],
      slides: [
        { kind: 'story', title: 'The greasy pan', emoji: '🍳', text: ['Water runs off a greasy pan. Add a drop of soap, and the grease is gone.', 'Soap molecules have two sides: one that likes water and one that likes fat. If you know who likes whom, you can predict most of the chemistry in a kitchen, and in a cell.'] },
        { kind: 'teach', title: 'Four questions for a boiling point', text: ['Ask in this order:', '1. Are there **ions**? Then it is very high (a solid salt).', '2. Can it form **hydrogen bonds with itself**?', '3. Is it **polar**?', '4. How **large**, and how **branched**? London forces are always there.', 'Compare molecules of **similar size** first. With a large difference in size, London forces can win: I₂ is a solid, water a liquid.'], remember: 'Stronger grip: higher boiling point, lower vapor pressure, thicker liquid.' },
        { kind: 'teach', title: 'Same mass, different grip', text: ['These four molecules weigh almost the same. Only the hydrogen bonds differ.', 'O–H bonds are more polar than N–H bonds, so alcohols hold tighter than amines. And an amine without any N–H can’t hydrogen bond with itself at all.'], visual: () => h(SameMassBars), remember: 'O–H beats N–H, and N–H beats none.' },
        { kind: 'explore', title: 'Longer and longer', text: 'Compare an alkane with its alcohol. Watch boiling and dissolving as the chain grows.', visual: () => h(ChainExplorer) },
        { kind: 'check', question: { id: '5B.2-4a', prompt: 'Which has the highest vapor pressure at room temperature?', options: ['Diethyl ether', '1-Butanol', 'Water', 'Ethylene glycol'], answer: 0, why: ['It has the weakest forces here: no hydrogen bonds with itself. It evaporates in seconds.', 'It has an O–H group.', 'It has a strong hydrogen bond network.', 'Two O–H groups per molecule hold it back most.'] } },
        { kind: 'teach', title: 'Like dissolves like', text: ['A substance dissolves when the **new contacts** are about as good as the **old ones**.', '• Polar and ionic in water: yes. Sugar has many O–H groups.', '• Nonpolar in nonpolar: yes. Fat in hexane.', '• Oil in water: no. Water molecules would have to give up hydrogen bonds and form an ordered cage around the oil. So oil is pushed together. This is the **hydrophobic effect**.', 'As a rule, one O–H group can carry about three carbons into water in any amount.'], remember: 'The hydrophobic effect is mostly water’s wish to stay with water.', deeper: { title: 'Is it really about entropy?', text: 'Yes, mostly. Oil and water do attract each other a little. But water around an oil surface has fewer ways to turn. When oil drops merge, that surface shrinks, water is set free, and entropy rises. This drives proteins to fold with their nonpolar side chains inside, and lipids to form membranes.' } },
        { kind: 'match', title: 'Best explanation', intro: 'Match each fact with the force behind it.', pairs: [['Salt dissolves in water', 'Ion–dipole'], ['Water boils at 100 °C', 'Hydrogen bonds'], ['Iodine is solid', 'London dispersion'], ['Acetone boils higher than butane', 'Dipole–dipole']] },
        { kind: 'teach', title: 'From the lab to the cell', text: ['**Extraction:** caffeine moves from water into a less polar solvent.', '**Chromatography:** on polar silica, polar molecules stick longer and travel less.', '**Distillation:** the liquid with the weakest grip leaves first.', '**Membranes:** small nonpolar molecules such as O₂ and CO₂ slip through. Ions don’t, because they would have to leave their coat of water.'], remember: 'One idea, four techniques: who holds on to whom?' },
        { kind: 'mnemonic', title: 'Strong grip', phrase: 'Strong grip: HIGH to boil, HIGH to melt, SLOW to pour, LOW to vapor', parts: [{ cue: 'High', means: 'Boiling point, usually melting point, surface tension' }, { cue: 'Slow', means: 'High viscosity, like honey' }, { cue: 'Low', means: 'Vapor pressure' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5B.2-4b', prompt: 'Which vitamin property best predicts that it is stored in body fat?', options: ['A long nonpolar carbon skeleton', 'Many O–H groups', 'A charge at pH 7', 'A very small size'], answer: 0, why: ['It prefers fat to water, like vitamins A, D, E and K.', 'Then it dissolves in water and leaves with the urine, like vitamin C.', 'Charges prefer water.', 'Small polar molecules still prefer water.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Forces between molecules', sources: [], note: 'The Velcro, not the seams.' },
    { id: 1, parent: 0, label: 'Ion–dipole', sources: [], note: 'Salt in water. A coat of water around each ion.' },
    { id: 2, parent: 0, label: 'Hydrogen bond', sources: [], note: 'H on N, O or F meets a lone pair on N, O or F.' },
    { id: 3, parent: 2, label: 'Water', sources: [], note: 'High boiling point, high heat capacity, floating ice.' },
    { id: 4, parent: 2, label: 'DNA and proteins', sources: [], note: 'A–T two, G–C three. Helices and sheets.' },
    { id: 5, parent: 0, label: 'Dipole–dipole', sources: [], note: 'Plus end to minus end, between polar molecules.' },
    { id: 6, parent: 0, label: 'London dispersion', sources: [], note: 'Temporary and induced dipoles. In every molecule.' },
    { id: 7, parent: 6, label: 'Size and softness', sources: [], note: 'F₂ gas, Br₂ liquid, I₂ solid.' },
    { id: 8, parent: 6, label: 'Shape', sources: [], note: 'Branching lowers the boiling point.' },
    { id: 9, parent: 0, label: 'What it predicts', sources: [], note: 'Strong grip: high boiling point, low vapor pressure.' },
    { id: 10, parent: 9, label: 'Like dissolves like', sources: [], note: 'New contacts must be as good as the old ones.' },
    { id: 11, parent: 9, label: 'Hydrophobic effect', sources: [], note: 'Water keeps to itself and pushes oil together.' },
  ],
  connections: [
    { code: '5B.1', label: 'Covalent bond', why: 'Shape and bond polarity decide whether a molecule has a dipole.' },
    { code: '4E.4', label: 'Periodic trends', why: 'N, O and F are special because they are small and very electronegative.' },
    { code: '5A.3', label: 'Solubility', why: 'Salts dissolve when ion–dipole contacts pay for the broken crystal.' },
    { code: '5C.1', label: 'Separations', why: 'Distillation, extraction and chromatography all sort molecules by their forces.' },
    { code: '1A.2', label: 'Protein structure', why: 'Hydrogen bonds, salt bridges and the hydrophobic effect fold a protein.' },
    { code: '2A.1', label: 'Plasma membrane', why: 'London forces between the tails set how fluid a membrane is.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 5B.', 'Scope and key rules follow a point list made from your books: UWorld Organic Chemistry pp. 31–42, Kaplan General Chemistry pp. 182–184 and Examkrackers Organic Chemistry pp. 15–16. The finished lessons have not been compared with them line by line yet.', 'Boiling points and solubilities are rounded reference values. The body and everyday examples are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice. The numbers are checked by automated tests.'],
}
