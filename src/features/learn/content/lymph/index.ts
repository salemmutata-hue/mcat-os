import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BalanceLab, DrainSteps, FlowTable, PlaceLab, RouteLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3B.3 Lymphatic system: two lessons, in teaching order. */
export const lymph: LearnSubtopic = {
  code: '3B.3',
  hook: 'You have a second network of vessels. Without it you’d swell up within a day.',
  passages: [
    {
      id: 'flow',
      title: 'Pumps without a heart',
      text: ['A team follows a glowing dye through the lymph vessels of the lower leg, in healthy people and in people whose lymph valves don’t close. They measure lying still, standing still, walking, and during a massage by a machine while the legs rest (Table 1).'],
      figure: () => h(FlowTable),
    },
  ],
  lessons: [
    {
      id: '3B.3-1',
      title: 'The drain of the body',
      emoji: '🚰',
      blurb: 'How leaked fluid and proteins get home.',
      covers: [0, 1, 2, 5],
      slides: [
        { kind: 'story', title: 'Three liters a day', emoji: '🫗', text: ['Every day about **20 liters** seep out of your capillaries. About 17 go straight back. And the other **three**?', 'If nobody picked them up, it would sit in your tissues, and your blood would be missing it. Three liters is about **all the plasma** you have.'] },
        { kind: 'animate', title: 'The way home', visual: DrainSteps, steps: ['Water and a few **proteins** leave the capillary.', 'Lymph capillaries start as **dead ends**. Flaps between their cells let things in, not out.', 'No heart here: **leg muscles** squeeze, **valves** keep the direction. Larger lymph vessels also have **smooth muscle** that contracts in a slow rhythm, even when you lie still.', '**Lymph nodes** check for germs.', 'Through the **thoracic duct** into a large vein near the heart. The right arm and the right side of the head and chest have a small duct of their own.'] },
        { kind: 'explore', title: 'When the drain clogs', text: 'How much is left in the tissue?', visual: () => h(BalanceLab) },
        { kind: 'teach', title: 'One way only', text: ['Blood runs in a **circle**, lymph on a **one-way street**: tissue to vein.', 'Its job: **even out the fluid**, bring back **proteins**, and return everything to the **blood**.', '**Edema** (**3B.2**): more leaks out than capillaries and lymph can carry off.', 'After lymph nodes are removed, an arm can swell for years.'], remember: 'Lymph is tissue fluid on its way home.' },
        { kind: 'match', title: 'Blood or lymph?', intro: 'Pair part and job.', pairs: [['Flap cells', 'Let fluid in, not out'], ['Valves', 'Keep the direction'], ['Leg muscle', 'Pump'], ['Thoracic duct', 'Empties into a large vein']] },
        { kind: 'mnemonic', title: 'What moves lymph?', phrase: 'Move Muscles, Vote for Valves', parts: [{ cue: 'Muscles', means: 'Squeeze from outside' }, { cue: 'Valves', means: 'No way back' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.3-1a', prompt: 'Why does the lymph have to empty into a VEIN rather than an artery?', options: ['Pressure in the vein is low enough for it to flow in', 'Veins have no blood', 'Arteries carry no water', 'Lymph would clot'], answer: 0, why: ['The weak flow would never get into an artery.', 'They do.', 'They do.', 'Not the reason.'] } },
      ],
    },
    {
      id: '3B.3-2',
      title: 'Fat route and guard posts',
      emoji: '🛡️',
      blurb: 'Lacteals, nodes, and where lymphocytes live.',
      covers: [3, 4],
      slides: [
        { kind: 'story', title: 'White lymph', emoji: '🧈', text: ['In 1622 a doctor opened a dog that had just eaten and saw **white threads** in the gut’s skin. When he cut one, it ran like **milk**.', 'It was the fat from the dog’s lunch.'] },
        { kind: 'explore', title: 'Which way after lunch?', text: 'Blood or lymph?', visual: () => h(RouteLab) },
        { kind: 'teach', title: 'Lacteals', text: ['In every villus of the small intestine there’s a **lacteal**, a lymph capillary.', 'Fats are packed as **chylomicrons**, far too large for a blood capillary. The lacteal has gaps wide enough.', 'So fats and **vitamins A, D, E, K** go through the lymph into the blood first, and only then to the liver.'], remember: 'Fat goes the long way round.' },
        { kind: 'explore', title: 'Guard posts', text: 'Five places.', visual: () => h(PlaceLab) },
        { kind: 'teach', title: 'Where lymphocytes live', text: ['**Primary organs** (made and trained): **bone marrow** and **thymus**.', '**Secondary organs** (on duty): **nodes**, **spleen**, tonsils, patches in the gut.', 'In a node, germs meet thousands of lymphocytes. The one that fits **multiplies**. That’s the lump you feel.', 'More in **3B.4**.'], remember: 'Marrow and thymus: school. Nodes and spleen: work.' },
        { kind: 'mnemonic', title: 'B and T', phrase: 'B in Bone, T in Thymus', parts: [{ cue: 'Bone', means: 'B cells mature in the bone marrow' }, { cue: 'Thymus', means: 'T cells mature in the thymus' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '3B.3-2a', prompt: 'A baby is born without a thymus. What’s missing?', options: ['Working T cells', 'Red blood cells', 'Lymph fluid', 'Platelets'], answer: 0, why: ['They have nowhere to train.', 'They come from the marrow.', 'It forms in the tissue.', 'They come from the marrow.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Lymph', sources: [], note: 'One way: tissue to vein.' },
    { id: 1, parent: 0, label: 'Fluid balance', sources: [], note: '3 of 20 liters.' },
    { id: 2, parent: 0, label: 'Proteins', sources: [], note: 'Only way home.' },
    { id: 3, parent: 0, label: 'Fats', sources: [], note: 'Lacteals carry chylomicrons.' },
    { id: 4, parent: 0, label: 'Defense', sources: [], note: 'Nodes and spleen.' },
  ],
  connections: [
    { code: '3B.2', label: 'Circulatory system', why: 'Where the fluid comes from and returns to.' },
    { code: '3B.4', label: 'Immune system', why: 'What happens inside a node.' },
    { code: '3B.5', label: 'Digestive system', why: 'Fats enter through lacteals.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3B.', 'Written with a point list from your Princeton and UWorld biology books and your circulation and immune answers. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The liters a day and the size of the plasma, the worm disease, the dye test before surgery, the first sight of lacteals and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
