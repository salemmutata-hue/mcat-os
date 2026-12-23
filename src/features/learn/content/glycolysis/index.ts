import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AirLab, CoriSteps, DetourSteps, EarnSteps, FuelTable, InvestSteps, ShuntLab, SlopeLab, TagLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1D.3 Glycolysis, gluconeogenesis and the pentose phosphate pathway: five lessons, in teaching order. */
export const glycolysis: LearnSubtopic = {
  code: '1D.3',
  hook: 'Ten steps older than oxygen in the air. Every cell in you takes them, right now.',
  passages: [
    {
      id: 'slices',
      title: 'What can become sugar?',
      text: ['Thin slices of liver from fasting rats are given one substance each. After an hour, the new glucose is measured. In two trials, a substance is added that blocks enzymes with biotin (Table 1).'],
      figure: () => h(FuelTable),
    },
  ],
  lessons: [
    {
      id: '1D.3-1',
      title: 'First you pay',
      emoji: '🪙',
      blurb: 'Glycolysis, steps 1 to 5: two ATP in, one sugar cut in two.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The lemonade stand', emoji: '🍋', text: ['You want to sell lemonade. First you buy lemons and sugar: **two dollars gone**, nothing earned.', 'Only then do customers come, and in the evening there are **four** in the box.', 'A cell handles glucose the same way.'] },
        { kind: 'animate', title: 'Steps 1 to 5: invest', visual: InvestSteps, steps: ['Glucose → glucose 6-phosphate. **Costs 1 ATP. One-way.** With its charge, it can’t get out of the cell.', 'Glucose 6-P → fructose 6-P. Rebuilt so that it can be cut evenly.', 'Fructose 6-P → fructose 1,6-bisphosphate. **Costs 1 ATP. One-way.** The committed, rate-limiting step.', 'Cut: **DHAP** and **GAP** (glyceraldehyde 3-phosphate).', 'DHAP becomes GAP. Now you have **two of the same**.'] },
        { kind: 'explore', title: 'Where are the valves?', text: 'First on paper, then in the real cell.', visual: () => h(SlopeLab) },
        { kind: 'teach', title: 'Two enzymes for step 1', text: ['**Hexokinase:** nearly everywhere. **Low Km**: grabs even little glucose. Blocked by its own product.', '**Glucokinase:** liver and β cells. **High Km**: works mainly when there’s plenty. **Not** blocked by its product.', 'So the brain eats first, and the liver stores what’s left over.'], remember: 'Hexokinase: hungry. Glucokinase: patient.' },
        { kind: 'mnemonic', title: 'The three valves', phrase: 'Hungry Pandas Phone Pizza Kitchens', parts: [{ cue: 'Hungry', means: 'Hexokinase, step 1' }, { cue: 'Pandas Phone', means: 'PFK-1 (phosphofructokinase), step 3' }, { cue: 'Pizza Kitchens', means: 'Pyruvate kinase, step 10' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.3-1a', prompt: 'Why is a phosphate stuck on glucose at the very start?', options: ['It keeps glucose in the cell', 'It makes ATP', 'It oxidizes glucose', 'It makes glucose fat-soluble'], answer: 0, why: ['The charge doesn’t pass the membrane, and the glucose carrier no longer fits.', 'It costs one.', 'That is step 6.', 'On the contrary.'] } },
        { kind: 'check', question: { id: '1D.3-1b', prompt: 'After step 5, how many three-carbon pieces go on per glucose?', options: ['2', '1', '3', '6'], answer: 0, why: ['So everything after counts double.', 'DHAP becomes GAP as well.', '6 carbons / 3.', 'Those are the carbons.'] } },
      ],
    },
    {
      id: '1D.3-2',
      title: 'Then you earn',
      emoji: '💰',
      blurb: 'Steps 6 to 10: four ATP, two NADH, two pyruvate.',
      covers: [0, 5],
      slides: [
        { kind: 'animate', title: 'Steps 6 to 10: earn', visual: EarnSteps, steps: ['GAP → 1,3-BPG. **Oxidation:** 2 NAD⁺ → 2 NADH. Free phosphate is added.', '1,3-BPG → 3-PG. Hands its phosphate to ADP: **2 ATP**.', '3-PG → 2-PG. Only moved over.', '2-PG → **PEP**. Water leaves, and the phosphate becomes “high in energy”.', 'PEP → **pyruvate**. **2 ATP. One-way.**'] },
        { kind: 'teach', title: 'The balance', text: ['**Glucose + 2 NAD⁺ + 2 ADP + 2 Pᵢ → 2 pyruvate + 2 NADH + 2 ATP + 2 H₂O**', '4 ATP made − 2 spent = **2 net**. **No** O₂ needed.', 'ATP comes from **substrate-level phosphorylation** (steps 7 and 10): the phosphate goes straight from a molecule to ADP.', 'Mind the names: a **kinase** is often named for the way back. Phosphoglycerate kinase and pyruvate kinase **make** ATP here.', 'With oxygen, the way goes on: in all **30 to 32 ATP** per glucose. The count follows in 1D.7.'], remember: 'Spend 2, make 4, keep 2.' },
        { kind: 'check', question: { id: '1D.3-2a', prompt: 'Where does the phosphate come from that is added in step 6?', options: ['From free Pᵢ in the cytosol', 'From ATP', 'From NADH', 'From PEP'], answer: 0, why: ['The energy of the oxidation pays for it.', 'Only in steps 1 and 3.', 'It carries electrons.', 'It comes much later.'] } },
        { kind: 'explore', title: 'Follow one carbon', text: 'Paint a carbon and see where it ends up.', visual: () => h(TagLab) },
        { kind: 'mnemonic', title: 'All ten products', phrase: 'Good Friends Fry Down Garlic Bread, Three Two Please Pass', parts: [{ cue: 'Good Friends Fry', means: 'Glucose 6-P, fructose 6-P, fructose 1,6-bisP' }, { cue: 'Down Garlic', means: 'DHAP, GAP' }, { cue: 'Bread, Three Two', means: '1,3-BPG, 3-PG, 2-PG' }, { cue: 'Please Pass', means: 'PEP, pyruvate' }], note: HOOK_NOTE },
        { kind: 'match', title: 'What happens at the step?', intro: 'Match enzyme and event.', pairs: [['PFK-1', 'Costs ATP, main valve'], ['GAP dehydrogenase', 'Makes NADH'], ['Pyruvate kinase', 'Makes ATP, one-way'], ['Aldolase', 'Cuts 6 into 3 + 3']] },
        { kind: 'check', question: { id: '1D.3-2b', prompt: 'A cell starts with fructose 1,6-bisphosphate instead of glucose. Net ATP in glycolysis?', options: ['4', '2', '3', '0'], answer: 0, why: ['Both payments are already made.', 'That is from glucose.', 'That is from glycogen (1D.4).', 'All the earning is still ahead.'] } },
      ],
    },
    {
      id: '1D.3-3',
      title: 'Out of breath',
      emoji: '🏃',
      blurb: 'Fermentation and the Cori cycle.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'The empty taxis', emoji: '🚕', text: ['The station square is full of taxis. **All are taken**, none empties, because the bridge out of town is closed.', 'New passengers stand there and wait. The whole city stops, though there’s plenty of gas.', 'So it is in a muscle without oxygen: every NAD⁺ is **loaded**.'] },
        { kind: 'explore', title: 'Save glycolysis', text: 'Use up a few glucoses. Then switch on fermentation.', visual: () => h(AirLab) },
        { kind: 'teach', title: 'Two ways out', text: ['**Animals:** pyruvate + NADH → **lactate** + NAD⁺.', '**Yeast:** pyruvate → acetaldehyde + **CO₂** → **ethanol** + NAD⁺. Bubbles in bread dough!', 'In all **2 ATP** per glucose. From glycolysis, not from fermentation.', '**Red blood cells** always do this: they have no mitochondria.'], remember: 'Fermentation empties taxis. That’s all.' },
        { kind: 'animate', title: 'The Cori cycle', visual: CoriSteps, steps: ['A sprint: more glucose than oxygen.', 'Lactate isn’t waste. It’s a parcel for the liver (and fuel for the heart).', 'The liver rebuilds glucose, with ATP from burning **fat**.', 'The body pays 4. In return the muscle can keep sprinting **now**.'] },
        { kind: 'check', question: { id: '1D.3-3a', prompt: 'A yeast mutant can’t turn acetaldehyde into ethanol. Without oxygen it dies, because', options: ['NAD⁺ runs out', 'CO₂ is lacking', 'it makes too much ATP', 'pyruvate runs out'], answer: 0, why: ['Then step 6 stands still.', 'It is made one step earlier.', 'It gets none.', 'It piles up.'] } },
        { kind: 'mnemonic', title: 'Cori', phrase: 'Cori carries: muscle borrows 2, liver pays 6', parts: [{ cue: 'borrows 2', means: '2 ATP won in the muscle' }, { cue: 'pays 6', means: '4 ATP and 2 GTP in the liver. Net cost 4' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.3-3b', prompt: 'Why does bread dough rise?', options: ['CO₂ from alcoholic fermentation', 'Lactate', 'O₂ from yeast', 'Steam from glycolysis'], answer: 0, why: ['The ethanol evaporates in the oven.', 'It is acid, not gas.', 'Yeast makes none.', 'Hardly.'] } },
      ],
    },
    {
      id: '1D.3-4',
      title: 'The way back up',
      emoji: '🧗',
      blurb: 'Gluconeogenesis: three detours, and what can become glucose.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'Seven in the morning', emoji: '🌅', text: ['You’ve eaten nothing for eleven hours. Your brain has burned about **5 grams of sugar per hour**, all night.', 'There are only about 5 grams in your whole **blood**. Yet you wake up, not in a coma.', 'Your liver made sugar all night long.'] },
        { kind: 'animate', title: 'Three detours', visual: DetourSteps, steps: ['Seven steps of glycolysis run back easily. Three don’t: they need **other enzymes**.', '**Pyruvate carboxylase** (mitochondrion, biotin, ATP) makes oxaloacetate. **PEPCK** (GTP) makes PEP from it.', '**Fructose 1,6-bisphosphatase:** rate-limiting. Splits off the phosphate as free Pᵢ. Makes **no** ATP.', '**Glucose 6-phosphatase:** in the endoplasmic reticulum of **liver and kidney**. Muscle has none.', 'Expensive! The ATP comes mostly from burning **fat**.'] },
        { kind: 'teach', title: 'What can become glucose?', text: ['**Yes:** lactate, pyruvate, **glycerol** (as DHAP), most **amino acids** (alanine above all), the last three carbons of **odd-chain** fatty acids.', '**No:** **acetyl-CoA**, even-chain fatty acids, ketone bodies, the amino acids **leucine and lysine**.', 'Why? Pyruvate dehydrogenase is **one-way**. And in the cycle two carbons go in and **two leave** as CO₂.', 'Acetyl-CoA does help: it **switches on** pyruvate carboxylase.'], remember: 'Fat pays for glucose. It doesn’t become glucose.' },
        { kind: 'bubbles', title: 'Can it become glucose?', rounds: [{ target: 'Tap what CAN become glucose', hits: ['Lactate', 'Glycerol', 'Alanine', 'Oxaloacetate', 'Propionyl-CoA'], misses: ['Acetyl-CoA', 'Palmitate', 'Leucine', 'Lysine', 'Ketone bodies'], lesson: 'The most missed point in this topic.' }] },
        { kind: 'check', question: { id: '1D.3-4a', prompt: 'A starving person burns triglycerides. Which part can become glucose?', options: ['The glycerol', 'The even-chain fatty acids', 'Both', 'None'], answer: 0, why: ['It comes in as DHAP.', 'They become acetyl-CoA.', 'Only the small backbone.', 'The backbone can.'] } },
        { kind: 'mnemonic', title: 'The four special enzymes', phrase: 'Pathway Produces Fresh Glucose', parts: [{ cue: 'Pathway', means: 'Pyruvate carboxylase' }, { cue: 'Produces', means: 'PEPCK' }, { cue: 'Fresh', means: 'Fructose 1,6-bisphosphatase' }, { cue: 'Glucose', means: 'Glucose 6-phosphatase' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '1D.3-4b', prompt: 'Drinking much alcohol makes much NADH in the liver. Pyruvate is pushed toward lactate. What follows after hours without food?', options: ['Low blood sugar', 'High blood sugar', 'More glycogen', 'More gluconeogenesis'], answer: 0, why: ['Its raw material is taken away.', 'For that sugar would have to be made.', 'It is used up.', 'Less.'] } },
      ],
    },
    {
      id: '1D.3-5',
      title: 'The side door',
      emoji: '🚪',
      blurb: 'The pentose phosphate pathway, and how other sugars get in.',
      covers: [1, 4],
      slides: [
        { kind: 'story', title: 'The beans that hurt', emoji: '🫘', text: ['Already in ancient Greece, people warned of **fava beans**. Most ate them without harm. A few turned yellow and weak within days.', 'The cause lies in one enzyme, the first of a small **side road** off glycolysis.'] },
        { kind: 'explore', title: 'What does the cell need?', text: 'Three cells, three ways through the same pathway.', visual: () => h(ShuntLab) },
        { kind: 'teach', title: 'Two halves', text: ['**Oxidative** (one-way): glucose 6-P + 2 NADP⁺ → ribulose 5-P + **2 NADPH** + CO₂. **G6PD** is the valve: NADP⁺ switches it on, NADPH off.', '**Nonoxidative** (both ways): sugars swap carbons. **Transketolase** moves 2 (needs **thiamine**), **transaldolase** 3. In all, three 5-carbon sugars become 2 fructose 6-P and 1 GAP.', 'In the **cytosol**. **No ATP** made or used.'], remember: 'First half: NADPH. Second half: shuffling.' },
        { kind: 'teach', title: 'What NADPH is for', text: ['**Building** fatty acids and steroids.', '**Protection:** keeps **glutathione** reduced, which disarms oxidants.', '**G6PD deficiency** (X-linked, very common worldwide): under oxidants from fava beans, some drugs or infections, red cells burst. Clumped hemoglobin shows as **Heinz bodies**.', 'Why so common? It gives some protection against **malaria**.'], remember: 'Red cells have no other source of NADPH.' },
        { kind: 'check', question: { id: '1D.3-5a', prompt: 'A cell divides fast and needs much DNA. What does it take from this pathway above all?', options: ['Ribose 5-phosphate', 'ATP', 'Lactate', 'Acetyl-CoA'], answer: 0, why: ['The sugar of the nucleotides. (And NADPH along with it.)', 'None is made.', 'That is fermentation.', 'That is pyruvate dehydrogenase.'] } },
        { kind: 'teach', title: 'Feeder roads', text: ['**Starch:** amylase and maltase → glucose → step 1.', '**Glycogen:** → glucose 1-P → **glucose 6-P**. Saves the ATP of step 1!', '**Galactose:** → galactose 1-P → (with UDP-glucose as helper) glucose 1-P → glucose 6-P. If the enzyme for the middle step is missing: **galactosemia**, dangerous for babies who drink milk.', '**Fructose:** in the liver **fructokinase** makes fructose 1-P. It is cut and comes in as DHAP and GAP, **past PFK-1**. So it slips by the main valve, and too much of it easily becomes fat.', '**Glycerol:** → DHAP.'], remember: 'Glycogen: one ATP saved. Fructose: past the valve.' },
        { kind: 'mnemonic', title: 'NADPH', phrase: 'P for Producing and Protecting', parts: [{ cue: 'Producing', means: 'Fatty acids, steroids, nucleotides' }, { cue: 'Protecting', means: 'Keeps glutathione reduced' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.3-5b', prompt: 'Why doesn’t citrate (a PFK-1 brake) slow down fructose use in the liver?', options: ['Fructose enters after PFK-1', 'Fructose is burned in the nucleus', 'Citrate becomes fructose', 'Fructose blocks citrate'], answer: 0, why: ['A closed gate doesn’t matter to someone who’s already past it.', 'No.', 'No.', 'No.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Glucose', sources: [], note: 'Three roads from glucose 6-phosphate.' },
    { id: 1, parent: 0, label: 'Glycolysis', sources: [], note: '2 ATP, 2 NADH, 2 pyruvate.' },
    { id: 2, parent: 1, label: 'Valves', sources: [], note: 'Steps 1, 3 and 10.' },
    { id: 3, parent: 1, label: 'Fermentation', sources: [], note: 'Only for NAD⁺.' },
    { id: 4, parent: 3, label: 'Cori cycle', sources: [], note: 'Costs 4.' },
    { id: 5, parent: 0, label: 'Gluconeogenesis', sources: [], note: 'Three detours, four enzymes.' },
    { id: 6, parent: 0, label: 'Pentose pathway', sources: [], note: 'NADPH and ribose.' },
  ],
  connections: [
    { code: '1D.4', label: 'Regulation', why: 'Who opens and closes the valves.' },
    { code: '1D.5', label: 'Citric acid cycle', why: 'Where pyruvate goes next.' },
    { code: '5D.7', label: 'Aldehydes and ketones', why: 'Aldolase runs an aldol reaction.' },
    { code: '1A.4', label: 'Enzymes', why: 'What Km means for the liver.' },
    { code: '1C.2', label: 'Mendelian concept', why: 'G6PD deficiency is X-linked.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1D.', 'Scope and key rules follow a point list made from your metabolism class slides (chapters 16 and 20, read in your Google Drive), your review summaries, your question set on metabolic reactions and your review sheet. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Free energies in red blood cells are common textbook values. Fava beans, alcohol and blood sugar and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
