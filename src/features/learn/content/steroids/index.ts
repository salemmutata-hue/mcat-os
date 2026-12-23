import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { FamilyLab, MarkedTable, RoadSteps, TerpeneLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3A.5 Lipids as signals: two short lessons. All lipids are taught in 5D.5. */
export const steroids: LearnSubtopic = {
  code: '3A.5',
  hook: 'The smell of lemons, the orange of carrots and the hormones in your blood are built from the same brick.',
  passages: [
    {
      id: 'marked',
      title: 'Follow the marked carbon',
      text: ['Cells make cholesterol in many steps: acetate → mevalonate → squalene → cholesterol. Researchers feed cultured cells with acetate whose carbon is marked, and measure how much of it turns up in squalene and in cholesterol.', 'Then they repeat it with two drugs that each block one step (Table 1). In the last row the cells also get finished mevalonate, marked in the same way.'],
      figure: () => h(MarkedTable),
    },
  ],
  lessons: [
    {
      id: '3A.5-1',
      title: 'The brick of five',
      emoji: '🍋',
      blurb: 'Isoprene, terpenes, and how they become a steroid.',
      covers: [0, 2],
      slides: [
        { kind: 'story', title: 'Lemon, mint and carrot', emoji: '🍋', text: ['Peel a lemon: that smell. Chew a mint leaf: that chill. Look at a carrot: that orange. Three quite different things, and a plant makes all of them from **one** brick with **five carbons**.', 'Your body uses the same brick. For something you would never think of: your **hormones**.'] },
        { kind: 'explore', title: 'Snap them together', text: 'Go from two isoprenes to eight. Watch the names.', visual: () => h(TerpeneLab) },
        { kind: 'teach', title: 'Terpenes and terpenoids', text: ['**Isoprene:** 5 C, four in a chain, one as a branch.', '**Terpene:** built from isoprenes only, so just C and H.', '**Terpenoid:** a terpene that has been **changed**: oxygen added, groups moved. Menthol, vitamin A.', '**The count:** mono 10, sesqui 15, di 20, tri 30, tetra 40.', '**Trap:** the names count in **tens**, not in fives.'], remember: 'Divide the carbons by 10, and you have the name.' },
        { kind: 'check', question: { id: '3A.5-1a', prompt: 'A plant oil consists of molecules with 15 carbons, built from isoprenes. What is it?', options: ['A sesquiterpene', 'A triterpene', 'A monoterpene', 'A steroid'], answer: 0, why: ['Sesqui means one and a half.', 'Three isoprenes, but only one and a half terpene units.', 'That has 10.', 'It would have four rings.'] } },
        { kind: 'animate', title: 'From chain to rings', visual: RoadSteps, steps: ['The cell makes activated **isoprene** units, all from acetate.', 'Six of them become **squalene**, a triterpene.', 'Squalene folds up, and an enzyme closes **four rings** in one go. The first steroid is called lanosterol.', 'Three carbons are trimmed off: **cholesterol**. Drugs called **statins** block an early step of this road.'] },
        { kind: 'teach', title: 'Lipid or not?', text: ['Recap from **5D.5**: lipids are defined by **behavior**. They dissolve in fat, not in water.', '• **can be hydrolyzed** (ester or amide): fats, phospholipids, sphingolipids, waxes', '• **cannot:** **steroids, terpenes**, prostaglandins, the vitamins A, D, E and K', 'Steroids and terpenes aren’t cut by a base, however long you boil them.'], remember: 'No ester, no soap.' },
        { kind: 'mnemonic', title: 'The numbers', phrase: 'My Smart Dog Tries Tennis', parts: [{ cue: 'My', means: 'Mono: 10' }, { cue: 'Smart', means: 'Sesqui: 15' }, { cue: 'Dog', means: 'Di: 20' }, { cue: 'Tries', means: 'Tri: 30' }, { cue: 'Tennis', means: 'Tetra: 40' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3A.5-1b', prompt: 'Why does the outline put terpenes and steroids side by side?', options: ['Steroids are made from a triterpene', 'Both contain fatty acids', 'Both can be hydrolyzed', 'Both have four rings'], answer: 0, why: ['Squalene closes to the rings.', 'Neither does.', 'Neither can.', 'Terpenes can be simple chains.'] } },
      ],
    },
    {
      id: '3A.5-2',
      title: 'One skeleton, six jobs',
      emoji: '💍',
      blurb: 'Cholesterol and the steroid hormones.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'Keys from one blank', emoji: '🔑', text: ['A locksmith has a drawer full of the same key blank. A notch here, a tooth there, and each fits a different door.', 'The blank is **cholesterol**. The notches are small groups at the edge of the rings: an OH here, a double-bonded O there. The body hears the difference at once.'] },
        { kind: 'explore', title: 'The family', text: 'Tap each member. Which one has a broken ring?', visual: () => h(FamilyLab) },
        { kind: 'teach', title: 'What follows from greasy', text: ['From one property, **nonpolar**, everything else follows:', '• it passes the membrane **by itself**', '• so it **can’t be stored** in vesicles. It is made **on demand**.', '• in blood it needs a **carrier protein**', '• its receptor sits **inside** the cell', '• it switches **genes**: slow, but long-lasting (3A.7)', 'Factories: the **smooth ER** and the **mitochondria** of adrenal cortex, ovaries and testes.'], remember: 'Greasy: no storage, no doorbell, but a taxi.' },
        { kind: 'check', question: { id: '3A.5-2a', prompt: 'Which hormone could be taken as a cream through the skin?', options: ['Estradiol', 'Insulin', 'ADH', 'Growth hormone'], answer: 0, why: ['Small and nonpolar: it slips through membranes.', 'A protein doesn’t get through.', 'A peptide doesn’t get through.', 'A large protein.'] } },
        { kind: 'teach', title: 'Cholesterol itself', text: ['It isn’t just raw material:', '• in the **membrane** it keeps the fluidity even (2A.1)', '• in the **liver** it becomes **bile acids**, which take fat apart in the gut', '• in the **skin** a precursor becomes **vitamin D**', 'It has a small polar end (one OH) and a large nonpolar rest, so it is **amphipathic**.'], remember: 'Membrane, bile, hormones.' },
        { kind: 'mnemonic', title: 'The five hormones', phrase: 'CATch Early Prey', parts: [{ cue: 'C, A', means: 'Cortisol, Aldosterone: adrenal cortex' }, { cue: 'T', means: 'Testosterone: testes' }, { cue: 'E, P', means: 'Estradiol, Progesterone: ovaries' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Pop the steroids', rounds: [{ target: 'STEROID', hits: ['Cortisol', 'Aldosterone', 'Progesterone', 'Cholesterol'], misses: ['Epinephrine', 'Insulin', 'Glucagon', 'Oxytocin'], lesson: 'The endings -ol, -one and -oid often point to a steroid. But glycerol isn’t one: endings are only a hint.' }] },
        { kind: 'check', question: { id: '3A.5-2b', prompt: 'A drug damages the smooth ER of the adrenal cortex. Which hormone falls?', options: ['Aldosterone', 'Epinephrine', 'ACTH', 'Insulin'], answer: 0, why: ['A steroid from the cortex.', 'It comes from the medulla and isn’t a steroid.', 'It comes from the pituitary. If anything it rises.', 'It comes from the pancreas.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Isoprene', sources: [], note: 'Five carbons.' },
    { id: 1, parent: 0, label: 'Terpenes', sources: [], note: '10, 15, 20, 30, 40 carbons.' },
    { id: 2, parent: 1, label: 'Terpenoids', sources: [], note: 'Changed, often with oxygen.' },
    { id: 3, parent: 0, label: 'Squalene', sources: [], note: 'Six isoprenes, closes to rings.' },
    { id: 4, parent: 3, label: 'Cholesterol', sources: [], note: 'Four rings, one OH.' },
    { id: 5, parent: 4, label: 'Steroid hormones', sources: [], note: 'Nonpolar: carrier, receptor inside, genes.' },
    { id: 6, parent: 4, label: 'Bile, vitamin D', sources: [], note: 'More jobs of the same skeleton.' },
  ],
  connections: [
    { code: '5D.5', label: 'Lipids', why: 'The whole family in full.' },
    { code: '3A.7', label: 'Hormone action', why: 'How steroids switch genes.' },
    { code: '3A.6', label: 'Glands', why: 'Who makes which steroid.' },
    { code: '2A.1', label: 'Plasma membrane', why: 'Cholesterol in the membrane.' },
    { code: '1B.5', label: 'Transcription', why: 'What steroids change.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3A.', 'Scope and key rules follow a point list made from your question sets on functional groups and on nucleic acids and lipids, Examkrackers Biology pp. 2–3 and your Endocrine and Nervous question set. The finished lessons were compared with them, and every answer key was worked by hand.', 'Lanosterol, statins, plant scents, vitamin D with its open ring, blocked estradiol production and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
