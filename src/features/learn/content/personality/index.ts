import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { DefenseLab, IcebergSteps, NoiseLab, NoiseTable, OceanLab, SelfLab, SituationLab, StageStrip, TriangleLab, ViewLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 7A.2 Personality: four lessons, in teaching order. */
export const personality: LearnSubtopic = {
  code: '7A.2',
  hook: 'Why are you like that? Seven schools give seven answers to the same question.',
  passages: [
    {
      id: 'noise',
      title: 'Learning with noise',
      text: ['A questionnaire sorts students into introverts and extraverts. In each group, half are assigned at random to learn 30 words in a quiet room, the other half in a room with loud café noise.', 'Afterward everyone writes down as many words as they remember (Table 1).'],
      figure: () => h(NoiseTable),
    },
  ],
  lessons: [
    {
      id: '7A.2-1',
      title: 'Freud: three voices in your head',
      emoji: '🧊',
      blurb: 'Id, ego, superego and the tricks of the mind.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'The last piece of cake', emoji: '🍰', text: ['It sits in the fridge. It belongs to your roommate. One voice shouts: **“Eat it! Now!”** A second hisses: **“Shame on you, thief.”** A third sighs: **“How about we ask? Or buy one?”**', 'Sigmund Freud made a whole theory out of these three.'] },
        { kind: 'animate', title: 'The iceberg', visual: IcebergSteps, steps: ['Like an iceberg, most of the mind is **unconscious**, said Freud. Just below the surface is the **preconscious**: what you can recall if you try.', '**Id:** there from birth. Drives. **Pleasure principle.**', '**Superego:** the inner judge, learned from parents and society. **Morals.** Partly conscious.', '**Ego:** the go-between. **Reality principle.** Partly conscious.'] },
        { kind: 'teach', title: 'When the ego is squeezed', text: ['If id and superego fight, **anxiety** arises. The ego protects itself with **defense mechanisms**.', 'Two rules hold for all of them:', '• they run **unconsciously**', '• they **bend reality** a little', 'Everyone has them. They become a problem only when they run the show.'], remember: 'If you do it on purpose, it is no defense mechanism.' },
        { kind: 'explore', title: 'Eight tricks', text: 'Read the scene and choose the defense.', visual: () => h(DefenseLab) },
        { kind: 'teach', title: 'The ones people mix up', text: ['• **Projection:** MY feeling, in someone else. “He hates me!”', '• **Displacement:** MY feeling, at someone else. The dog gets it.', '• **Reaction formation:** the OPPOSITE feeling, shown loudly.', '• **Repression:** it is gone from memory. **Denial:** it isn’t true.', '• **Sublimation:** the only one that makes something good for all.'], remember: 'Projection: in you. Displacement: at you.' },
        { kind: 'explore', title: 'Five stages', text: 'Freud thought the source of pleasure wanders as we grow. (He called them psychosexual stages.)', visual: () => h(StageStrip) },
        { kind: 'mnemonic', title: 'The five stages', phrase: 'Old Age Pensioners Love Grapes', parts: [{ cue: 'Old', means: 'Oral' }, { cue: 'Age', means: 'Anal' }, { cue: 'Pensioners', means: 'Phallic' }, { cue: 'Love', means: 'Latent' }, { cue: 'Grapes', means: 'Genital' }], note: 'A classic student mnemonic.' },
        { kind: 'check', question: { id: '7A.2-1a', prompt: 'A man cheats on his partner and constantly accuses THEM of being unfaithful. What is it?', options: ['Projection', 'Displacement', 'Regression', 'Sublimation'], answer: 0, why: ['He sees his own deed in someone else.', 'Then he would aim a feeling at a safer target.', 'Then he would act like a child.', 'Nothing useful comes of it.'] } },
        { kind: 'check', question: { id: '7A.2-1b', prompt: 'Which voice says: “Finish your homework first, or be ashamed”?', options: ['Superego', 'Id', 'Ego', 'All three'], answer: 0, why: ['The judge.', 'It wants to play now.', 'It would work out a plan: half now, half after dinner.', 'Only one judges.'] } },
      ],
    },
    {
      id: '7A.2-2',
      title: 'After Freud, and the hopeful ones',
      emoji: '🌱',
      blurb: 'Jung, Adler, Horney; Maslow and Rogers.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'Two plants', emoji: '🪴', text: ['One stands in the sun and is watered. The other stands in the cellar. The one in the cellar isn’t **bad**. It bends toward every crack of light.', 'That’s how **humanists** see people: everyone wants to grow. If someone doesn’t, ask what’s missing.'] },
        { kind: 'teach', title: 'Freud’s students go their own way', text: ['• **Carl Jung:** besides your own unconscious there is a **collective** one, shared by all. In it live **archetypes**: hero, mother, shadow, mask (persona).', '• **Alfred Adler:** not sex, but **striving for superiority** drives us. A child who feels small wants to become strong (inferiority complex).', '• **Karen Horney:** what counts is **security** in childhood, not penis envy. Anxiety comes from a lack of warmth.', 'What they share: **social** forces matter more, drives less.'], remember: 'Jung: shared images. Adler: from small to strong. Horney: warmth.' },
        { kind: 'explore', title: 'Two selves', text: 'Slide them together. That’s how Rogers explains well-being.', visual: () => h(SelfLab) },
        { kind: 'teach', title: 'Rogers and Maslow', text: ['**Carl Rogers:** a child needs **unconditional positive regard**: “I love you, even if I don’t like what you did.” Then real and ideal self can meet: **congruence**.', '**Conditions of worth** (“I love you **if** you win”) push them apart.', '**Abraham Maslow:** at the top of all needs stands **self-actualization**: becoming who you can be. The pyramid is built in **7A.4**.', '**Weakness:** beautiful, but hard to measure.'], remember: 'Rogers: loved as you are. Maslow: become who you can be.' },
        { kind: 'check', question: { id: '7A.2-2a', prompt: 'Which sentence shows unconditional positive regard?', options: ['“I’m angry about the vase, and I love you.”', '“If you get an A, I’ll be proud of you.”', '“You never make mistakes.”', '“Do what you want, I don’t care.”'], answer: 0, why: ['The deed is criticized, the person is not.', 'That is a condition.', 'That isn’t true.', 'That is indifference.'] } },
        { kind: 'match', title: 'Who said it?', intro: 'Match idea and person.', pairs: [['Archetypes', 'Jung'], ['Striving for superiority', 'Adler'], ['Congruence of the self', 'Rogers'], ['Self-actualization', 'Maslow']] },
        { kind: 'mnemonic', title: 'The successors', phrase: 'Jung is YOUNG and dreams of heroes, Adler the EAGLE wants to the top, Horney wants HOME', parts: [{ cue: 'Young dreamer', means: 'Jung: archetypes' }, { cue: 'Eagle', means: 'Adler: superiority (Adler is German for eagle)' }, { cue: 'Home', means: 'Horney: security, relationships' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7A.2-2b', prompt: 'What do humanists criticize about Freud?', options: ['He sees people as driven, not as free and growing', 'He measures too much', 'He praises reward and punishment', 'He believes only in genes'], answer: 0, why: ['They stress free will and the healthy person.', 'He hardly measured.', 'That is behaviorist.', 'That is biological.'] } },
      ],
    },
    {
      id: '7A.2-3',
      title: 'Traits and biology',
      emoji: '🌊',
      blurb: 'Allport, Cattell, Eysenck, the Big Five, and what sits in the genes.',
      covers: [3, 5],
      slides: [
        { kind: 'story', title: 'Eighteen thousand words', emoji: '📖', text: ['1936. Gordon Allport and a colleague go through the dictionary and note every word for how a person can be: funny, stingy, brave, grumpy… nearly **18,000**.', 'Too many! Does “talkative” go with “sociable”? With “cheerful”? If you sort by what goes **together**, five baskets are left in the end.'] },
        { kind: 'teach', title: 'From thousands to five', text: ['• **Allport:** three kinds. **Cardinal** (colors a whole life, rare), **central** (5 to 10 that describe you), **secondary** (only at times).', '• **Cattell:** **16** source traits under the visible surface traits.', '• **Eysenck:** three scales: **P**sychoticism, **E**xtraversion, **N**euroticism.', '• **Big Five** (McCrae and Costa): **OCEAN**.', 'All but Allport used **factor analysis**: math that finds which answers go together.'], remember: 'Allport 3 kinds, Cattell 16, Eysenck 3 scales, Big 5.' },
        { kind: 'explore', title: 'Build a person', text: 'Five scales. Set them for someone you know.', visual: () => h(OceanLab) },
        { kind: 'mnemonic', title: 'The Big Five and Eysenck', phrase: 'Swim in the OCEAN with a PEN', parts: [{ cue: 'O C E A N', means: 'Openness, Conscientiousness, Extraversion, Agreeableness, Neuroticism' }, { cue: 'P E N', means: 'Psychoticism, Extraversion, Neuroticism (Eysenck)' }], note: 'OCEAN and PEN are classic; the picture is ours.' },
        { kind: 'check', question: { id: '7A.2-3a', prompt: 'Someone is always 10 minutes early, plans the week and never forgets a birthday. What is high?', options: ['Conscientiousness', 'Openness', 'Neuroticism', 'Extraversion'], answer: 0, why: ['Orderly and reliable.', 'That is about new ideas.', 'That is about worry.', 'That is about company.'] } },
        { kind: 'explore', title: 'Library or café?', text: 'Move the noise. Where does each of them work best?', visual: () => h(NoiseLab) },
        { kind: 'teach', title: 'The biological view', text: ['• **Eysenck:** introverts are **more aroused** by nature and look for quiet. Extraverts look for the kick.', '• **Twins** raised apart are still strikingly alike in personality. Rough share of genes in the differences: **about half**.', '• **Gray:** a **brake** system (avoid punishment) and a **gas** system (seek reward), different in strength.', '**Careful:** “half” holds for a group. And a gene never makes a trait alone. More in **7A.1**.'], remember: 'The trait view describes, the biological view explains.' },
        { kind: 'check', question: { id: '7A.2-3b', prompt: 'What is a common criticism of the trait view?', options: ['It describes, but says little about why or about the situation', 'It is based on dreams', 'It has no questionnaires', 'It believes in free will too much'], answer: 0, why: ['“He is loud because he is extraverted” goes in a circle.', 'That is Freud.', 'It has many.', 'That is said of humanists.'] } },
      ],
    },
    {
      id: '7A.2-4',
      title: 'Learned, thought, or just the situation?',
      emoji: '🎭',
      blurb: 'Skinner, Bandura, and one student seen by seven schools.',
      covers: [0, 4, 6, 7],
      slides: [
        { kind: 'story', title: 'The loud mouse', emoji: '🎭', text: ['Nora says no word in class. In the evening she stands on a stage in front of 200 people and sings.', 'Which is the **real** Nora? Perhaps the question is wrong.'] },
        { kind: 'teach', title: 'Behaviorist: habits', text: ['**B. F. Skinner:** personality is the sum of **learned habits**. What is rewarded stays, what is punished goes.', 'No unconscious, no self, only what can be **seen**.', '“Nora is silent” = silence was reinforced: nobody laughs.', 'So change the consequences and you change the person. How that works is learned in **7C**.'], remember: 'Behaviorists: you are what you were rewarded for.' },
        { kind: 'explore', title: 'Bandura’s triangle', text: 'Push one corner and watch what the others do.', visual: () => h(TriangleLab) },
        { kind: 'teach', title: 'Social cognitive', text: ['**Albert Bandura:** we also learn by **watching**, and we **think** about it.', '• **Reciprocal determinism:** person, behavior and environment push on one another.', '• **Self-efficacy:** “I can do this.” That belief alone changes what you try.', '**Difference from Skinner:** for him the environment shapes a passive person. For Bandura the person also **chooses and shapes** the environment.'], remember: 'Skinner: one arrow. Bandura: arrows both ways.' },
        { kind: 'check', question: { id: '7A.2-4a', prompt: 'A funny child chooses the theater club, gets laughs there and becomes even funnier. Which view fits best?', options: ['Social cognitive', 'Psychoanalytic', 'Trait', 'Strictly behaviorist'], answer: 0, why: ['The person chooses the environment, and the environment works back.', 'No hidden conflict.', 'It would only say: funny.', 'It explains the laughs, but not the choosing.'] } },
        { kind: 'explore', title: 'Person or situation?', text: 'How many evenings must you know someone before you can predict them?', visual: () => h(SituationLab) },
        { kind: 'teach', title: 'The situational view', text: ['**Walter Mischel** (1968): people act less steadily than we think. The same person is honest at the register and cheats at cards.', '**The answer today:** a **single** act is explained strongly by the **situation**, the **average** over many by **traits**.', 'Often the pattern itself is steady: “loud **if** on stage, quiet **if** in class.”', 'We underestimate the situation above all in **others**. That error gets its own lesson in **8B**.'], remember: 'One act: situation. The average: trait.' },
        { kind: 'explore', title: 'Seven schools, one Nora', text: 'Let each explain why she doesn’t raise her hand.', visual: () => h(ViewLab) },
        { kind: 'match', title: 'Which school speaks?', intro: 'Match the key word.', pairs: [['Unconscious conflict', 'Psychoanalytic'], ['Reinforcement', 'Behaviorist'], ['Growth, free will', 'Humanistic'], ['Self-efficacy', 'Social cognitive']] },
        { kind: 'mnemonic', title: 'Seven schools', phrase: 'People Have Traits, But Behavior Still Shifts', parts: [{ cue: 'People', means: 'Psychoanalytic' }, { cue: 'Have', means: 'Humanistic' }, { cue: 'Traits', means: 'Trait' }, { cue: 'But', means: 'Biological' }, { cue: 'Behavior', means: 'Behaviorist' }, { cue: 'Still', means: 'Social cognitive' }, { cue: 'Shifts', means: 'Situational' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7A.2-4b', prompt: 'You want to know whether an applicant is reliable. What predicts it best?', options: ['Their average over many jobs and weeks', 'One coffee together', 'Their dreams', 'Their handwriting'], answer: 0, why: ['Many situations bring the trait to light.', 'That is one situation.', 'There is no evidence for it.', 'There is no evidence for it.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Personality', sources: [], note: 'Steady patterns of thinking, feeling, acting.' },
    { id: 1, parent: 0, label: 'Psychoanalytic', sources: [], note: 'Id, ego, superego. Defenses.' },
    { id: 2, parent: 1, label: 'Jung, Adler, Horney', sources: [], note: 'More social, less drive.' },
    { id: 3, parent: 0, label: 'Humanistic', sources: [], note: 'Growth. Rogers, Maslow.' },
    { id: 4, parent: 0, label: 'Trait', sources: [], note: 'OCEAN, PEN, 16, cardinal.' },
    { id: 5, parent: 4, label: 'Biological', sources: [], note: 'Arousal, twins.' },
    { id: 6, parent: 0, label: 'Learned', sources: [], note: 'Skinner: habits. Bandura: triangle.' },
    { id: 7, parent: 0, label: 'Situation', sources: [], note: 'One act against the average.' },
  ],
  connections: [
    { code: '7A.1', label: 'Biological bases of behavior', why: 'Temperament and twins.' },
    { code: '7A.4', label: 'Motivation', why: 'Maslow’s pyramid and arousal.' },
    { code: '8A.2', label: 'Formation of identity', why: 'Freud beside Erikson and Kohlberg.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 7A.', 'Scope and key rules follow a point list made from your books: your Khan Academy psychology notes, McGraw-Hill 500 Behavioral Sciences, your personality question set and the MCAT Review Sheets. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Repression, denial, the ages of the stages, Gray’s two systems, Mischel, the 18,000 words, self-efficacy, the averaging formula and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except where noted) and questions are original, written for MCAT OS. The passage data and curves are made up for practice.'],
}
