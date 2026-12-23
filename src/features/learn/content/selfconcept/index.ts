import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BadgeLab, GroupSteps, LocusLab, MirrorTable, QuoteLab, RealIdealLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 8A.1 Self-concept, self-identity and social identity: three lessons, in teaching order. */
export const selfConcept: LearnSubtopic = {
  code: '8A.1',
  hook: 'Finish the sentence “I am …” ten times. You’ve just written down your self-concept.',
  passages: [
    {
      id: 'mirror',
      title: 'One candy each',
      text: ['On Halloween, children were left alone with a bowl and told to take one candy. Hidden observers counted. In some houses the adult first asked a child’s name and address. In some a mirror stood behind the bowl, so the children saw themselves reaching in (Table 1). The mirror only made a difference for children who had been asked who they were, and only for the older ones. In all, 70 of 363 children took extra.'],
      figure: () => h(MirrorTable),
    },
  ],
  lessons: [
    {
      id: '8A.1-1',
      title: 'I am …',
      emoji: '🪞',
      blurb: 'Self-concept, and the gap to the ideal.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The red dot', emoji: '🔴', text: ['A baby of ten months sits before a mirror with a red dot on its nose. It pats the **mirror**. Funny baby in there!', 'At about a year and a half, the child reaches for its **own nose**. Something has happened: there’s a **me** now.'] },
        { kind: 'teach', title: 'Two steps to a self', text: ['**Existential self:** “I exist, separate from others.” Comes first, very early.', '**Categorical self:** “I’m a girl, I’m three, I’m fast.” I put myself in **boxes**.', 'Children start with what’s **visible**. Teenagers add **traits** and **beliefs**.', 'All of it together is your **self-concept**.'], remember: 'First “I am”, then “I am a …”.' },
        { kind: 'explore', title: 'Two circles', text: 'Pull the two selves apart.', visual: () => h(RealIdealLab) },
        { kind: 'teach', title: 'Rogers', text: ['**Self-image:** how I see myself. **Ideal self:** who I’d like to be. **Self-esteem:** how much I value myself.', 'Close together: **congruence**. Far apart: **incongruence**, and it hurts.', 'What helps, says Rogers: **unconditional positive regard**. Being accepted without having to earn it (**7A.2**).'], remember: 'A big gap drains self-esteem.' },
        { kind: 'mnemonic', title: 'The big and the small word', phrase: 'Concept is the photo, esteem is the like', parts: [{ cue: 'photo', means: 'Self-concept: what I’m like' }, { cue: 'like', means: 'Self-esteem: how I rate it' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8A.1-1a', prompt: '“I’m quiet, I’m left-handed, I’m a runner.” That’s part of the', options: ['self-concept', 'self-esteem', 'self-efficacy', 'ideal self'], answer: 0, why: ['A description, without a rating.', 'Nothing is rated.', 'No task they trust themselves with.', 'It says what is, not what should be.'] } },
      ],
    },
    {
      id: '8A.1-2',
      title: 'Three words everyone mixes up',
      emoji: '🎛️',
      blurb: 'Self-esteem, self-efficacy, locus of control.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Before the exam', emoji: '📝', text: ['Three friends wait outside the exam room.', '“I’m a good person, whatever happens.” That’s **esteem**.', '“I can do these questions.” That’s **efficacy**.', '“It depends on whether they ask fair ones.” That’s **locus**.', 'Three sentences, three points on the exam.'] },
        { kind: 'teach', title: 'Three questions', text: ['**Self-esteem:** am I **worth** something?', '**Self-efficacy** (Bandura): can **I** do **this one thing**?', '**Locus of control** (Rotter): who **steers** the outcome? **Internal** = me. **External** = luck, fate, powerful others.', 'They can differ: a perfectionist may be able to do everything and still think little of themselves.'], remember: 'Worth, can, steering.' },
        { kind: 'explore', title: 'Who said what?', text: 'Which of the three is behind the quote?', visual: () => h(QuoteLab) },
        { kind: 'explore', title: 'Who’s at the wheel?', text: 'Same exam, two ways of explaining it.', visual: () => h(LocusLab) },
        { kind: 'teach', title: 'Where efficacy comes from', text: ['1. **Own success.** The strongest source.', '2. **Models like me:** “If they can, so can I.”', '3. **Encouragement** from people I believe.', '4. **Body and mood:** a pounding heart can mean “I can’t” or “I’m ready”.', 'High efficacy: people try harder and **stay with it longer**.'], remember: 'Do, see, hear, feel.' },
        { kind: 'teach', title: 'When both are missing', text: ['**Internal locus** goes with better coping and less depression.', '**External locus + low efficacy** prepares the ground for **learned helplessness** (**7C**, **6C**): “Nothing I do helps.”', 'Not every external explanation is wrong. Some people really do face barriers.'], remember: 'Not mine, can’t do it: gives up.' },
        { kind: 'mnemonic', title: 'Four sources', phrase: 'Do it, see it, hear it, feel it', parts: [{ cue: 'Do it', means: 'Own success' }, { cue: 'see it', means: 'Models like me' }, { cue: 'hear it', means: 'Encouragement' }, { cue: 'feel it', means: 'Body and mood' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8A.1-2a', prompt: 'A student sees a classmate much like them solve a hard problem and thinks: “Then I can too.” What rises, and through what?', options: ['Self-efficacy, through a model', 'Self-esteem, through praise', 'External locus, through luck', 'Ideal self, through envy'], answer: 0, why: ['Seeing someone similar succeed.', 'Nobody praised them.', 'They rely on themselves.', 'It’s about ability in this task.'] } },
      ],
    },
    {
      id: '8A.1-3',
      title: 'Me and us',
      emoji: '🧣',
      blurb: 'Personal and social identity.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'Suddenly foreign', emoji: '✈️', text: ['At home, nobody calls you “the American”. You’re the funny one, the late one, the one with the dog.', 'You land in Tokyo. Suddenly **American** is the first thing everyone notices, you included. You’re the same person. A different **identity** has become loud.'] },
        { kind: 'explore', title: 'Which badge glows?', text: 'Change the place.', visual: () => h(BadgeLab) },
        { kind: 'teach', title: 'Two kinds', text: ['**Personal identity:** what sets **me** apart from others, even in my own group. Humor, taste, life story.', '**Social identity:** what my **group** shares. **Race or ethnicity, gender, age, sexual orientation, class**, also religion, nationality, occupation, family status.', 'Exam trick: is the person compared with others **inside** the group or is it about **group against group**?'], remember: 'Inside the group: personal. Group against group: social.' },
        { kind: 'animate', title: 'How “we” comes about', visual: GroupSteps, steps: ['Just people.', '**Categorize:** the mind sorts them into groups.', '**Identify:** one of them is **mine**. I take on its habits.', '**Compare:** my self-esteem hangs on the group, so we have to look **good**. The seed of favoring one’s own (**8B**).'] },
        { kind: 'teach', title: 'What the words mean', text: ['**Sex:** biology. **Gender:** a society’s norms and roles, and one’s own sense of self (gender identity).', '**Sexual orientation:** whom one is drawn to. Kinsey described it as a **continuum**, not two boxes.', '**Race and ethnicity:** race is sorted by looks that a society treats as important, ethnicity is shared **culture and origin**. Sociologists see such categories as **social constructs**: made by people, with very real effects.', '**Class:** income, education, occupation.'], remember: 'Sex is body, gender is role and self.' },
        { kind: 'teach', title: 'They act together', text: ['Nobody is **only** old, or **only** a woman, or **only** poor.', '**Intersectionality:** identities **overlap** and create situations of their own, with particular advantages or barriers.', 'So you can’t just add them up one by one (**10A**).'], remember: 'Not a sum, but a crossing.' },
        { kind: 'match', title: 'Personal or social?', intro: 'Match each sentence.', pairs: [['“I’m the funniest in my family.”', 'Personal identity'], ['“I’m a surgeon.”', 'Social identity'], ['“Our club is better than yours.”', 'Comparing groups'], ['“As a poor, older migrant I face a double wall.”', 'Intersectionality']] },
        { kind: 'mnemonic', title: 'Social identity theory', phrase: 'CIC: Crowd, I’m in, Compare', parts: [{ cue: 'Crowd', means: 'Categorize' }, { cue: 'I’m in', means: 'Identify' }, { cue: 'Compare', means: 'Compare, and win' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8A.1-3a', prompt: 'A student starts wearing the college sweater, says “we”, and picks up the slang. Which step of social identity theory is this?', options: ['Identification', 'Categorization', 'Comparison', 'Incongruence'], answer: 0, why: ['They take on the group as part of themselves.', 'That’s only sorting.', 'No other group is rated yet.', 'That’s Rogers.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Who am I?', sources: [], note: 'Self-concept: the whole picture.' },
    { id: 1, parent: 0, label: 'Worth', sources: [], note: 'Self-esteem.' },
    { id: 2, parent: 1, label: 'Gap to the ideal', sources: [], note: 'Rogers: incongruence hurts.' },
    { id: 3, parent: 0, label: 'Can', sources: [], note: 'Self-efficacy, one task at a time.' },
    { id: 4, parent: 0, label: 'Steering', sources: [], note: 'Locus: internal or external.' },
    { id: 5, parent: 0, label: 'Me and us', sources: [], note: 'Personal and social identity.' },
    { id: 6, parent: 5, label: 'Categorize, identify, compare', sources: [], note: 'Why my group must look good.' },
    { id: 7, parent: 5, label: 'Intersectionality', sources: [], note: 'Identities act together.' },
  ],
  connections: [
    { code: '8A.2', label: 'Formation of identity', why: 'How all this comes about.' },
    { code: '7A.2', label: 'Personality', why: 'Rogers and Bandura again.' },
    { code: '7B.1', label: 'Group behavior', why: 'Lost in the crowd, the self goes quiet: deindividuation.' },
    { code: '6C.2', label: 'Stress', why: 'Those who feel in control cope better.' },
    { code: '8B.2', label: 'Prejudice', why: 'From “we” to “the others”.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 8A.', 'Written with a point list from your Khan notes, your identity and motivation question sets and your McGraw-Hill Behavioral book, all in your Google Drive. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The mirror study’s numbers are from your Kaplan class lesson book. Which row is boys and which is girls, for whom the mirror worked (from the summary of the 1979 paper), the red-dot test, unconditional positive regard, and the race and ethnicity wording are general reference knowledge.', 'Explanations, drawings, stories, memory hooks and questions are original, written for MCAT OS.'],
}
