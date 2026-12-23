import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AvalancheLab, CalciumSteps, CampTable, DistanceSteps, GateLab, GpcrSteps, InsulinSteps, PathLab, RtkSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3A.4 Biosignaling: three lessons, in teaching order. */
export const signals: LearnSubtopic = {
  code: '3A.4',
  hook: 'One molecule at the door, and inside many thousands of proteins change their minds.',
  passages: [
    {
      id: 'camp',
      title: 'Where is the wire cut?',
      text: ['Hormone H raises cAMP in liver cells. In a dish, researchers grow normal cells and mutant cells that no longer react to H. They also use two substances: F raises cAMP all by itself, N looks like GTP and gets into the cells.', 'In each dish they measure cAMP (Table 1). “Washed out” means that the hormone is rinsed away, and 10 minutes later cAMP is measured.'],
      figure: () => h(CampTable),
    },
  ],
  lessons: [
    {
      id: '3A.4-1',
      title: 'Doorbells and gates',
      emoji: '🔔',
      blurb: 'Kinds of signal, kinds of receptor, gated channels.',
      covers: [0, 1, 2],
      slides: [
        { kind: 'story', title: 'The city without phones', emoji: '🏙️', text: ['Imagine a city of 30 trillion people, and nobody may leave their house. How do they agree on when to eat, grow, fight or sleep?', 'By **letters**, **shouts over the fence** and **notes to themselves**. And everyone has their own set of **letter boxes**. This city is you.'] },
        { kind: 'animate', title: 'How far does it carry?', visual: DistanceSteps, steps: ['**Endocrine:** a hormone travels through the **blood**. Insulin, for example.', '**Paracrine:** to the cells next door. Histamine in a mosquito bite.', '**Autocrine:** the cell talks to **itself**. T cells egg themselves on this way.', '**Synaptic:** from a neuron across a tiny gap (3A.2).'] },
        { kind: 'teach', title: 'Three doorbells in the membrane', text: ['Whoever is polar or large stays outside and has to ring. Three families:', '**1. Gated channels:** the signal opens a pore. **Fastest**, milliseconds.', '**2. G protein-coupled receptors:** a messenger runs off inside. Seconds.', '**3. Receptor enzymes:** the receptor itself is an enzyme. Minutes to hours.', 'Nonpolar signals (steroids) don’t ring. They walk through the wall and find their receptor **inside** (3A.7).'], remember: 'Gate, G protein, enzyme.' },
        { kind: 'explore', title: 'Four gates', text: 'Give each channel its stimulus. Which one needs none?', visual: () => h(GateLab) },
        { kind: 'teach', title: 'Voltage or ligand', text: ['**Voltage-gated:** part of the protein carries charge and moves when the voltage changes. Along the **axon** and at the **terminal** (Ca²⁺).', '**Ligand-gated:** a molecule binds and pulls the pore open. At **synapses**. Also called **ionotropic**.', 'A muscle twitch uses both in turn: acetylcholine opens the ligand-gated one, the voltage rises, the voltage-gated ones take over.', 'And always: **passive**, down the gradient. A channel is a door, not a pump.'], remember: 'Axon: voltage. Synapse: ligand.' },
        { kind: 'check', question: { id: '3A.4-1a', prompt: 'A toxin holds only ligand-gated Na⁺ channels of muscle shut. What still works?', options: ['A spike along the nerve', 'The answer of the muscle to the nerve', 'The effect of acetylcholine on the muscle', 'All of these'], answer: 0, why: ['It uses voltage-gated channels.', 'It starts with the blocked channel.', 'That is the ligand.', 'The muscle stays silent.'] } },
        { kind: 'mnemonic', title: 'Who gets it?', phrase: 'Endo: E-mail to all. Para: Pal next door. Auto: A note to self', parts: [{ cue: 'Endo', means: 'Through the blood' }, { cue: 'Para', means: 'Beside' }, { cue: 'Auto', means: 'Itself' }], note: HOOK_NOTE },
        { kind: 'teach', title: 'Keys that fit', text: ['A drug can use the same keyhole as the body’s own signal:', '• an **agonist** binds and **switches the receptor on**, like the real key', '• an **antagonist** binds and **does not**. It is a broken key that blocks the lock.', '**Competitive** antagonist: it sits in the same place. **More agonist** pushes it out.', '**Allosteric** antagonist: it sits elsewhere and bends the lock. More agonist **doesn’t** help.', 'And a channel can tire: even with the ligand still bound, it closes after a while. That is called **desensitization**.'], remember: 'Agonist acts, antagonist is against.' },
        { kind: 'match', title: 'Which gate?', intro: 'Match channel and place.', pairs: [['Na⁺ channel of a spike', 'Voltage-gated'], ['Acetylcholine receptor of muscle', 'Ligand-gated'], ['Hair cell in the ear', 'Mechanically gated'], ['K⁺ at rest', 'Leak channel']] },
        { kind: 'check', question: { id: '3A.4-1b', prompt: 'A drug sits in the receptor without switching it on, and blocks the place for the real signal. What is it?', options: ['An antagonist', 'An agonist', 'A second messenger', 'A ligand-gated channel'], answer: 0, why: ['As with a competitive inhibitor (1A.5), more of the real signal can push it out.', 'That would act like the real signal.', 'Those are inside the cell.', 'That is a receptor, not a drug.'] } },
      ],
    },
    {
      id: '3A.4-2',
      title: 'The relay race',
      emoji: '🏃',
      blurb: 'G proteins and second messengers.',
      covers: [4],
      slides: [
        { kind: 'story', title: 'Fire in the hotel', emoji: '🏨', text: ['A guest smells smoke and rings at the desk. The clerk never sees the fire. But they run off and press the alarm. Now a hundred bells ring, a thousand guests jump up.', '**One** guest, a **thousand** effects. The clerk is the **G protein**, the bells are the **second messenger**.'] },
        { kind: 'animate', title: 'One round', visual: GpcrSteps, steps: ['The receptor crosses the membrane **seven** times. On the inside sits a G protein of three parts: **Gα** (with GDP), β and γ.', 'The **first messenger** binds outside. The receptor changes its shape inside.', 'Gα lets go of **GDP** and takes a finished **GTP**. An **exchange**: no phosphate is added to GDP!', 'Gα parts from βγ and slides along to an **enzyme**: adenylate cyclase.', 'It turns **ATP into cAMP**, a **second messenger**, which swims through the whole cell.', 'Gα is a slow GTP cutter. After a few seconds only **GDP** is left, and it goes back to βγ. **Off.**'] },
        { kind: 'check', question: { id: '3A.4-2a', prompt: 'Which step switches Gα OFF?', options: ['It cuts its own GTP to GDP', 'It exchanges GDP for GTP', 'cAMP binds to it', 'The hormone enters the cell'], answer: 0, why: ['Hydrolysis is its built-in clock.', 'That switches it ON.', 'cAMP goes to protein kinase A.', 'It stays outside.'] } },
        { kind: 'teach', title: 'What cAMP does', text: ['cAMP binds to **protein kinase A** (PKA). Its two brake parts fall off, and the active parts are free.', 'They put **phosphates** on many proteins: enzymes, channels, and in the nucleus even helpers of genes.', '**In the liver, for example:** glucagon rings, PKA switches glycogen **breakdown on** and glycogen **building off**. Sugar goes into the blood.'], remember: 'cAMP wakes kinase A.' },
        { kind: 'explore', title: 'The avalanche', text: 'How many proteins does one hormone molecule reach?', visual: () => h(AvalancheLab) },
        { kind: 'explore', title: 'Three kinds of Gα', text: 'Compare s, i and q. Which one doesn’t use cAMP at all?', visual: () => h(PathLab) },
        { kind: 'animate', title: 'The way of Gq', visual: CalciumSteps, steps: ['**Phospholipase C** cuts the membrane lipid **PIP₂**.', 'Two messengers at once: **IP₃** (polar, swims) and **DAG** (greasy, stays in the membrane).', 'IP₃ opens Ca²⁺ channels of the **ER**. Ca²⁺ pours into the cytosol.', 'DAG and Ca²⁺ together switch on **protein kinase C**. Ca²⁺ also binds **calmodulin**, which wakes further kinases.'] },
        { kind: 'teach', title: 'Everything must be switched off', text: ['A bell that never stops is as bad as none. So there is a switch at every station:', '• **hormone:** drifts away, is broken down', '• **Gα:** cuts its GTP', '• **cAMP:** is cut by **phosphodiesterase** (caffeine blocks it)', '• **phosphates:** are removed by **phosphatases**', '• **receptor:** is phosphorylated and pulled inside. The cell becomes **deaf** to it (desensitization).'], remember: 'Every ON has its own OFF.' },
        { kind: 'mnemonic', title: 'Three letters', phrase: 'S Speeds, I Impedes, Q is for Quick calcium', parts: [{ cue: 'S', means: 'Stimulates cyclase: cAMP up' }, { cue: 'I', means: 'Inhibits cyclase: cAMP down' }, { cue: 'Q', means: 'Phospholipase C: IP₃, DAG, Ca²⁺' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Who makes what?', intro: 'Match enzyme and product.', pairs: [['Adenylate cyclase', 'cAMP'], ['Phospholipase C', 'IP₃ and DAG'], ['Phosphodiesterase', 'AMP'], ['Protein kinase A', 'Phosphorylated proteins']] },
        { kind: 'check', question: { id: '3A.4-2b', prompt: 'A cell has too few receptors for glucagon. What do you expect when glucagon comes?', options: ['Less activity of protein kinase A', 'More cAMP', 'More GTP on Gα', 'More glycogen breakdown'], answer: 0, why: ['Less ringing, less cAMP, less kinase A.', 'Less.', 'Less.', 'Less.'] } },
      ],
    },
    {
      id: '3A.4-3',
      title: 'The receptor is the enzyme',
      emoji: '🤝',
      blurb: 'Receptor tyrosine kinases, insulin and Ras.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'A handshake', emoji: '🤝', text: ['Two agents who don’t know each other wait in a park. Each has half a banknote. Only when a messenger brings them together do they see: it fits! And only then do they act.', 'This is how the receptors for **growth** and for **insulin** work. Alone they do nothing. Together they switch each other on.'] },
        { kind: 'animate', title: 'Receptor tyrosine kinase', visual: RtkSteps, steps: ['Each half crosses the membrane only **once**. Inside it carries a **kinase** that sleeps.', 'The signal binds and brings two halves together: **dimerization**.', 'Each puts phosphates on **tyrosines** of the other (**cross**- or autophosphorylation). Now both are fully awake.', 'The phosphates are **landing places**. Helper proteins dock.', 'They bring **Ras** to swap GDP for GTP. Ras starts a chain of kinases that reaches into the nucleus: **grow, divide**.'] },
        { kind: 'teach', title: 'Kinase, phosphatase, phosphorylase', text: ['Three words, one letter soup:', '• **kinase:** puts a phosphate **on**, taken from **ATP**', '• **phosphatase:** takes one **off**, with water', '• **phosphorylase:** **cuts** a bond with **phosphate** (glycogen)', 'A phosphate brings two minus charges. So the protein changes its **shape**, and with it its job. Always on an **OH**: serine, threonine or **tyrosine**.'], remember: 'Kinase on, phosphatase off.' },
        { kind: 'check', question: { id: '3A.4-3a', prompt: 'What is the direct result of two receptor halves meeting?', options: ['They phosphorylate each other', 'They open an ion channel', 'They make cAMP', 'They swim into the nucleus'], answer: 0, why: ['On tyrosine.', 'That is another family.', 'That is adenylate cyclase.', 'They stay in the membrane.'] } },
        { kind: 'animate', title: 'Insulin opens the sugar doors', visual: InsulinSteps, steps: ['In muscle and fat the glucose carriers **GLUT4** wait in vesicles **inside**. Sugar stays out.', '**Insulin** binds. Its receptor is already a pair. It switches itself on and passes the signal on (through IRS, PI3K and Akt).', 'The vesicles fuse with the membrane.', 'Glucose flows in **down its gradient**. At the same time the cell starts to build **glycogen**. When insulin falls, the doors go back inside.'] },
        { kind: 'teach', title: 'When the switch is stuck', text: ['**Ras** is a small G protein, a cousin of Gα. It isn’t a kinase! It cuts its own GTP and is then off.', 'A single mutation can take this away. Then it says “**divide!**” forever, without any signal from outside. It is found in roughly a fifth of all human cancers. **One** bad copy is enough, because the switch is stuck on. A lost **brake** gene usually needs **both** copies (2C).', 'And **type 2 diabetes:** insulin is there, but the signal behind the receptor is weak. The doors stay inside (**insulin resistance**).'], remember: 'Stuck on: cancer. Stuck off: diabetes.' },
        { kind: 'bubbles', title: 'Pop the off switches', rounds: [{ target: 'turns a signal OFF', hits: ['Phosphatase', 'Phosphodiesterase', 'GTP is cut', 'Receptor pulled inside'], misses: ['Kinase', 'GDP out, GTP in', 'Adenylate cyclase'], lesson: 'Many poisons and cancers don’t start a signal. They break the off switch.' }] },
        { kind: 'mnemonic', title: 'The order', phrase: 'Bind, Pair, Phosphate, Dock, Ras', parts: [{ cue: 'Bind, Pair', means: 'Signal and dimer' }, { cue: 'Phosphate', means: 'On each other’s tyrosines' }, { cue: 'Dock, Ras', means: 'Helpers land, Ras takes GTP' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Which family?', intro: 'Match signal and receptor.', pairs: [['Insulin', 'Receptor tyrosine kinase'], ['Glucagon', 'G protein-coupled receptor'], ['Acetylcholine at muscle', 'Ligand-gated channel'], ['Cortisol', 'Receptor inside the cell']] },
        { kind: 'check', question: { id: '3A.4-3b', prompt: 'A drug blocks the kinase part of a growth factor receptor. What still happens when the growth factor comes?', options: ['Binding and pairing', 'Phosphates on tyrosine', 'Docking of helpers', 'Ras takes GTP'], answer: 0, why: ['Both lie outside the kinase. Everything after them is missing.', 'This is just what is blocked.', 'They need the phosphates.', 'It comes even later.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Signals', sources: [], note: 'Ring outside, act inside.' },
    { id: 1, parent: 0, label: 'Gated channels', sources: [], note: 'Milliseconds.' },
    { id: 2, parent: 1, label: 'Voltage', sources: [], note: 'Axon and terminal.' },
    { id: 3, parent: 1, label: 'Ligand', sources: [], note: 'Synapse.' },
    { id: 4, parent: 0, label: 'G protein', sources: [], note: 'Seven helices. GDP out, GTP in.' },
    { id: 5, parent: 4, label: 'cAMP', sources: [], note: 'Gs up, Gi down. Kinase A.' },
    { id: 6, parent: 4, label: 'IP₃, DAG', sources: [], note: 'Gq. Calcium and kinase C.' },
    { id: 7, parent: 0, label: 'Receptor enzyme', sources: [], note: 'Pair, tyrosine phosphates, Ras.' },
    { id: 8, parent: 7, label: 'Insulin', sources: [], note: 'GLUT4 to the surface.' },
  ],
  connections: [
    { code: '3A.7', label: 'Hormone action', why: 'The same doorbells, used by hormones.' },
    { code: '3A.2', label: 'Nerve cell', why: 'Channels at the synapse.' },
    { code: '1A.5', label: 'Control of enzymes', why: 'Phosphates, agonist and antagonist.' },
    { code: '2C.2', label: 'Oncogenes and apoptosis', why: 'Ras and cancer.' },
    { code: '2A.1', label: 'Plasma membrane', why: 'Where the doorbells sit.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3A.', 'Scope and key rules follow a point list made from your class slides on signaling (14.1 to 14.4), UWorld Biochemistry pp. 103–125 and your Endocrine and Nervous question set. The finished lessons were compared with them, and every answer key was worked by hand.', 'The insulin receptor as a pair before insulin binds, cholera toxin, the share of cancers with a Ras mutation, Gi and Gq examples and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data and the numbers of the avalanche are examples made for practice.'],
}
