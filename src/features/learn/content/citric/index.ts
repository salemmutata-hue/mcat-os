import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BillLab, GateLab, GateSteps, JamLab, LabelLab, MinceTable, RingSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1D.5 Citric acid cycle: three lessons, in teaching order. */
export const citric: LearnSubtopic = {
  code: '1D.5',
  hook: 'Bread, butter and steak all end in the same small whirlpool.',
  passages: [
    {
      id: 'mince',
      title: 'How one found a circle',
      text: ['In the 1930s researchers measured how much O₂ finely minced muscle uses. This passage follows their idea with made-up numbers. Fumarate or malonate, a molecule similar to succinate, is added (Table 1). Burning 1 µmol of fumarate completely takes 3 µmol of O₂.'],
      figure: () => h(MinceTable),
    },
  ],
  lessons: [
    {
      id: '1D.5-1',
      title: 'The one-way gate',
      emoji: '🚧',
      blurb: 'Pyruvate dehydrogenase: from three carbons to two.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Rice without a coat', emoji: '🍚', text: ['Around 1890, on Java. Chickens on a prison hospital’s grounds stagger and fall over. They eat leftover **white, polished rice**.', 'Then a new cook refuses them the good rice. They get brown rice, and **recover**.', 'In the thin brown coat was something tiny: **thiamine**, vitamin B₁. Without it, one gate in every cell stays shut.'] },
        { kind: 'animate', title: 'Through the gate', visual: GateSteps, steps: ['Pyruvate is carried into the **matrix**.', '**E1** (with thiamine) splits off one carbon: the first **CO₂**.', 'The other two are oxidized and move to **E2** (lipoic acid). There **CoA** takes them: **acetyl-CoA**, with a thioester bond rich in energy.', 'The electrons are still on lipoic acid. **E3** passes them on through FAD to **NADH**. Now the machine is ready again.'] },
        { kind: 'teach', title: 'The gate in one line', text: ['**Pyruvate + NAD⁺ + CoA → acetyl-CoA + CO₂ + NADH**', '**Three enzymes** in one big machine, so nothing gets lost on the way.', '**Five helpers:** thiamine pyrophosphate, lipoic acid, CoA, FAD, NAD⁺.', '**One-way.** That’s why fat can’t become glucose in animals.', 'Acetyl-CoA also comes from **fatty acids** and some **amino acids**. It goes into the cycle, or becomes **fat**, **ketone bodies** or **cholesterol**.'], remember: 'Per glucose: 2 pyruvate, so 2 of everything.' },
        { kind: 'mnemonic', title: 'The five helpers', phrase: 'Tender Loving Care For Nancy', parts: [{ cue: 'Tender', means: 'Thiamine pyrophosphate (B₁)' }, { cue: 'Loving', means: 'Lipoic acid' }, { cue: 'Care', means: 'CoA (B₅)' }, { cue: 'For', means: 'FAD (B₂)' }, { cue: 'Nancy', means: 'NAD⁺ (B₃)' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '1D.5-1a', prompt: 'How many carbons of glucose have left as CO₂ once both pyruvates are acetyl-CoA?', options: ['2', '0', '4', '6'], answer: 0, why: ['One from each pyruvate.', 'Each pyruvate loses one.', 'Those come later, in the cycle.', 'Those are all, at the very end.'] } },
        { kind: 'explore', title: 'Open or closed?', text: 'Give the gate a message.', visual: () => h(GateLab) },
        { kind: 'teach', title: 'Careful with the phosphate', text: ['**Pyruvate dehydrogenase kinase** puts a phosphate on: **OFF**.', '**The phosphatase** takes it off: **ON**.', 'In addition, acetyl-CoA and NADH slow the machine directly: its own products.'], remember: 'P on PDH means pause.' },
        { kind: 'check', question: { id: '1D.5-1b', prompt: 'You sprint. Ca²⁺ rises in your muscle. What does this do to the gate?', options: ['Its phosphatase opens it', 'Its kinase closes it', 'Nothing', 'It makes it run backward'], answer: 0, why: ['Contraction and fuel supply have the same signal.', 'That is the signal of plenty of ATP.', 'The signal is well heard.', 'It never does.'] } },
      ],
    },
    {
      id: '1D.5-2',
      title: 'Once around',
      emoji: '🎡',
      blurb: 'Eight steps, two CO₂, and a start that is the end.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'The Ferris wheel', emoji: '🎡', text: ['Every cabin takes on **two** guests at the bottom. On the way round, **two** get off. At the bottom the cabin is as full as at the start, and ready again.', 'But if you look closely: those getting off aren’t the ones who just got **on**. They were in there from **before**.'] },
        { kind: 'animate', title: 'Eight stops', visual: RingSteps, steps: ['Oxaloacetate (4C) + acetyl-CoA (2C) → **citrate** (6C). CoA leaves. One-way.', '→ **isocitrate**. Only rearranged.', '→ **α-ketoglutarate** + **CO₂** + **NADH**. One-way, sets the pace.', '→ **succinyl-CoA** + **CO₂** + **NADH**. One-way. Same five helpers as the gate.', '→ **succinate** + **GTP**. Substrate-level phosphorylation.', '→ **fumarate** + **FADH₂**. The enzyme is **complex II** of the respiratory chain.', '→ **malate**. Water is added.', '→ **oxaloacetate** + **NADH**. The wheel is ready again.'] },
        { kind: 'mnemonic', title: 'The eight in order', phrase: 'Citrate Is Krebs’ Starting Substrate For Making Oxaloacetate', parts: [{ cue: 'Citrate Is', means: 'Citrate, isocitrate' }, { cue: 'Krebs’', means: 'α-Ketoglutarate' }, { cue: 'Starting Substrate', means: 'Succinyl-CoA, succinate' }, { cue: 'For Making Oxaloacetate', means: 'Fumarate, malate, oxaloacetate' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '1D.5-2a', prompt: 'At which two steps does CO₂ leave?', options: ['Isocitrate and α-ketoglutarate dehydrogenase', 'Citrate synthase and fumarase', 'Aconitase and malate dehydrogenase', 'Succinate and malate dehydrogenase'], answer: 0, why: ['6 → 5 → 4 carbons.', 'One joins, one adds water.', 'The carbons stay.', 'All with 4 carbons.'] } },
        { kind: 'explore', title: 'Who gets off when?', text: 'Follow the paint through several turns.', visual: () => h(LabelLab) },
        { kind: 'match', title: 'What does the step give?', intro: 'Match.', pairs: [['Succinyl-CoA → succinate', 'GTP'], ['Succinate → fumarate', 'FADH₂'], ['Malate → oxaloacetate', 'NADH, no CO₂'], ['Isocitrate → α-ketoglutarate', 'NADH and CO₂']] },
        { kind: 'teach', title: 'Two enzymes to remember', text: ['**Succinate dehydrogenase:** the only one in the **inner membrane**. Uses FAD, because taking H₂ from a C–C bond yields too little energy for NAD⁺.', '**Citrate synthase** closes only after oxaloacetate has bound. So acetyl-CoA isn’t split for nothing: **induced fit**.'], remember: 'FAD: when a C=C is made. NAD⁺: when a C=O is made.' },
        { kind: 'check', question: { id: '1D.5-2b', prompt: 'Why can acetyl-CoA NOT raise the amount of oxaloacetate?', options: ['Two carbons come in, two leave', 'Acetyl-CoA can’t enter', 'Oxaloacetate is burned right away', 'The cycle makes 6 CO₂'], answer: 0, why: ['So no net gain, and no new glucose from fat.', 'It enters very well.', 'It is used again.', '2 per turn.'] } },
      ],
    },
    {
      id: '1D.5-3',
      title: 'The bill and the brakes',
      emoji: '🧾',
      blurb: 'What it yields, who steers it, and what else it’s good for.',
      covers: [2, 3],
      slides: [
        { kind: 'explore', title: 'What’s it worth?', text: 'Count the vouchers.', visual: () => h(BillLab) },
        { kind: 'teach', title: 'Per turn and per glucose', text: ['**One turn:** 3 NADH, 1 FADH₂, 1 GTP, 2 CO₂. Worth **10 ATP**.', '**Per glucose:** two turns. 6 NADH, 2 FADH₂, 2 GTP, 4 CO₂.', '**Acetyl-CoA + 3 NAD⁺ + FAD + GDP + Pᵢ + 2 H₂O → 2 CO₂ + CoA + 3 NADH + FADH₂ + GTP**'], remember: '3, 1, 1 and 2 CO₂.' },
        { kind: 'story', title: 'The sleeping factory', emoji: '😴', text: ['You’re lying on the sofa. Your muscle uses little ATP. Nobody phones the mitochondria.', 'Yet the wheel slows **by itself**. ATP piles up, NADH piles up, and both sit right on the brake.'] },
        { kind: 'teach', title: 'Who steers?', text: ['**Isocitrate dehydrogenase** (pacemaker): **ADP** on. **ATP, NADH** off.', '**α-Ketoglutarate dehydrogenase:** **succinyl-CoA, NADH, ATP** off. **Ca²⁺** on.', '**Citrate synthase:** mostly by how much oxaloacetate and acetyl-CoA there is.', '**No hormone** touches the cycle directly. It acts on the gate before it.', 'If the wheel stops, **citrate** goes out to the cytosol: it brakes PFK-1 and carries carbons for **fat**.'], remember: 'Much ATP and NADH: slow. Much ADP: fast.' },
        { kind: 'check', question: { id: '1D.5-3a', prompt: 'You stand up and run. Which signal speeds up the wheel first?', options: ['More ADP, less NADH', 'More citrate', 'More succinyl-CoA', 'More ATP'], answer: 0, why: ['Work uses ATP. The chain uses up NADH.', 'It rather rises when the wheel is braked.', 'It brakes.', 'It brakes.'] } },
        { kind: 'explore', title: 'Traffic jam', text: 'Block one place. What backs up?', visual: () => h(JamLab) },
        { kind: 'teach', title: 'Also a building supply store', text: ['The cycle breaks down **and** supplies: it’s **amphibolic**.', '**α-Ketoglutarate** and **oxaloacetate** → amino acids. **Succinyl-CoA** → heme. **Citrate** → fatty acids, cholesterol.', 'What’s taken must be **refilled**, above all: pyruvate + CO₂ + ATP → **oxaloacetate** (**pyruvate carboxylase**). Acetyl-CoA switches it on.'], remember: 'Take a cabin off the wheel, and you must hang a new one in.' },
        { kind: 'mnemonic', title: 'Brakes', phrase: 'Rich wheel rests, poor wheel spins', parts: [{ cue: 'Rich', means: 'Much ATP and NADH: the dehydrogenases are braked' }, { cue: 'poor', means: 'Much ADP and NAD⁺: full speed' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.5-3b', prompt: 'A cell takes much α-ketoglutarate for amino acids. What must it do to keep the wheel turning?', options: ['Make oxaloacetate from pyruvate', 'Make more acetyl-CoA', 'Breathe out more CO₂', 'Block fumarase'], answer: 0, why: ['The refill reaction.', 'It can’t replace the lost carbons.', 'That doesn’t help.', 'That would make it worse.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Acetyl-CoA', sources: [], note: 'All fuels meet here.' },
    { id: 1, parent: 0, label: 'The gate', sources: [], note: 'Pyruvate dehydrogenase, one-way.' },
    { id: 2, parent: 1, label: 'Phosphate = off', sources: [], note: 'Kinase off, phosphatase on.' },
    { id: 3, parent: 0, label: 'The wheel', sources: [], note: 'Eight steps in the matrix.' },
    { id: 4, parent: 3, label: 'Yield', sources: [], note: '3 NADH, 1 FADH₂, 1 GTP, 2 CO₂.' },
    { id: 5, parent: 3, label: 'Pacemaker', sources: [], note: 'Isocitrate dehydrogenase.' },
    { id: 6, parent: 3, label: 'Building', sources: [], note: 'Amino acids, heme, fat. Refill!' },
  ],
  connections: [
    { code: '1D.3', label: 'Glycolysis', why: 'Delivers the pyruvate.' },
    { code: '1D.7', label: 'Oxidative phosphorylation', why: 'Cashes in NADH and FADH₂.' },
    { code: '1D.6', label: 'Fats and proteins', why: 'Also become acetyl-CoA.' },
    { code: '1A.4', label: 'Enzymes', why: 'Malonate: a competitive inhibitor.' },
    { code: '2A.2', label: 'Organelles', why: 'Matrix and inner membrane.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1D.', 'Written from your class slides on the citric acid cycle and pyruvate dehydrogenase (17.1 and 17.4) and your metabolism summaries, read in your Google Drive, with a point list from your other files. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The Java chickens, thiamine and glucose drips, the path of the painted carbon over several turns and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except the two classic lines) and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
