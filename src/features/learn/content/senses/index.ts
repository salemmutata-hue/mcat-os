import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BabyLab, RouteSteps, RuleTable, SensorLab, SockLab, WeberLab, WhisperLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 6A.1 Sensory processing: three lessons, in teaching order. */
export const senses: LearnSubtopic = {
  code: '6A.1',
  hook: 'Your brain sits in the dark and has never seen light. It lives on messages.',
  passages: [
    {
      id: 'rules',
      title: 'Was there a tone?',
      text: ['People wear headphones with noise. In half of 200 rounds per block, a soft tone is hidden in it. After each round they say yes or no. The payment changes from block to block, and in block C the tone is louder (Table 1).'],
      figure: () => h(RuleTable),
    },
  ],
  lessons: [
    {
      id: '6A.1-1',
      title: 'From world to wire',
      emoji: '🔌',
      blurb: 'Sensation, sensors, adaptation and the way to the brain.',
      covers: [0, 4, 6, 7, 8],
      slides: [
        { kind: 'story', title: 'The brain in the box', emoji: '📦', text: ['Your brain lies in a dark, silent box of bone. **No** light gets in, no sound, no scent.', 'And yet you smell coffee and see the sunrise.', 'Someone has to **translate** out there and send messages in.'] },
        { kind: 'explore', title: 'The translators', text: 'Choose a stimulus. What comes out on the right?', visual: () => h(SensorLab) },
        { kind: 'teach', title: 'Sensation and perception', text: ['**Sensation:** sensors turn a stimulus into a nerve signal. This step is called **transduction**.', '**Perception:** the brain orders it and gives it **meaning**.', '**How strong?** More action potentials per second, and more cells. Not larger ones!', '**What kind?** That depends on **which line** reports.', 'Inside the body: osmoreceptors (water), baroreceptors (blood pressure).'], remember: 'Sensation collects. Perception explains.' },
        { kind: 'check', question: { id: '6A.1-1a', prompt: 'Someone sees every line of a face clearly but can’t tell whose it is. What is disturbed?', options: ['Perception', 'Transduction', 'The rods', 'Sensory adaptation'], answer: 0, why: ['The signals arrive. The meaning is missing.', 'The lines are seen.', 'They work.', 'It isn’t about getting used to something.'] } },
        { kind: 'explore', title: 'Where did the sock go?', text: 'You felt it this morning. Now?', visual: () => h(SockLab) },
        { kind: 'teach', title: 'Sensory adaptation', text: ['With an **unchanging** stimulus, the sensors fire **less**.', 'The smell of your home, the watch on your wrist, the cold pool.', 'In the eye it works **both ways**: less sensitive in bright light, **more** in the dark.', 'The point: **changes** matter. What stays can wait.'], remember: 'Steady gets quiet.' },
        { kind: 'animate', title: 'The way to the cortex', visual: RouteSteps, steps: ['Every message starts at a sensor.', 'Then it climbs through the spinal cord or the brainstem.', 'Nearly all change trains in the **thalamus**.', 'Each sense has its own place: sight at the back, hearing at the side, touch at the top.', '**Smell** skips the thalamus. It goes straight to the smell cortex and to the centers for feelings and memory.'] },
        { kind: 'mnemonic', title: 'The exception', phrase: 'Smell sneaks past the guard', parts: [{ cue: 'the guard', means: 'The thalamus, through which all other senses pass' }, { cue: 'sneaks past', means: 'Straight to olfactory cortex, amygdala and hippocampus' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Who senses it?', intro: 'Match sensor and stimulus.', pairs: [['Photoreceptor', 'Light'], ['Mechanoreceptor', 'Sound waves, pressure'], ['Chemoreceptor', 'Scents, tastes'], ['Nociceptor', 'Damage to tissue']] },
        { kind: 'check', question: { id: '6A.1-1b', prompt: 'After half an hour in the dark you see far more. This is', options: ['sensory adaptation', 'a lower JND', 'subliminal perception', 'a false alarm'], answer: 0, why: ['Here it raises the sensitivity.', 'That is about differences.', 'You do notice it.', 'The things really are there.'] } },
      ],
    },
    {
      id: '6A.1-2',
      title: 'How little is enough?',
      emoji: '🕯️',
      blurb: 'Absolute threshold, JND, Weber and psychophysics.',
      covers: [1, 2, 5],
      slides: [
        { kind: 'story', title: 'Two bags', emoji: '🛍️', text: ['An empty bag. Someone puts in an apple: you notice **at once**.', 'A bag full of books. The **same** apple: you notice **nothing**.', 'The apple hasn’t changed. So what counts?'] },
        { kind: 'explore', title: 'The softest ring', text: 'Turn it up until you notice it half the time.', visual: () => h(WhisperLab) },
        { kind: 'teach', title: 'Absolute threshold', text: ['The weakest stimulus one notices **50%** of the time.', 'It isn’t fixed: **expectation, experience, motivation and alertness** move it.', 'Below it a stimulus is **subliminal**. It can leave small, short traces, but it doesn’t remote-control anyone.', '**Psychophysics** is the science that links stimulus and sensation. **Fechner** is known for the absolute threshold, **Weber** for the difference.'], remember: 'Absolute: is there anything? Half the time.' },
        { kind: 'check', question: { id: '6A.1-2a', prompt: 'A candle is noticed in 20 of 40 trials at 30 miles. This distance marks the', options: ['absolute threshold', 'JND', 'false alarm rate', 'Weber constant'], answer: 0, why: ['50%, candle or no candle.', 'No two candles are compared.', 'The candle was always there.', 'That is a ratio.'] } },
        { kind: 'explore', title: 'Same or different?', text: 'Add until you notice it. Then raise the starting size.', visual: () => h(WeberLab) },
        { kind: 'teach', title: 'Weber’s law', text: ['**Difference threshold (JND, just noticeable difference):** the smallest **change** one notices 50% of the time.', '**JND / starting size = k**, constant for each sense.', '**Example:** 30 lb needs 6 more. k = 6/30 = 0.2. With 40 lb: 0.2 × 40 = **8**. (Round numbers for calculating. Real people notice weights at about 2%.)', 'It holds well in the middle range, less well for very weak and very strong stimuli.'], remember: 'What counts is the percentage.' },
        { kind: 'mnemonic', title: 'Weber', phrase: 'A dollar matters on a coffee, not on a car', parts: [{ cue: 'on a coffee', means: 'Small start: a small change is noticed' }, { cue: 'not on a car', means: 'Large start: it takes a large one' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Which threshold?', intro: 'Match the scenes.', pairs: [['Is there sugar in it at all?', 'Absolute threshold'], ['Is this cup sweeter than that one?', 'JND'], ['A word flashes by, nobody saw it', 'Subliminal'], ['JND divided by start', 'Weber constant']] },
        { kind: 'check', question: { id: '6A.1-2b', prompt: 'With 100 candles you notice a change only when 8 are added. How many must be added to 200?', options: ['16', '8', '4', '108'], answer: 0, why: ['8% of 200.', 'The amount grows with the start.', 'Turned around.', 'No.'] } },
      ],
    },
    {
      id: '6A.1-3',
      title: 'Is the baby crying?',
      emoji: '👶',
      blurb: 'Signal detection theory: strength and strategy.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'Three in the morning', emoji: '👶', text: ['Wind at the window. Was that the **baby**? The new father jumps up at **every** sound. The aunt sleeps through until it’s really loud.', 'Does one of them hear better? Perhaps not at all. They only **decide** differently.'] },
        { kind: 'explore', title: 'Get up or stay?', text: 'Move the red line first. Then make the baby louder.', visual: () => h(BabyLab) },
        { kind: 'teach', title: 'Four outcomes', text: ['**Hit:** there, and you say yes.', '**Miss:** there, and you say no.', '**False alarm:** nothing there, but yes.', '**Correct rejection:** nothing there, and no.', 'Hits and misses add up to 100% of the real ones. False alarms and correct rejections to 100% of the empty ones.'], remember: 'First ask: was something really there?' },
        { kind: 'teach', title: 'Two separate things', text: ['**1. Sensitivity (d′, “d prime”):** how clearly the signal stands out from the noise. Louder tone, better ears, fewer distractions.', '**2. Criterion (strategy):**', '**Liberal:** quickly says yes. Hits **and** false alarms rise.', '**Conservative:** only when sure. **Both** fall, misses rise.', 'What moves the criterion? The **price** of each mistake. In an airport one prefers a false alarm.'], remember: 'Both up or both down: strategy. Hits up without more false alarms: strength.' },
        { kind: 'check', question: { id: '6A.1-3a', prompt: 'After training, X-ray readers have more hits and FEWER false alarms. What rose?', options: ['Sensitivity', 'A liberal criterion', 'A conservative criterion', 'The absolute threshold'], answer: 0, why: ['Better on both sides: they see more clearly.', 'Then false alarms would rise.', 'Then hits would fall.', 'That would make them worse.'] } },
        { kind: 'bubbles', title: 'Really there?', rounds: [{ target: 'Tap the FALSE ALARMS', hits: ['Fire alarm, only toast', 'Phantom buzz in your pocket', 'Test positive, person healthy'], misses: ['Fire alarm, real fire', 'Sick, test negative', 'No smoke, alarm silent', 'Call missed in the noise'], lesson: 'False alarm: said yes, nothing there.' }] },
        { kind: 'mnemonic', title: 'Strategy', phrase: 'Liberal gives freely, conservative saves', parts: [{ cue: 'gives freely', means: 'Hands out yes: more hits and more false alarms' }, { cue: 'saves', means: 'Keeps its yes: fewer of both' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6A.1-3b', prompt: 'A spam filter lets nothing suspicious through, but good mail often lands in spam too. As a “spam detector” it is', options: ['liberal', 'conservative', 'without a criterion', 'below the threshold'], answer: 0, why: ['It says “spam!” quickly: many hits, many false alarms.', 'That one would mark only clear cases.', 'Every decision has one.', 'It does react.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Sensing', sources: [], note: 'From stimulus to signal.' },
    { id: 1, parent: 0, label: 'Transduction', sources: [], note: 'Five kinds of sensors.' },
    { id: 2, parent: 1, label: 'Adaptation', sources: [], note: 'Steady gets quiet.' },
    { id: 3, parent: 0, label: 'Thalamus', sources: [], note: 'All but smell.' },
    { id: 4, parent: 0, label: 'Absolute threshold', sources: [], note: 'Noticed 50% of the time.' },
    { id: 5, parent: 0, label: 'Weber', sources: [], note: 'JND / start = k.' },
    { id: 6, parent: 0, label: 'Signal detection', sources: [], note: 'Strength and strategy.' },
  ],
  connections: [
    { code: '3A.2', label: 'Nerve cell', why: 'Firing rate tells the strength.' },
    { code: '3A.1', label: 'Nervous system', why: 'The routes to the brain.' },
    { code: '6A.5', label: 'Perception', why: 'What the brain makes of it.' },
    { code: '6B.1', label: 'Attention', why: 'It moves thresholds.' },
    { code: '7A.1', label: 'Biological bases', why: 'The lobes and the thalamus.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 6A.', 'Scope and key rules follow a point list made from UWorld Behavioral Sciences (chapters 8 and 9), your Khan Academy notes, your question set on sensation and perception, and your review sheet. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Sensors inside the body, seeing light from pressure on the eye and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. Curves show the principle with example values, and the passage data are made up for practice.'],
}
