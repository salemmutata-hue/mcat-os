import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BankLab, CellLab, DishTable, JobLab, JointLab, LongBoneLab, MassLab, OsteonLab, TissueLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3B.10 Skeletal system: three lessons, in teaching order. */
export const bone: LearnSubtopic = {
  code: '3B.10',
  hook: 'The skeleton you had ten years ago is mostly gone. You’ve been wearing a new one without noticing.',
  passages: [
    {
      id: 'dish',
      title: 'Who gives the order to chew?',
      text: ['Osteoclasts arise from precursors in the bone marrow. A team grows such precursors for a week, alone or together with osteoblasts, and adds PTH, the signal protein RANKL, or PTH plus a trap that catches RANKL. Then it counts osteoclasts (Table 1).'],
      figure: () => h(DishTable),
    },
  ],
  lessons: [
    {
      id: '3B.10-1',
      title: 'More than a coat rack',
      emoji: '🦴',
      blurb: 'What bones do, how they’re built, inside or outside.',
      covers: [0, 1, 2, 3, 4, 5, 7],
      slides: [
        { kind: 'story', title: 'A crab grows', emoji: '🦀', text: ['A crab gets too big for its shell. So it slips out, soft as butter, hides, and waits for a new one to harden.', 'You had it easier. Your bones grew **along with you**.'] },
        { kind: 'explore', title: 'What’s it for?', text: 'Five jobs.', visual: () => h(JobLab) },
        { kind: 'explore', title: 'A long bone', text: 'Tap each part.', visual: () => h(LongBoneLab) },
        { kind: 'teach', title: 'Types of bone', text: ['**Shape:** long (thigh), short (wrist), flat (skull, ribs), irregular (vertebrae).', '**Tissue:** **compact** outside, dense and strong. **Spongy** inside, a mesh of tiny beams (**trabeculae**) that saves weight, with **red marrow**.', '**Axial** skeleton: skull, spine, ribs. **Appendicular:** arms, legs, shoulder, hip.'], remember: 'Compact outside, spongy inside: like good bread.' },
        { kind: 'teach', title: 'Inside or outside', text: ['**Endoskeleton** (us): inside, alive, grows along, carries large bodies. Protects less from outside.', '**Exoskeleton** (insects, crabs): outside, armor of **chitin**, protects well. Must be **shed**, and gets too heavy in large animals.'], remember: 'Exo exits: the animal has to climb out.' },
        { kind: 'mnemonic', title: 'Parts of a long bone', phrase: 'Epi Ends, Dia is Down the middle, Meta is between', parts: [{ cue: 'Ends', means: 'Epiphysis' }, { cue: 'Down the middle', means: 'Diaphysis: shaft' }, { cue: 'between', means: 'Metaphysis' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.10-1a', prompt: 'Why is the thighbone a tube and not a solid rod?', options: ['It’s nearly as hard to bend and much lighter', 'It has to carry air', 'So that it breaks more easily', 'Solid bones can’t grow'], answer: 0, why: ['The outside resists bending most. Bicycle frames do it, too.', 'That’s birds.', 'No.', 'Not the reason.'] } },
      ],
    },
    {
      id: '3B.10-2',
      title: 'Hinges, ropes and pads',
      emoji: '🚪',
      blurb: 'Joints, cartilage, ligaments and tendons.',
      covers: [6, 11, 12],
      slides: [
        { kind: 'story', title: 'A door', emoji: '🚪', text: ['A door needs a **hinge** so that it turns, **oil** so that it doesn’t squeak, and **screws** so that it doesn’t fall off.', 'Your knee has all three. And it holds for eighty years.'] },
        { kind: 'explore', title: 'Three joints', text: 'How far do they bend?', visual: () => h(JointLab) },
        { kind: 'explore', title: 'Who holds what?', text: 'Five tissues.', visual: () => h(TissueLab) },
        { kind: 'teach', title: 'Cartilage', text: ['**Chondrocytes** in a firm, watery gel (**chondrin**) of collagen and sugar proteins.', '**No vessels, no nerves:** food comes by diffusion. So it heals slowly.', 'In an embryo most of the skeleton is **cartilage** first, then turns to bone (**endochondral**). Flat skull bones form directly from a membrane (**intramembranous**).'], remember: 'Cartilage: smooth, quiet, slow to heal.' },
        { kind: 'teach', title: 'Tendons and ligaments', text: ['Both are **dense connective tissue**: parallel **collagen** (**2A.4**), strong in one direction.', '**Tendon:** muscle to bone. **Ligament:** bone to bone.', 'Few vessels: a torn ligament takes months.'], remember: 'Tendon Tugs, Ligament Links.' },
        { kind: 'mnemonic', title: 'T and L', phrase: 'Tendon Tugs a bone, Ligament Links two bones', parts: [{ cue: 'Tugs', means: 'Tendon: muscle to bone' }, { cue: 'Links', means: 'Ligament: bone to bone' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.10-2a', prompt: 'Someone twists an ankle, and the joint is now wobbly although all muscles work. What’s torn?', options: ['A ligament', 'A tendon', 'The periosteum', 'A nerve'], answer: 0, why: ['It held bone to bone.', 'Then a muscle would pull on nothing.', 'That doesn’t hold joints.', 'Then a muscle would fail.'] } },
      ],
    },
    {
      id: '3B.10-3',
      title: 'The calcium bank',
      emoji: '🏦',
      blurb: 'Bone from the inside: matrix, cells and hormones.',
      covers: [8, 9, 10, 13],
      slides: [
        { kind: 'story', title: 'Chicken bone in vinegar', emoji: '🐔', text: ['Put a chicken bone in **vinegar** for a few days. Then you can tie it in a **knot**! The mineral is gone, only collagen is left.', 'Bake one instead: it crumbles. Now only mineral is left. **Together** they’re bone.'] },
        { kind: 'explore', title: 'Rings within rings', text: 'Compact bone under the microscope.', visual: () => h(OsteonLab) },
        { kind: 'explore', title: 'Four cells', text: 'Who does what?', visual: () => h(CellLab) },
        { kind: 'teach', title: 'Forever under construction', text: ['**Matrix:** **collagen** (tough) plus **hydroxyapatite**, a mineral of calcium and phosphate (hard).', '**Osteoclasts** dig a tunnel, **osteoblasts** fill it. Some wall themselves in and become **osteocytes**.', '**Load** makes bone grow. Without it, it goes.'], remember: 'B builds, C chews, cyte sits.' },
        { kind: 'explore', title: 'Deposit and withdraw', text: 'Change blood calcium.', visual: () => h(BankLab) },
        { kind: 'explore', title: 'Your account over the years', text: 'Move through life.', visual: () => h(MassLab) },
        { kind: 'teach', title: 'Hormones over a lifetime', text: ['**Growth hormone** (by way of IGF-1) makes the growth plates divide: length.', '**Sex hormones** give the growth spurt at puberty, then **close** the plates. Later estrogen protects against loss.', '**Thyroid hormone** is needed for normal growth. Too much of it in adults thins bones.', '**Cortisol** as a long-term drug costs bone, too.'], remember: 'Growth hormone stretches, estrogen closes and protects.' },
        { kind: 'mnemonic', title: 'Two hormones', phrase: 'CalciTONin TONes calcium down, PTH Pulls it To Heights', parts: [{ cue: 'TONes', means: 'Calcitonin: lowers blood calcium' }, { cue: 'Pulls', means: 'PTH: raises blood calcium' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.10-3a', prompt: 'You eat no calcium for weeks. Why does your heart keep beating normally?', options: ['PTH fetches calcium from bone', 'The heart doesn’t need calcium', 'Calcitonin makes calcium', 'Muscles give up theirs'], answer: 0, why: ['The blood comes first, the bones pay.', 'It needs it for every beat.', 'It lowers it, and nobody can make an element.', 'Far too little.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Skeleton', sources: [], note: 'Frame, factory and bank.' },
    { id: 1, parent: 0, label: 'Build', sources: [], note: 'Compact outside, spongy inside.' },
    { id: 2, parent: 1, label: 'Osteon', sources: [], note: 'Canal, rings, caves, tiny canals.' },
    { id: 3, parent: 0, label: 'Joints', sources: [], note: 'Cartilage, synovial fluid, ligaments.' },
    { id: 4, parent: 0, label: 'Cells', sources: [], note: 'Blast builds, clast chews.' },
    { id: 5, parent: 0, label: 'Calcium', sources: [], note: 'PTH up, calcitonin down, vitamin D.' },
  ],
  connections: [
    { code: '3A.6', label: 'Glands', why: 'Thyroid and parathyroids.' },
    { code: '3B.6', label: 'Kidney', why: 'Keeps calcium and activates vitamin D.' },
    { code: '2A.4', label: 'Tissues', why: 'Connective tissue and collagen.' },
    { code: '3B.8', label: 'Muscle system', why: 'Pulls on the levers.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3B.', 'Written with a point list from your musculoskeletal answers and your Princeton and UWorld biology books. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Bone in vinegar, bone mass by age, how far joints bend, cortisol, crabs and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
