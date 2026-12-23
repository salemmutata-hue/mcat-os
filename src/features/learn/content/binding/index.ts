import { createElement as h } from 'react'
import { hemoglobin } from '@/features/lab/biochem/hemoglobin'
import type { LearnSubtopic } from '../../types'
import { AntibodySteps, BindingLab, BindSteps, DoorSteps, KinesinTrip, MyosinSteps, TeamSteps, VenomTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 5D.4 Nonenzymatic protein function: five lessons, in teaching order. */
export const proteinFunction: LearnSubtopic = {
  code: '5D.4',
  hook: 'Not every protein speeds up a reaction. Some just hold on, let go at the right moment, or walk.',
  passages: [
    {
      id: 'venom',
      title: 'Catching a snake venom',
      text: [
        'Doctors treat snake bites with antibodies against the venom. Researchers studied one antibody that binds a venom protein. They cut some of it with a protease to get single arms (Fab), each with one binding site.',
        'They measured the apparent Kd with native venom at two salt levels, and with venom that was boiled and cooled (Table 1).',
      ],
      figure: () => h(VenomTable),
    },
  ],
  lessons: [
    {
      id: '5D.4-1',
      title: 'Grab and let go',
      emoji: '🤝',
      blurb: 'Ligands, Kd and the binding curve.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Parking in the city', emoji: '🅿️', text: ['Ten parking spaces, and cars that come and go. With few cars in town, most spaces are empty. With more cars, they fill up. With thousands of cars, all are full, and even more cars change nothing.', 'A nice spot next to the beach fills up even when there are few cars. A bad spot fills only on a crowded day.', 'Binding sites are the spaces, and **ligands** are the cars. The quality of the spot has a number: **Kd**.'] },
        { kind: 'animate', title: 'How a protein holds on', visual: BindSteps, steps: ['A **ligand** is anything that binds to a protein in a reversible way: oxygen, a hormone, an ion, another protein. The **binding site** has a matching shape and matching charges.', 'It is held by **many weak contacts**: hydrogen bonds, ionic and London forces and the hydrophobic effect. Because they are weak, the ligand can leave again.', 'Most proteins shift a little when they bind. This is **induced fit**. The ligand comes out unchanged, and here lies the difference from an enzyme.'] },
        { kind: 'teach', title: 'Kd, the number to know', text: ['For P + L ⇌ PL, the **dissociation constant** is **Kd = [P][L] ÷ [PL]**.', '**Kd is the level of free ligand at which half the sites are filled.**', 'Share of filled sites = **[L] ÷ ([L] + Kd)**', '• [L] = Kd: 50%', '• [L] = 3 Kd: 75%', '• [L] = 9 Kd: 90%', '• [L] = 99 Kd: 99%', 'A **low Kd** means **tight** binding, because little ligand is enough. Kd has the unit of a concentration. Ka is simply 1 ÷ Kd.', 'Kd is also the **off rate divided by the on rate** (k_off ÷ k_on). So Kd alone doesn’t tell you how fast either one is.'], remember: 'Low Kd, high affinity.' },
        { kind: 'explore', title: 'Fill the spaces', text: 'Set Kd to 10 and find the ligand level that fills half the sites. Then try to reach 90%.', visual: () => h(BindingLab) },
        { kind: 'check', question: { id: '5D.4-1a', prompt: 'Protein A binds a drug with Kd = 2 nM, protein B with Kd = 2 µM. The drug is at 20 nM. What happens?', options: ['A is mostly filled, B is almost empty', 'B is mostly filled, A is almost empty', 'Both are half filled', 'Both are full'], answer: 0, why: ['A: 20 ÷ 22 = 91%. B: 20 ÷ 2,020 = 1%.', 'B binds a thousand times more weakly.', 'Then the drug level would equal both Kd values.', 'B would need far more.'] } },
        { kind: 'teach', title: 'Saturation and specificity', text: ['The simple curve is a **hyperbola**: steep first, then flat. The flat part means **saturation**, all sites are filled.', '**Specificity** means that a protein picks some ligands and leaves others. **Affinity** says how tightly it holds them. Both matter for a drug: tight on its target, weak on everything else.', '**Competition:** two ligands for the same site push each other out. More of one lowers the share of the other. Carbon monoxide wins against oxygen this way.'], deeper: { title: 'Kd and energy', text: 'ΔG° of binding = RT ln Kd (with Kd in M). At body temperature, a Kd ten times lower means about 6 kJ/mol of extra binding energy. That is less than one good hydrogen bond, so small changes in a site can change the affinity a lot.' } },
        { kind: 'mnemonic', title: 'Kd', phrase: 'Kd = “K-drop”: how easily it drops the ligand', parts: [{ cue: 'High Kd', means: 'Drops it easily: weak' }, { cue: 'Low Kd', means: 'Hardly drops it: tight' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5D.4-1b', prompt: 'You double the number of receptors on a cell. The ligand level stays the same. What happens to Kd?', options: ['It stays the same', 'It doubles', 'It halves', 'It becomes 0'], answer: 0, why: ['Kd belongs to each site. Only the total number bound rises.', 'More spaces don’t make them worse.', 'And not better either.', 'That would mean the ligand never leaves.'] } },
      ],
    },
    {
      id: '5D.4-2',
      title: 'Teamwork in the blood',
      emoji: '🩸',
      blurb: 'Hemoglobin, myoglobin and cooperative binding.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The first one on the dance floor', emoji: '💃', text: ['Nobody wants to be the first on an empty dance floor. But once one person dances, the second comes more easily, and the third and fourth jump right in.', 'Hemoglobin has four places for oxygen, and they behave the same way.'] },
        { kind: 'animate', title: 'From tense to relaxed', visual: TeamSteps, steps: ['Without oxygen, hemoglobin prefers the **T form** (tense). Salt bridges hold it. Its **affinity is low**.', 'The first O₂ binds to the iron of one **heme**. The subunit changes its shape and pushes on its neighbors.', 'The others switch to the **R form** (relaxed), which has a **high affinity**. This is **positive cooperativity**. In general, a molecule that binds at one place and changes another place is an **allosteric effector**.'] },
        { kind: 'teach', title: 'Two curves, two jobs', text: ['**Myoglobin** has one chain and one heme. Its curve is a **hyperbola**, and it holds oxygen tightly (P50 about 3 mmHg). It stores oxygen in muscle.', '**Hemoglobin** has four. Its curve is **S-shaped (sigmoid)**, with a P50 of about 27 mmHg. In the lungs (100 mmHg) it is about 97% full. In resting tissue (40 mmHg) about 75% is left. In a working muscle (20 mmHg) it falls to about a third.', '**P50** is the oxygen pressure at which half is filled, the same idea as Kd.', 'The **Hill number** measures teamwork: **1** means none, above 1 positive, below 1 negative. Hemoglobin has about 2.8. The number can’t be higher than the number of sites.'], remember: 'S-shape = subunits that talk.' },
        { kind: 'explore', title: 'Shift the curve', text: 'Raise CO₂, warm it up, change 2,3-BPG, and add myoglobin to compare.', visual: () => h(hemoglobin.Explore), lab: { id: 'hemoglobin', label: 'Hemoglobin' } },
        { kind: 'teach', title: 'What pushes it right?', text: ['A **right shift** means a higher P50: hemoglobin **lets go** of oxygen more easily. A working muscle gives all the signals:', '• more **CO₂**', '• more **H⁺** (lower pH). With CO₂, this is the **Bohr effect**.', '• higher **temperature**', '• more **2,3-BPG**, a molecule from red blood cells. It fits between the chains of the T form and holds it. People at high altitude make more.', '**Fetal** hemoglobin binds 2,3-BPG badly. It holds oxygen more tightly and can take it from the mother’s blood: a **left** shift.', '**Carbon monoxide** takes the place of O₂ about 200 times more tightly, and it locks the rest in the R form. So less oxygen is carried, and the rest isn’t released well.'], remember: 'These signals shift the curve. The S-shape itself comes from the four subunits.' },
        { kind: 'mnemonic', title: 'Right shift', phrase: 'CADET, face RIGHT!', parts: [{ cue: 'C', means: 'CO₂ up' }, { cue: 'A', means: 'Acid up (pH down)' }, { cue: 'D', means: '2,3-DPG up (another name for 2,3-BPG)' }, { cue: 'E', means: 'Exercise' }, { cue: 'T', means: 'Temperature up' }], note: 'A classic of medical school.' },
        { kind: 'match', title: 'Who is who?', intro: 'Match each term with its meaning.', pairs: [['T form', 'Low affinity for O₂'], ['R form', 'High affinity for O₂'], ['P50', 'Pressure at half saturation'], ['Hill number 1', 'No cooperativity']] },
        { kind: 'check', question: { id: '5D.4-2a', prompt: 'A mutant hemoglobin can’t leave the R form. What is the problem for the patient?', options: ['Too little oxygen is released in the tissues', 'Too little oxygen is picked up in the lungs', 'Blood has no heme', 'The curve shifts to the right'], answer: 0, why: ['R holds oxygen tightly, like myoglobin.', 'Picking up works very well.', 'Heme is still there.', 'It shifts to the left.'] } },
      ],
    },
    {
      id: '5D.4-3',
      title: 'Y-shaped guards',
      emoji: '🛡️',
      blurb: 'Antibodies and how they recognize their targets.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'A million locksmiths', emoji: '🗝️', text: ['Imagine a town with millions of locksmiths. Each makes only one key shape, chosen by chance. Most never sell a key. But when a stranger’s lock appears, somebody has the right key, and the town gives this locksmith a thousand assistants.', 'Your immune system works like that. The locksmiths are **B cells**, the keys are **antibodies**, the lock is the **antigen**.'] },
        { kind: 'animate', title: 'Building an antibody', visual: AntibodySteps, steps: ['Two equal **heavy chains** form the body of the Y.', 'Two equal **light chains** lie beside the arms. **Disulfide bonds** tie all four together. So an antibody has quaternary structure.', 'The tips differ from antibody to antibody: the **variable regions**. A heavy and a light tip together form one **binding site**, the **paratope**.', 'An IgG has **two equal sites**. Each holds an **epitope**, a small area on the antigen. The stem is the **constant region** (Fc). Other immune cells hold on to it.'] },
        { kind: 'teach', title: 'Words that get mixed up', text: ['**Antigen:** the thing that is recognized, for example a virus protein.', '**Epitope:** the exact spot **on the antigen**. One antigen can have many.', '**Paratope:** the matching spot **on the antibody**.', 'An epitope can be a short **straight** piece of sequence, or it can be **built by the fold** from parts that are far apart in the chain. Heat destroys the second kind.', 'The fit uses the same weak contacts as any binding. A good antibody has a Kd in the nanomolar range or below.'], remember: 'Epitope on the Enemy, Paratope on the Protector.' },
        { kind: 'check', question: { id: '5D.4-3a', prompt: 'Two different antibodies bind to the same virus protein at the same time. How is this possible?', options: ['The protein has more than one epitope', 'Both have the same paratope', 'One of them must be an enzyme', 'They bind to each other'], answer: 0, why: ['Each antibody has its own spot.', 'Then they would compete.', 'Antibodies aren’t usually enzymes.', 'Not needed here.'] } },
        { kind: 'teach', title: 'What do they do?', text: ['An antibody doesn’t kill by itself. It **marks** and **blocks**:', '• **Neutralization:** it covers the part a virus or toxin needs.', '• **Opsonization:** its stem invites phagocytes to eat the target.', '• **Agglutination:** with two arms it ties targets into clumps.', '• **Complement:** it starts a chain of proteins that make holes in bacteria.', '**Avidity:** two arms hold better than one. If one lets go, the other keeps the target close. Ten arms, as in IgM, hold better still.'], remember: 'Block, tag, clump, call for help.' },
        { kind: 'teach', title: 'Antibodies in the lab', text: ['Because they are so specific, antibodies are the favorite tool for finding one protein among thousands:', '• **Western blot:** proteins are sorted on a gel and moved to a sheet, then an antibody shows one of them.', '• **ELISA:** an antibody with an enzyme on it gives color where the target is. More color, more target.', '• **Affinity chromatography:** antibodies on beads fish out their protein.', 'Pregnancy tests and quick virus tests use antibodies too.'], remember: 'Is a protein there, and how much? Ask an antibody.' },
        { kind: 'bubbles', title: 'On which side?', rounds: [{ target: 'part of the antibody', hits: ['Paratope', 'Heavy chain', 'Light chain', 'Fc stem'], misses: ['Epitope', 'Antigen', 'Virus coat'], lesson: 'The epitope sits on the antigen.' }] },
        { kind: 'check', question: { id: '5D.4-3b', prompt: 'An antibody is treated with a reducing agent and SDS. How many different bands do you expect on the gel?', options: ['Two: heavy and light chains', 'One: the whole antibody', 'Four, because there are four chains', 'None'], answer: 0, why: ['About 50 and 25 kDa. Equal chains run together.', 'The reducing agent opens the disulfide bonds.', 'There are four chains, but only two sizes.', 'The chains are still there.'] } },
      ],
    },
    {
      id: '5D.4-4',
      title: 'Doors and doorbells',
      emoji: '🚪',
      blurb: 'Channels, carriers, pumps and receptors.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'A house with many doors', emoji: '🏠', text: ['A house has an open gate for the crowd, a revolving door for one guest at a time, a goods lift that needs electricity, and a **doorbell**. With the doorbell nobody comes in. Only the message does.', 'Your cell membrane has all four, and all are proteins that bind.'] },
        { kind: 'animate', title: 'Four proteins in the membrane', visual: DoorSteps, steps: ['**Channel:** a tunnel with a filter. Ions rush **down** their gradient, millions per second. For ions, both **concentration and charge** count: the electrochemical gradient. Many have a gate.', '**Carrier:** binds the load on one side, changes shape and lets go on the other. Still **downhill** and without ATP, but slower. This is **facilitated diffusion**.', '**Pump:** a carrier that uses energy to go **uphill**. The Na⁺/K⁺ pump moves 3 Na⁺ out and 2 K⁺ in for each ATP.', '**Receptor:** the ligand stays outside. Its binding changes the shape on the **inside**, and that starts a signal.'] },
        { kind: 'teach', title: 'Channel or carrier?', text: ['**Speed:** channels are a thousand times faster or more.', '**Curve:** carriers have a **maximum rate**. When all are busy, more load changes nothing, just like the binding curve.', '**Gates of channels:**', '• **voltage-gated:** open when the membrane potential changes (nerves)', '• **ligand-gated:** open when a signal binds, such as acetylcholine at the muscle', '• **mechanically gated:** open when the membrane is pulled, for touch and hearing', '• **leak channels:** always open', '**Aquaporins** are channels for water only.', 'Channels are choosy too. The K⁺ filter fits K⁺ exactly, and the smaller Na⁺ is refused, because it can’t touch the walls well enough to give up its water.'], remember: 'Channels never go uphill.' },
        { kind: 'check', question: { id: '5D.4-4a', prompt: 'You block all ATP production. Which movement stops first?', options: ['Na⁺ out of the cell against its gradient', 'K⁺ out through leak channels', 'O₂ through the lipid layer', 'Glucose down its gradient through a carrier'], answer: 0, why: ['That is the work of the Na⁺/K⁺ pump.', 'This goes on until the gradient is gone.', 'Diffusion needs no ATP.', 'Facilitated diffusion needs no ATP either.'] } },
        { kind: 'teach', title: 'Hitching a ride', text: ['Some carriers move two things at once:', '• **Uniport:** one solute, one direction (glucose through GLUT)', '• **Symport:** two solutes, **same** direction', '• **Antiport:** two solutes, **opposite** directions', '**Primary active transport** splits ATP itself. The Na⁺/K⁺ pump is one, and it is an antiporter too.', '**Secondary active transport** uses no ATP directly. One solute, often **Na⁺**, runs **downhill** and pays for the other to go **uphill**. In your gut, Na⁺ pulls glucose into the cell this way. But the Na⁺ gradient was made by the pump, so ATP pays in the end.'], remember: 'Primary: pays in cash (ATP). Secondary: pays with a gradient.' },
        { kind: 'check', question: { id: '5D.4-4c', prompt: 'A carrier brings glucose into a cell uphill, together with Na⁺ going downhill. It is:', options: ['a symporter, secondary active transport', 'an antiporter, secondary active transport', 'a symporter, primary active transport', 'a uniporter, facilitated diffusion'], answer: 0, why: ['Same direction, and paid for by the Na⁺ gradient.', 'Both go in, so the direction is the same.', 'It doesn’t split ATP itself.', 'It moves two solutes, one of them uphill.'] } },
        { kind: 'teach', title: 'Doorbells: receptors', text: ['A signal binds outside, and the message goes in. The most important kinds:', '• **Ligand-gated channel:** the bell opens a door directly. Fast.', '• **G-protein-coupled receptor (GPCR):** seven helices cross the membrane. Inside, a **G protein** swaps GDP for GTP. Its **α subunit** leaves and switches on an enzyme, often **adenylyl cyclase**, which makes many copies of the second messenger **cAMP**. So the signal **grows** at each step. Then the α subunit splits its GTP and switches itself **off**.', '• **Receptor tyrosine kinase:** two receptors pair up and put phosphates on each other. Insulin works through a receptor of this family.', '**Steroid hormones** pass through the membrane, so their receptors wait **inside** the cell and change **transcription**. That takes hours, while the cascades above take seconds.', 'An **agonist** binds and switches on. An **antagonist** switches nothing on. A competitive one sits in the same place, so a lot of agonist can push it out. Others bind somewhere else on the receptor, and more agonist doesn’t help.'], remember: 'Water-soluble signal: receptor outside. Fat-soluble signal: receptor inside.' },
        { kind: 'match', title: 'Door or doorbell?', intro: 'Match each protein with what it does.', pairs: [['Channel', 'Fast tunnel, downhill only'], ['Carrier', 'Turns for each load, has a maximum'], ['Pump', 'Uphill with energy'], ['Receptor', 'Passes on a message']] },
        { kind: 'mnemonic', title: 'Na⁺/K⁺ pump', phrase: 'PUMP K IN: 3 Na out, 2 K in', parts: [{ cue: 'Pumpkin', means: 'Pump K⁺ in' }, { cue: '3 letters versus 2', means: '“Out” has 3 letters: 3 Na⁺. “In” has 2: 2 K⁺' }], note: 'A classic with a small addition.' },
        { kind: 'check', question: { id: '5D.4-4b', prompt: 'A drug binds to a receptor and blocks the natural hormone, but causes no signal itself. It is:', options: ['an antagonist', 'an agonist', 'a pump', 'an antigen'], answer: 0, why: ['It takes the place and stays silent.', 'An agonist would switch the receptor on.', 'It moves nothing.', 'That is a target of the immune system.'] } },
      ],
    },
    {
      id: '5D.4-5',
      title: 'Proteins that walk',
      emoji: '🚶',
      blurb: 'Myosin, kinesin and dynein turn ATP into motion.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'Two streets in the cell', emoji: '🛤️', text: ['Your cells have a railway. The rails are **microtubules**, and they run from the center to the edge. Parcels ride on proteins that walk on two feet, one step at a time.', 'There are also smaller streets of **actin**. In your muscles, billions of tiny arms pull on them. That is how you lift a cup.'] },
        { kind: 'teach', title: 'Three motors', text: ['**Myosin** pulls on **actin**. It moves muscles and pinches a cell in two when it divides.', '**Kinesin** walks on **microtubules**, mostly to the **plus end**, out to the edge of the cell.', '**Dynein** walks on **microtubules** to the **minus end**, back to the center near the nucleus. It also bends cilia and flagella.', 'All three **bind and split ATP**, so they are enzymes as well (ATPases). But their real product is **motion**: each step of the ATP cycle changes the shape.'], remember: 'ATP changes the shape, and the shape makes the step.' },
        { kind: 'animate', title: 'The stroke of myosin', visual: MyosinSteps, steps: ['Start: the head sits firmly on actin. Without ATP it stays there. After death this makes the body stiff (**rigor mortis**).', '**ATP binds**, and the head **lets go**.', 'ATP is **split** into ADP and Pi. The energy **cocks** the head, like a spring.', 'The cocked head binds to actin again, one place farther along. In muscle, Ca²⁺ has to clear this place first.', '**Pi leaves**, and the head swings back: the **power stroke** pulls actin along. Then **ADP leaves**, and all is ready for the next ATP.'] },
        { kind: 'check', question: { id: '5D.4-5a', prompt: 'Which event makes the myosin head let go of actin?', options: ['Binding of a new ATP', 'Release of Pi', 'Splitting of ATP', 'Release of Ca²⁺ from actin'], answer: 0, why: ['It lowers the affinity for actin.', 'It starts the power stroke.', 'It cocks the head after it has let go.', 'Ca²⁺ binds to troponin and doesn’t free the head.'] } },
        { kind: 'explore', title: 'Walk with kinesin', text: 'Feed it ATP and watch it step. Then choose how far the parcel has to go.', visual: () => h(KinesinTrip) },
        { kind: 'teach', title: 'Why two feet?', text: ['A motor that lets go completely would float away. Kinesin keeps **one foot on the rail** while the other swings forward. It can take a hundred steps or more before it falls off. This is called **processive**.', 'Muscle myosin is different: each head pulls and lets go at once. That works because hundreds of heads pull on the same filament.', '**When transport fails:** the longest nerve cells suffer first, because a parcel to your toe needs days. Some inherited nerve diseases come from faulty motors. Broken dynein in cilia leads to lung infections and infertility.'], remember: 'Kinesin: a marathon runner. Muscle myosin: a rowing team.' },
        { kind: 'mnemonic', title: 'Which way?', phrase: 'KINesin brings gifts to the KIN outside. DYNEin comes home to DINE', parts: [{ cue: 'Kin outside', means: 'Plus end, to the edge of the cell' }, { cue: 'Home to dine', means: 'Minus end, toward the nucleus' }, { cue: 'MYosin', means: 'MY muscles, on actin' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Track check', rounds: [{ target: 'walks on microtubules', hits: ['Kinesin', 'Dynein'], misses: ['Myosin', 'Hemoglobin', 'Antibody', 'Collagen'], lesson: 'Myosin uses actin.' }, { target: 'is powered by ATP', hits: ['Myosin', 'Kinesin', 'Dynein', 'Na⁺/K⁺ pump'], misses: ['Leak channel', 'Myoglobin', 'Antibody'], lesson: 'Motors and pumps need energy. Binding alone doesn’t.' }] },
        { kind: 'check', question: { id: '5D.4-5b', prompt: 'A virus enters at the tip of a nerve cell and travels to the nucleus. Which motor does it probably use?', options: ['Dynein', 'Kinesin', 'Myosin of muscle', 'None, it falls down'], answer: 0, why: ['It goes to the minus end, toward the cell body. Rabies and herpes viruses travel like this.', 'It goes the other way.', 'It doesn’t carry parcels along axons.', 'Diffusion over such a distance would take years.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Proteins that bind and move', sources: [], note: 'They hold, carry, guard and walk.' },
    { id: 1, parent: 0, label: 'Binding', sources: [], note: 'Reversible, by many weak contacts.' },
    { id: 2, parent: 1, label: 'Kd', sources: [], note: 'Ligand level at half filling. Low means tight.' },
    { id: 3, parent: 1, label: 'Cooperativity', sources: [], note: 'S-shaped curve. Hill number above 1.' },
    { id: 4, parent: 3, label: 'Hemoglobin', sources: [], note: 'T weak, R tight. CADET shifts right.' },
    { id: 5, parent: 0, label: 'Immune system', sources: [], note: 'Antibodies: two heavy, two light chains.' },
    { id: 6, parent: 5, label: 'Epitope and paratope', sources: [], note: 'On the enemy, on the protector.' },
    { id: 7, parent: 0, label: 'Membrane proteins', sources: [], note: 'Channel, carrier, pump, receptor.' },
    { id: 8, parent: 7, label: 'Transport', sources: [], note: 'Downhill free, uphill with energy.' },
    { id: 9, parent: 7, label: 'Receptors', sources: [], note: 'Only the message goes in.' },
    { id: 10, parent: 0, label: 'Motors', sources: [], note: 'ATP changes their shape.' },
    { id: 11, parent: 10, label: 'Myosin', sources: [], note: 'On actin. ATP makes it let go.' },
    { id: 12, parent: 10, label: 'Kinesin and dynein', sources: [], note: 'On microtubules: out, and back home.' },
  ],
  connections: [
    { code: '5D.3', label: '3D protein structure', why: 'Subunits make teamwork possible.' },
    { code: '1A.3', label: 'Protein function in biology', why: 'The same roles, seen from the cell.' },
    { code: '1A.4', label: 'Enzymes', why: 'They bind too, but then change what they bind. Compare Km with Kd.' },
    { code: '3B.1', label: 'Respiratory system', why: 'Where hemoglobin loads and what CO₂ does to it.' },
    { code: '2A.1', label: 'Plasma membrane', why: 'Where channels, carriers and receptors live.' },
    { code: '5D.5', label: 'Lipids', why: 'Next: the fatty wall that makes all these doors necessary.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 5D.', 'Scope and key rules follow a point list made from your books: UWorld Biochemistry pp. 66, 89–125 and your enzyme question set. The hemoglobin tool is from the Science Lab and lists its own sources. The finished lessons were compared with UWorld Biochemistry pp. 89–125, and every answer key was worked by hand.', 'Motor proteins, the tasks of antibodies and the lab methods are general reference knowledge, because your readable chapters hardly cover them. The kinesin numbers (8 nm and one ATP per step, about 0.8 µm per second) are textbook values.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice. The numbers are checked by automated tests.'],
}
