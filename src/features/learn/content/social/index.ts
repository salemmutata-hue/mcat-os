import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { CallTable, CrowdLab, ForageLab, HawkLab, KinLab, LikeLab, MateLab, RoomSteps, StyleLab, SupportLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 8C.3 Social behavior: four lessons, in teaching order. */
export const social: LearnSubtopic = {
  code: '8C.3',
  hook: 'A squirrel sees a hawk and SCREAMS. Now the hawk knows exactly where it is. Why on earth does it do that?',
  passages: [
    {
      id: 'calls',
      title: 'Who raises the alarm?',
      text: ['In ground squirrels daughters stay near their mother, while sons move away and settle among strangers. For three summers a team counts who gives an alarm call when a predator comes, and how many callers are caught (Table 1).'],
      figure: () => h(CallTable),
    },
  ],
  lessons: [
    {
      id: '8C.3-1',
      title: 'Liking and belonging',
      emoji: '🧸',
      blurb: 'Attraction and attachment.',
      covers: [0, 2],
      slides: [
        { kind: 'story', title: 'Two mothers', emoji: '🐒', text: ['One mother is made of **wire** and has a bottle of milk. The other is made of **soft cloth** and has nothing. Which one does the baby monkey sit on all day?', 'On the **soft** one. For the bottle it only leans over. Harry Harlow showed: love isn’t about food. (The experiments were cruel. Today they’d hardly be allowed.)'] },
        { kind: 'explore', title: 'Why do we like someone?', text: 'Five reasons.', visual: () => h(LikeLab) },
        { kind: 'animate', title: 'The Strange Situation', visual: RoomSteps, steps: ['Mary **Ainsworth** watched one-year-olds in an unfamiliar playroom.', 'A stranger comes in. Fear of strangers is normal from about 8 months on.', 'The caregiver goes out for a short time.', 'What counts most is the **reunion**.', 'A **securely** attached child seeks comfort, is comforted, and explores again.'] },
        { kind: 'explore', title: 'Four styles', text: 'Match the child.', visual: () => h(StyleLab) },
        { kind: 'teach', title: 'Attachment', text: ['**Attachment:** a deep bond with a caregiver. John Bowlby: it’s inborn, because it protects.', '**Secure** is the most common (about 60% of the children in the early studies), and grows from reliable, warm care. **Insecure:** avoidant, ambivalent, disorganized.', 'It has an influence on later relationships, but it’s **no fate**: new experiences change it.', '**Oxytocin** strengthens bonds, in animals and probably in us.'], remember: 'Secure: cries, is comforted, plays on.' },
        { kind: 'match', title: 'Parenting styles', intro: 'How much warmth, how many limits?', pairs: [['“Because I say so!” Strict, little warmth', 'Authoritarian'], ['“Do what you like, darling.” Warm, few limits', 'Permissive'], ['“I see you’re angry. It’s still bedtime.” Warm AND clear limits', 'Authoritative (best average outcomes in studies)']] },
        { kind: 'mnemonic', title: 'Three reasons', phrase: 'Friends Next Door Seem Right', parts: [{ cue: 'Next Door', means: 'Nearness (proximity)' }, { cue: 'Seem', means: 'Similarity' }, { cue: 'Right', means: 'Repetition (mere exposure)' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8C.3-1a', prompt: 'Two children don’t cry when their mother leaves. One then plays on calmly WITH her on her return, the other turns away from her. Which one is avoidant?', options: ['The one that turns away', 'The one that plays with her', 'Both', 'Neither'], answer: 0, why: ['It’s the reunion that decides.', 'It seeks contact: that fits secure.', 'Not crying isn’t enough.', 'One is.'] } },
      ],
    },
    {
      id: '8C.3-2',
      title: 'Hurting and helping',
      emoji: '🤝',
      blurb: 'Aggression, altruism, and social support.',
      covers: [1, 3, 4],
      slides: [
        { kind: 'story', title: 'Smoke under the door', emoji: '🚪', text: ['You’re filling in a form in a waiting room. **Smoke** comes under the door. Alone, you’d get up at once.', 'But two others are sitting there and calmly go on writing. So it’s probably nothing? You look at them. They look at **you**.'] },
        { kind: 'explore', title: 'Who helps?', text: 'Add people.', visual: () => h(CrowdLab) },
        { kind: 'teach', title: 'Helping', text: ['**Altruism:** helping at a cost to oneself. Reasons: **empathy**, returned favors, good reputation, relatives.', '**Bystander effect:** the more watch, the less each one does. To help one has to: **notice** it, take it for an **emergency**, feel **responsible**, know **how**, and do it.', 'In clear, dangerous emergencies people help even in groups quite often.'], remember: 'Someone has to be first. Be the one.' },
        { kind: 'teach', title: 'Aggression', text: ['**Aggression:** behavior meant to harm somebody.', '**Biology:** the **amygdala** sounds the alarm, too little brake from the **frontal** lobe, **testosterone** has a small part, genes too: identical twins are more **alike** in it than fraternal ones.', '**Mind:** **frustration**, pain, heat; whoever gets their way by it does it again; copying (**7C.3**).', '**Surroundings:** crowds and anonymity (deindividuation, **7B.1**), scripts in the head.'], remember: 'Little brake, lots of frustration, bad models.' },
        { kind: 'explore', title: 'Five kinds of support', text: 'Which one is it?', visual: () => h(SupportLab) },
        { kind: 'mnemonic', title: 'Social support', phrase: 'Every Elephant Instantly Takes Care', parts: [{ cue: 'Every', means: 'Emotional: comfort' }, { cue: 'Elephant', means: 'Esteem: “You can do it”' }, { cue: 'Instantly', means: 'Informational: advice' }, { cue: 'Takes', means: 'Tangible: things, a hand' }, { cue: 'Care', means: 'Companionship: being there' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8C.3-2a', prompt: 'Why might a person be helped sooner on an empty country road than in a full shopping street?', options: ['The one who comes by feels solely responsible', 'Country people are better', 'There’s less noise', 'In cities nobody has a phone'], answer: 0, why: ['No diffusion of responsibility.', 'It’s about the situation (8B.1!).', 'That may play a part, but isn’t the main point.', 'No.'] } },
      ],
    },
    {
      id: '8C.3-3',
      title: 'Lunch and love',
      emoji: '🫐',
      blurb: 'Animals: finding food, finding mates.',
      covers: [5, 6, 7],
      slides: [
        { kind: 'story', title: 'The picky crow', emoji: '🐚', text: ['Crows drop whelks onto rocks. Always the **big** ones, always from about **five** meters. Smaller ones don’t break. Higher flights cost too much.', 'As if they had a calculator under their wing.'] },
        { kind: 'explore', title: 'Near or far?', text: 'How long may the way be?', visual: () => h(ForageLab) },
        { kind: 'teach', title: 'Foraging', text: ['**Optimal foraging:** as much energy as possible per effort, time and **danger**.', '**Alone:** needn’t share. **In a group:** more eyes for enemies, larger prey, but more mouths.', 'Behavior is partly **inborn**, partly **learned**: young ones copy how it’s done (**7C.3**).', '**Selection** works on behavior too, if it’s heritable and helps reproduction.'], remember: 'Not the biggest meal, but the best rate.' },
        { kind: 'explore', title: 'Who with whom?', text: 'Five cases.', visual: () => h(MateLab) },
        { kind: 'teach', title: 'Finding mates', text: ['**Random**, **assortative** (alike), or **disassortative** (different). None of them is best everywhere.', '**Sexual selection:** by **choice** (the peacock’s tail) or by **competition** (antlers).', 'What do choosers gain? **Direct** benefits (food, territory, care) or **good genes**. Costly ornaments are honest signs.', 'Mating with close relatives brings hidden recessive alleles together (**1C.2**).'], remember: 'Choice makes ornaments, competition makes weapons.' },
        { kind: 'mnemonic', title: 'Mating', phrase: 'ASSOrtative: ASSOciates alike. DISassortative: DISsimilar', parts: [{ cue: 'ASSOciates alike', means: 'Like with like' }, { cue: 'DISsimilar', means: 'Different with different' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8C.3-3a', prompt: 'A hawk appears over the bush with the most berries. The birds go to the poorer bush. Does that contradict optimal foraging?', options: ['No, danger counts as a cost', 'Yes, they take less energy', 'Yes, they don’t calculate', 'No, they aren’t hungry'], answer: 0, why: ['Energy isn’t worth anything if you’re eaten.', 'The danger belongs in the sum.', 'They don’t need to; selection did.', 'Not said.'] } },
      ],
    },
    {
      id: '8C.3-4',
      title: 'Why the squirrel screams',
      emoji: '📣',
      blurb: 'Game theory, altruism in animals, and inclusive fitness.',
      covers: [8, 9, 10],
      slides: [
        { kind: 'story', title: 'Two brothers or eight cousins', emoji: '🍺', text: ['The biologist J. B. S. Haldane was asked, so the story goes, whether he’d give his life for a brother. “**No**”, he said. “But for **two brothers**, or **eight cousins**.”', 'It’s a joke, but the sum is good: 2 × ½ = 1 and 8 × ⅛ = 1. That’s exactly **break-even**. To pay off, it would take a third brother.'] },
        { kind: 'explore', title: 'Scream or keep quiet?', text: 'Hamilton’s rule.', visual: () => h(KinLab) },
        { kind: 'teach', title: 'Inclusive fitness', text: ['**Direct** fitness: one’s own offspring. **Indirect:** additional offspring of **relatives** thanks to one’s help. Together: **inclusive fitness**.', '**Kin selection:** relatives carry copies of the same alleles. Helping them helps those alleles.', '**Among strangers:** “today me, tomorrow you” (**reciprocal altruism**). Vampire bats share blood with those that have shared before.', 'It isn’t “for the good of the species”.'], remember: 'r × B > C' },
        { kind: 'explore', title: 'Hawk or dove?', text: 'Change the share of hawks.', visual: () => h(HawkLab) },
        { kind: 'teach', title: 'Game theory', text: ['**Game theory:** what’s best for me depends on what the **others** do.', '**Evolutionarily stable strategy:** once it’s common, no other one can push it out. Often it’s a **mixture**.', 'Here no one thinks. The “players” are inherited ways of behaving, the “prize” is offspring.'], remember: 'What’s rare often pays. What’s common often doesn’t.' },
        { kind: 'mnemonic', title: 'Hamilton', phrase: 'Real Brothers Count', parts: [{ cue: 'Real', means: 'r: relatedness' }, { cue: 'Brothers', means: 'B: benefit to the other' }, { cue: 'Count', means: 'C: cost to oneself' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8C.3-4a', prompt: 'Worker bees have no young of their own, but raise their queen’s. Why can such behavior spread?', options: ['The queen’s young are their siblings and carry the same alleles', 'It’s good for the species', 'They chose it', 'They’re paid'], answer: 0, why: ['Indirect fitness.', 'That’s not how selection works.', 'No.', 'No.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'With each other', sources: [], note: 'People and animals.' },
    { id: 1, parent: 0, label: 'Liking', sources: [], note: 'Near, alike, familiar.' },
    { id: 2, parent: 1, label: 'Attachment', sources: [], note: 'Harlow, Ainsworth: look at the reunion.' },
    { id: 3, parent: 0, label: 'Hurting and helping', sources: [], note: 'Amygdala, frustration. Bystanders.' },
    { id: 4, parent: 0, label: 'Food and mates', sources: [], note: 'Best rate, choice and competition.' },
    { id: 5, parent: 0, label: 'Sums of nature', sources: [], note: 'r × B > C. Hawk and dove.' },
  ],
  connections: [
    { code: '1C.5', label: 'Evolution', why: 'Selection acts on behavior, too.' },
    { code: '7B.1', label: 'Presence of others', why: 'Bystanders and crowds.' },
    { code: '7C.3', label: 'Observational learning', why: 'Aggression and helping are copied.' },
    { code: '6C.2', label: 'Stress', why: 'Support is a shield.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 8C.', 'Written with a point list from your Khan notes, identity and social interaction answers, demographics answers and social psychology class guide. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Hamilton’s rule, hawk and dove, crows and whelks, vampire bats, mice and MHC, the smoke study, Haldane’s joke, the descriptions of the parenting styles and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
