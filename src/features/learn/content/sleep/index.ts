import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ClockLab, DrugLab, LightSteps, NightLab, NightsLab, PlaceLab, RewardLab, StudyTable, ToleranceLab, WaveSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 6B.3 Consciousness: six lessons, in teaching order. */
export const sleep: LearnSubtopic = {
  code: '6B.3',
  hook: 'You’ll be unconscious for a third of your life. And your brain works overtime.',
  passages: [
    {
      id: 'study',
      title: 'Woken at the right moment',
      text: ['In the evening, 60 volunteers learn 40 words and a sequence for the fingers. At night, a sleep lab reads their brain waves. One group sleeps undisturbed, one is woken each time N3 begins, one each time REM begins. The number of wakings is the same for both (Table 1).'],
      figure: () => h(StudyTable),
    },
  ],
  lessons: [
    {
      id: '6B.3-1',
      title: 'How awake are you?',
      emoji: '🌅',
      blurb: 'States, alertness, hypnosis and meditation.',
      covers: [0, 1, 8],
      slides: [
        { kind: 'story', title: 'The drive home', emoji: '🚗', text: ['You arrive at your door and don’t remember the last ten minutes. You **drove**, you braked, you signaled.', 'Consciousness isn’t a switch. It’s a **dimmer**.'] },
        { kind: 'teach', title: 'What keeps you awake?', text: ['**Consciousness:** being aware of yourself and what’s around you.', '**Reticular formation** in the brainstem: sends wake-up signals to the cortex. Destroyed: coma.', 'The stages: **alert** (beta), **drowsy or daydreaming** (alpha), **asleep**, coma.', 'Best performance at **medium** arousal (Yerkes-Dodson, **6C.2**).'], remember: 'Reticular formation: the alarm clock.' },
        { kind: 'match', title: 'State and sign', intro: 'Pair them.', pairs: [['Doing a hard problem', 'Beta waves'], ['Eyes closed, relaxed', 'Alpha waves'], ['Brainstem damage', 'Coma'], ['On autopilot', 'Little awareness, practiced skill']] },
        { kind: 'teach', title: 'Hypnosis and meditation', text: ['**Hypnosis:** deep relaxation, focus, openness to suggestion. The brain is **awake** (much alpha), not asleep. Helps some with pain.', 'Two theories: **dissociation** (attention splits) or **social influence** (you play the role you believe in).', 'It does **not** bring back true memories. It makes false ones more likely (**6B.4**).', '**Meditation:** training attention. More alpha and theta, lower pulse. Long practice goes with changes in prefrontal areas.'], remember: 'Hypnosis: suggestion. Meditation: attention.' },
        { kind: 'check', question: { id: '6B.3-1a', prompt: 'A witness is to “remember better” under hypnosis. What speaks against it?', options: ['Suggestion can create false memories', 'Hypnosis is deep sleep', 'Under hypnosis nobody can speak', 'Memory is switched off'], answer: 0, why: ['And you’re surer of them afterward.', 'You’re awake.', 'You can.', 'It isn’t.'] } },
      ],
    },
    {
      id: '6B.3-2',
      title: 'A night, hour by hour',
      emoji: '🌙',
      blurb: 'Stages, brain waves and cycles.',
      covers: [2, 3, 4],
      slides: [
        { kind: 'story', title: 'The night shift', emoji: '🧹', text: ['When the store closes, the work begins: cleaning, stocking shelves, sorting the day’s receipts.', 'That’s your brain at 2 a.m. You’re closed. It isn’t.'] },
        { kind: 'animate', title: 'The waves', visual: WaveSteps, steps: ['**Beta:** 13 to 30 per second, small and jagged.', '**Alpha:** 8 to 13. Eyes closed, relaxed.', '**N1, theta:** 4 to 8. A few minutes.', '**N2:** theta with **spindles** and **K-complexes**.', '**N3, delta:** 0.5 to 3. Slow and tall. Deep sleep.', '**REM:** looks almost like being awake.'] },
        { kind: 'explore', title: 'Slide through the night', text: 'Where is N3? Where does REM get long?', visual: () => h(NightLab) },
        { kind: 'teach', title: 'What to read off', text: ['**4 to 6 cycles** of about **90 minutes**.', '**N3** mostly in the **first** half, **REM** longer toward **morning**. REM makes up 20 to 25%.', '**REM:** dreams, muscles off, pulse and breath uneven.', 'Facts settle more in N3, skills more in REM. Too little REM is made up for the next night: **REM rebound**.', 'Older books have four NREM stages. N3 joins stages 3 and 4.'], remember: 'Early deep, late dreams.' },
        { kind: 'mnemonic', title: 'From awake to deep', phrase: 'BATS Drink Blood', parts: [{ cue: 'B', means: 'Beta: awake' }, { cue: 'A', means: 'Alpha: relaxed' }, { cue: 'T', means: 'Theta: N1' }, { cue: 'S', means: 'Spindles: N2' }, { cue: 'Drink', means: 'Delta: N3' }, { cue: 'Blood', means: 'Beta-like again: REM' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '6B.3-2a', prompt: 'Fast waves, eyes darting, chin muscles completely limp. Which stage?', options: ['REM', 'N3', 'N2', 'Awake'], answer: 0, why: ['An awake brain in a limp body.', 'There the waves are slow.', 'There you’d see spindles.', 'Then the chin would have tone.'] } },
      ],
    },
    {
      id: '6B.3-3',
      title: 'The clock inside you',
      emoji: '🕰️',
      blurb: 'Light, melatonin and jet lag.',
      covers: [5],
      slides: [
        { kind: 'story', title: 'The cave', emoji: '🦇', text: ['Researchers went to live in caves, no sun, no clock. They still went to sleep and woke in a rhythm of a little over **24 hours**.', 'So there’s a clock **inside** you. Light only sets it.'] },
        { kind: 'animate', title: 'From light to sleepiness', visual: LightSteps, steps: ['Light hits special cells in the **retina**.', 'They tell the **suprachiasmatic nucleus** (SCN) in the hypothalamus.', 'As long as it’s light, the **pineal gland** is held back.', 'Dark: **melatonin** goes into the blood.'] },
        { kind: 'explore', title: 'Jet lag', text: 'You fly 6 hours east. Go day by day.', visual: () => h(ClockLab) },
        { kind: 'teach', title: 'More than sleep', text: ['**Circadian:** circa dies, “about a day”. Temperature lowest around 4 a.m., **cortisol** highest in the morning.', '**Teens** get sleepy later, **older people** earlier.', 'Bright screens at night: the SCN takes them for daytime.', '**Shift work** throws the clock off, with costs for heart and metabolism.'], remember: 'Light on: melatonin off.' },
        { kind: 'mnemonic', title: 'The path', phrase: 'Rita’s Super Clock Plays Melodies', parts: [{ cue: 'Rita', means: 'Retina' }, { cue: 'Super Clock', means: 'SCN' }, { cue: 'Plays', means: 'Pineal gland' }, { cue: 'Melodies', means: 'Melatonin' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6B.3-3a', prompt: 'You want to fall asleep earlier in the future. What sets the clock forward?', options: ['Bright light in the morning', 'Bright light at midnight', 'Dark glasses in the morning', 'Coffee in the evening'], answer: 0, why: ['It tells the clock: the day has begun already.', 'That sets it back.', 'That takes the signal away.', 'That blocks adenosine and doesn’t set anything forward.'] } },
      ],
    },
    {
      id: '6B.3-4',
      title: 'Dreams and disturbed nights',
      emoji: '👻',
      blurb: 'Why we dream, and what goes wrong.',
      covers: [6, 7],
      slides: [
        { kind: 'story', title: 'The exam without pants', emoji: '😱', text: ['You sit in the exam, everyone is writing, you’ve never heard of the subject, and you’re in your underwear.', 'A hidden wish? Practice for real life? Or just **noise** that your cortex turned into a story? Three answers, three theories.'] },
        { kind: 'match', title: 'Theories of dreaming', intro: 'Pair idea and theory.', pairs: [['The story you tell in the morning', 'Freud: manifest content'], ['The hidden wish behind it', 'Freud: latent content'], ['Cortex makes sense of brainstem signals', 'Activation-synthesis'], ['The night works on tomorrow’s problem', 'Problem-solving'], ['Dreams sort what’s been learned', 'Memory consolidation']] },
        { kind: 'explore', title: 'Which disorder?', text: 'Five nights.', visual: () => h(NightsLab) },
        { kind: 'teach', title: 'Two drawers', text: ['**Dyssomnias:** too much, too little, or bad sleep. Insomnia, narcolepsy, sleep apnea.', '**Parasomnias:** odd things **during** sleep. Sleepwalking, night terrors, both from **N3**.', '**Night terror:** early, screaming, no memory. **Nightmare:** late, REM, remembered.', 'With apnea: too little breath, CO₂ rises, blood turns acidic (**3B.1**).'], remember: 'DYS: how much. PARA: what happens alongside.' },
        { kind: 'mnemonic', title: 'Manifest and latent', phrase: 'Manifest = what you’d put in the Movie. Latent = Lurks below.', parts: [{ cue: 'Movie', means: 'Manifest: the story itself' }, { cue: 'Lurks', means: 'Latent: the hidden meaning' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6B.3-4a', prompt: 'Why is sleepwalking hardly possible in REM sleep?', options: ['The muscles are switched off there', 'REM occurs only in children', 'The eyes are closed there', 'You don’t dream in REM'], answer: 0, why: ['Sleepwalking comes from N3.', 'Everyone has it.', 'That isn’t the reason.', 'That’s where you dream the most.'] } },
      ],
    },
    {
      id: '6B.3-5',
      title: 'Drugs: what they switch',
      emoji: '🧪',
      blurb: 'Four groups and their switches.',
      covers: [9, 10],
      slides: [
        { kind: 'story', title: 'Coffee is a trick', emoji: '☕', text: ['Coffee gives you no energy. All day **adenosine** builds up and says “tired”. Caffeine sits on its chair and says nothing.', 'The tiredness is still waiting outside. In the afternoon it comes in, all at once.'] },
        { kind: 'explore', title: 'Sort them', text: 'Seven substances, four groups.', visual: () => h(DrugLab) },
        { kind: 'teach', title: 'The four groups', text: ['**Depressants:** alcohol, benzodiazepines, barbiturates. Strengthen **GABA**. Mixed together, they can stop breathing.', '**Stimulants:** caffeine, nicotine, cocaine, amphetamines. Mostly more **dopamine** and norepinephrine.', '**Opioids:** morphine, heroin, fentanyl. On **endorphin** receptors, against pain. They slow the body, too, so some books file them under depressants.', '**Hallucinogens:** LSD, psilocybin. On **serotonin** receptors.'], remember: 'GABA calms, dopamine drives, endorphin numbs, serotonin distorts.' },
        { kind: 'teach', title: 'Between the drawers', text: ['**Cannabis** (THC): a bit of everything. Slows, alters perception, harms new memories.', '**Ecstasy** (MDMA): stimulant **and** hallucinogen. Releases serotonin. Danger: overheating.', '**Route:** smoked or injected is fastest in the brain, and **the faster, the more addictive**.'], remember: 'Fast in, fast hooked.' },
        { kind: 'bubbles', title: 'Drug pop', rounds: [{ target: 'Tap every STIMULANT', hits: ['caffeine', 'nicotine', 'cocaine', 'amphetamine'], misses: ['alcohol', 'barbiturate', 'morphine', 'LSD'], lesson: 'Alcohol and barbiturates strengthen GABA, morphine is an opioid, LSD a hallucinogen.' }, { target: 'Tap what strengthens GABA', hits: ['alcohol', 'benzodiazepine', 'barbiturate'], misses: ['heroin', 'caffeine', 'LSD', 'cocaine'], lesson: 'The depressants. Heroin slows too, but through endorphin receptors.' }] },
        { kind: 'check', question: { id: '6B.3-5a', prompt: 'Why are sleeping pills from the benzodiazepine group plus alcohol so dangerous?', options: ['Both strengthen GABA and slow breathing together', 'They cancel each other out', 'Both block adenosine', 'Alcohol is a stimulant'], answer: 0, why: ['Two feet on the same brake.', 'No, they add up.', 'That’s caffeine.', 'It’s a depressant.'] } },
      ],
    },
    {
      id: '6B.3-6',
      title: 'The reward path',
      emoji: '🎰',
      blurb: 'Dopamine, tolerance and why cues are strong.',
      covers: [11],
      slides: [
        { kind: 'story', title: 'The sign on the highway', emoji: '🍟', text: ['You aren’t hungry. Then the golden arches appear, and you are. Nothing has been eaten, and yet your brain is already celebrating.', 'Dopamine doesn’t say “good”. It says **“Go get it!”**'] },
        { kind: 'explore', title: 'In the gap', text: 'Same synapse, five visitors.', visual: () => h(RewardLab) },
        { kind: 'teach', title: 'The path', text: ['**VTA** (midbrain) sends dopamine to the **nucleus accumbens**. From there on to amygdala, hippocampus, and prefrontal cortex.', 'It’s there for food, water, sex, friends. Drugs take the **shortcut**.', '**Hippocampus** remembers where. **Amygdala** how it felt. **Prefrontal cortex** would brake, and gets weaker.'], remember: 'VTA to accumbens: want it.' },
        { kind: 'explore', title: 'Tolerance', text: 'What does the same dose do after weeks?', visual: () => h(ToleranceLab) },
        { kind: 'explore', title: 'Why the place matters', text: 'The same dose, twice.', visual: () => h(PlaceLab) },
        { kind: 'teach', title: 'Dependence and the way out', text: ['**Physical:** withdrawal, such as shaking, sweating. **Psychological:** craving.', 'Alcohol and benzodiazepine withdrawal can be **deadly** and needs doctors.', '**Treatment:** substitution such as **methadone** (slow, no kick), behavioral therapy, motivational interviewing, groups.', 'Relapses are common, as with other chronic illnesses. If this concerns you or someone close: a doctor or your campus health center is a good first step.'], remember: 'Tolerance: need more. Withdrawal: ill without.' },
        { kind: 'mnemonic', title: 'The path', phrase: 'Very Tempting Aroma Needs Action', parts: [{ cue: 'Very Tempting Aroma', means: 'VTA: starts it' }, { cue: 'Needs Action', means: 'Nucleus Accumbens: “go get it”' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6B.3-6a', prompt: 'Rats press a lever for a current in the reward path until they drop, and leave food untouched. What does it show?', options: ['The path itself drives behavior', 'Rats need no food', 'The current feeds them', 'Pressing levers is inborn'], answer: 0, why: ['Without any drug, it’s stronger than hunger.', 'They starve.', 'It doesn’t.', 'It was learned.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Consciousness', sources: [], note: 'A dimmer, not a switch.' },
    { id: 1, parent: 0, label: 'Sleep', sources: [], note: '4 to 6 cycles of 90 minutes.' },
    { id: 2, parent: 1, label: 'N3 and REM', sources: [], note: 'Early deep, late dreams.' },
    { id: 3, parent: 1, label: 'The clock', sources: [], note: 'Light, SCN, pineal gland, melatonin.' },
    { id: 4, parent: 1, label: 'Disorders', sources: [], note: 'Dyssomnias and parasomnias.' },
    { id: 5, parent: 0, label: 'Drugs', sources: [], note: 'GABA, dopamine, endorphin, serotonin.' },
    { id: 6, parent: 5, label: 'Reward', sources: [], note: 'VTA to nucleus accumbens.' },
    { id: 7, parent: 0, label: 'Hypnosis, meditation', sources: [], note: 'Suggestion, attention.' },
  ],
  connections: [
    { code: '7C.2', label: 'Associative learning', why: 'Cues trigger craving and counter-regulation.' },
    { code: '3A.6', label: 'Glands', why: 'Pineal gland and melatonin.' },
    { code: '7A.1', label: 'Biological bases', why: 'The transmitters and regions.' },
    { code: '3B.1', label: 'Respiratory system', why: 'Sleep apnea and CO₂.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 6B.', 'Written with a point list from your UWorld behavioral sciences book, your Khan notes and your sleep question set, all in your Google Drive. The finished lessons were compared with that list, and every answer key was worked by hand.', 'N3 early in the night, the exact night plan, orexin, the cave studies, jet lag speed, how nicotine and opioids reach the reward path, and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
