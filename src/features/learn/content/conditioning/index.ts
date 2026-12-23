import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BellSteps, BoxLab, MazeLab, PetLab, PlanLab, ProcessLab, RoleLab, ShapeSteps, TasteTable, ToneLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 7C.2 Associative learning: five lessons, in teaching order. */
export const conditioning: LearnSubtopic = {
  code: '7C.2',
  hook: 'Your phone buzzes. Before you know it, your hand is there. Who trained whom?',
  passages: [
    {
      id: 'taste',
      title: 'Which signal goes with which consequence?',
      text: ['Rats drink water that either tastes sweet or, with each lick, sets off a light and a click. In half of them nausea is brought on a few hours later, the others get a mild shock while drinking. There’s only one such day. The next day the team measures how much of the marked water they still drink (Table 1).'],
      figure: () => h(TasteTable),
    },
  ],
  lessons: [
    {
      id: '7C.2-1',
      title: 'Ding, drool',
      emoji: '🔔',
      blurb: 'Classical conditioning: five names, one dog.',
      covers: [0, 1, 2],
      slides: [
        { kind: 'story', title: 'The dog and the footsteps', emoji: '🐕', text: ['Ivan **Pavlov** was studying digestion. Something annoyed him: his dogs drooled **before** there was any food. The sound of the keeper’s footsteps was enough.', 'He threw the plan away and studied the footsteps. A good idea.'] },
        { kind: 'animate', title: 'Before, during, after', visual: BellSteps, steps: ['**Unconditioned stimulus** (food) brings an **unconditioned response** (drool).', 'The bell is still a **neutral stimulus**.', 'Pairing: the bell just **before** the food.', 'Now the bell is a **conditioned stimulus**.', 'And the drool at the bell is the **conditioned response**.'] },
        { kind: 'teach', title: 'How to find the names', text: ['**Unconditioned** = not learned. **Conditioned** = learned.', '**Stimulus** = what comes from outside. **Response** = what the body does.', 'First look for what works **without learning**. Then the rest falls into place.', 'What’s learned here are **automatic** responses: drool, fear, nausea, heartbeat. You don’t have to do anything.'], remember: 'UN-conditioned: UN-learned.' },
        { kind: 'explore', title: 'At the dentist', text: 'Give five things their names.', visual: () => h(RoleLab) },
        { kind: 'mnemonic', title: 'Classical', phrase: 'Neutral becomes conditioned, never the food', parts: [{ cue: 'Neutral', means: 'Before: the bell means nothing' }, { cue: 'conditioned', means: 'After: the bell means food' }, { cue: 'never the food', means: 'The unconditioned stimulus stays unconditioned' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7C.2-1a', prompt: 'A song played during your first heartbreak. Today it makes you sad. What’s the song?', options: ['Conditioned stimulus', 'Unconditioned stimulus', 'Conditioned response', 'Reinforcer'], answer: 0, why: ['It was only a song before.', 'That’s the breakup.', 'That’s the sadness at the song.', 'No behavior gets more frequent.'] } },
      ],
    },
    {
      id: '7C.2-2',
      title: 'Learned, unlearned, back again',
      emoji: '📈',
      blurb: 'Acquisition, extinction, recovery, and similar signals.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'Little Albert', emoji: '🐀', text: ['In 1920 researchers showed a baby a white **rat** and made a loud bang behind him. Soon he cried at the rat. And at a rabbit. And at a fur coat.', 'Nobody would be allowed to do that today. But it showed: **fear can be learned**, and it spreads.'] },
        { kind: 'explore', title: 'Train the dog', text: 'You decide what happens.', visual: () => h(PetLab) },
        { kind: 'teach', title: 'Three stages', text: ['**Acquisition:** the link forms, fast at first, then more slowly.', '**Extinction:** the signal without the consequence. The response fades.', '**Spontaneous recovery:** after a rest it’s back, but **weaker**.', 'So extinction isn’t forgetting: “bell means food” gets a second note, “but not now”. **Exposure therapy** for phobias uses that.'], remember: 'Extinction covers. It doesn’t erase.' },
        { kind: 'explore', title: 'Similar tones', text: 'Compare two kinds of training.', visual: () => h(ToneLab) },
        { kind: 'explore', title: 'Name it', text: 'Five cases.', visual: () => h(ProcessLab) },
        { kind: 'mnemonic', title: 'Similar or exact', phrase: 'GENERALs treat all soldiers alike, DISCriminating ears pick one DISC', parts: [{ cue: 'GENERALs', means: 'Generalization: similar signals work, too' }, { cue: 'DISC', means: 'Discrimination: only the exact one' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7C.2-2a', prompt: 'Your phone’s tone makes you reach for it. In a café a stranger’s phone has a SIMILAR tone, and your hand twitches. What’s this?', options: ['Generalization', 'Discrimination', 'Spontaneous recovery', 'Extinction'], answer: 0, why: ['A similar signal is enough.', 'Then you’d only respond to your own.', 'No break after extinction.', 'You do respond.'] } },
      ],
    },
    {
      id: '7C.2-3',
      title: 'Four boxes',
      emoji: '🎁',
      blurb: 'Operant conditioning: reinforcement, punishment, escape and avoidance.',
      covers: [4, 6, 8, 9],
      slides: [
        { kind: 'story', title: 'The beeping belt', emoji: '🚗', text: ['The car goes **beep beep beep**. You buckle up. **Silence.** Ahhh.', 'Nobody gave you a reward. And yet the car has trained you. By **taking something away**.'] },
        { kind: 'teach', title: 'Consequences decide', text: ['**Operant:** you **do** something, and what follows decides whether you do it again. (Edward Thorndike’s **law of effect**, then B. F. **Skinner**.)', '**1. question: does the behavior go up or down?** Up: reinforcement. Down: punishment.', '**2. question: was something added or taken away?** Added: positive. Taken away: negative.', 'Positive and negative are **plus and minus**, not good and bad.'], remember: 'First up or down, then plus or minus.' },
        { kind: 'explore', title: 'Which box?', text: 'Six cases, two questions each.', visual: () => h(BoxLab) },
        { kind: 'teach', title: 'Kinds of reinforcers', text: ['**Primary:** meets a need, inborn. Food, water, warmth, sleep.', '**Secondary (conditional):** learned value. Money, marks, praise, tokens.', '**Escape:** ends something bad that has **already begun** (umbrella up in the rain).', '**Avoidance:** **prevents** it (umbrella along when it’s cloudy). Both are **negative reinforcement**.', '**Punishment** works fast, but only shows what NOT to do, and can teach fear.'], remember: 'Escape: it’s raining. Avoid: it might rain.' },
        { kind: 'match', title: 'Up or down, plus or minus', intro: 'Pair them.', pairs: [['Positive reinforcement', 'plus, up'], ['Negative reinforcement', 'minus, up'], ['Positive punishment', 'plus, down'], ['Negative punishment', 'minus, down']] },
        { kind: 'mnemonic', title: 'Two words', phrase: 'ReinFORCE makes it stronger. PUNish PUTs it down.', parts: [{ cue: 'FORCE', means: 'Reinforcement: behavior up' }, { cue: 'PUTs it down', means: 'Punishment: behavior down' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7C.2-3a', prompt: 'A teacher drops homework for the class because everyone was on time. More are on time from now on. What’s this?', options: ['Negative reinforcement', 'Positive reinforcement', 'Negative punishment', 'Positive punishment'], answer: 0, why: ['Something unwanted taken away, behavior up.', 'Nothing was added.', 'The behavior goes up.', 'The behavior goes up.'] } },
      ],
    },
    {
      id: '7C.2-4',
      title: 'How often is the reward?',
      emoji: '🎰',
      blurb: 'Shaping, extinction, and four schedules.',
      covers: [5, 7],
      slides: [
        { kind: 'story', title: 'One more game', emoji: '🎰', text: ['The coffee machine takes your coin and gives nothing. You try **once** more, then you leave.', 'The slot machine takes your coin and gives nothing. You put in **the next one**. And the next one. Same coin, same nothing. **Why?**'] },
        { kind: 'animate', title: 'Shaping', visual: ShapeSteps, steps: ['No cat does that by itself. So you can’t wait for it.', 'Reward the first small step.', 'Then only the next one.', 'And the next one.', 'At the end only the goal counts. That’s **shaping** (successive approximations).'] },
        { kind: 'teach', title: 'Four schedules', text: ['**Continuous:** every time. Learned quickly, extinguished quickly.', '**Partial:** learned more slowly, but it **lasts**.', '**Ratio** counts **responses**, **interval** counts **time**.', '**Fixed** is predictable, **variable** isn’t.', 'In **extinction** there’s often a burst first: more, louder, angrier. Then it fades.'], remember: 'Ratio: how many. Interval: how long.' },
        { kind: 'explore', title: 'Four curves', text: 'The chosen one is solid.', visual: () => h(PlanLab) },
        { kind: 'match', title: 'From daily life', intro: 'Pair them.', pairs: [['Every tenth car wash is free', 'Fixed ratio'], ['Fishing rod: how many casts until a bite?', 'Variable ratio'], ['Oven: ready after 30 minutes', 'Fixed interval'], ['Refreshing the page for exam results', 'Variable interval']] },
        { kind: 'mnemonic', title: 'The strongest', phrase: 'VR: Very Resistant', parts: [{ cue: 'VR', means: 'Variable ratio' }, { cue: 'Very Resistant', means: 'High, steady rate, hardest to extinguish' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7C.2-4a', prompt: 'A weekly test is always on Friday. People study mainly on Thursday. Which schedule is that like?', options: ['Fixed interval', 'Variable interval', 'Fixed ratio', 'Variable ratio'], answer: 0, why: ['More and more just before the time.', 'With surprise tests they’d study a little every day.', 'It’s time that counts, not the number of pages.', 'No.'] } },
      ],
    },
    {
      id: '7C.2-5',
      title: 'Not just levers',
      emoji: '🧠',
      blurb: 'Thinking and biology set the limits.',
      covers: [10, 11],
      slides: [
        { kind: 'story', title: 'The raccoon and the piggy bank', emoji: '🦝', text: ['A raccoon was supposed to put coins into a piggy bank, for food. At first it did. Then it began to **rub** the coins together, for minutes, as if it were washing a crayfish.', 'No lever in the world beats millions of years of raccoon.'] },
        { kind: 'explore', title: 'Learned without a reward?', text: 'Food appears on day 11. Look at day 12.', visual: () => h(MazeLab) },
        { kind: 'teach', title: 'The head plays along', text: ['**Latent learning:** learned, but shown only when it pays. **Cognitive map** (Tolman).', '**Insight:** the sudden “aha!”, without trying step by step. Köhler’s chimpanzees stacked boxes to reach a banana.', '**Expectation:** what matters is how well the signal **predicts** the consequence, not just how often they coincide.', '**Learned helplessness:** dogs that could NOT stop mild shocks later didn’t even try to escape. Dogs with a button that stopped them did. Whoever has no influence for long gives up (**8A.1**, **6C.2**).'], remember: 'Learning and showing are two things.' },
        { kind: 'teach', title: 'The body has preferences', text: ['**Preparedness:** some links are easy because they helped ancestors. Fear of snakes is learned faster than fear of sockets.', '**Taste aversion:** often **one** time is enough, even with **hours** in between.', '**Instinctive drift:** trained behavior slides back to inborn behavior.', '**In the brain:** the amygdala for learned fear, the cerebellum for the eyeblink reflex, **dopamine** for “better than expected”.'], remember: 'You can train a lot. But not against nature.' },
        { kind: 'mnemonic', title: 'Three limits', phrase: 'Map, Taste, Drift: the brain MAPS, the stomach TASTES, the instinct DRIFTS', parts: [{ cue: 'MAPS', means: 'Latent learning: cognitive map' }, { cue: 'TASTES', means: 'Taste aversion: one trial, long delay' }, { cue: 'DRIFTS', means: 'Instinctive drift: back to nature' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7C.2-5a', prompt: 'You ride in the passenger seat for months. When the driver is ill, you find the way at once. What’s this?', options: ['Latent learning', 'Shaping', 'Instinctive drift', 'Negative reinforcement'], answer: 0, why: ['Learned without a reward, shown when needed.', 'Nobody rewarded steps.', 'No inborn route.', 'Nothing unpleasant was removed.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Linking', sources: [], note: 'Associative learning.' },
    { id: 1, parent: 0, label: 'Classical', sources: [], note: 'Signal and event. Automatic responses.' },
    { id: 2, parent: 1, label: 'Stages', sources: [], note: 'Learned, faded, back again.' },
    { id: 3, parent: 0, label: 'Operant', sources: [], note: 'Act and consequence. Four boxes.' },
    { id: 4, parent: 3, label: 'Schedules', sources: [], note: 'Ratio counts, interval waits.' },
    { id: 5, parent: 0, label: 'Limits', sources: [], note: 'Map, taste, drift.' },
  ],
  connections: [
    { code: '7C.1', label: 'Habituation', why: 'Learning without a link.' },
    { code: '7A.3', label: 'Psychological disorders', why: 'Phobias, addiction, exposure therapy.' },
    { code: '6B.4', label: 'Memory', why: 'Memory without words.' },
    { code: '7B.4', label: 'Socialization', why: 'Praise and blame in everyday life.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 7C.', 'Written with a point list from your UWorld Behavioral pages, class guide on learning, Khan notes and learning answers. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Taste aversion, instinctive drift, preparedness, Little Albert, Tolman’s maze, Köhler’s chimpanzees, brain areas, extinction bursts and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
