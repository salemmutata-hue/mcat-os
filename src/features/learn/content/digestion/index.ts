import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AbsorbSteps, BileLab, PhLab, SignalLab, StomachLab, TractSteps, TubeTable, VilliLab, WaterLab, WaveSteps, WhoLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3B.5 Digestive system: five lessons, in teaching order. */
export const digestion: LearnSubtopic = {
  code: '3B.5',
  hook: 'You’re a tube with a body around it. What’s in your stomach is, strictly speaking, still outside.',
  passages: [
    {
      id: 'tubes',
      title: 'Five tubes of fat',
      text: ['A class puts 20 g of olive oil and water into each of five tubes, adds bile, lipase from the pancreas, or both, and shakes them for two hours. Then it weighs the fat that’s left (Table 1).'],
      figure: () => h(TubeTable),
    },
  ],
  lessons: [
    {
      id: '3B.5-1',
      title: 'From the bite to the acid bath',
      emoji: '🍕',
      blurb: 'Mouth, esophagus, stomach.',
      covers: [0, 1, 2, 3, 4, 5, 6, 7, 29, 30],
      slides: [
        { kind: 'story', title: 'A pizza goes on a trip', emoji: '🍕', text: ['Follow a bite of pizza: dough (**starch**), cheese (**fat** and **protein**), and off it goes.', 'In a day or two it will have traveled about **eight meters**, with something new happening at every stop.'] },
        { kind: 'animate', title: 'Seven stops', visual: TractSteps, steps: ['**Mouth:** teeth grind, **saliva** makes it slippery. **Amylase** starts on starch, a bit of lipase on fat.', '**Esophagus:** no digestion, only transport.', '**Stomach:** stores, churns, acid, **pepsin** starts on protein.', '**Duodenum:** bile and pancreatic juice join in.', '**Jejunum, ileum:** absorption.', '**Colon:** water and salts.', '**Rectum:** storage.'] },
        { kind: 'animate', title: 'Peristalsis', visual: WaveSteps, steps: ['Smooth muscle in two layers: rings inside, lengthwise outside.', 'Behind the bite the ring tightens, ahead it relaxes.', 'The wave travels. Even upside down!', '**Sphincters** are gates. If the one above the stomach leaks: heartburn.'] },
        { kind: 'explore', title: 'Who works in the stomach?', text: 'Four cells.', visual: () => h(StomachLab) },
        { kind: 'explore', title: 'Everyone has a favorite pH', text: 'Slide from the stomach to the gut.', visual: () => h(PhLab) },
        { kind: 'teach', title: 'Why don’t you digest yourself?', text: ['**Pepsinogen** is harmless. Only **acid** makes it **pepsin**, and pepsin makes more pepsin.', 'A layer of **mucus with bicarbonate** protects the wall, which renews itself every few days.', 'Acid also **unfolds** proteins and kills germs. What leaves the stomach is a mush: **chyme**.'], remember: 'Zymogen: a knife in its sheath.' },
        { kind: 'mnemonic', title: 'Stomach cells', phrase: 'Parietal makes Protons, Chief makes Choppers, G makes Go, Mucous makes a Mat', parts: [{ cue: 'Protons', means: 'Parietal: HCl (and intrinsic factor)' }, { cue: 'Choppers', means: 'Chief: pepsinogen' }, { cue: 'Go', means: 'G cell: gastrin' }, { cue: 'Mat', means: 'Mucous cell: protection' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.5-1a', prompt: 'You chew bread for a long time and it turns sweet. Why?', options: ['Amylase makes maltose from starch', 'Pepsin makes sugar from protein', 'Saliva contains sugar', 'Acid unfolds the bread'], answer: 0, why: ['Starch itself isn’t sweet.', 'It isn’t in the mouth, nor can it do that.', 'It doesn’t.', 'There’s no acid in the mouth.'] } },
      ],
    },
    {
      id: '3B.5-2',
      title: 'Three helpers',
      emoji: '🧴',
      blurb: 'Liver, bile and pancreas.',
      covers: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 22],
      slides: [
        { kind: 'story', title: 'Greasy pan', emoji: '🍳', text: ['Run water over a greasy pan: the fat laughs. One drop of **dish soap**, and it breaks into thousands of tiny beads.', 'Your liver makes its own dish soap: **bile**.'] },
        { kind: 'explore', title: 'Split up the fat', text: 'Same amount, more surface.', visual: () => h(BileLab) },
        { kind: 'teach', title: 'Liver: the chemical plant', text: ['All blood from the gut comes **here first**, through the **portal vein**.', '**Makes bile** (bile salts, cholesterol, bilirubin). The **gallbladder** stores and concentrates it. After lipase has cut, bile salts pack the pieces into tiny balls, **micelles**.', '**Sugar:** stores glycogen, releases glucose, makes new glucose (**1D.4**).', '**Detox:** alcohol, drugs, ammonia into **urea**. **Builds** albumin and clotting factors, and ketone bodies when fasting.'], remember: 'Liver: customs, warehouse, and factory.' },
        { kind: 'teach', title: 'Pancreas: enzymes and an antacid', text: ['Through a **duct** (exocrine) into the duodenum: **amylase**, **lipase**, nucleases for DNA and RNA, and protein cutters as **zymogens** (trypsinogen, chymotrypsinogen).', '**Trypsinogen** is switched on by **enteropeptidase** (also called enterokinase) on the gut wall. **Trypsin** then switches on the rest.', '**Bicarbonate** neutralizes the acid. Otherwise nothing here would work.', 'Into the **blood** (endocrine): insulin and glucagon (**3A.6**).'], remember: 'Enteropeptidase lights the match, trypsin the fire.' },
        { kind: 'explore', title: 'Who cuts what?', text: 'Five foods.', visual: () => h(WhoLab) },
        { kind: 'mnemonic', title: 'Bile or lipase?', phrase: 'Bile Breaks up, Lipase Lyses', parts: [{ cue: 'Breaks up', means: 'Mechanical: smaller drops, no bond cut' }, { cue: 'Lyses', means: 'Chemical: cuts ester bonds' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.5-2a', prompt: 'After the gallbladder is removed, what should a person avoid at first?', options: ['Very fatty meals', 'All bread', 'Fruit', 'Water'], answer: 0, why: ['Bile now drips steadily, but there’s no store for a big load.', 'Starch doesn’t need bile.', 'Same.', 'No reason to.'] } },
      ],
    },
    {
      id: '3B.5-3',
      title: 'The great carpet',
      emoji: '🧶',
      blurb: 'Small intestine: surface, last cuts, uptake.',
      covers: [18, 19, 20, 21, 23],
      slides: [
        { kind: 'story', title: 'A towel or a tablecloth?', emoji: '🧖', text: ['Which dries you better: a smooth tablecloth or a **towel** with thousands of loops? The loops. More surface.', 'Your small intestine is a towel whose loops have loops of their own.'] },
        { kind: 'explore', title: 'Three tricks for area', text: 'Look closer each time.', visual: () => h(VilliLab) },
        { kind: 'teach', title: 'Three sections', text: ['**Duodenum:** short, mixing and cutting. **Jejunum:** most of the uptake. **Ileum:** the rest, **B12** and bile salts.', 'On the **brush border** sit the last enzymes: **lactase**, sucrase, maltase, peptidases.', 'Lactase gone? Bacteria in the colon get the milk sugar: gas and diarrhea.'], remember: 'Dow Jones Industrial: Duodenum, Jejunum, Ileum.' },
        { kind: 'animate', title: 'Through the wall', visual: AbsorbSteps, steps: ['Brush border enzymes cut to single sugars and amino acids.', 'Glucose, galactose and amino acids ride in **with Na⁺** (secondary active, **2A.1**). Fructose takes its own door, without sodium.', 'Out below by facilitated diffusion, into the **portal vein**, to the **liver**.', '**Micelles** bring fatty acids and monoglycerides to the wall. They diffuse in and are put back together as **triglycerides**.', 'Packed as **chylomicrons**, into the **lacteal** (**3B.3**).'] },
        { kind: 'match', title: 'What goes in how?', intro: 'Pair them.', pairs: [['Glucose', 'With sodium, then into the blood'], ['Fatty acid', 'Diffuses in, leaves in a chylomicron'], ['Vitamin B12', 'Only in the ileum, with intrinsic factor'], ['Bile salts', 'Taken back in the ileum and reused']] },
        { kind: 'mnemonic', title: 'Sections in order', phrase: 'Dow Jones Industrial', parts: [{ cue: 'Dow', means: 'Duodenum' }, { cue: 'Jones', means: 'Jejunum' }, { cue: 'Industrial', means: 'Ileum' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '3B.5-3a', prompt: 'In celiac disease, the villi flatten. What follows?', options: ['Poor uptake of nearly all nutrients', 'Too much stomach acid', 'More bile', 'No peristalsis'], answer: 0, why: ['The towel has become a tablecloth.', 'That’s the stomach.', 'No.', 'The muscle isn’t affected.'] } },
      ],
    },
    {
      id: '3B.5-4',
      title: 'The last meter and a half',
      emoji: '🦠',
      blurb: 'Colon, tenants, and the exit.',
      covers: [24, 25, 26, 27, 28],
      slides: [
        { kind: 'story', title: 'Subtenants', emoji: '🏘️', text: ['In your colon live about as many bacteria as you have cells of your own. They pay **rent**: with **vitamin K** and with fatty acids that feed the wall.', 'Antibiotics evict good tenants, too. Then the bad ones move in.'] },
        { kind: 'explore', title: 'Where does the water go?', text: 'A normal day, and a bad one.', visual: () => h(WaterLab) },
        { kind: 'teach', title: 'Build', text: ['**Cecum** with the **appendix**, then up, across and down (ascending, transverse, descending), S-shaped **sigmoid**, **rectum**.', 'No villi! Its jobs: **water**, **salts**, and room for **bacteria**.', 'They ferment **fiber** and make **vitamin K** and **biotin**.'], remember: 'Small intestine: food. Large intestine: water.' },
        { kind: 'teach', title: 'The exit', text: ['**Rectum:** stores. When it’s stretched, you feel the urge.', 'Two sphincters: the **inner** one is smooth muscle and opens by itself. The **outer** one is skeletal muscle: **you** decide.', '**Stool:** water, bacteria, fiber, dead cells, bile pigment (brown).'], remember: 'Inner: involuntary. Outer: yours.' },
        { kind: 'mnemonic', title: 'Colon’s jobs', phrase: 'The colon WaKeS: Water, vitamin K, Storage', parts: [{ cue: 'Wa', means: 'Water back' }, { cue: 'K', means: 'Vitamin K from bacteria' }, { cue: 'S', means: 'Storage until it’s time' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.5-4a', prompt: 'After weeks of antibiotics, someone bleeds easily. A possible reason?', options: ['Bacteria that make vitamin K are missing', 'Too much bile', 'Too many platelets', 'The colon makes heparin'], answer: 0, why: ['Clotting factors need vitamin K.', 'No.', 'Then clotting would be better.', 'No.'] } },
      ],
    },
    {
      id: '3B.5-5',
      title: 'The second brain',
      emoji: '🧠',
      blurb: 'Hormones and the enteric nervous system.',
      covers: [31, 32, 33, 34],
      slides: [
        { kind: 'story', title: 'It already knows', emoji: '👃', text: ['You **smell** pizza. Your mouth waters, your stomach rumbles, acid starts to flow. And you haven’t taken a bite.', 'In your gut wall there are more nerve cells than in your spinal cord. It thinks along.'] },
        { kind: 'explore', title: 'Who calls whom?', text: 'Five situations.', visual: () => h(SignalLab) },
        { kind: 'teach', title: 'Two nerve nets', text: ['**Enteric nervous system**, between the layers of the wall:', '**Myenteric** (Auerbach): between the muscle layers, for **movement**.', '**Submucosal** (Meissner): for **juices** and blood flow.', 'It runs by itself. **Parasympathetic** (vagus) speeds it up, **sympathetic** slows it down: in flight you don’t digest.'], remember: 'MYenteric: MUscle. SUBmucosal: SECretion.' },
        { kind: 'teach', title: 'Hunger and fullness', text: ['**Ghrelin** from the stomach: hungry. **Leptin** from fat tissue, **peptide YY** from the gut, **CCK**: enough.', 'In the duodenum there’s a **brake**: acid and fat slow the stomach so that it doesn’t deliver faster than the gut can work.'], remember: 'GHRelin GRowls, LEptin LEaves the table.' },
        { kind: 'match', title: 'Hormone and target', intro: 'Pair them.', pairs: [['Gastrin', 'Parietal cells: acid'], ['Secretin', 'Pancreas: bicarbonate'], ['CCK', 'Gallbladder: squeeze'], ['Ghrelin', 'Hypothalamus: eat!']] },
        { kind: 'mnemonic', title: 'Three hormones', phrase: 'Gastrin Goes, Secretin Soothes, CCK Cracks fat', parts: [{ cue: 'Goes', means: 'Gastrin: acid, churning' }, { cue: 'Soothes', means: 'Secretin: bicarbonate against acid' }, { cue: 'Cracks fat', means: 'CCK: enzymes and bile' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.5-5a', prompt: 'You inject secretin into the blood. What rises?', options: ['Bicarbonate in pancreatic juice', 'Acid in the stomach', 'Hunger', 'Saliva'], answer: 0, why: ['And the acid in the duodenum disappears.', 'It’s held back.', 'That’s ghrelin.', 'That’s nerves.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Digestion', sources: [], note: 'Cut small, take in, throw out.' },
    { id: 1, parent: 0, label: 'Stomach', sources: [], note: 'Acid, pepsin, mucus.' },
    { id: 2, parent: 0, label: 'Helpers', sources: [], note: 'Liver, gallbladder, pancreas.' },
    { id: 3, parent: 2, label: 'Bile', sources: [], note: 'Breaks up, cuts nothing.' },
    { id: 4, parent: 0, label: 'Small intestine', sources: [], note: 'Folds, villi, microvilli.' },
    { id: 5, parent: 4, label: 'Two ways out', sources: [], note: 'Portal vein or lacteal.' },
    { id: 6, parent: 0, label: 'Colon', sources: [], note: 'Water, vitamin K, storage.' },
    { id: 7, parent: 0, label: 'Control', sources: [], note: 'Gastrin, secretin, CCK, own nerves.' },
  ],
  connections: [
    { code: '1D.4', label: 'Metabolic regulation', why: 'What the liver does with sugar.' },
    { code: '3B.3', label: 'Lymphatic system', why: 'Chylomicrons in the lacteals.' },
    { code: '1A.4', label: 'Enzymes', why: 'pH, zymogens, cutting.' },
    { code: '3A.6', label: 'Glands', why: 'Insulin from the same pancreas.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3B.', 'Written with a point list from your Princeton and UWorld biology books and your digestion answers. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Area and water numbers, antibiotics and vitamin K, the drink with salt and sugar, celiac disease and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
