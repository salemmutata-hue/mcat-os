import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AminoSteps, BoatLab, BrainFuel, BuildSteps, CountLab, GutSteps, KetoneSteps, KinkLab, MitoTable, PassSteps, SpiralSteps, SwitchLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1D.6 Metabolism of fatty acids and proteins: five lessons, in teaching order. */
export const fatfuel: LearnSubtopic = {
  code: '1D.6',
  hook: 'A lean adult carries enough fat for weeks, and enough sugar for a day.',
  passages: [
    {
      id: 'mito',
      title: 'Who gets in?',
      text: ['Mitochondria are isolated from muscle. Each trial gets one fatty acid, with or without other substances. O₂ use shows how fast it’s burned (Table 1).'],
      figure: () => h(MitoTable),
    },
  ],
  lessons: [
    {
      id: '1D.6-1',
      title: 'From butter to blood',
      emoji: '🧈',
      blurb: 'What fatty acids are, and how fat travels.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'The camel’s hump', emoji: '🐪', text: ['A hump holds no water, but **fat**. Why not sugar?', 'Glycogen soaks up a lot of water: it’s heavy. Fat is packed dry and gives **more than twice** the energy per gram.', 'If you stored your fat as glycogen, you’d carry around a second person.'] },
        { kind: 'explore', title: 'Straight or kinked?', text: 'Three neighbors of the same kind. How closely do they pack?', visual: () => h(KinkLab) },
        { kind: 'teach', title: 'Reading a fatty acid', text: ['A long chain with a **COOH** at one end.', '**18:2** = 18 carbons, 2 double bonds. **Saturated** = none.', '**Δ** counts from the COOH. **ω** (omega) counts from the **other** end.', 'Stored as **triglyceride**: three fatty acids on one **glycerol**.', 'Fatty acids also build membranes and signals (prostaglandins).'], remember: 'More kinks, lower melting point.' },
        { kind: 'animate', title: 'Through the gut', visual: GutSteps, steps: ['**Bile salts** emulsify: more surface. They don’t cut anything.', '**Pancreatic lipase** (with colipase) cuts. **Micelles** take the pieces to the gut cell.', 'There they’re joined into **triglyceride** again.', 'Packed with protein and cholesterol: a **chylomicron**, into the **lymph**. Short fatty acids go straight into the blood.'] },
        { kind: 'explore', title: 'The harbor', text: 'Which boat carries what, and where to?', visual: () => h(BoatLab) },
        { kind: 'teach', title: 'Unloading and emptying the store', text: ['**Lipoprotein lipase** sits on the blood vessel wall and unloads chylomicrons and VLDL.', '**Hormone-sensitive lipase** empties the fat cell. **Glucagon and epinephrine: on. Insulin: off.**', 'The **fatty acids** ride on **albumin**. The **glycerol** goes to the liver and can become **glucose**.'], remember: 'Glycerol yes, fatty acid no: that’s how it is with glucose.' },
        { kind: 'mnemonic', title: 'LDL and HDL', phrase: 'Low drops it off, High hauls it home', parts: [{ cue: 'Low drops it off', means: 'LDL brings cholesterol to tissues' }, { cue: 'High hauls it home', means: 'HDL brings it back to the liver' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.6-1a', prompt: 'Lipoprotein lipase is missing. What rises in the blood after a fatty meal?', options: ['Chylomicrons', 'Free glycerol', 'Albumin', 'Bile'], answer: 0, why: ['Nobody unloads them. The blood looks milky.', 'It would arise in the unloading.', 'It isn’t concerned.', 'It stays in the gut and liver.'] } },
        { kind: 'check', question: { id: '1D.6-1b', prompt: 'Gallstones block the bile duct. What is poorly absorbed?', options: ['Fat and vitamins A, D, E, K', 'Glucose', 'Amino acids', 'Table salt'], answer: 0, why: ['Without bile there’s too little surface and no micelles.', 'It needs no bile.', 'They need no bile.', 'It needs no bile.'] } },
      ],
    },
    {
      id: '1D.6-2',
      title: 'Two by two into the fire',
      emoji: '🔥',
      blurb: 'Carnitine and β-oxidation.',
      covers: [2, 3, 4],
      slides: [
        { kind: 'animate', title: 'The passport', visual: PassSteps, steps: ['**Activation:** fatty acid + CoA + ATP → acyl-CoA + AMP + 2 Pᵢ. Counts as **2 ATP**.', '**Carnitine acyltransferase I**: the **rate-limiting** gate of burning. It sits in the **outer** membrane (not drawn).', 'A carrier in the **inner** membrane exchanges it for free carnitine.', 'Acyltransferase II, also at the inner membrane. Now it’s in the matrix. Chains up to about 10 carbons get in **without** carnitine.'] },
        { kind: 'animate', title: 'The four steps', visual: SpiralSteps, steps: ['**Oxidation** between α and β: FAD → **FADH₂**. A trans double bond.', '**Hydration:** water on, OH on the β carbon.', '**Oxidation** of the OH: NAD⁺ → **NADH**.', '**Thiolysis:** a new CoA cuts between α and β. **Acetyl-CoA** comes off, and the rest goes back to 1.'] },
        { kind: 'mnemonic', title: 'The order', phrase: 'Old Hens Often Thrive', parts: [{ cue: 'Old', means: 'Oxidation (FADH₂)' }, { cue: 'Hens', means: 'Hydration' }, { cue: 'Often', means: 'Oxidation (NADH)' }, { cue: 'Thrive', means: 'Thiolysis' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.6-2a', prompt: 'Which reactions of the citric acid cycle resemble steps 1 to 3?', options: ['Succinate → fumarate → malate → oxaloacetate', 'Citrate → isocitrate', 'α-Ketoglutarate → succinyl-CoA', 'Oxaloacetate → citrate'], answer: 0, why: ['FADH₂, water, NADH. The same trick.', 'Only rearranged.', 'There CO₂ leaves.', 'Something is joined there.'] } },
        { kind: 'explore', title: 'Count the ATP', text: 'Change the length. Then try an odd number.', visual: () => h(CountLab) },
        { kind: 'teach', title: 'Special cases', text: ['**Palmitic acid 16:0:** 7 rounds, 8 acetyl-CoA. 7 × 4 + 8 × 10 − 2 = **106 ATP**.', '**One double bond:** an **isomerase** moves it, step 1 is skipped: 1.5 ATP less.', '**Several:** also a **reductase** with NADPH.', '**Odd:** **propionyl-CoA** is left over → (biotin, then **vitamin B₁₂**) succinyl-CoA. Can become **glucose**.'], remember: 'Pieces = n/2. Cuts = n/2 − 1.' },
        { kind: 'teach', title: 'Fat against sugar', text: ['**Per gram** fat gives more: its carbons are more reduced.', '**Per O₂** sugar is better: 0.20 O₂ per ATP, palmitic acid 0.22.', 'So a sprinter burns sugar when O₂ is short, a migrating bird fat when weight counts.'], remember: 'Fat: light luggage. Sugar: quick air.' },
        { kind: 'check', question: { id: '1D.6-2b', prompt: 'A child lacks carnitine. What builds up in the muscle cell’s cytosol?', options: ['Long fatty acids, joined to CoA or stored as fat', 'Ketone bodies', 'Acetyl-CoA from fat', 'Glycogen'], answer: 0, why: ['They’re stuck at the gate.', 'They’d be too few.', 'It arises only inside.', 'It’s used up faster.'] } },
      ],
    },
    {
      id: '1D.6-3',
      title: 'The emergency fuel',
      emoji: '🕯️',
      blurb: 'Ketone bodies: when, where and what for.',
      covers: [5],
      slides: [
        { kind: 'story', title: 'Forty days', emoji: '⏳', text: ['If your brain lived only on glucose, your body would have to melt its own **muscle** for it. After two or three weeks it’d be over.', 'Yet people have survived weeks and months without food.', 'The liver turns fat into something that is soluble in water and passes into the brain.'] },
        { kind: 'animate', title: 'How they’re made', visual: KetoneSteps, steps: ['Fasting: the liver uses up **oxaloacetate** for glucose.', 'Acetyl-CoA from fat can’t get into the cycle: its partner is missing.', 'In the **mitochondria of the liver**: acetyl-CoA → **HMG-CoA** → **acetoacetate** → **3-hydroxybutyrate**. A little falls apart into **acetone**.', 'Others turn them into **2 acetyl-CoA**. The **liver itself can’t**: it lacks the enzyme.'] },
        { kind: 'explore', title: 'The brain learns', text: 'Slide through the days.', visual: () => h(BrainFuel) },
        { kind: 'teach', title: 'Ketosis or ketoacidosis?', text: ['**Fasting:** a little insulin still brakes. Mild, and normal during a fast.', '**Type 1 diabetes without insulin:** nobody brakes. Fatty acids pour out, ketone bodies pile up. They are **acids**: blood pH falls. Life-threatening.', 'HMG-CoA is also the start of **cholesterol**, but in the **cytosol**.'], remember: 'Ketone bodies = fat made soluble in water.' },
        { kind: 'mnemonic', title: 'The generous cook', phrase: 'The liver cooks ketones but never eats them', parts: [{ cue: 'cooks', means: 'Makes them in its mitochondria' }, { cue: 'never eats', means: 'Lacks the CoA transferase' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.6-3a', prompt: 'Why do ketone bodies arise when little sugar is around, although there’s much acetyl-CoA?', options: ['Oxaloacetate is lacking for the cycle', 'Acetyl-CoA becomes glucose', 'Insulin rises', 'O₂ is lacking'], answer: 0, why: ['It’s made from pyruvate, and is now being used for glucose.', 'It can’t.', 'It falls.', 'There’s enough.'] } },
        { kind: 'check', question: { id: '1D.6-3b', prompt: 'What spares muscle protein in long starvation?', options: ['The brain needs less glucose, so fewer amino acids are needed for it', 'Muscle stops working', 'Fat becomes glucose', 'The liver makes protein from ketone bodies'], answer: 0, why: ['Precisely the purpose of the switch.', 'No.', 'Even-chain fat can’t.', 'They have no N.'] } },
      ],
    },
    {
      id: '1D.6-4',
      title: 'Putting on a store',
      emoji: '🏗️',
      blurb: 'How fat is built, and why not at the same time as it’s burned.',
      covers: [6, 7],
      slides: [
        { kind: 'story', title: 'Fat-free, yet fat', emoji: '🍬', text: ['“0% fat!” it says on the bag of gummy bears. True. But whoever eats a bag a day still puts on **fat**.', 'The liver turns the leftover sugar into it.'] },
        { kind: 'animate', title: 'Building', visual: BuildSteps, steps: ['Acetyl-CoA can’t get out by itself. With oxaloacetate it becomes **citrate**, and that can.', '**Acetyl-CoA carboxylase** (biotin, ATP): **malonyl-CoA**. The **committed** step.', '**Fatty acid synthase** joins it on. The CO₂ that was just added leaves: that drives the step.', 'Reduce, take off water, reduce: **2 NADPH** per round. After 7 rounds: **palmitate** (16:0).'] },
        { kind: 'match', title: 'Burning or building?', intro: 'Match the opposites.', pairs: [['Burning: place', 'Matrix'], ['Building: place', 'Cytosol'], ['Burning: electrons to', 'NAD⁺ and FAD'], ['Building: electrons from', 'NADPH']] },
        { kind: 'teach', title: 'The two lists', text: ['**Entry:** burning through **carnitine**, building through **citrate**.', '**Carrier:** CoA or **acyl carrier protein**.', '**Palmitate costs:** 8 acetyl-CoA + 7 ATP + 14 NADPH.', '**Acetyl-CoA carboxylase:** citrate and insulin **on**. Palmitoyl-CoA, glucagon, epinephrine and **AMP kinase** **off** (phosphate = off).'], remember: 'Citrate out: build. Carnitine in: burn.' },
        { kind: 'explore', title: 'Never both', text: 'Turn insulin up and down.', visual: () => h(SwitchLab) },
        { kind: 'check', question: { id: '1D.6-4a', prompt: 'Radioactive CO₂ is given to a liver that’s making palmitate. Where does the label end up?', options: ['Not in palmitate: the CO₂ leaves again', 'In every carbon', 'In the COOH only', 'In the last CH₃'], answer: 0, why: ['It was only a push. A favorite question!', 'No.', 'That comes from acetyl-CoA.', 'That comes from acetyl-CoA.'] } },
        { kind: 'teach', title: 'Building without a blueprint', text: ['DNA, RNA and proteins are copied from a **template**, letter by letter.', '**Fats and polysaccharides** have none. The **enzymes** decide: this unit, this bond, again and again.', 'So their lengths **vary**: no two glycogen granules are alike.', 'The genes still have a say: they code for the enzymes.'], remember: 'Template: sequence. No template: enzyme’s choice.' },
        { kind: 'mnemonic', title: 'Malonyl', phrase: 'Malonyl makes fat and minds the gate', parts: [{ cue: 'makes fat', means: 'Building block of the chain' }, { cue: 'minds the gate', means: 'Blocks carnitine acyltransferase I' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.6-4b', prompt: 'Which is made WITHOUT a template?', options: ['Glycogen', 'Messenger RNA', 'Hemoglobin', 'DNA'], answer: 0, why: ['By glycogen synthase and branching enzyme.', 'Copied from DNA.', 'Read from mRNA.', 'Copied from DNA.'] } },
      ],
    },
    {
      id: '1D.6-5',
      title: 'What to do with the nitrogen?',
      emoji: '🥩',
      blurb: 'Amino acids as fuel, and the urea cycle.',
      covers: [8],
      slides: [
        { kind: 'story', title: 'No room for steak', emoji: '🥩', text: ['Extra sugar: into glycogen. Extra fat: into the hip. Extra **protein**? There’s **no storeroom** for it.', 'What isn’t needed gets burned. But one part doesn’t burn and is **toxic**: the **nitrogen**.'] },
        { kind: 'teach', title: 'Coming and going', text: ['**Digestion:** pepsin in the stomach, pancreatic enzymes in the gut (as zymogens). Amino acids enter the cell together with **Na⁺**.', '**In the cell** proteins are constantly renewed. Old ones get a tag, **ubiquitin** (costs ATP), and are shredded by the **proteasome**.', 'As **fuel**, protein counts mostly when fasting.'], remember: 'Ubiquitin is the “throw away” sticker.' },
        { kind: 'animate', title: 'The path of the N', visual: AminoSteps, steps: ['**Transamination** (helper: vitamin **B₆**): amino acid + α-ketoglutarate → keto acid + glutamate.', 'So almost all N collects on **glutamate**.', '**Glutamate dehydrogenase** in the mitochondrion frees it as **NH₄⁺**.', '**Urea:** one N from ammonia, the other from **aspartate**.'] },
        { kind: 'check', question: { id: '1D.6-5a', prompt: 'Alanine passes its amino group to α-ketoglutarate. What arises?', options: ['Pyruvate and glutamate', 'Lactate and glutamine', 'Oxaloacetate and aspartate', 'Acetyl-CoA and urea'], answer: 0, why: ['So alanine can become glucose.', 'No.', 'That would be from aspartate.', 'No.'] } },
        { kind: 'teach', title: 'The urea cycle', text: ['In the **liver**. **2 steps in the mitochondrion**, **3 in the cytosol**.', 'Ammonia + CO₂ → carbamoyl phosphate (+ ornithine) → citrulline → (+ **aspartate**) argininosuccinate → arginine → **urea** + ornithine.', 'Costs **4** high-energy phosphates.', 'On the side **fumarate** arises: the link to the citric acid cycle.'], remember: 'Two N: one from ammonia, one from aspartate.' },
        { kind: 'mnemonic', title: 'The stations', phrase: 'Ordinarily Careless Crappers Are Also Frivolous About Urination', parts: [{ cue: 'Ordinarily Careless Crappers', means: 'Ornithine, carbamoyl phosphate, citrulline' }, { cue: 'Are Also', means: 'Aspartate, argininosuccinate' }, { cue: 'Frivolous About Urination', means: 'Fumarate, arginine, urea' }], note: 'A classic memory line.' },
        { kind: 'bubbles', title: 'Glucose or only ketone bodies?', rounds: [{ target: 'Tap the ones that are ONLY ketogenic', hits: ['Leucine', 'Lysine'], misses: ['Alanine', 'Glutamate', 'Isoleucine', 'Valine', 'Phenylalanine', 'Aspartate'], lesson: 'Only the two L’s. Isoleucine and phenylalanine can do both.' }] },
        { kind: 'check', question: { id: '1D.6-5b', prompt: 'Someone switches to a diet of almost only meat. What rises in the urine?', options: ['Urea', 'Glucose', 'Fat', 'Glycogen'], answer: 0, why: ['More amino acids burned, more N to get rid of.', 'Not in healthy people.', 'It isn’t excreted this way.', 'It stays in the cells.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Fat and protein', sources: [], note: 'The large stores.' },
    { id: 1, parent: 0, label: 'Transport', sources: [], note: 'Chylomicron, VLDL, LDL, HDL, albumin.' },
    { id: 2, parent: 0, label: 'Burning', sources: [], note: 'Carnitine, then four steps.' },
    { id: 3, parent: 2, label: 'Ketone bodies', sources: [], note: 'From the liver, for the brain.' },
    { id: 4, parent: 0, label: 'Building', sources: [], note: 'Citrate, malonyl-CoA, NADPH.' },
    { id: 5, parent: 0, label: 'Amino acids', sources: [], note: 'N to glutamate, then to urea.' },
    { id: 6, parent: 5, label: 'Carbon skeletons', sources: [], note: 'All but leucine and lysine can give glucose.' },
  ],
  connections: [
    { code: '5D.5', label: 'Lipids', why: 'The structures and names.' },
    { code: '1D.5', label: 'Citric acid cycle', why: 'Burns the acetyl-CoA.' },
    { code: '1D.8', label: 'Hormones and fuels', why: 'Who decides between burning and building.' },
    { code: '2A.1', label: 'Plasma membrane', why: 'Kinks make membranes fluid.' },
    { code: '1B.6', label: 'Translation', why: 'The opposite: building with a template.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1D.', 'Written from your class slides on fatty acids (22.1, 22.3, 22.4) and amino acids (23.1) and your metabolism summaries, read in your Google Drive, with a point list from your other files. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Melting points, missing enzymes and carnitine, building without a template, the odd-chain ATP count shown in the counter and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except the classic line) and questions are original, written for MCAT OS. The brain curve and the insulin switch are simple models, and the passage data are made up for practice.'],
}
