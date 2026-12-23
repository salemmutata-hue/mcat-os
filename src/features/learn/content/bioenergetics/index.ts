import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AtpSteps, CellTable, ChargeLab, CoupleSteps, FallLab, HydrideSteps, LadderLab, TiltLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 5E.2 Principles of bioenergetics: three lessons, in teaching order. */
export const bioenergetics: LearnSubtopic = {
  code: '5E.2',
  hook: 'You use up roughly your own weight in ATP every day. And yet you own only a few spoonfuls.',
  passages: [
    {
      id: 'cells',
      title: 'One reaction, three cells',
      text: ['An enzyme turns A into B. ΔG°′ is +5.7 kJ/mol at 25 °C, so Keq is 1/10. In three kinds of cells the concentrations are measured (Table 1). A factor of 10 in Q is worth 5.7 kJ/mol.'],
      figure: () => h(CellTable),
    },
  ],
  lessons: [
    {
      id: '5E.2-1',
      title: 'Which way does it go?',
      emoji: '🎢',
      blurb: 'Free energy, Keq and concentration.',
      covers: [0, 1, 2],
      slides: [
        { kind: 'story', title: 'The concert and the doors', emoji: '🚪', text: ['Two halls with a door between them. People like hall A better: at rest there are always **ten in A for each one in B**.', 'But today hall B is **empty**. What happens? People stream **into B**, although A is nicer!', '“Nicer” is ΔG°. “Who is where **right now**” is Q. Only **both together** tell where they go.'] },
        { kind: 'teach', title: 'Free energy ΔG', text: ['**ΔG < 0** (exergonic): can run by itself. Free energy is released.', '**ΔG > 0** (endergonic): by itself it runs **backward**.', '**ΔG = 0**: equilibrium.', 'ΔG depends only on **start and end**, not on the way, and says **nothing about speed**.'], remember: 'Sign: direction. Never speed.' },
        { kind: 'explore', title: 'The tilting board', text: 'First set what nature gives, then what’s in the cell.', visual: () => h(TiltLab) },
        { kind: 'teach', title: 'Two that get mixed up', text: ['**ΔG°′ = −RT ln Keq**', 'Fixed. Tells where **equilibrium** lies.', '**ΔG′ = ΔG°′ + RT ln Q**', 'Changes. Tells where it runs **now**.', 'The **′** means: pH 7, water left out. All others start at **1 M**, which no cell has.', '**Factor of 10 = 5.7 kJ/mol** at 25 °C.'], remember: '° is the rulebook. Without ° is today’s game.' },
        { kind: 'check', question: { id: '5E.2-1a', prompt: 'ΔG°′ is +5.7 kJ/mol (Keq = 1/10). At which [B]/[A] does it run FORWARD?', options: ['1/100', '1/10', '1', '10'], answer: 0, why: ['Q is smaller than Keq.', 'That is equilibrium.', 'Q is larger than Keq: back.', 'Q is larger than Keq: back.'] } },
        { kind: 'teach', title: 'How cells trick “uphill”', text: ['**1. Take away the product:** the next enzyme grabs B at once. Q stays tiny. (Aldolase: +23.8 standard, runs anyway.)', '**2. Pile up the reactant.**', '**3. Couple** it to a strongly downhill reaction (next lesson).', 'What does **not** help: more enzyme.'], remember: 'Pull, push or couple.' },
        { kind: 'match', title: 'What is it?', intro: 'Match them.', pairs: [['ΔG′ = 0', 'Equilibrium'], ['Q < Keq', 'Runs forward'], ['ΔG°′ = 0', 'Keq = 1'], ['Q > Keq', 'Runs back']] },
        { kind: 'mnemonic', title: 'Q and K', phrase: 'Q before K: go right. Q after K: turn back', parts: [{ cue: 'Q before K', means: 'Q smaller than K: forward' }, { cue: 'Q after K', means: 'Q larger than K: backward' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5E.2-1b', prompt: 'Keq = 1. How large is ΔG°′?', options: ['0', '1 kJ/mol', '−5.7 kJ/mol', 'It depends on the cell'], answer: 0, why: ['ln 1 = 0.', 'The classic trap.', 'That is Keq = 10.', 'ΔG′ depends on it, ΔG°′ doesn’t.'] } },
      ],
    },
    {
      id: '5E.2-2',
      title: 'The small coin',
      emoji: '🪙',
      blurb: 'ATP, coupling and the ladder of phosphates.',
      covers: [3, 4],
      slides: [
        { kind: 'story', title: 'Nobody pays coffee with a gold bar', emoji: '☕', text: ['Sugar is a **gold bar**: burning one mole gives nearly 3,000 kJ. A single step in the cell needs perhaps 20.', 'So the cell changes its gold into **small coins**. The coin is called **ATP**, and it’s worth the same everywhere.'] },
        { kind: 'animate', title: 'Why ATP releases energy', visual: AtpSteps, steps: ['The charges **repel** each other, like a compressed spring.', '**Hydrolysis:** ATP + H₂O → ADP + Pᵢ.', 'Less repulsion. And free phosphate has more **resonance** forms.', 'Better **hydration**. The products are simply **more stable**.'] },
        { kind: 'teach', title: 'Not the bond, but what comes after', text: ['“High-energy bond” misleads. **Breaking** a bond always **costs** energy.', 'Energy is released because the **new** bonds and the products are more stable.', 'Standard: **−30.5 kJ/mol**. In the cell about **−50**, because there’s much ATP and little ADP.', 'ATP is **kinetically stable**: without an enzyme it hardly reacts with water. Luckily!'], remember: 'Wants to, but waits for an enzyme.' },
        { kind: 'animate', title: 'Coupling', visual: CoupleSteps, steps: ['Glucose + Pᵢ → glucose 6-phosphate alone: **+13.8**.', 'ATP hydrolysis alone: **−30.5**.', '**Hexokinase** hands the phosphate over **directly**. No detour over water.', 'Add them up: **−16.7**.'] },
        { kind: 'explore', title: 'The phosphate ladder', text: 'Who can give to whom?', visual: () => h(LadderLab) },
        { kind: 'teach', title: 'Two ways to make ATP', text: ['**Substrate-level phosphorylation:** a molecule from **above** on the ladder (PEP, 1,3-BPG) hands its phosphate **directly** to ADP.', '**Oxidative phosphorylation:** electrons fall to O₂, and that drives ATP synthase (**1D.7**). Makes most of it.', '**Creatine phosphate** is the quick battery of muscle: enough for a few seconds.'], remember: 'Direct from a molecule, or by way of electrons.' },
        { kind: 'check', question: { id: '5E.2-2a', prompt: 'Creatine phosphate (−43.1) gives its phosphate to ADP (ATP: −30.5). ΔG°′ is', options: ['−12.6 kJ/mol', '+12.6 kJ/mol', '−73.6 kJ/mol', '−30.5 kJ/mol'], answer: 0, why: ['−43.1 + 30.5.', 'It’s downhill.', 'Making ATP costs, so don’t add it as negative.', 'That is only ATP.'] } },
        { kind: 'explore', title: 'How full is the battery?', text: 'Let ATP fall and see what happens to AMP. The energy charge counts the filling: (ATP + ½ ADP) / (ATP + ADP + AMP). All ATP is 1, all AMP is 0. Healthy cells stay around 0.9.', visual: () => h(ChargeLab) },
        { kind: 'mnemonic', title: 'ATP', phrase: 'ATP: Always The Payment', parts: [{ cue: 'Payment', means: 'ATP pays for uphill reactions by coupling' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5E.2-2b', prompt: 'Why doesn’t ATP simply fall apart in water, if ΔG is so negative?', options: ['The activation energy is high', 'ΔG is really positive', 'Water doesn’t touch it', 'It’s at equilibrium'], answer: 0, why: ['Stable by speed, unstable by energy.', 'It is clearly negative.', 'It’s surrounded by it.', 'Far from it.'] } },
      ],
    },
    {
      id: '5E.2-3',
      title: 'Taxis for electrons',
      emoji: '🚕',
      blurb: 'Redox in the cell, NADH, NADPH and flavoproteins.',
      covers: [5, 6, 7, 8],
      slides: [
        { kind: 'story', title: 'Slow fire', emoji: '🔥', text: ['A piece of bread in the fire: electrons rush from carbon to oxygen **at once**. Light, heat, gone.', 'In you the same electrons take the **stairs**. At each step a little energy is caught.', 'For the way there they need **taxis**.'] },
        { kind: 'animate', title: 'NAD⁺ picks up', visual: HydrideSteps, steps: ['Fuel is **oxidized**: it gives electrons.', 'NAD⁺ takes a **hydride** (H⁻): **2 electrons and 1 proton**.', 'NAD⁺ + 2 H → **NADH + H⁺**.', 'There NADH gives up its electrons and drives back empty as NAD⁺.'] },
        { kind: 'teach', title: 'The taxi company', text: ['**NAD⁺/NADH** (from niacin, B₃): swims freely. For **breaking down**.', '**NADP⁺/NADPH**: the same with one more phosphate. For **building up** and against oxidative stress.', '**FAD/FADH₂** (from riboflavin, B₂): takes **2 electrons and 2 protons**. Often when CH₂–CH₂ becomes **CH=CH**.', '**Ubiquinone** (in the membrane) and **cytochrome c** (in water, one electron) carry on.', 'CoA carries **acyl groups**, not electrons.'], remember: 'NADH: to burn. NADPH: to build.' },
        { kind: 'check', question: { id: '5E.2-3a', prompt: 'The cell builds a fatty acid. Which one supplies the electrons?', options: ['NADPH', 'NADH', 'FAD', 'ATP'], answer: 0, why: ['P for “producing”.', 'It’s for burning.', 'It’s the empty form.', 'It pays, but carries no electrons.'] } },
        { kind: 'teach', title: 'Half-reactions', text: ['As in a battery (**4C.4**): each half has a **reduction potential E°′**.', 'Electrons fall from **low** to **high** E°′.', '**ΔE = E(acceptor) − E(donor)** and **ΔG°′ = −nFΔE**.', 'NADH −0.32 V → O₂ +0.82 V: ΔE = 1.14 V, about **−220 kJ/mol**.'], remember: 'High E°′: hungry for electrons.' },
        { kind: 'explore', title: 'Let electrons fall', text: 'Choose giver and taker.', visual: () => h(FallLab) },
        { kind: 'teach', title: 'Flavoproteins', text: ['Enzymes with **FAD** or **FMN** held **tightly**.', 'Why tightly? The potential of the flavin can be **tuned** by the protein around it.', 'It can take **one or two** electrons. So it’s the **adapter** between NADH (always two) and iron-sulfur clusters (one at a time).', 'Examples: **complex I** (FMN), **succinate dehydrogenase** = complex II (FAD).'], remember: 'NAD⁺ comes and goes, FAD stays.' },
        { kind: 'bubbles', title: 'Who carries electrons?', rounds: [{ target: 'Tap the ELECTRON carriers', hits: ['NADH', 'FADH₂', 'Cytochrome c', 'Ubiquinol'], misses: ['Coenzyme A', 'ATP', 'Biotin'], lesson: 'CoA carries acyl groups, ATP phosphate, biotin CO₂.' }] },
        { kind: 'mnemonic', title: 'NADH and NADPH', phrase: 'P is for Producing', parts: [{ cue: 'P', means: 'NADPH: for building up' }, { cue: 'no P', means: 'NADH: for burning' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5E.2-3b', prompt: 'Succinate (E°′ +0.03 V) can’t reduce NAD⁺ (−0.32 V), but can reduce FAD in its enzyme. Why?', options: ['Electrons would have to climb to NAD⁺, but not to the enzyme’s FAD', 'FAD is larger', 'NAD⁺ doesn’t exist in mitochondria', 'Succinate has no electrons'], answer: 0, why: ['The protein has raised the potential of its FAD to near 0.', 'Size doesn’t decide.', 'There’s plenty of it.', 'It gives two.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Bioenergetics', sources: [], note: 'What may run, and who pays.' },
    { id: 1, parent: 0, label: 'ΔG°′', sources: [], note: '−RT ln Keq. Fixed.' },
    { id: 2, parent: 0, label: 'ΔG′', sources: [], note: 'ΔG°′ + RT ln Q. Right now.' },
    { id: 3, parent: 0, label: 'ATP', sources: [], note: '−30.5. In the middle of the ladder.' },
    { id: 4, parent: 3, label: 'Coupling', sources: [], note: 'Add the ΔG values.' },
    { id: 5, parent: 0, label: 'Electron carriers', sources: [], note: 'NADH burns, NADPH builds.' },
    { id: 6, parent: 5, label: 'Flavoproteins', sources: [], note: 'FAD held tightly. One or two electrons.' },
  ],
  connections: [
    { code: '5E.3', label: 'Thermodynamics', why: 'Where ΔG comes from.' },
    { code: '4C.4', label: 'Electrochemistry', why: 'Half-reactions and voltage.' },
    { code: '1D.7', label: 'Oxidative phosphorylation', why: 'Where the taxis unload.' },
    { code: '1A.4', label: 'Enzymes', why: 'Speed, not direction.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 5E.', 'Scope, values and key rules follow a point list made from your biochemistry class slides 15.1 to 15.3, UWorld Biochemistry pp. 129–135 and your worksheet on favorable reactions. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The wording on breaking bonds, the reduction potentials of single carriers, tight binding of FAD, the daily amount of ATP and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
