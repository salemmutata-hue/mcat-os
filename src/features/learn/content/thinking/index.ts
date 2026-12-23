import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AgeLab, AlgoLab, BellLab, CandleSteps, ConjLab, FieldLab, FlowSteps, FrameLab, PourLab, PuzzleTable, StageLab, TrapLab, ZoneLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 6B.2 Cognition: seven lessons, in teaching order. */
export const thinking: LearnSubtopic = {
  code: '6B.2',
  hook: 'Your brain takes shortcuts all day. Mostly they’re right. This is about the rest.',
  passages: [
    {
      id: 'puzzle',
      title: 'A puzzle with hints',
      text: ['A team gives children of three ages the same puzzle. Half of each age group works alone, the other half gets small hints from an adult who never solves a step for them (Table 1).'],
      figure: () => h(PuzzleTable),
    },
  ],
  lessons: [
    {
      id: '6B.2-1',
      title: 'The mind as a workshop',
      emoji: '🏭',
      blurb: 'The information-processing model.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The order', emoji: '🧑‍🍳', text: ['A slip comes into the kitchen. Someone **reads** it, puts it on the **counter**, gets the recipe from the **shelf**, and sends out a plate.', 'In the 1950s, when computers were new, psychologists said: that’s how thinking works, too.'] },
        { kind: 'animate', title: 'From the slip to the plate', visual: FlowSteps, steps: ['**Input:** the senses take in far more than you can use.', '**Attention** lets a little of it on.', '**Working memory** is the counter: small, and everything happens there.', '**Long-term memory** is the shelf. Things are filed there and fetched back.', '**Output:** a word, a movement, a decision.'] },
        { kind: 'teach', title: 'Four assumptions', text: ['1. We take in information. 2. We **process** it: attend, encode, store, fetch.', '3. We solve problems by fitting **old solutions** to new cases.', '4. Thinking depends on the mind **and** on how hard the task is.', 'Weak spot: a computer has no feelings and does one thing after another. The brain does many at once.'], remember: 'Input, processing, output.' },
        { kind: 'match', title: 'Kitchen and mind', intro: 'Pair them.', pairs: [['Reading the slip', 'Attention'], ['Counter', 'Working memory'], ['Shelf', 'Long-term memory'], ['Plate', 'Response']] },
        { kind: 'check', question: { id: '6B.2-1a', prompt: 'You do 17 × 6 in your head. Where does the calculating happen?', options: ['In working memory', 'In sensory memory', 'In long-term memory only', 'In the retina'], answer: 0, why: ['The times tables come from the shelf, the work is on the counter.', 'It lasts a moment only.', 'That stores.', 'That sees.'] } },
      ],
    },
    {
      id: '6B.2-2',
      title: 'How children think',
      emoji: '🧃',
      blurb: 'Piaget’s four stages, Vygotsky’s zone, and culture.',
      covers: [1, 2, 4],
      slides: [
        { kind: 'story', title: 'Unfair juice', emoji: '🧃', text: ['Two siblings get the same amount of juice. The little one’s glass is wide, the big one’s tall. Tears: “They got **more**!”', 'You pour it over in front of them. It doesn’t help. The little one isn’t being stubborn. The **thought** isn’t there yet.'] },
        { kind: 'explore', title: 'Pour it', text: 'Same amount, different glass.', visual: () => h(PourLab) },
        { kind: 'teach', title: 'Piaget: four stages', text: ['**Sensorimotor (0 to 2):** learns by grasping and mouthing. New: **object permanence**, and with it fear of strangers.', '**Preoperational (2 to 7):** pretend play, language. **Egocentric**, sees only **one** feature (centration).', '**Concrete operational (7 to 11):** conservation, reversing in the mind, logic with things you can touch.', '**Formal operational (from about 12):** abstract, “what if”.'], remember: 'Grasp, pretend, conserve, imagine.' },
        { kind: 'explore', title: 'Which stage?', text: 'Five children.', visual: () => h(StageLab) },
        { kind: 'mnemonic', title: 'The order', phrase: 'Some People Can Fly', parts: [{ cue: 'Some', means: 'Sensorimotor' }, { cue: 'People', means: 'Preoperational' }, { cue: 'Can', means: 'Concrete operational' }, { cue: 'Fly', means: 'Formal operational' }], note: HOOK_NOTE },
        { kind: 'teach', title: 'Schemas: file or rebuild', text: ['A **schema** is a drawer in the mind.', '**Assimilation:** new things go into an old drawer. A zebra is “a horse”.', '**Accommodation:** the drawer is **changed**. “Horses have no stripes. So, a new drawer.”', '**Egocentric** doesn’t mean selfish. The child just can’t see from another’s viewpoint yet.'], remember: 'Assimilate: add. Accommodate: alter.' },
        { kind: 'explore', title: 'Vygotsky’s zone', text: 'Find the range in which help makes the difference.', visual: () => h(ZoneLab) },
        { kind: 'teach', title: 'Learning comes from people', text: ['**Vygotsky:** thinking grows through **culture** and conversation. Tools such as language, counting and maps are handed down.', '**Zone of proximal development:** what you can’t do alone, but can with help. The help is **scaffolding**.', 'Culture shapes **what** you get good at: remembering long routes, stories, or lists.', 'Piaget: the child as a scientist. Vygotsky: the child as an apprentice.'], remember: 'Piaget: alone, in stages. Vygotsky: together.' },
        { kind: 'check', question: { id: '6B.2-2a', prompt: 'A 3-year-old stands in front of the TV and says, “You can see, because I can see.” What is it?', options: ['Egocentrism', 'Object permanence', 'Accommodation', 'Formal thinking'], answer: 0, why: ['The child assumes its own viewpoint for everyone.', 'That’s about hidden objects.', 'That would be a changed schema.', 'That’s much later.'] } },
      ],
    },
    {
      id: '6B.2-3',
      title: 'Thinking over a lifetime',
      emoji: '👵',
      blurb: 'Aging, genes, environment and the body.',
      covers: [3, 5, 6],
      slides: [
        { kind: 'story', title: 'Crossword against game console', emoji: '🧩', text: ['Your grandmother beats you at the crossword. Every time. But with the new remote control she needs you.', 'That’s no coincidence. These are **two kinds** of intelligence, and they age differently.'] },
        { kind: 'explore', title: 'Two curves', text: 'Move through life.', visual: () => h(AgeLab) },
        { kind: 'teach', title: 'What declines, what stays?', text: ['**Declines:** speed, **fluid** intelligence, free recall, divided attention, remembering **where** you know something from.', '**Holds or rises:** **crystallized** knowledge, vocabulary, recognition, practiced skills, managing emotions.', '**Dementia** isn’t normal aging. It takes away everyday life, too (**7A.3**).', 'What helps: movement, people, learning new things.'], remember: 'FLuid FLows away, CRYSTals stay.' },
        { kind: 'teach', title: 'Genes, environment, body', text: ['**Genes** set a range, the **environment** decides where in it you land. Without lead in the paint, with food and with someone who talks to you, it goes better.', '**Genetic causes** of delay: Down syndrome (trisomy 21), fragile X, PKU. In **PKU** the environment protects: a low-phenylalanine diet.', '**Before birth:** alcohol, infections. **At birth:** lack of oxygen. **Later:** head injury, neglect.', '**Frontal lobe:** plans and brakes, and matures only in the mid-twenties. **Hippocampus:** new memories.'], remember: 'PKU: a gene, treated by diet.' },
        { kind: 'check', question: { id: '6B.2-3a', prompt: 'A 75-year-old doctor is slower with a new software, but makes excellent diagnoses. Why?', options: ['Crystallized knowledge holds while fluid thinking declines', 'Fluid intelligence grows', 'It’s a sign of dementia', 'Attention no longer plays a part'], answer: 0, why: ['Experience against new things.', 'It declines.', 'Everyday life is working.', 'It does.'] } },
      ],
    },
    {
      id: '6B.2-4',
      title: 'Cracking problems',
      emoji: '🗝️',
      blurb: 'Ways to a solution, and what gets in the way.',
      covers: [7, 8, 9, 10],
      slides: [
        { kind: 'story', title: 'The lock', emoji: '🔐', text: ['Your friend forgot the three-digit code of their bike lock. You could try **000 to 999**: a thousand tries, sure to work.', 'Or you try their **birthday** first. Two ways of thinking, and you need both.'] },
        { kind: 'explore', title: 'Sure or fast?', text: 'How does the effort grow with every letter?', visual: () => h(AlgoLab) },
        { kind: 'teach', title: 'The toolbox', text: ['**Trial and error:** try, discard, go on.', '**Algorithm:** a fixed recipe. Slow, sure.', '**Heuristic:** a rule of thumb. Fast, sometimes wrong.', '**Means-end analysis:** compare goal and present, make the biggest gap smaller. **Working backward:** start from the goal.', '**Insight:** it suddenly clicks, often after a break (**incubation**).'], remember: 'Algorithm: all ways. Heuristic: a hunch.' },
        { kind: 'animate', title: 'The candle problem', visual: CandleSteps, steps: ['Fix the candle to the wall so that no wax drips on the table.', 'Tacks through the candle? It breaks.', 'Most people see the box only as a **container for tacks**. Empty it!', 'The box is the shelf. Seeing a thing only in its usual role is **functional fixedness**.'] },
        { kind: 'teach', title: 'What blocks you', text: ['**Fixation:** you’re stuck on the wrong picture of the problem.', '**Mental set:** you stick to the **method** that worked last time.', '**Functional fixedness:** you stick to the usual **use of a thing**.', 'What helps: a break, saying it out loud, drawing it differently.'], remember: 'Set: old way. Functional: old use.' },
        { kind: 'match', title: 'Way or barrier?', intro: 'Pair the scene with the term.', pairs: [['Retracing the maze from the exit', 'Working backward'], ['Checking every key in turn', 'Algorithm'], ['Always solving with the formula from yesterday', 'Mental set'], ['“Aha!” in the shower', 'Insight']] },
        { kind: 'check', question: { id: '6B.2-4a', prompt: 'You want to be in Rome tonight. You note: the biggest gap is distance, so a flight. For that I need to get to the airport, so a taxi. This is', options: ['means-end analysis', 'an algorithm', 'trial and error', 'functional fixedness'], answer: 0, why: ['Goal and present are compared, gap by gap.', 'There’s no fixed recipe that tries everything.', 'Nothing is being tried out.', 'That’s a barrier.'] } },
      ],
    },
    {
      id: '6B.2-5',
      title: 'Traps in thinking',
      emoji: '🪤',
      blurb: 'Heuristics, biases and the power of wording.',
      covers: [11],
      slides: [
        { kind: 'story', title: 'The beach', emoji: '🦈', text: ['After a film about sharks you don’t want to go in the water. The **drive** to the beach was the more dangerous part of the day.', 'Your brain didn’t ask “How often?”, but “How easily does something **come to mind**?”'] },
        { kind: 'explore', title: 'Name the trap', text: 'Six thoughts, five traps.', visual: () => h(TrapLab) },
        { kind: 'explore', title: 'Is Mia a teller?', text: 'Which one is more likely? Decide first, then slide.', visual: () => h(ConjLab) },
        { kind: 'explore', title: 'Same thing, other words', text: 'Which program would you choose?', visual: () => h(FrameLab) },
        { kind: 'teach', title: 'Tell them apart', text: ['**Availability:** what **comes to mind**. **Representativeness:** what **looks like it**.', 'If you forget how common something is in the first place, that’s **base rate neglect**.', '**Confirmation bias:** you **look** only for support. **Belief perseverance:** you hold on **after** it has been disproved.', '**Framing:** gains make us careful, losses make us gamble.'], remember: 'Available: in memory. Representative: resembles.' },
        { kind: 'mnemonic', title: 'Two that get mixed up', phrase: 'Available = Already in my head. Representative = Resembles the type.', parts: [{ cue: 'A for Already', means: 'Vivid, recent, heard often' }, { cue: 'R for Resembles', means: 'Fits the picture, base rate ignored' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6B.2-5a', prompt: 'A student is sure that a review sheet works and remembers only the exams where it went well. This is', options: ['confirmation bias', 'framing', 'functional fixedness', 'the conjunction error'], answer: 0, why: ['Only fitting cases are counted.', 'That’s wording.', 'That’s about the use of a thing.', 'That’s about “A and B”.'] } },
      ],
    },
    {
      id: '6B.2-6',
      title: 'What is intelligence?',
      emoji: '💡',
      blurb: 'One, three, or eight? And what a test measures.',
      covers: [12, 13],
      slides: [
        { kind: 'story', title: 'Who is the smartest?', emoji: '🏕️', text: ['The camping trip: one person calculates the gas exactly, one calms the quarrel, one fixes the tent with a shoelace, one finds the way back by the stars.', 'Who’s the smartest? Your answer already **is** a theory of intelligence.'] },
        { kind: 'match', title: 'Who said it?', intro: 'Pair name and idea.', pairs: [['Spearman', 'One general factor, g'], ['Gardner', 'Eight or so separate ones'], ['Sternberg', 'Analytic, creative, practical'], ['Cattell', 'Fluid and crystallized'], ['Binet', 'Mental age, for help at school']] },
        { kind: 'teach', title: 'Theories, side by side', text: ['**Spearman:** whoever is good at one kind of task is mostly good at others. So **g**.', '**Gardner:** language, logic, space, music, movement, people, self, nature. Critics: some of these are **talents**.', '**Sternberg:** analytic (tests), creative (new), practical (everyday life).', '**Emotional intelligence:** noticing, understanding, using and managing feelings.'], remember: 'Spearman 1, Sternberg 3, Gardner 8.' },
        { kind: 'explore', title: 'What the number says', text: 'Slide the score.', visual: () => h(BellLab) },
        { kind: 'teach', title: 'From formula to curve', text: ['**In the past:** IQ = mental age ÷ actual age × 100. Mental age 10 at age 8: 10 ÷ 8 × 100 = **125**.', 'For adults that’s nonsense: a 40-year-old “like a 60-year-old”?', '**Today:** compared with people of the same age. Mean **100**, standard deviation **15**.', 'A good test is **reliable** (the same again) and **valid** (measures what it should).'], remember: '68% lie between 85 and 115.' },
        { kind: 'mnemonic', title: 'Names and numbers', phrase: 'One Spear, Three Stern faces, a Garden of Eight', parts: [{ cue: 'One Spear', means: 'Spearman: g' }, { cue: 'Three Stern faces', means: 'Sternberg: three' }, { cue: 'Garden of Eight', means: 'Gardner: eight' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6B.2-6a', prompt: 'A mechanic has little schooling, but solves every breakdown on the road with what’s there. Sternberg would call this', options: ['practical intelligence', 'analytic intelligence', 'g', 'crystallized only'], answer: 0, why: ['Everyday cleverness.', 'That’s what school tests measure.', 'That’s Spearman.', 'That’s Cattell, and improvising is new each time.'] } },
      ],
    },
    {
      id: '6B.2-7',
      title: 'Genes, soil and tests',
      emoji: '🌱',
      blurb: 'What heritability means and what it doesn’t.',
      covers: [14, 15],
      slides: [
        { kind: 'story', title: 'A bag of seeds', emoji: '🌻', text: ['You mix one bag of sunflower seeds and sow half in the garden, half in gravel. The garden plants grow **twice as high**.', 'Better seeds? No. The **same** bag.'] },
        { kind: 'explore', title: 'Two fields', text: 'What makes the difference: within a field, and between them?', visual: () => h(FieldLab) },
        { kind: 'teach', title: 'Heritability, read correctly', text: ['**Heritability:** how much of the **differences in a group** goes with genetic differences. For IQ, sources often give 50 to 70%.', 'It does **not** mean: “60% of my intelligence comes from genes.”', 'It’s not fixed: the more equal the environment, the **higher** it is.', 'It says nothing about the reason for a gap **between** groups.'], remember: 'Heritability: differences, in a group, in this environment.' },
        { kind: 'teach', title: 'Where do the clues come from?', text: ['**Identical twins** raised apart still score alike: genes. Raised **together**, even more alike: environment.', '**Adopted** children gain in a supportive home.', 'Average scores rose over the 20th century (**Flynn effect**), far too fast for genes.', 'More in **7A.1**.'], remember: 'Twins: both count.' },
        { kind: 'teach', title: 'Variation, and what tests do', text: ['**Intellectual disability:** a score below about 70 **and** trouble in everyday life. **Gifted:** often above 130.', '**Stereotype threat:** fear of confirming a prejudice can lower the score (**8B.3**). How strong the effect is, is debated.', '**Growth mindset:** “I can learn it.” Those who think so keep trying longer after a mistake.', 'Tests can carry **cultural bias**.'], remember: 'A score is a snapshot.' },
        { kind: 'check', question: { id: '6B.2-7a', prompt: 'A trait has a heritability of 0.8 within group A and within group B. The averages of A and B differ. What follows about the reason?', options: ['Nothing: it could be entirely the environment', '80% of the gap is genetic', 'The gap is entirely genetic', 'Group A has better genes'], answer: 0, why: ['As with the two fields.', 'The number holds only WITHIN a group.', 'No.', 'It can’t be told from this.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Thinking', sources: [], note: 'Input, processing, output.' },
    { id: 1, parent: 0, label: 'Development', sources: [], note: 'Piaget in stages, Vygotsky together.' },
    { id: 2, parent: 1, label: 'Aging', sources: [], note: 'Fluid falls, crystallized stays.' },
    { id: 3, parent: 0, label: 'Problems', sources: [], note: 'Algorithm, heuristic, insight.' },
    { id: 4, parent: 3, label: 'Barriers', sources: [], note: 'Mental set, functional fixedness.' },
    { id: 5, parent: 3, label: 'Biases', sources: [], note: 'Availability, representativeness, framing.' },
    { id: 6, parent: 0, label: 'Intelligence', sources: [], note: 'g, three, eight. Mean 100.' },
    { id: 7, parent: 6, label: 'Heritability', sources: [], note: 'Only for differences within a group.' },
  ],
  connections: [
    { code: '6B.4', label: 'Memory', why: 'The counter and the shelf.' },
    { code: '8B.3', label: 'Stereotypes', why: 'Representativeness and stereotype threat.' },
    { code: '7A.1', label: 'Biological bases', why: 'Twin studies and heritability.' },
    { code: '7B.2', label: 'Group decisions', why: 'Thinking errors in groups.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 6B.', 'Written with a point list from your Khan notes, your class guide on thinking and intelligence, your McGraw-Hill question book and your learning and memory question set, all in your Google Drive. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The standard deviation of 15, functional fixedness, base rate neglect, PKU and the other causes of delay, the Flynn effect, the limits for disability and giftedness, and the everyday stories are general reference knowledge. The bank teller, the candle and the 600 patients are classic studies by Tversky, Kahneman and Duncker, retold.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
