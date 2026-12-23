import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AnswerLab, AntibodyLab, ArmLab, ClassLab, CloneLab, LysisTable, MhcLab, MixLab, SchoolSteps, StaffLab, WoundSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3B.4 Immune system: five lessons, in teaching order. */
export const immune: LearnSubtopic = {
  code: '3B.4',
  hook: 'Somewhere in you there’s a cell that fits a germ that doesn’t even exist yet.',
  passages: [
    {
      id: 'lysis',
      title: 'Which cell dies?',
      text: ['Mice of type a get over an infection with virus 1. Their cytotoxic T cells are put into dishes with different target cells. Type a and type b mice differ only in their MHC. After five hours the team counts the dead target cells (Table 1).'],
      figure: () => h(LysisTable),
    },
  ],
  lessons: [
    {
      id: '3B.4-1',
      title: 'The first line',
      emoji: '🏰',
      blurb: 'Innate against adaptive, and what happens at a splinter.',
      covers: [0, 4, 5, 6],
      slides: [
        { kind: 'story', title: 'The castle', emoji: '🏰', text: ['A castle has a **wall** and **guards** who beat everyone they don’t know. That’s quick and rough.', 'And it has a **detective** who needs days, but then knows the culprit’s face for life. You have both.'] },
        { kind: 'explore', title: 'Wall, guard, or detective?', text: 'Sort five defenses.', visual: () => h(ArmLab) },
        { kind: 'animate', title: 'A splinter', visual: WoundSteps, steps: ['Bacteria slip past the wall.', '**Mast cells** release **histamine**.', 'Vessels widen and leak: **inflammation**. Red, warm, swollen, sore.', '**Neutrophils** squeeze through the wall and **eat** (phagocytosis). **Macrophages** follow.', 'A **dendritic cell** takes pieces to the lymph node. Now the adaptive arm wakes up.'] },
        { kind: 'explore', title: 'Who’s who?', text: 'Five guards.', visual: () => h(StaffLab) },
        { kind: 'teach', title: 'Weapons without cells', text: ['**Lysozyme** in tears and saliva cuts bacterial walls. **Stomach acid** kills.', '**Complement:** plasma proteins that punch holes, mark germs, and call phagocytes.', '**Interferons:** a virus-infected cell warns its neighbors.', '**Fever** slows some germs and speeds up defense.'], remember: 'Innate: fast, the same for all, no memory.' },
        { kind: 'mnemonic', title: 'Signs of inflammation', phrase: 'SHARP: Swelling, Heat, Ache, Redness, Poor function', parts: [{ cue: 'S', means: 'Swelling: fluid leaks out' }, { cue: 'H', means: 'Heat: more warm blood' }, { cue: 'A', means: 'Ache: pain' }, { cue: 'R', means: 'Redness: wide vessels' }, { cue: 'P', means: 'Poor function' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '3B.4-1a', prompt: 'A child without a working adaptive system gets a splinter. What still works?', options: ['Neutrophils eat bacteria', 'IgG against the bacterium forms', 'Memory cells form', 'Cytotoxic T cells kill'], answer: 0, why: ['That’s innate.', 'That needs B cells.', 'Those are B and T cells.', 'Those are T cells.'] } },
      ],
    },
    {
      id: '3B.4-2',
      title: 'Show me what you’ve got',
      emoji: '🪧',
      blurb: 'MHC, antigen presentation, and the two kinds of T cells.',
      covers: [1, 2, 13, 18],
      slides: [
        { kind: 'story', title: 'The shop window', emoji: '🏪', text: ['Imagine every shop has to put a sample of what it makes in its window. An inspector walks past. All normal. Then in one window: **virus parts**.', 'He doesn’t need to go in. He knows what’s being made in the back room.'] },
        { kind: 'explore', title: 'Who shows what to whom?', text: 'Five windows.', visual: () => h(MhcLab) },
        { kind: 'teach', title: 'Two windows', text: ['**MHC I:** on all **nucleated** cells. Shows pieces of what’s made **inside**. Read by **CD8**, the **killers**.', '**MHC II:** only on **antigen-presenting cells** (macrophages, dendritic cells, B cells). Shows what was **swallowed**. Read by **CD4**, the **helpers**. These cells have a nucleus, so they carry MHC I **as well**.', 'A T cell never sees a loose germ, only pieces **on MHC**.', 'MHC differs from person to person. That’s why transplants are rejected.'], remember: 'Inside: I. Eaten: II.' },
        { kind: 'mnemonic', title: 'Rule of eight', phrase: '1 × 8 = 8 and 2 × 4 = 8', parts: [{ cue: '1 × 8', means: 'MHC I with CD8' }, { cue: '2 × 4', means: 'MHC II with CD4' }], note: 'A classic memory line.' },
        { kind: 'teach', title: 'What T cells do', text: ['**Cytotoxic (CD8):** perforin makes holes, granzymes trigger **apoptosis**. Against viruses and tumors.', '**Helper (CD4):** cytokines. They get **B cells, CD8 cells and macrophages** going.', '**Regulatory:** hold the others back. **Memory:** wait for next time.', 'Together this is **cell-mediated** immunity.'], remember: 'CD4 calls, CD8 kills.' },
        { kind: 'check', question: { id: '3B.4-2a', prompt: 'A macrophage has eaten a bacterium. What’s the usual next step?', options: ['Pieces on MHC II, read by a CD4 cell', 'Pieces on MHC I, read by a B cell', 'It releases antibodies', 'It becomes a T cell'], answer: 0, why: ['2 × 4.', 'B cells bind loose antigen.', 'Plasma cells do.', 'No.'] } },
      ],
    },
    {
      id: '3B.4-3',
      title: 'Chosen from millions',
      emoji: '🎯',
      blurb: 'B cells, clonal selection and memory.',
      covers: [3, 14],
      slides: [
        { kind: 'story', title: 'The key ring', emoji: '🗝️', text: ['A lock you’ve never seen. You can’t forge a key. But you own a ring with **ten million** different ones, made blindly.', 'You try. One fits. Of **that** one you have a thousand copies made.'] },
        { kind: 'explore', title: 'The copy shop', text: 'One B cell fits. Let it divide.', visual: () => h(CloneLab) },
        { kind: 'teach', title: 'From B cell to antibody', text: ['1. The B cell’s receptor binds its antigen, **loose** in the lymph.', '2. It swallows it and shows pieces on **MHC II**.', '3. A matching **CD4** cell gives the go-ahead.', '4. It divides: **plasma cells** (thousands of antibodies a second) and **memory cells**.', 'That’s **humoral** immunity: in the body’s fluids.'], remember: 'Antigen chooses, helper confirms, clone grows.' },
        { kind: 'explore', title: 'First and second time', text: 'What’s different?', visual: () => h(AnswerLab) },
        { kind: 'teach', title: 'Active and passive', text: ['**Active:** you make them yourself, after illness or **vaccination**. Slow, lasts long.', '**Passive:** you’re given finished ones: across the placenta, in milk, or as an antiserum after a snake bite. At once, but gone after weeks to months.'], remember: 'Passive gives fish. Active teaches fishing.' },
        { kind: 'mnemonic', title: 'B becomes P', phrase: 'B before P: B cells become Plasma cells that Pour out antibodies', parts: [{ cue: 'B', means: 'B cell with its receptor' }, { cue: 'P', means: 'Plasma cell' }, { cue: 'Pour', means: 'Releases antibodies' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.4-3a', prompt: 'Does the germ cause the fitting receptor to be made?', options: ['No, it was there before; the germ only chooses', 'Yes, B cells copy the germ’s shape', 'Yes, but only in the spleen', 'No, receptors are all alike'], answer: 0, why: ['Diversity first, then selection. As in evolution (1C.5).', 'People believed that once.', 'No.', 'They all differ.'] } },
      ],
    },
    {
      id: '3B.4-4',
      title: 'The Y that sticks',
      emoji: '🧲',
      blurb: 'Antibodies: build, grips and classes.',
      covers: [12, 15, 16],
      slides: [
        { kind: 'story', title: 'Sticky notes', emoji: '📌', text: ['Someone sticks a note on every burglar’s back: “**Eat me**.” The note itself hurts nobody. But everyone who’s hungry now knows where to bite.', 'That’s an **antibody**.'] },
        { kind: 'explore', title: 'Build of an antibody', text: 'Tap each part.', visual: () => h(AntibodyLab) },
        { kind: 'teach', title: 'Antigen and antibody', text: ['**Antigen:** whatever is recognized. The small spot where the antibody holds is the **epitope**.', 'The grip fits by shape and charge: hydrogen bonds, ionic, hydrophobic. **Not** covalent, so it’s reversible.', 'What they do: **block** (neutralize), **clump** (agglutinate), **mark** for phagocytes (opsonize), and switch on **complement**. They don’t kill by themselves.'], remember: 'Block, clump, mark, call.' },
        { kind: 'explore', title: 'Millions from a few pieces', text: 'Where does the variety come from?', visual: () => h(MixLab) },
        { kind: 'explore', title: 'Five classes', text: 'Four at work, and a quiet fifth.', visual: () => h(ClassLab) },
        { kind: 'mnemonic', title: 'Classes', phrase: 'M is iMmediate, G is General, A is At the entrances, E is for Eek, allergy! D is on Duty, waiting', parts: [{ cue: 'M', means: 'IgM: first, group of five' }, { cue: 'G', means: 'IgG: most common, placenta' }, { cue: 'A', means: 'IgA: mucus, milk, tears' }, { cue: 'E', means: 'IgE: allergy, worms' }, { cue: 'D', means: 'IgD: on B cells that still wait' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.4-4a', prompt: 'You cut an antibody so that single arms remain, each with one grip. What can they no longer do?', options: ['Clump germs together', 'Bind antigen', 'Block a toxin', 'Fit an epitope'], answer: 0, why: ['It takes two hands to join two germs.', 'One grip is enough.', 'One grip can block.', 'The grip is whole.'] } },
      ],
    },
    {
      id: '3B.4-5',
      title: 'Friend or foe?',
      emoji: '🪞',
      blurb: 'The school of T cells, organs, and when it goes wrong.',
      covers: [7, 8, 9, 10, 11, 17],
      slides: [
        { kind: 'story', title: 'The hardest exam', emoji: '🎓', text: ['98 of 100 fail. And failing here means **dying**. No, not the MCAT. The **thymus**.', 'It tests two things: can you read our signs? And do you leave **us** alone?'] },
        { kind: 'animate', title: 'The school of T cells', visual: SchoolSteps, steps: ['Made in the **bone marrow**.', '**Positive selection:** whoever can’t read our MHC dies.', '**Negative selection:** whoever attacks our own pieces dies too, or becomes a regulator.', 'A few pass.', 'On duty in nodes and spleen.'] },
        { kind: 'teach', title: 'Four organs', text: ['**Bone marrow:** makes all blood cells. The **lymphoid** line gives B, T and NK cells, the **myeloid** line the rest. B cells are tested here.', '**Thymus:** T cells. Largest in childhood.', '**Lymph nodes:** filter lymph. **Spleen:** filters blood.'], remember: 'Marrow, thymus: school. Node, spleen: work.' },
        { kind: 'teach', title: 'When it goes wrong', text: ['**Autoimmune:** it attacks us. **Type 1 diabetes** (beta cells), **MS** (myelin), **rheumatoid arthritis** (joints), **myasthenia gravis** (acetylcholine receptors), **Graves** (antibodies that **turn on** the thyroid).', '**Allergy:** it fights something harmless.', '**Immunodeficiency:** too weak. **HIV** infects and kills CD4 cells. Without helpers, **antibodies** and **killer cells** both suffer. The late stage, when almost nothing is held off any more, is called **AIDS**.'], remember: 'Too much: autoimmune, allergy. Too little: deficiency.' },
        { kind: 'match', title: 'Illness and target', intro: 'What does it hit?', pairs: [['Type 1 diabetes', 'Beta cells of the pancreas'], ['Multiple sclerosis', 'Myelin in the CNS'], ['Myasthenia gravis', 'Acetylcholine receptors'], ['AIDS', 'CD4 cells'], ['Hay fever', 'Harmless pollen']] },
        { kind: 'mnemonic', title: 'Two exams', phrase: 'Positive: can you Pair with MHC? Negative: do you Nibble on us?', parts: [{ cue: 'Pair', means: 'Positive selection: reads our MHC' }, { cue: 'Nibble', means: 'Negative selection: attacks self, is removed' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.4-5a', prompt: 'A mouse’s thymus fails to remove T cells that bind its own pieces strongly. What do you expect?', options: ['Autoimmune disease', 'Better vaccines', 'No B cells', 'Resistance to all viruses'], answer: 0, why: ['Self-reactive cells get into the body.', 'No reason for it.', 'They mature in the marrow.', 'No.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Defense', sources: [], note: 'Fast and rough, slow and exact.' },
    { id: 1, parent: 0, label: 'Innate', sources: [], note: 'Skin, phagocytes, complement.' },
    { id: 2, parent: 0, label: 'Adaptive', sources: [], note: 'Learns and remembers.' },
    { id: 3, parent: 2, label: 'T cells', sources: [], note: 'CD4 calls, CD8 kills.' },
    { id: 4, parent: 3, label: 'MHC', sources: [], note: '1 × 8 and 2 × 4.' },
    { id: 5, parent: 2, label: 'B cells', sources: [], note: 'Clone, plasma cells, memory.' },
    { id: 6, parent: 5, label: 'Antibody', sources: [], note: 'Y, two grips, classes.' },
    { id: 7, parent: 0, label: 'Self or not', sources: [], note: 'Tested in thymus and marrow.' },
  ],
  connections: [
    { code: '3B.3', label: 'Lymphatic system', why: 'Where the cells meet.' },
    { code: '2B.5', label: 'Virus structure', why: 'What the killers look for.' },
    { code: '1A.3', label: 'Protein function', why: 'Antibodies as proteins.' },
    { code: '3B.11', label: 'Skin', why: 'The first wall.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3B.', 'Written with a point list from your biochemistry class slides (chapter 35), your immune answers, and your Princeton and UWorld biology books. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The numbers of gene pieces, the share that passes the thymus, how fast plasma cells work, passive protection, where IgD sits, the alarm sign for NK cells, malaria in red cells and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
