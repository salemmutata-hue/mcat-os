import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ArousalLab, DrawTable, DriveSteps, ExpectLab, HungerLab, MaslowLab, OpponentLab, RewardSteps, ThirstLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 7A.4 Motivation: three lessons, in teaching order. */
export const motivation: LearnSubtopic = {
  code: '7A.4',
  hook: 'Why do you get up in the morning? Something pushes, something pulls, and sometimes both.',
  passages: [
    {
      id: 'draw',
      title: 'Prizes for pictures',
      text: ['Children who like to draw are assigned at random to three groups. The first is promised a prize for drawing, and gets it. The second draws and gets the same prize as a surprise. The third gets nothing.', 'Two weeks later there are no more prizes. Hidden observers count how many minutes the children draw on their own during free play (Table 1).'],
      figure: () => h(DrawTable),
    },
  ],
  lessons: [
    {
      id: '7A.4-1',
      title: 'What pushes you',
      emoji: '🏃',
      blurb: 'Instincts, drives, needs and the right amount of tension.',
      covers: [0, 1, 2, 3, 4, 6],
      slides: [
        { kind: 'story', title: 'Three in the morning', emoji: '🌃', text: ['You stand in front of the fridge. You aren’t hungry. You aren’t thirsty. **What are you doing here?**', 'A biologist says: an old program. Another: your body lacks something. A third: you’re bored and need a kick. A fourth: there’s cake.', 'All four are theories of **motivation**: what gets behavior started, steers it and keeps it going.'] },
        { kind: 'teach', title: 'Four things that move you', text: ['• **Instinct:** inborn, fixed, the same in all of a species. Spiders spin webs without lessons. In people it explains little.', '• **Need:** something is missing (water, or company).', '• **Drive:** the unpleasant **tension** that comes from it (thirst).', '• **Arousal:** how awake and tense you are.', '**Primary drives** are biological: hunger, thirst, warmth. **Secondary drives** are learned: money, praise, good grades.'], remember: 'Need: what is missing. Drive: how it feels.' },
        { kind: 'animate', title: 'Drive reduction', visual: DriveSteps, steps: ['The body is in **balance** (homeostasis).', 'You sweat. Water is missing: a **need**.', 'The hypothalamus notices: **drive**. Thirst!', 'You **act**.', 'Back in balance, the drive goes: **negative feedback**. The relief teaches you to do it again.'] },
        { kind: 'explore', title: 'Turn on the thirst', text: 'Let hours pass, then drink.', visual: () => h(ThirstLab) },
        { kind: 'check', question: { id: '7A.4-1a', prompt: 'What does drive reduction theory explain BADLY?', options: ['Riding a roller coaster', 'Drinking when thirsty', 'Putting on a jacket in the cold', 'Going to bed tired'], answer: 0, why: ['It raises tension. Nothing is brought back into balance.', 'A perfect case.', 'A perfect case.', 'A perfect case.'] } },
        { kind: 'explore', title: 'Not too much, not too little', text: 'Choose a task and find the best arousal.', visual: () => h(ArousalLab) },
        { kind: 'teach', title: 'Arousal theory', text: ['Everyone looks for their **best level**, not the highest. Bored? We look for a kick. Overwhelmed? We look for quiet.', '**Yerkes-Dodson:** performance is an **upside-down U**. For **hard** tasks the peak is further **left** (calmer), for **easy** ones further right.', 'So for an exam: a little tingling is good. It is fuel.'], remember: 'Easy likes loud, hard likes quiet.' },
        { kind: 'mnemonic', title: 'What pushes?', phrase: 'I DANced: Instinct, Drive, Arousal, Need', parts: [{ cue: 'I', means: 'Instinct: inborn' }, { cue: 'D', means: 'Drive: tension' }, { cue: 'A', means: 'Arousal: find the middle' }, { cue: 'N', means: 'Need: something is missing' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7A.4-1b', prompt: 'A pro easily makes free throws in training, but misses with 20,000 fans watching. Which idea explains it?', options: ['Arousal has passed the best point', 'The need was missing', 'It is an instinct', 'The drive was reduced'], answer: 0, why: ['Down the right side of the curve.', 'They wanted to score.', 'Throwing is learned.', 'It was raised.'] } },
      ],
    },
    {
      id: '7A.4-2',
      title: 'What pulls you',
      emoji: '🧲',
      blurb: 'Incentives, Maslow, expectancy and the freedom to choose.',
      covers: [5, 7, 8],
      slides: [
        { kind: 'story', title: 'Full, but dessert comes', emoji: '🍨', text: ['“I can’t eat another bite.” Then the waiter comes with chocolate mousse. And suddenly there’s room.', 'No need, no drive. The mousse **pulls**. Theories of push need a partner: theories of **pull**.'] },
        { kind: 'teach', title: 'Incentive theory', text: ['We act because something **outside** attracts us or threatens us: reward, money, praise, punishment.', '• **Extrinsic:** for the reward from outside.', '• **Intrinsic:** because the thing itself is fun or matters.', '**Overjustification:** pay someone for what they love, and the inner joy can shrink. “I do it for the money” replaces “I do it because I like it.” An **unexpected** reward or honest praise does little harm.'], remember: 'Drive pushes from inside, incentive pulls from outside.' },
        { kind: 'explore', title: 'Maslow’s pyramid', text: 'Tap from bottom to top.', visual: () => h(MaslowLab) },
        { kind: 'check', question: { id: '7A.4-2a', prompt: 'A family has just lost its home. What will probably matter most to them, says Maslow?', options: ['Safety', 'Esteem', 'Self-actualization', 'A new hobby'], answer: 0, why: ['A roof first.', 'Later.', 'Last.', 'Later.'] } },
        { kind: 'explore', title: 'Expectancy theory', text: 'Three beliefs. What happens if one is zero?', visual: () => h(ExpectLab) },
        { kind: 'teach', title: 'Two more need-based theories', text: ['**Self-determination** (Deci and Ryan): people thrive with three things:', '• **autonomy:** I choose', '• **competence:** I can do it', '• **relatedness:** I belong', 'If they are met, intrinsic motivation grows.', '**McClelland:** people differ in what they need most: **achievement, affiliation or power**.', '**Cognitive theories** (such as expectancy theory) say: what counts is what I **think** will come of it.'], remember: 'ARC: Autonomy, Relatedness, Competence.' },
        { kind: 'match', title: 'Which theory speaks?', intro: 'Match sentence and theory.', pairs: [['“I’m thirsty, so I drink.”', 'Drive reduction'], ['“For the bonus I’ll work Saturday.”', 'Incentive'], ['“I need a thrill.”', 'Arousal'], ['“I can’t do it anyway.”', 'Expectancy']] },
        { kind: 'mnemonic', title: 'The pyramid', phrase: 'People Sleep Longer Every Sunday', parts: [{ cue: 'People', means: 'Physiological' }, { cue: 'Sleep', means: 'Safety' }, { cue: 'Longer', means: 'Love, belonging' }, { cue: 'Every', means: 'Esteem' }, { cue: 'Sunday', means: 'Self-actualization' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7A.4-2b', prompt: 'Which offer strengthens INTRINSIC motivation most, says self-determination theory?', options: ['“Choose which project you’d like to try.”', '“Ten dollars per page.”', '“If you don’t do it, there’s trouble.”', '“I’ll do it for you.”'], answer: 0, why: ['It gives autonomy.', 'Extrinsic.', 'Extrinsic, a threat.', 'It takes away competence.'] } },
      ],
    },
    {
      id: '7A.4-3',
      title: 'Hunger, desire, addiction',
      emoji: '🍔',
      blurb: 'Where body and society pull together.',
      covers: [9],
      slides: [
        { kind: 'story', title: 'Popcorn at the movies', emoji: '🍿', text: ['You take the big bucket, because it costs only a dollar more. The film ends, the bucket is empty, and you weren’t even hungry when you came in.', 'Studies show it again and again: with **bigger portions** people eat more, and most don’t notice. So was it hunger? No: the **bucket**. Whenever we eat, love or crave, the body is never alone in deciding.'] },
        { kind: 'explore', title: 'Hunger signals', text: 'Three moments, three hormones. Who shouts, and when?', visual: () => h(HungerLab) },
        { kind: 'teach', title: 'The hypothalamus decides', text: ['• **Lateral** area: “**eat**”. Damage: hardly any appetite.', '• **Ventromedial** area: “**enough**”. Damage: endless eating.', '**Ghrelin** (stomach) raises appetite. **Leptin** (fat cells), **insulin**, **CCK** and **PYY** lower it.', '**Society joins in:** mealtimes, size of plates, company, advertising, ideals of beauty, what counts as food at all.'], remember: 'Lateral hungry: “Let’s eat”. Ventromedial: “Very much enough”.' },
        { kind: 'check', question: { id: '7A.4-3a', prompt: 'Some people are born unable to make leptin. What do you expect?', options: ['Constant hunger and severe overweight', 'No appetite', 'Constant thirst', 'Nothing'], answer: 0, why: ['The brain believes that there are no reserves. Injected leptin helps them.', 'It would be so with too much signal.', 'That isn’t leptin’s job.', 'The signal is important.'] } },
        { kind: 'teach', title: 'Sexual motivation', text: ['**Body:** **testosterone** raises desire in men and women, **estrogen** plays a part too. Smell, sight and touch set it off.', '**Mind:** memories, thoughts, mood, stress.', '**Society:** culture, religion, what is allowed and expected. Age and experience.', 'As with hunger: hormones make it **possible**, much else decides **whether** and **how**.'], remember: 'Hormones, head and home.' },
        { kind: 'animate', title: 'The reward path', visual: RewardSteps, steps: ['From the **VTA** (midbrain) an axon leads to the **nucleus accumbens**.', 'Food, music, a hug: **dopamine**. “Do that again!”', 'Drugs release far **more** or stop its removal.', 'The brain defends itself: fewer receptors. Now more is needed for the same effect (**tolerance**), and everyday joys seem pale.'] },
        { kind: 'explore', title: 'Why the high gets smaller', text: 'The opponent process: every high calls up a low. Repeat it.', visual: () => h(OpponentLab) },
        { kind: 'teach', title: 'Addiction', text: ['**Tolerance:** more needed for the same.', '**Withdrawal:** without it the opposite feeling. Opioids calm, so withdrawal agitates.', '**Physical dependence** isn’t the same as **addiction**: to that belongs going on **despite harm**, and craving.', '**Triggers** (the bar, the friend, the lighter) are learned signals and lead to relapse.', '**Society:** stress, poverty, friends, access. Addiction is an **illness**, not a weakness, and treatment helps (in the US: 1-800-662-4357, free, day and night).'], remember: 'First for the high, later against the low.' },
        { kind: 'mnemonic', title: 'Hunger hormones', phrase: 'GHrelin GRowls, LEPtin says LEave the Plate', parts: [{ cue: 'Growls', means: 'Ghrelin: stomach, hungry' }, { cue: 'Leave the plate', means: 'Leptin: fat cells, full' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7A.4-3b', prompt: 'Someone sober for years walks past their old bar and suddenly craves a drink. What works here?', options: ['A learned trigger', 'Tolerance', 'Acute withdrawal', 'Ghrelin'], answer: 0, why: ['The place was paired with the drug.', 'It has long faded.', 'It ends after days to weeks.', 'It is about food.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Motivation', sources: [], note: 'What starts and steers behavior.' },
    { id: 1, parent: 0, label: 'Push', sources: [], note: 'Instinct, need, drive.' },
    { id: 2, parent: 1, label: 'Drive reduction', sources: [], note: 'Back into balance.' },
    { id: 3, parent: 0, label: 'Arousal', sources: [], note: 'Best in the middle.' },
    { id: 4, parent: 0, label: 'Pull', sources: [], note: 'Incentives. Intrinsic, extrinsic.' },
    { id: 5, parent: 0, label: 'Needs', sources: [], note: 'Maslow. Autonomy, competence, relatedness.' },
    { id: 6, parent: 0, label: 'Expectancy', sources: [], note: 'Three beliefs, multiplied.' },
    { id: 7, parent: 0, label: 'Body and society', sources: [], note: 'Hunger, sex, addiction.' },
  ],
  connections: [
    { code: '7A.1', label: 'Biological bases of behavior', why: 'Hypothalamus and dopamine.' },
    { code: '5D.5', label: 'Lipids', why: 'Fat cells, where leptin comes from.' },
    { code: '7C.2', label: 'Associative learning', why: 'Triggers, reinforcement.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 7A.', 'Scope and key rules follow a point list made from your books: your Khan Academy psychology notes, McGraw-Hill 500 Behavioral Sciences, UWorld Behavioral Sciences (hormones), your motivation question set and the MCAT Review Sheets. The finished lessons have not been compared with the books line by line yet.', 'Yerkes-Dodson for hard tasks, overjustification, the lateral hypothalamus, CCK and PYY, McClelland, inborn lack of leptin, the effect of portion size, the helpline number and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except where noted) and questions are original, written for MCAT OS. The passage data and the schematic curves are made up for practice.'],
}
