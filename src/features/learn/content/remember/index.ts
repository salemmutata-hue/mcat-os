import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ChunkLab, DuelLab, FetchLab, ListLab, LossLab, LtpSteps, NetLab, PersonLoop, RoomTable, SpaceLab, StoreSteps, TypeLab, VerbLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 6B.4 Memory: seven lessons, in teaching order. */
export const remember: LearnSubtopic = {
  code: '6B.4',
  hook: 'Your memory isn’t a video. It’s a cook who makes the dish anew each time.',
  passages: [
    {
      id: 'room',
      title: 'The smell of coffee',
      text: ['Eighty students learn 30 words, half of them in a room that smells of coffee, half in one without a smell. The next day half of each group writes the words down under the same condition, the other half under the opposite one (Table 1).'],
      figure: () => h(RoomTable),
    },
  ],
  lessons: [
    {
      id: '6B.4-1',
      title: 'Three stores',
      emoji: '🗄️',
      blurb: 'From the first impression to long-term memory.',
      covers: [0, 1, 3, 4],
      slides: [
        { kind: 'story', title: 'The code on the phone', emoji: '📱', text: ['“Your code is 482 915.” You murmur it, switch apps, type it in. Ten seconds later it’s **gone**.', 'But you can still sing the song from kindergarten. Why does one stay and the other not?'] },
        { kind: 'animate', title: 'The way in', visual: StoreSteps, steps: ['**Sensory memory:** everything, for a blink. Eye (**iconic**) half a second, ear (**echoic**) 3 to 4 seconds.', '**Attention** chooses.', '**Working memory:** 7 plus or minus 2 things, for seconds.', '**Rehearsing** holds them there. Without it they fall off.', '**Encoding** with meaning brings them into **long-term memory**: no known limit.'] },
        { kind: 'explore', title: 'Inside working memory', text: 'Baddeley’s model has four parts.', visual: () => h(PersonLoop) },
        { kind: 'explore', title: 'Which kind of memory?', text: 'Four from your shelf.', visual: () => h(TypeLab) },
        { kind: 'teach', title: 'Long-term memory, sorted', text: ['**Explicit** (you can tell it): **episodic** = events, **semantic** = facts. Needs the **hippocampus**.', '**Implicit** (it shows in what you do): **procedural** = skills, **priming**, conditioning. Needs **basal ganglia** and **cerebellum**.', '**Encoding** can be **automatic** (what you ate) or **effortful** (vocabulary).'], remember: 'EXplicit: EXplain it. IMplicit: IN the body.' },
        { kind: 'mnemonic', title: 'Two explicit ones', phrase: 'Episodic = an Episode of your life. Semantic = like a Seminar.', parts: [{ cue: 'Episode', means: 'Event with time and place' }, { cue: 'Seminar', means: 'Facts and meanings' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6B.4-1a', prompt: 'You weren’t listening, but when asked “What did I just say?” you can still repeat the last words. Which store helps?', options: ['Echoic memory', 'Semantic memory', 'Procedural memory', 'Iconic memory'], answer: 0, why: ['The ear’s echo lasts 3 to 4 seconds.', 'That’s facts.', 'That’s skills.', 'That’s for the eye.'] } },
      ],
    },
    {
      id: '6B.4-2',
      title: 'How it sticks',
      emoji: '🧲',
      blurb: 'Encoding aids that really work.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'The pizza order', emoji: '🍕', text: ['A waiter takes eleven orders without a notepad. No supermemory: they put every dish in the **face** of a guest. The man with the beard gets the mushrooms.', 'The trick isn’t to repeat more, but to **hook** more.'] },
        { kind: 'explore', title: 'Pack it', text: 'Try 12 letters, then 4 chunks.', visual: () => h(ChunkLab) },
        { kind: 'explore', title: 'Your own list', text: 'Take part, then look at the curve.', visual: () => h(ListLab) },
        { kind: 'explore', title: 'Same effort, spread out', text: 'Three reviews: when?', visual: () => h(SpaceLab) },
        { kind: 'teach', title: 'Weak to strong', text: ['**Shallow:** how does the word look? **Deep:** what does it mean? Deep wins (levels of processing).', '**Self-reference:** what does it have to do with **me**?', '**Method of loci:** put things along your way to school. **Pegwords:** one is a bun, two is a shoe. **Dual coding:** word **and** picture.', '**Spacing** and **testing yourself** beat rereading. **Teaching** someone helps, too.'], remember: 'Meaning, picture, spacing, testing.' },
        { kind: 'mnemonic', title: 'Four boosters', phrase: 'Smart Students Teach Peers', parts: [{ cue: 'Smart', means: 'Spacing' }, { cue: 'Students', means: 'Self-reference' }, { cue: 'Teach', means: 'Testing yourself and teaching' }, { cue: 'Peers', means: 'Pictures and places (loci)' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6B.4-2a', prompt: 'You remember the first and last groceries on a list best, not the middle. The first ones, because', options: ['you’ve rehearsed them most and they’re already in long-term memory', 'they’re still in echoic memory', 'they’re the most important', 'they were interfered with'], answer: 0, why: ['Primacy. The last ones are still on the counter: recency.', 'That lasts a few seconds.', 'Order is what counts.', 'Then they’d be worse.'] } },
      ],
    },
    {
      id: '6B.4-3',
      title: 'Getting it back',
      emoji: '🎣',
      blurb: 'Networks, cues, mood and place.',
      covers: [5, 6, 7, 8, 9, 10],
      slides: [
        { kind: 'story', title: 'Back to the kitchen', emoji: '🚪', text: ['You go into the bedroom and don’t know why anymore. You go **back** to the kitchen, see the empty light socket, and: “A light bulb!”', 'The memory wasn’t gone. It was missing its **hook**.'] },
        { kind: 'explore', title: 'The web', text: 'Tap a word. Who lights up with it?', visual: () => h(NetLab) },
        { kind: 'teach', title: 'Semantic networks', text: ['Terms are knots, connections are threads. **Spreading activation:** one lights up the next.', 'The first idea was a strict **hierarchy** (animal, bird, canary). But “a pig is an animal” is confirmed **faster** than “a pig is a mammal”. So use and closeness count, not just order.'], remember: 'More threads, more ways back.' },
        { kind: 'explore', title: 'Four ways of fetching', text: 'From hardest to easiest.', visual: () => h(FetchLab) },
        { kind: 'teach', title: 'Cues', text: ['**Context-dependent:** same **place**. Divers who learned under water remembered better under water.', '**State-dependent:** same **state inside**: mood, caffeine.', '**Emotion** strengthens storing (amygdala). A **flashbulb memory** feels razor-sharp, but it changes, too.', 'Aids: go back to the scene in your mind, go through the alphabet, use your own cues from learning.'], remember: 'Context: around you. State: inside you.' },
        { kind: 'check', question: { id: '6B.4-3a', prompt: 'The exam is in a strange hall. What helps the most?', options: ['Learning in several different places beforehand', 'Always learning in the same bed', 'Learning only in the evening', 'Rereading instead of testing yourself'], answer: 0, why: ['Then the memory doesn’t hang on ONE place.', 'Then it hangs on the bed.', 'Not the point.', 'Testing helps more.'] } },
      ],
    },
    {
      id: '6B.4-4',
      title: 'Why we forget',
      emoji: '🕳️',
      blurb: 'Decay and interference.',
      covers: [11, 14, 15],
      slides: [
        { kind: 'story', title: 'The new password', emoji: '🔑', text: ['Monday: “Your password has expired.” All week your fingers type the **old** one. Four weeks later they need the old one for an old laptop, and only the **new** one comes.', 'Same two passwords. Two opposite kinds of forgetting.'] },
        { kind: 'explore', title: 'Who disturbs whom?', text: 'Old or new?', visual: () => h(DuelLab) },
        { kind: 'mnemonic', title: 'Never mix them up', phrase: 'PRO is OLD news, RETRO is NEW in fashion', parts: [{ cue: 'PRO is OLD', means: 'Proactive: the Old one disturbs' }, { cue: 'RETRO is NEW', means: 'Retroactive: the New one disturbs' }], note: HOOK_NOTE },
        { kind: 'teach', title: 'Three reasons', text: ['**Never encoded:** which way does the head on a penny face? You’ve seen it a thousand times, never noticed it.', '**Decay:** unused traces fade, fast at first, then slowly (**Ebbinghaus**).', '**Interference:** similar things get in each other’s way. That’s why you shouldn’t learn two similar chapters right after each other.', '**Savings:** 20 rounds, later 12. (20 − 12) ÷ 20 = **40%** saved. So something was left.'], remember: 'Not in, faded, or blocked.' },
        { kind: 'check', question: { id: '6B.4-4a', prompt: 'You learn French, then Spanish. Now French words won’t come. This is', options: ['retroactive interference', 'proactive interference', 'retrograde amnesia', 'priming'], answer: 0, why: ['The new disturbs the old.', 'Then Spanish would be the problem.', 'No injury.', 'That would help.'] } },
      ],
    },
    {
      id: '6B.4-5',
      title: 'Memories are built',
      emoji: '🧱',
      blurb: 'False memories and mixed-up sources.',
      covers: [16],
      slides: [
        { kind: 'story', title: 'The hot air balloon', emoji: '🎈', text: ['Researchers showed adults a childhood photo: them in a hot air balloon. The photo was **fake**. After a few talks, about half “remembered” the ride.', 'They weren’t lying. Their brains had **built** something.'] },
        { kind: 'explore', title: 'One word', text: 'Change only the verb.', visual: () => h(VerbLab) },
        { kind: 'teach', title: 'Built, not played back', text: ['Each time you fetch it, a memory is **put together** anew, with guesses from **schemas**, and saved again.', '**Misinformation effect:** what you hear afterward gets built in.', '**Source monitoring error:** you know **what**, but not from **where**. Dream? Film? Friend?', 'So: being sure isn’t proof. Many wrongful convictions rested on honest witnesses.'], remember: 'Sure isn’t the same as right.' },
        { kind: 'match', title: 'What happened here?', intro: 'Pair them.', pairs: [['A leading question changes the picture', 'Misinformation effect'], ['A friend’s story becomes your own', 'Source monitoring error'], ['You remember books in an office that had none', 'A schema filled the gap'], ['“I know exactly where I was that day”', 'Flashbulb memory']] },
        { kind: 'check', question: { id: '6B.4-5a', prompt: 'How should a police officer ask?', options: ['“What did you see?”', '“How fast was the red car speeding?”', '“Did you see the knife, too?”', '“The other witness says he limped, right?”'], answer: 0, why: ['Open, without building anything in.', '“Speeding” suggests it.', '“The knife” suggests there was one.', 'Now it’s in their head.'] } },
      ],
    },
    {
      id: '6B.4-6',
      title: 'When memory fails',
      emoji: '🧓',
      blurb: 'Aging, amnesia and dementia.',
      covers: [12, 13],
      slides: [
        { kind: 'story', title: 'Good morning, for the first time', emoji: '👋', text: ['To treat his epilepsy, a young man had both hippocampi removed in 1953. From then on, for over fifty years, he greeted his doctor **as a stranger**.', 'He was polite, clever, and could tell of his childhood. Only **new** things no longer stuck.'] },
        { kind: 'explore', title: 'What’s missing?', text: 'Three timelines.', visual: () => h(LossLab) },
        { kind: 'teach', title: 'Normal or ill?', text: ['**Normal aging:** names take longer, free recall and memory for sources decline. Recognition, facts and skills hold.', '**Alzheimer’s:** first **recent** things, then ever further back. **Plaques** (amyloid, outside the cells) and **tangles** (tau, inside). Acetylcholine falls.', '**Korsakoff:** lack of **thiamine**, confabulation. Treated early, some of it can be stopped.', '**Vascular dementia:** in steps, after small strokes.'], remember: 'Forgetting where the keys are: normal. Forgetting what keys are for: see a doctor.' },
        { kind: 'mnemonic', title: 'Two directions', phrase: 'REtro = REwind is broken. ANtero = A New thing won’t stick.', parts: [{ cue: 'REwind', means: 'Retrograde: past lost' }, { cue: 'A New', means: 'Anterograde: nothing new' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6B.4-6a', prompt: 'A patient without hippocampi gets better every day at tracing in a mirror, but swears they’ve never done it. What does it show?', options: ['Procedural and episodic memory are separate', 'They’re lying', 'The hippocampus stores movements', 'Working memory is missing'], answer: 0, why: ['The hand learns, the memory of learning is missing.', 'No.', 'Then the hand wouldn’t improve.', 'They follow the instructions.'] } },
      ],
    },
    {
      id: '6B.4-7',
      title: 'What changes in the brain',
      emoji: '🔌',
      blurb: 'LTP and plasticity.',
      covers: [17, 18],
      slides: [
        { kind: 'story', title: 'The path across the lawn', emoji: '🌿', text: ['The first person across the lawn leaves no trace. After a hundred there’s a **path**, and now everybody takes it.', 'Your synapses work the same way. Use widens them.'] },
        { kind: 'animate', title: 'Long-term potentiation', visual: LtpSteps, steps: ['Glutamate opens a few **AMPA** receptors. Na⁺ comes in, a small answer.', 'Rapid repetition: the receiver is **strongly** depolarized.', 'Only then does **Mg²⁺** leave the **NMDA** receptor. **Ca²⁺** flows in.', 'Ca²⁺ has more **AMPA** receptors brought to the membrane.', 'The same signal now gives a **bigger** answer.'] },
        { kind: 'teach', title: 'Why NMDA is clever', text: ['It opens only if **two** things come together: glutamate from the sender **and** a depolarized receiver.', '“**Fire together, wire together**” (Hebb).', 'Within hours: more receptors. Over days: **new proteins**, new spines, new synapses. Sleep helps (**6B.3**).', '**LTD** is the opposite: rarely used synapses get weaker.'], remember: 'NMDA: a door with two locks.' },
        { kind: 'teach', title: 'Neural plasticity', text: ['The brain rebuilds itself **all your life**, most strongly in childhood.', 'After a stroke, neighboring areas can take over tasks. That’s why practice matters **early**.', 'In blind people, the visual cortex helps with reading Braille.', '**Pruning:** unused synapses are cleared away, especially in childhood and the teens.'], remember: 'Use it or lose it.' },
        { kind: 'mnemonic', title: 'The order', phrase: 'Greedy Mice Can Always eat More', parts: [{ cue: 'Greedy', means: 'Glutamate arrives' }, { cue: 'Mice', means: 'Mg²⁺ leaves' }, { cue: 'Can', means: 'Ca²⁺ enters' }, { cue: 'Always eat More', means: 'AMPA: more of them' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6B.4-7a', prompt: 'Why does a single weak signal not trigger LTP?', options: ['The depolarization isn’t enough to drive Mg²⁺ out of the NMDA receptor', 'There’s no glutamate', 'AMPA receptors are closed for good', 'Ca²⁺ flows out'], answer: 0, why: ['One of the two locks stays shut.', 'There’s a little.', 'They open briefly.', 'It wants in.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Memory', sources: [], note: 'Encode, store, fetch.' },
    { id: 1, parent: 0, label: 'Stores', sources: [], note: 'Sensory, working, long-term.' },
    { id: 2, parent: 1, label: 'Explicit, implicit', sources: [], note: 'Tell it, or do it.' },
    { id: 3, parent: 0, label: 'Encoding aids', sources: [], note: 'Meaning, chunks, spacing, testing.' },
    { id: 4, parent: 0, label: 'Retrieval', sources: [], note: 'Networks and cues.' },
    { id: 5, parent: 0, label: 'Forgetting', sources: [], note: 'Decay, interference, amnesia.' },
    { id: 6, parent: 4, label: 'False memories', sources: [], note: 'Built anew each time.' },
    { id: 7, parent: 0, label: 'LTP', sources: [], note: 'NMDA, calcium, more AMPA.' },
  ],
  connections: [
    { code: '3A.2', label: 'Nerve cell', why: 'Synapses and glutamate.' },
    { code: '7A.3', label: 'Disorders', why: 'Alzheimer’s and other dementias.' },
    { code: '7C.2', label: 'Associative learning', why: 'Conditioning is implicit memory.' },
    { code: '6B.3', label: 'Sleep', why: 'What’s learned is filed at night.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 6B.', 'Written with a point list from your Khan notes, your McGraw-Hill question book and your learning and memory question set, all in your Google Drive. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The savings formula, the pause that removes recency, levels of processing, the balloon photo study, the numbers from Loftus and Palmer, the patient H.M., the NMDA details, pruning and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
