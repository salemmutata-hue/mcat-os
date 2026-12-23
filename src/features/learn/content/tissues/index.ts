import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { EpitheliumLab, FilterTable, FourSteps, MatrixLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 2A.4 Tissues: two lessons, in teaching order. */
export const tissues: LearnSubtopic = {
  code: '2A.4',
  hook: 'Two hundred kinds of cells, but only four kinds of fabric.',
  passages: [
    {
      id: 'filter',
      title: 'How tight is the wall?',
      text: ['Cells from the lining of the gut grow on a filter until they form a closed layer. Researchers measure two things: the electrical resistance between top and bottom, and how much of a dye passes from the top to the bottom. The dye can’t get into cells.', 'They treat the layers in different ways and measure 24 hours later (Table 1). Signal S is a protein that is released when wounds heal.'],
      figure: () => h(FilterTable),
    },
  ],
  lessons: [
    {
      id: '2A.4-1',
      title: 'Tiles on every surface',
      emoji: '🧱',
      blurb: 'Four tissues, and epithelium by layer and shape.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Your bathroom', emoji: '🚿', text: ['Bathroom walls are tiled. Tile next to tile, tightly grouted, so that no water gets behind. Behind them is the **wall** that holds everything up, with pipes and wires.', 'Your body is built the same way. The tiles are the **epithelium**. The wall behind is the **connective tissue**. And only there do the pipes run, the blood vessels.'] },
        { kind: 'animate', title: 'Four kinds', visual: FourSteps, steps: ['**Epithelium:** packed cells that cover and line, and form glands.', '**Connective tissue:** few cells, much matrix. Bone, cartilage, fat, tendons, blood.', '**Muscle tissue:** contracts (3B).', '**Nerve tissue:** passes on signals (3A).'] },
        { kind: 'teach', title: 'What marks an epithelium', text: ['• cells lie **side by side**, tied by junctions (2A.1)', '• it has an **up and a down** (polarity): **apical** to the free space, **basal** to the tissue', '• it sits on a **basal lamina**, a thin sheet of matrix (the main part of the **basement membrane**)', '• **no blood vessels** of its own: oxygen comes from below by diffusion', '• it is **renewed** quickly: the gut in a few days, the skin in about a month', 'In most organs the epithelium does the actual work: the **parenchyma**. The connective tissue holds it: the **stroma**.'], remember: 'Tiles: tight, with an upper side, no pipes.' },
        { kind: 'explore', title: 'Build an epithelium', text: 'Combine layers and shapes. Where in the body would you put it?', visual: () => h(EpitheliumLab) },
        { kind: 'teach', title: 'The name tells you all', text: ['**First word: layers.** simple = one, stratified = many, pseudostratified = looks like many, is one.', '**Second word: shape.** squamous = flat, cuboidal = cube, columnar = tall. With several layers the **top** one counts.', '**And why?**', '• **exchange** wants thin: simple squamous', '• **absorbing and secreting** needs room: cuboidal, columnar', '• **wear** needs a supply: stratified squamous', 'The lining of the blood vessels, the **endothelium**, is a simple squamous epithelium.'], remember: 'Thin for exchange, tall for work, thick for wear.' },
        { kind: 'mnemonic', title: 'Shapes', phrase: 'SQUAshed, CUBE, COLUMN', parts: [{ cue: 'Squashed', means: 'Squamous, flat' }, { cue: 'Cube', means: 'Cuboidal' }, { cue: 'Column', means: 'Columnar, tall' }], note: 'A classic.' },
        { kind: 'match', title: 'Where does it belong?', intro: 'Match place and epithelium.', pairs: [['Air sac', 'Simple squamous'], ['Skin', 'Stratified squamous'], ['Gut', 'Simple columnar'], ['Windpipe', 'Pseudostratified']] },
        { kind: 'check', question: { id: '2A.4-1a', prompt: 'The esophagus is rubbed by food every day. Which epithelium do you expect?', options: ['Stratified squamous', 'Simple squamous', 'Simple columnar', 'Simple cuboidal'], answer: 0, why: ['The top layers may rub off, and more come from below.', 'One layer would be gone at once.', 'It absorbs, but tears easily.', 'It suits glands and kidney tubules.'] } },
        { kind: 'check', question: { id: '2A.4-1b', prompt: 'How do the cells in an epithelium get their oxygen?', options: ['By diffusion from the connective tissue below', 'Through their own capillaries', 'They need none', 'Through gap junctions from the air'], answer: 0, why: ['That is one reason why it is thin or grows from below.', 'It has none.', 'They have mitochondria like others.', 'These connect cells with cells.'] } },
      ],
    },
    {
      id: '2A.4-2',
      title: 'The stuff in between',
      emoji: '🧶',
      blurb: 'Connective tissue, matrix and integrins.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'Why you don’t fall apart', emoji: '🍮', text: ['Take away all your cells, and what would be left? More than you think. A fine, pale shape of you, made of fibers and gel. Researchers have really done this with a rat’s heart: they washed out the cells, and a white, heart-shaped **scaffold** remained.', 'This scaffold is the **extracellular matrix**.'] },
        { kind: 'explore', title: 'What is in it?', text: 'Tap all five parts. Which one holds the water?', visual: () => h(MatrixLab) },
        { kind: 'teach', title: 'Many faces, one plan', text: ['Always: **a few cells + fibers + ground substance**. Only the mixture changes:', '• **tendon, ligament:** nearly all collagen, in parallel', '• **bone:** collagen with **calcium phosphate** (3B)', '• **cartilage:** collagen and very much watery gel, no vessels', '• **fat tissue:** an exception, full of cells', '• **blood:** cells in **liquid** matrix, the plasma', '**The makers:** fibro**blasts**, chondro**blasts** (cartilage), osteo**blasts** (bone). “Blast” means builder.'], remember: 'Blasts build.' },
        { kind: 'check', question: { id: '2A.4-2a', prompt: 'Why does blood count as connective tissue?', options: ['Its cells lie far apart in a lot of matrix', 'It touches all organs', 'It contains collagen fibers', 'It is red'], answer: 0, why: ['The matrix is liquid here: the plasma. It also comes from the same germ layer.', 'That isn’t the reason.', 'It contains none.', 'That isn’t the reason.'] } },
        { kind: 'teach', title: 'Hook to the inside', text: ['How does a cell feel what is outside? Through **integrins** in its membrane.', '**Outside** they hold fibronectin, laminin and collagen. **Inside** they are tied to the cytoskeleton.', 'So the cell can pull itself along. And it learns whether it is still in the right place. Many cells that lose hold go into **apoptosis**. Cancer cells don’t care.', '**Basal lamina:** a thin mat of collagen IV and laminin under every epithelium. It carries, it filters (kidney), and it stops wandering cells.', '**Careful:** it is matrix, not a tissue of its own.'], remember: 'Cadherin: cell to cell. Integrin: cell to matrix.' },
        { kind: 'mnemonic', title: 'Cadherin or integrin?', phrase: 'CADherin: cell And cell, with Ca. INTEgrin: INTo The Exterior', parts: [{ cue: 'Ca', means: 'Needs calcium, cell to cell' }, { cue: 'Exterior', means: 'Holds the matrix outside' }], note: HOOK_NOTE },
        { kind: 'teach', title: 'When the matrix fails', text: ['• **Scurvy:** no vitamin C, no hydroxyproline, weak **collagen**. Bleeding gums, open wounds (1A.3).', '• **Brittle bones:** a mutation in collagen I. Often a **glycine** is replaced, and the triple helix doesn’t close.', '• **Marfan syndrome:** a defect in fibrillin, which carries the **elastic** fibers. Long limbs, and the aorta may tear.', '• **Osteoarthritis:** cartilage loses its gel and its spring. It has no blood vessels, so it hardly heals.'], remember: 'Collagen tears, elastin sags, gel dries.' },
        { kind: 'bubbles', title: 'Pop the connective tissue', rounds: [{ target: 'is CONNECTIVE tissue', hits: ['Bone', 'Blood', 'Fat', 'Cartilage'], misses: ['Skin surface', 'Heart muscle', 'Lining of vessels', 'Brain'], lesson: 'Endothelium is epithelium. Heart is muscle.' }] },
        { kind: 'check', question: { id: '2A.4-2b', prompt: 'A torn tendon heals slowly, a cut in the skin quickly. What is the main reason?', options: ['Tendon has few cells and few blood vessels', 'Tendon has no collagen', 'Skin has no cells', 'Tendon is made of dead muscle'], answer: 0, why: ['Few builders and little supply.', 'It is almost all collagen.', 'Its lower layers divide all the time.', 'It is connective tissue.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Tissues', sources: [], note: 'Epithelium, connective, muscle, nerve.' },
    { id: 1, parent: 0, label: 'Epithelium', sources: [], note: 'Tight, polar, no vessels.' },
    { id: 2, parent: 1, label: 'Layers', sources: [], note: 'Simple, stratified, pseudostratified.' },
    { id: 3, parent: 1, label: 'Shapes', sources: [], note: 'Squamous, cuboidal, columnar.' },
    { id: 4, parent: 0, label: 'Connective tissue', sources: [], note: 'Few cells, much matrix.' },
    { id: 5, parent: 4, label: 'Fibers', sources: [], note: 'Collagen holds, elastin springs.' },
    { id: 6, parent: 4, label: 'Gel', sources: [], note: 'Proteoglycans hold water.' },
    { id: 7, parent: 0, label: 'Basal lamina', sources: [], note: 'Between the two. Integrins hook in.' },
  ],
  connections: [
    { code: '2A.1', label: 'Plasma membrane', why: 'The junctions between the tiles.' },
    { code: '2A.3', label: 'Cytoskeleton', why: 'Keratin and vimentin.' },
    { code: '1A.3', label: 'Proteins at work', why: 'Collagen, cadherins, integrins.' },
    { code: '3B.8', label: 'Muscle', why: 'The third tissue.' },
    { code: '3A.1', label: 'Nervous system', why: 'The fourth tissue.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 2A.', 'Scope and key rules follow a point list made from your files: Kaplan Biology pp. 69–70, your cell biology lecture 15 and McGraw-Hill 500 Biology. The finished lessons were compared with them, and every answer key was worked by hand.', 'Examples of epithelia by place, the washed-out heart, the diseases of the matrix and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS, except where a mnemonic is marked as a classic. The passage data are made up for practice.'],
}
