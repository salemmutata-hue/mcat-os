import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AdhLab, BackLab, BalanceSumLab, BladderSteps, ClearTable, FilterLab, HormoneLab, LoopSteps, NephronSteps, PhKidneyLab, RaasSteps, SugarLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3B.6 Excretory system: five lessons, in teaching order. */
export const kidney: LearnSubtopic = {
  code: '3B.6',
  hook: 'Your kidneys throw out 180 liters a day, and then fetch 178 and a half back.',
  passages: [
    {
      id: 'clear',
      title: 'How fast is it gone?',
      text: ['Clearance says how many milliliters of plasma are fully freed of a substance per minute: urine concentration times urine flow, divided by plasma concentration. Inulin, a plant sugar chain, passes the filter freely and is then left alone by the tubule. A team compares it with three others (Table 1).'],
      figure: () => h(ClearTable),
    },
  ],
  lessons: [
    {
      id: '3B.6-1',
      title: 'Tidying a room',
      emoji: '🧹',
      blurb: 'What kidneys do, how they’re built, and the filter.',
      covers: [0, 5, 6, 7, 8, 9, 10, 16],
      slides: [
        { kind: 'story', title: 'Throw it all out first', emoji: '🧹', text: ['There are two ways to tidy a room. Search for trash in all that stuff. Or: carry **everything** outside and bring back only **what you want to keep**.', 'Kidneys do the second. So even a poison they’ve never met stays outside.'] },
        { kind: 'teach', title: 'Four jobs', text: ['**Pressure and volume:** how much water and salt stays.', '**Osmolarity:** how salty the blood is.', '**pH:** acid out, bicarbonate back.', '**Waste:** above all **urea**, made in the **liver** from poisonous ammonia. Also creatinine and drugs.'], remember: 'Kidneys don’t just make urine. They make good blood.' },
        { kind: 'animate', title: 'One nephron', visual: NephronSteps, steps: ['The **cortex** is the kidney’s outer layer, the **medulla** the inner one. The nephron runs through both.', '**Glomerulus:** a ball of capillaries in **Bowman’s capsule**.', '**Proximal** tubule: sugar, amino acids, salt and water back.', '**Loop of Henle**, down.', 'And up again.', '**Distal** tubule: hormones have a say.', 'Many share one **collecting duct**. Then renal pelvis, **ureter**.'] },
        { kind: 'explore', title: 'Play with the taps', text: 'What does filtration do?', visual: () => h(FilterLab), lab: { id: 'kidney', label: 'Open the kidney lab' } },
        { kind: 'teach', title: 'What gets through?', text: ['**Through:** water, ions, glucose, amino acids, urea.', '**Not through:** blood cells and most proteins. So the blood that leaves has MORE protein per milliliter and pulls water back later.', 'The way of the blood: renal **artery**, **afferent**, glomerulus, **efferent**, second capillary net around the tubule, renal **vein**.'], remember: 'Small goes through, large stays. Protein in the urine: broken filter.' },
        { kind: 'mnemonic', title: 'In and out', phrase: 'Afferent Arrives, Efferent Exits', parts: [{ cue: 'Arrives', means: 'Afferent: into the glomerulus' }, { cue: 'Exits', means: 'Efferent: out of it' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '3B.6-1a', prompt: 'After heavy blood loss, someone makes hardly any urine. The simplest reason?', options: ['Too little pressure in the glomerulus', 'Too much protein is filtered', 'The bladder is too small', 'Glucose blocks the tubule'], answer: 0, why: ['Filtration lives on blood pressure.', 'It’s too large.', 'It isn’t even filled.', 'No.'] } },
      ],
    },
    {
      id: '3B.6-2',
      title: 'Bring back what’s good',
      emoji: '🚌',
      blurb: 'Proximal tubule, reabsorption and secretion.',
      covers: [4, 11, 15, 17],
      slides: [
        { kind: 'story', title: 'The last bus', emoji: '🚌', text: ['Glucose is standing outside and wants to go home. Buses run nonstop, there’s a seat for everyone.', 'But if a whole **stadium** comes at once, some are left behind. Long ago doctors **tasted** urine to find diabetes. It was sweet.'] },
        { kind: 'explore', title: 'When the buses are full', text: 'Raise blood sugar.', visual: () => h(SugarLab) },
        { kind: 'teach', title: 'Proximal tubule', text: ['About **70%** of water and salt come back here, and **all** glucose and amino acids.', 'Trick: a pump keeps **sodium** low in the cell. Sodium flows in and pulls glucose along (**secondary active**, **2A.1**).', 'The cells have a **brush border** and many mitochondria, like the small intestine.'], remember: 'Same carrier trick as in the gut.' },
        { kind: 'explore', title: 'The kidney’s sum', text: 'Filtered, back, extra.', visual: () => h(BalanceSumLab) },
        { kind: 'explore', title: 'What happens to whom?', text: 'Seven substances.', visual: () => h(BackLab) },
        { kind: 'mnemonic', title: 'Three verbs', phrase: 'Filter out, Reclaim the good, Shove in the bad', parts: [{ cue: 'Filter out', means: 'Filtration: glomerulus to capsule' }, { cue: 'Reclaim', means: 'Reabsorption: tubule to blood' }, { cue: 'Shove in', means: 'Secretion: blood to tubule' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.6-2a', prompt: 'A diabetes drug blocks the sodium-glucose carriers in the kidney. What follows?', options: ['Sugar and more water in the urine', 'Blood sugar rises', 'Protein in the urine', 'Less urine'], answer: 0, why: ['Sugar stays outside and holds water.', 'It falls: sugar is leaving.', 'The filter is whole.', 'More.'] } },
      ],
    },
    {
      id: '3B.6-3',
      title: 'The salt machine',
      emoji: '🧂',
      blurb: 'Loop of Henle and countercurrent.',
      covers: [12, 18, 19],
      slides: [
        { kind: 'story', title: 'Eggplant', emoji: '🍆', text: ['If you **salt** slices of eggplant, there’s a puddle after ten minutes. The salt has pulled out the water.', 'Your kidney salts its own inside so that it can pull water out of urine.'] },
        { kind: 'animate', title: 'Down and up', visual: LoopSteps, steps: ['300 mOsm/L, like blood.', '**Descending:** water can leave, salt can’t.', 'At the tip it’s four times as salty as blood.', '**Ascending:** first salt drifts out, then it’s **pumped** out. The wall is **watertight**.', 'What’s left is thin.', 'The salt stays in the **medulla**. If **ADH** is there, the **collecting duct** now gives up water on the way down.'] },
        { kind: 'teach', title: 'Countercurrent', text: ['The limbs run **against each other**. The salt from one draws the water from the other, and each round adds to the last: a **multiplier**.', 'The vessels alongside (**vasa recta**) run down and up as well: an **exchanger**. They take the water with them without washing out the salt.', 'Desert animals have extra long loops.'], remember: 'Loop makes the salt, vasa recta keep it.' },
        { kind: 'match', title: 'Which part?', intro: 'Pair them.', pairs: [['Descending limb', 'Water out'], ['Ascending limb', 'Salt out, watertight'], ['Vasa recta', 'Carry water off, keep the salt'], ['Collecting duct', 'Water only with ADH']] },
        { kind: 'mnemonic', title: 'Down and up', phrase: 'Descending Drips water, Ascending Ejects salt', parts: [{ cue: 'Drips', means: 'Descending limb: water leaves' }, { cue: 'Ejects', means: 'Ascending limb: salt leaves' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.6-3a', prompt: 'A desert mouse can make extremely concentrated urine. What do you expect in its kidney?', options: ['Very long loops deep into the medulla', 'No loops', 'No ADH', 'A leaky ascending limb'], answer: 0, why: ['More salt deep down pulls out more water.', 'Then concentrating would be impossible.', 'A lot of it.', 'Then no gradient would form.'] } },
      ],
    },
    {
      id: '3B.6-4',
      title: 'Water by order',
      emoji: '🏜️',
      blurb: 'ADH, aldosterone, renin and ANP.',
      covers: [1, 2, 13, 14, 21],
      slides: [
        { kind: 'story', title: 'Desert or movie theater', emoji: '🥤', text: ['After a hike in the heat: a sip’s worth, dark yellow. After a giant soda at the movies: you miss the ending, and it’s as clear as water.', 'Same kidneys. A different **order**.'] },
        { kind: 'explore', title: 'Turn up ADH', text: 'How much urine?', visual: () => h(AdhLab) },
        { kind: 'animate', title: 'When pressure drops', visual: RaasSteps, steps: ['Cells at the afferent arteriole (**juxtaglomerular**) feel the pressure. The **macula densa** in the distal tubule tastes the filtrate.', '**Renin** is an enzyme.', 'Its product is still weak.', '**ACE**, mainly in the lung’s vessels.', '**Angiotensin II** narrows arterioles and makes you thirsty.', '**Aldosterone** from the **adrenal cortex** acts on the late distal tubule and collecting duct: sodium back, **potassium out**.'] },
        { kind: 'teach', title: 'Water or salt?', text: ['**ADH** (vasopressin) saves **water alone**: the blood gets **less salty**. Main trigger: blood too salty. **Low pressure or volume** calls it, too, and then it also narrows vessels. It acts on the late distal tubule and collecting duct.', '**Aldosterone** brings back **sodium** first. That makes the blood saltier for a moment, **ADH** answers, and water follows. In the end there’s **more** blood, about as salty as before. Triggers: low pressure (angiotensin II), **high potassium**.', '**ANP** from the heart does the opposite: salt and water out.', 'What’s taken back goes into the **capillaries** around the tubule.'], remember: 'ADH: how salty. Aldosterone: how much.' },
        { kind: 'explore', title: 'Who gives the order?', text: 'Five situations.', visual: () => h(HormoneLab) },
        { kind: 'mnemonic', title: 'ADH or aldosterone', phrase: 'ADH ADds H₂O, ALdosterone ALters sALt', parts: [{ cue: 'ADds H₂O', means: 'ADH: aquaporins, only water' }, { cue: 'ALters sALt', means: 'Aldosterone: Na⁺ in, K⁺ out' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.6-4a', prompt: 'Alcohol inhibits ADH. What do you notice in the evening and the next morning?', options: ['Lots of pale urine, then thirst', 'Little dark urine', 'Sugar in the urine', 'High blood volume'], answer: 0, why: ['Fewer channels, water is lost.', 'That would be a lot of ADH.', 'No link.', 'It drops.'] } },
      ],
    },
    {
      id: '3B.6-5',
      title: 'Acid, and the way out',
      emoji: '🚻',
      blurb: 'pH, ureter, bladder and two gates.',
      covers: [3, 20, 22],
      slides: [
        { kind: 'story', title: 'Fast and thorough', emoji: '🚒', text: ['When the blood turns sour, the **lungs** are the fire brigade: there in minutes, CO₂ out.', 'The **kidneys** are the builders. They take days, but they really repair it.'] },
        { kind: 'explore', title: 'Too acidic, too basic', text: 'What goes where?', visual: () => h(PhKidneyLab) },
        { kind: 'animate', title: 'The way out', visual: BladderSteps, steps: ['Peristalsis in the **ureters** brings it to the **bladder**.', '**Stretch receptors** report it.', '**Parasympathetic:** the bladder muscle (**detrusor**) contracts, the **inner sphincter** (smooth) relaxes.', 'The **outer sphincter** is skeletal muscle. You open it, and out it goes through the **urethra**.'] },
        { kind: 'match', title: 'Tube by tube', intro: 'Pair them.', pairs: [['Ureter', 'Kidney to bladder'], ['Urethra', 'Bladder to the outside'], ['Detrusor', 'Squeezes the bladder'], ['Renal pelvis', 'Collects from the ducts']] },
        { kind: 'mnemonic', title: 'Ureter or urethra', phrase: 'TWO urETErs with two Es, one urEThra to the THrone', parts: [{ cue: 'two Es', means: 'Ureters: two of them, kidney to bladder' }, { cue: 'THrone', means: 'Urethra: the way out' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.6-5a', prompt: 'A toddler can’t hold it yet. What’s still missing?', options: ['Control over the outer sphincter', 'The detrusor muscle', 'The kidneys', 'The stretch receptors'], answer: 0, why: ['The reflex works, but the brain can’t say “wait” yet.', 'It works well.', 'They work.', 'The reflex needs them, and it works.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Kidney', sources: [], note: 'All out, the good back.' },
    { id: 1, parent: 0, label: 'Filter', sources: [], note: 'Pressure against capsule and proteins.' },
    { id: 2, parent: 0, label: 'Back', sources: [], note: 'Mostly proximal, with sodium.' },
    { id: 3, parent: 0, label: 'Loop', sources: [], note: 'Makes the medulla salty.' },
    { id: 4, parent: 0, label: 'Orders', sources: [], note: 'ADH, aldosterone, ANP.' },
    { id: 5, parent: 4, label: 'Renin', sources: [], note: 'First domino when pressure drops.' },
    { id: 6, parent: 0, label: 'pH', sources: [], note: 'Slow, but thorough.' },
    { id: 7, parent: 0, label: 'Way out', sources: [], note: 'Ureter, bladder, two gates.' },
  ],
  connections: [
    { code: '3B.2', label: 'Circulatory system', why: 'Pressure pushes, proteins pull.' },
    { code: '3A.7', label: 'Hormone action', why: 'ADH and aldosterone.' },
    { code: '5A.1', label: 'Acid-base', why: 'The bicarbonate buffer.' },
    { code: '2A.1', label: 'Membrane', why: 'Osmosis and sodium carriers.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3B.', 'Written with a point list from your Princeton and UWorld biology books and your kidney summary sheet. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Liters a day, pressures, the limit for glucose, clearance, loop diuretics, desert animals and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
