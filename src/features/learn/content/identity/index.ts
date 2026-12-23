import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { CompareLab, CooleySteps, EriksonLab, FreudSteps, HeinzLab, HeinzTable, MarciaLab, MeadSteps, MirrorLab, ZoneSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 8A.2 Formation of identity: six lessons, in teaching order. */
export const identity: LearnSubtopic = {
  code: '8A.2',
  hook: 'You weren’t born as you. You were built: by drives, by crises, by mirrors, and by a lot of other people.',
  passages: [
    {
      id: 'heinz',
      title: 'Four answers to Heinz',
      text: ['Heinz’s wife is dying. A pharmacist has a drug that would save her, but charges ten times what it costs to make. Heinz can’t raise the money. Should he steal it? A researcher asks four adults and notes the act as well as the reason (Table 1).'],
      figure: () => h(HeinzTable),
    },
  ],
  lessons: [
    {
      id: '8A.2-1',
      title: 'Freud’s staircase',
      emoji: '🛋️',
      blurb: 'Five psychosexual stages.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The chewed pencil', emoji: '✏️', text: ['Before every exam you chew on a pencil. A friend grins: “Aha. **Oral fixation**.”', 'They’re quoting Freud. He believed that a child’s drive for pleasure (**libido**) wanders through the body, and that one can get **stuck** on the way.'] },
        { kind: 'animate', title: 'Five steps', visual: FreudSteps, steps: ['**Oral (0 to 1):** sucking, biting. Stuck: dependent, smoking, overeating.', '**Anal (1 to 3):** holding on or letting go. Stuck: painfully tidy, or messy.', '**Phallic (3 to 6):** drawn to one parent, rival of the other (**Oedipus** or **Electra** conflict). Solved when the child **identifies** with the same-sex parent.', '**Latency (6 to puberty):** the drive rests. Energy goes to school and friends.', '**Genital (from puberty):** the mature stage.'] },
        { kind: 'teach', title: 'Stuck: fixation', text: ['**Too much or too little** satisfaction in a stage: a part of the energy stays behind. That’s a **fixation**.', 'In Freud’s view personality is essentially **finished by about six**.', '**Today:** historically important, but hardly testable, and built on few patients. The exam still asks for it.'], remember: 'Too much or too little: stuck.' },
        { kind: 'mnemonic', title: 'The order', phrase: 'Old Aunts Pour Lemon Gin', parts: [{ cue: 'Old', means: 'Oral' }, { cue: 'Aunts', means: 'Anal' }, { cue: 'Pour', means: 'Phallic' }, { cue: 'Lemon', means: 'Latency' }, { cue: 'Gin', means: 'Genital' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8A.2-1a', prompt: 'An adult sorts pens by length and can’t bear a crooked book. Which fixation would Freud suspect?', options: ['Anal', 'Oral', 'Latency', 'Phallic'], answer: 0, why: ['Order and control: toilet training.', 'That would be about the mouth.', 'No fixation is described there.', 'That would be about parents and rivalry.'] } },
      ],
    },
    {
      id: '8A.2-2',
      title: 'Eight doors',
      emoji: '🚪',
      blurb: 'Erikson: a crisis for every age.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'A birthday at 80', emoji: '🎂', text: ['Four generations sit at the table. The **baby** wonders if the bottle is coming. The **teenager** has blue hair since Tuesday. The **father** wonders what he’ll leave behind. The **great-grandmother** looks at them all and smiles.', 'For Freud, development would long be over for most of them. For **Erikson**, everyone is in the middle of it.'] },
        { kind: 'explore', title: 'Walk through a life', text: 'Open the doors. Which question waits behind each?', visual: () => h(EriksonLab) },
        { kind: 'teach', title: 'The rules of the game', text: ['**Psychosocial**, not psychosexual: it’s about **relationships and society**.', '**A whole life long**, eight stages, one **conflict** each.', 'Solved well, it leaves a **strength**. Unsolved, it **weighs on** later ones, but you still go on, and it can be **made up for** later.'], remember: 'Freud: drives, till puberty. Erikson: people, for life.' },
        { kind: 'match', title: 'Which door?', intro: 'Match scene and conflict.', pairs: [['“Myself!” says the two-year-old', 'Autonomy or shame and doubt'], ['Fourth-grader compares grades', 'Industry or inferiority'], ['Afraid of real closeness at 26', 'Intimacy or isolation'], ['Looks back at 80, at peace', 'Integrity or despair'], ['Invents a pirate game at 4', 'Initiative or guilt']] },
        { kind: 'mnemonic', title: 'Eight conflicts', phrase: 'Tiny Ants In Italy Insist: Ice Gets Icier', parts: [{ cue: 'Tiny', means: 'Trust' }, { cue: 'Ants', means: 'Autonomy' }, { cue: 'In', means: 'Initiative' }, { cue: 'Italy', means: 'Industry' }, { cue: 'Insist', means: 'Identity' }, { cue: 'Ice', means: 'Intimacy' }, { cue: 'Gets', means: 'Generativity' }, { cue: 'Icier', means: 'Integrity' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8A.2-2a', prompt: 'A five-year-old is scolded for every idea: “Stop that nonsense!” What threatens, according to Erikson?', options: ['Guilt', 'Mistrust', 'Inferiority', 'Role confusion'], answer: 0, why: ['Initiative or guilt, ages 3 to 6.', 'That’s decided in the first year.', 'That comes at school, over ability.', 'That comes in the teens.'] } },
      ],
    },
    {
      id: '8A.2-3',
      title: 'Searching and being helped',
      emoji: '🧗',
      blurb: 'Marcia’s four rooms, Vygotsky’s zone.',
      covers: [0, 2],
      slides: [
        { kind: 'story', title: 'Four classmates', emoji: '🎓', text: ['“What will you do after school?”', 'One says: **medicine**, after two internships. One says: **medicine**, because their parents want it. One is trying **everything**. One shrugs.', 'The first two give the **same** answer. Marcia hears a difference.'] },
        { kind: 'explore', title: 'Two questions, four rooms', text: 'Set the two switches.', visual: () => h(MarciaLab) },
        { kind: 'mnemonic', title: 'Marcia', phrase: 'Foreclosed: the door shut before you looked', parts: [{ cue: 'Foreclosure', means: 'Settled, never searched' }, { cue: 'Moratorium', means: 'A pause for searching' }, { cue: 'Diffusion', means: 'Fog: neither' }, { cue: 'Achievement', means: 'Searched and found' }], note: HOOK_NOTE },
        { kind: 'animate', title: 'Learning to ride a bike', visual: ZoneSteps, steps: ['What a child can do **alone**.', 'What it can do **with help**: the **zone of proximal development**.', 'The helper gives a **scaffold** and removes it bit by bit.', 'The zone has moved outward. On to the next task.'] },
        { kind: 'teach', title: 'Vygotsky', text: ['Learning begins **between** people and moves **inward** afterward. **Language and culture** are the tools.', 'The helper is the **more knowledgeable other**: parent, teacher, or an older child.', '**Compared with Piaget (6B):** for Piaget the child discovers more **alone**, for Vygotsky **together**.'], remember: 'Today with help, tomorrow alone.' },
        { kind: 'check', question: { id: '8A.2-3a', prompt: 'A student changes majors, tries three clubs, and says: “I haven’t decided yet.” That’s', options: ['moratorium', 'foreclosure', 'diffusion', 'achievement'], answer: 0, why: ['Exploring, not yet settled.', 'That would be settled without searching.', 'They are searching.', 'They haven’t committed.'] } },
      ],
    },
    {
      id: '8A.2-4',
      title: 'Why, not what',
      emoji: '⚖️',
      blurb: 'Kohlberg’s six stages of moral reasoning.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Should Heinz steal?', emoji: '💊', text: ['Heinz’s wife is dying. The pharmacist has the drug and asks ten times its cost. Heinz can’t pay.', 'Should he steal it? Kohlberg didn’t care about **yes or no**. He leaned forward and asked: “**Why?**”'] },
        { kind: 'explore', title: 'Six reasons', text: 'Climb the stairs. Then switch the act and compare.', visual: () => h(HeinzLab) },
        { kind: 'teach', title: 'Three levels', text: ['**Preconventional** (what happens to **me**): 1 punishment, 2 what’s in it for me.', '**Conventional** (what do **others** and the law say): 3 being liked, 4 law and order.', '**Postconventional** (what’s **right**): 5 social contract, 6 universal principles.', 'Most adults stay at **3 or 4**. He gave **no fixed ages**.'], remember: 'Me, us, everyone.' },
        { kind: 'bubbles', title: 'Conventional or not?', rounds: [{ target: 'Tap the CONVENTIONAL reasons', hits: ['“It’s the law”', '“My team counts on me”', '“What would the neighbors say?”', '“Rules hold society together”'], misses: ['“I’d be grounded”', '“You give me something, I give you something”', '“Dignity stands above every law”'], lesson: 'Conventional: being liked or keeping order.' }] },
        { kind: 'teach', title: 'The criticism', text: ['The first study had **only boys**.', '**Gilligan:** a morality of **care and relationships** isn’t a lower stage, just a different one.', '**Culture:** the top stages prize the individual. Community-minded cultures judge otherwise.', 'And: good **reasoning** isn’t yet good **acting**.'], remember: 'Justice is one voice, care another.' },
        { kind: 'mnemonic', title: 'Six stages', phrase: 'Ouch, Mine, Smile, Law, Vote, Star', parts: [{ cue: 'Ouch', means: '1 punishment' }, { cue: 'Mine', means: '2 self-interest' }, { cue: 'Smile', means: '3 being liked' }, { cue: 'Law', means: '4 law and order' }, { cue: 'Vote', means: '5 social contract' }, { cue: 'Star', means: '6 principles that stand above all' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8A.2-4a', prompt: '“I stop at red at night, too. If everyone did as they liked, there’d be chaos.” Which stage?', options: ['4, law and order', '1, punishment', '3, being liked', '6, principles'], answer: 0, why: ['Rules hold society together.', 'They fear no fine.', 'Nobody is watching.', 'They hold on to the rule itself.'] } },
      ],
    },
    {
      id: '8A.2-5',
      title: 'Mirrors made of people',
      emoji: '🎭',
      blurb: 'Imitation, Cooley and Mead.',
      covers: [1, 2],
      slides: [
        { kind: 'story', title: 'The stain', emoji: '👕', text: ['You notice a stain on your shirt. For the whole evening you feel stared at. “They think I’m a slob.” You go home feeling smaller.', 'Nobody had noticed the stain. And yet it has **changed** you.'] },
        { kind: 'animate', title: 'Cooley’s mirror', visual: CooleySteps, steps: ['I **imagine** how I appear.', 'I **imagine** their verdict.', 'I **feel** pride or shame and adapt my picture of myself.', 'Whether it’s true doesn’t matter.'] },
        { kind: 'explore', title: 'Which mirror counts?', text: 'Move both sliders. Which one changes me?', visual: () => h(MirrorLab) },
        { kind: 'animate', title: 'Mead’s three stages', visual: MeadSteps, steps: ['**Preparatory:** the child **imitates**, without understanding.', '**Play:** it **takes the role** of one other person: mom, doctor, dog.', '**Game:** it knows **all** the roles at once and the rules. The voice of society: the **generalized other**.', 'The result: a self with two halves.'] },
        { kind: 'teach', title: 'I and me', text: ['The **me** is society inside me: rules, expectations.', 'The **I** is my own, spontaneous **answer** to it. The self arises from the talk between them.', '**Significant others** (parents, siblings, close friends) count most, for Mead above all in childhood. For Cooley the mirror works for **life**.', '**Imitation** is there very early: even newborns have been seen sticking out their tongue at someone who does it first. How reliably is debated.'], remember: 'Me: “One does.” I: “I do.”' },
        { kind: 'mnemonic', title: 'Mead’s order', phrase: 'Parrot, Pretend, Team', parts: [{ cue: 'Parrot', means: 'Preparatory: imitating' }, { cue: 'Pretend', means: 'Play: one role' }, { cue: 'Team', means: 'Game: all roles, generalized other' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8A.2-5a', prompt: 'At a soccer match a nine-year-old passes to where the winger will be, because they know what everyone’s job is. For Mead this is', options: ['the game stage', 'the play stage', 'the preparatory stage', 'the looking-glass self'], answer: 0, why: ['Many roles and rules at once.', 'That’s one role at a time.', 'That’s imitation without meaning.', 'That’s Cooley.'] } },
      ],
    },
    {
      id: '8A.2-6',
      title: 'What the world adds',
      emoji: '🌍',
      blurb: 'Reference groups, culture, gender.',
      covers: [0, 3, 4],
      slides: [
        { kind: 'story', title: 'Good grades?', emoji: '📊', text: ['You have a B. Among your old friends you’re **the brain**. Among the top students you’re **the weak one**.', 'The grade is the same. The **yardstick** has changed.'] },
        { kind: 'explore', title: 'Change the yardstick', text: 'Who do you compare yourself with?', visual: () => h(CompareLab) },
        { kind: 'teach', title: 'Reference group', text: ['A group you **measure** yourself against, for looks, opinions, behavior.', '**You needn’t belong to it.** Premeds copy doctors.', 'It can also be **negative**: “I never want to be like them.”', 'Not the same as an **in-group**: that one you do belong to.'], remember: 'Reference = yardstick, not membership.' },
        { kind: 'teach', title: 'Socialization and culture', text: ['**Socialization:** learning the norms and values of one’s society, for life (**7B.4**).', '**Primary:** early, mostly family. **Secondary:** later, at school, at work.', 'Culture decides which roles are **on offer**. **Independent self:** “I’m creative.” **Interdependent self:** “I’m the eldest daughter.”', 'So the big theories, all from a few Western countries, don’t fit everywhere equally well.'], remember: 'Culture lays out the clothes. You choose from them.' },
        { kind: 'teach', title: 'How gender identity arises', text: ['**Social learning:** children imitate models and are praised or teased for it.', '**Kohlberg, by understanding:** first “I’m a girl” (**labeling**), then “I’ll still be one later” (**stability**), then “even in other clothes” (**constancy**).', '**Gender schema (Bem):** the child builds boxes (“that’s for boys”) and sorts the world, and itself, into them.', 'One’s **gender identity** is the inner sense of self and may differ from the sex assigned at birth.'], remember: 'Copy, understand, sort.' },
        { kind: 'mnemonic', title: 'Reference group', phrase: 'A ruler doesn’t have to be made of you', parts: [{ cue: 'ruler', means: 'The group you measure yourself against' }, { cue: 'not made of you', means: 'You don’t need to be a member' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Who said it?', intro: 'Match thinker and idea.', pairs: [['Cooley', 'Looking-glass self'], ['Mead', 'I and me'], ['Vygotsky', 'Zone of proximal development'], ['Marcia', 'Exploring and committing'], ['Erikson', 'Eight conflicts for life']] },
        { kind: 'check', question: { id: '8A.2-6a', prompt: 'A new employee learns when one speaks in meetings and what one wears. That’s', options: ['secondary socialization', 'primary socialization', 'the phallic stage', 'gender constancy'], answer: 0, why: ['Norms of a new setting, learned later in life.', 'That happens early, in the family.', 'That’s Freud.', 'It’s not about gender.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'How I became me', sources: [], note: 'Stages, mirrors, society.' },
    { id: 1, parent: 0, label: 'Freud', sources: [], note: 'Drives, five stages.' },
    { id: 2, parent: 0, label: 'Erikson', sources: [], note: 'Eight conflicts, a whole life.' },
    { id: 3, parent: 2, label: 'Marcia', sources: [], note: 'Explored? Committed?' },
    { id: 4, parent: 0, label: 'Kohlberg', sources: [], note: 'The why, not the what.' },
    { id: 5, parent: 0, label: 'Vygotsky', sources: [], note: 'With help today, alone tomorrow.' },
    { id: 6, parent: 0, label: 'Mirrors', sources: [], note: 'Cooley and Mead.' },
    { id: 7, parent: 0, label: 'Reference group', sources: [], note: 'A yardstick, not a membership.' },
    { id: 8, parent: 0, label: 'Culture', sources: [], note: 'Decides which roles are on offer.' },
  ],
  connections: [
    { code: '8A.1', label: 'Self-concept', why: 'What comes out in the end.' },
    { code: '7A.2', label: 'Personality', why: 'Freud’s id, ego and superego.' },
    { code: '7B.4', label: 'Socialization', why: 'The agents: family, school, friends, media.' },
    { code: '6B.2', label: 'Cognition', why: 'Piaget’s stages of thinking.' },
    { code: '8C.1', label: 'Social interaction', why: 'Roles, strain and conflict.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 8A.', 'Written with a point list from your Khan notes, your class study guide, your identity question set and your McGraw-Hill Behavioral book, all in your Google Drive. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The theories of gender identity, the doubts about newborn imitation and about Freud, the comparison with Piaget and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
