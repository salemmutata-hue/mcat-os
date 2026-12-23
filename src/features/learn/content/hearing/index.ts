import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { EarSteps, EarTable, HairSteps, LossLab, OwlLab, PianoLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 6A.3 Hearing: three lessons, in teaching order. */
export const hearing: LearnSubtopic = {
  code: '6A.3',
  hook: 'Air trembles, a drum follows, three tiny bones knock on a snail, and you hear your name.',
  passages: [
    {
      id: 'ears',
      title: 'Through air and through bone',
      text: ['Four people hear low and high tones, once through headphones (air) and once through a vibrator on the bone behind the ear. For each, the softest tone they notice is recorded (Table 1).'],
      figure: () => h(EarTable),
    },
  ],
  lessons: [
    {
      id: '6A.3-1',
      title: 'A drum, three bones and a snail',
      emoji: '🐌',
      blurb: 'The way of sound through the ear.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Talking to someone under water', emoji: '🏊', text: ['You call to a friend who is diving. They hear **almost nothing**. Nearly all sound bounces off the water.', 'But your own inner ear is **full of fluid**. By rights you should be just as deaf.', 'So something has to give the sound a **mighty push**.'] },
        { kind: 'animate', title: 'Follow the sound', visual: EarSteps, steps: ['**Outer ear:** pinna and ear canal catch the waves.', 'The **eardrum** (tympanic membrane) swings along.', '**Middle ear:** malleus, incus, stapes. The smallest bones you have.', 'The stirrup knocks on the **oval window**. The fluid in the **cochlea** moves.', '**Inner ear:** the organ of Corti makes nerve signals.'] },
        { kind: 'teach', title: 'Why the bones?', text: ['The eardrum is about **17 times** as large as the oval window. The same force on a **smaller area** means more **pressure**.', 'With the bones as a lever, it is about 20 times.', 'The **round window** bulges outward, so the fluid has somewhere to go. Fluid can’t be squeezed.', 'The **Eustachian tube** joins middle ear and throat. That’s the pop in your ears on a plane.'], remember: 'Large drum, small window: more pressure.' },
        { kind: 'check', question: { id: '6A.3-1a', prompt: 'What would happen if the round window were as hard as bone?', options: ['The fluid could hardly move', 'You’d hear better', 'The eardrum would tear', 'Only balance would suffer'], answer: 0, why: ['No give, no wave.', 'Much worse.', 'That isn’t why.', 'Hearing above all.'] } },
        { kind: 'teach', title: 'Two features of sound', text: ['**Frequency** (waves per second, Hz) → **pitch**.', '**Amplitude** → **loudness**, in decibels.', 'Humans hear about **20 to 20,000 Hz**. With age, the top is lost first.'], remember: 'Fast: high. Large: loud.' },
        { kind: 'mnemonic', title: 'The bones in order', phrase: 'HAS it arrived?', parts: [{ cue: 'H', means: 'Hammer (malleus)' }, { cue: 'A', means: 'Anvil (incus)' }, { cue: 'S', means: 'Stirrup (stapes)' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Where in the ear?', intro: 'Match part and region.', pairs: [['Pinna', 'Outer ear'], ['Stirrup', 'Middle ear'], ['Cochlea', 'Inner ear'], ['Eardrum', 'Border of outer and middle']] },
        { kind: 'check', question: { id: '6A.3-1b', prompt: 'A flute plays the same note twice, the second time louder. What rose?', options: ['The amplitude', 'The frequency', 'The wavelength', 'The speed'], answer: 0, why: ['Same note: same frequency.', 'Then the note would be higher.', 'Same note, same wavelength.', 'It’s given by the air.'] } },
      ],
    },
    {
      id: '6A.3-2',
      title: 'Hairs that hear',
      emoji: '🌾',
      blurb: 'Hair cells, and what goes wrong in hearing loss.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'Wind in the wheat', emoji: '🌾', text: ['Wind goes over a field of wheat, and all the stalks bend.', 'In your ear there are about **16,000** such stalks, tiny ones, in rows. Each concert bends them. Bend them too far, and they **break**.', 'And **none** grows back.'] },
        { kind: 'animate', title: 'A hair cell at work', visual: HairSteps, steps: ['Hair cells sit on the **basilar membrane**. Their “hairs” are **stereocilia**.', 'The membrane swings. The stereocilia bend. Fine threads (**tip links**) pull on channels.', 'The channels open. **K⁺ flows in** from the K⁺-rich fluid (**endolymph**).', '**Ca²⁺** enters, transmitter comes out, and the **spiral ganglion cells** of the **auditory nerve** fire.'] },
        { kind: 'teach', title: 'The K⁺ surprise', text: ['In a neuron, K⁺ flows **out** and calms it down.', 'Here K⁺ flows **in** and **excites**. Because the fluid outside the hairs has a great deal of K⁺.', 'Hair cells make **no action potentials**, only graded changes. The **nerve cells** behind them fire.'], remember: 'Ear: K⁺ in, awake. Neuron: K⁺ out, calm.' },
        { kind: 'check', question: { id: '6A.3-2a', prompt: 'A toxin cuts the tip links. What happens at a sound?', options: ['The hairs move, but the channels don’t open', 'The eardrum stands still', 'The nerve fires all the time', 'The basilar membrane tears'], answer: 0, why: ['Without threads, no pull.', 'It is far in front.', 'Without transmitter, hardly.', 'It keeps swinging.'] } },
        { kind: 'explore', title: 'Where does it get stuck?', text: 'Three causes, two kinds of hearing loss.', visual: () => h(LossLab) },
        { kind: 'mnemonic', title: 'K⁺ in the ear', phrase: 'In the ear, K comes in to say OK', parts: [{ cue: 'K comes in', means: 'K⁺ flows into the hair cell' }, { cue: 'OK', means: 'and excites it' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6A.3-2b', prompt: 'You hold a humming tuning fork to the bone behind the ear: loud. In front of the ear: almost nothing. What suggests this?', options: ['Conductive hearing loss', 'Dead hair cells', 'A cut nerve', 'Normal hearing'], answer: 0, why: ['The inner ear works, the way there is blocked.', 'Then both would be soft.', 'Then both would be silent.', 'Then the air path would be better.'] } },
      ],
    },
    {
      id: '6A.3-3',
      title: 'How high, and from where?',
      emoji: '🦉',
      blurb: 'Place theory, frequency theory, direction and the auditory pathway.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'The owl in the dark', emoji: '🦉', text: ['Pitch-dark barn. A mouse rustles. The owl flies and catches it, **without seeing** anything.', 'It only compared: which ear heard it **first**? Which **louder**?', 'You do the same when someone calls you from behind.'] },
        { kind: 'explore', title: 'The unrolled snail', text: 'Move the pitch and watch where it swings.', visual: () => h(PianoLab) },
        { kind: 'teach', title: 'Two theories of pitch', text: ['**Place theory:** each pitch has its **place** on the basilar membrane. High = **base**, low = **apex**.', '**Frequency theory:** the nerve fires **as often** as the wave comes. That works only for **low** tones, for a nerve can’t fire thousands of times a second.', 'Both are right, each in its range.', 'The map of pitches is kept all the way to the cortex: **tonotopic**.'], remember: 'High at the entrance, low at the end.' },
        { kind: 'explore', title: 'Where does it ring?', text: 'Move the bell around your head.', visual: () => h(OwlLab) },
        { kind: 'teach', title: 'The way to the brain', text: ['**Auditory nerve** (part of cranial nerve **VIII**) → **brainstem** (compares both ears in the **superior olive**) → **inferior colliculus** → **MGN** of the thalamus → **auditory cortex** in the **temporal lobe**.', 'Early on, each side hears from **both** ears. That’s why damage on one side of the brain rarely makes one ear deaf.'], remember: 'Nerve, brainstem, inferior colliculus, MGN, temporal lobe.' },
        { kind: 'check', question: { id: '6A.3-3a', prompt: 'A drum of 60 Hz and a whistle of 10,000 Hz. Which theory explains the whistle?', options: ['Only place theory', 'Only frequency theory', 'Neither', 'Weber’s law'], answer: 0, why: ['No nerve can keep pace with 10,000 waves a second.', 'It’s for the drum.', 'The whistle has its place.', 'That is about differences.'] } },
        { kind: 'mnemonic', title: 'Two colliculi', phrase: 'Superior sees, inferior is in the ear', parts: [{ cue: 'Superior sees', means: 'Superior colliculus: reflexes of sight' }, { cue: 'in the ear', means: 'Inferior colliculus: stop on the way of hearing' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Hearing or seeing?', rounds: [{ target: 'Tap what belongs to HEARING', hits: ['MGN', 'Inferior colliculus', 'Temporal lobe', 'Superior olive', 'Basilar membrane'], misses: ['LGN', 'Occipital lobe', 'Chiasm', 'Superior colliculus'], lesson: 'M for music, L for light.' }] },
        { kind: 'check', question: { id: '6A.3-3b', prompt: 'Why is it hard to tell whether a sound comes from straight ahead or from behind?', options: ['It reaches both ears equally soon and equally loud', 'The ears don’t work backward', 'It has no frequency', 'The owl disturbs'], answer: 0, why: ['Without a difference, the brain has nothing to compare. Turning the head helps.', 'They do hear it.', 'Every sound has one.', 'No.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Hearing', sources: [], note: 'From air to signal.' },
    { id: 1, parent: 0, label: 'Middle ear', sources: [], note: 'Hammer, anvil, stirrup: pressure.' },
    { id: 2, parent: 0, label: 'Hair cells', sources: [], note: 'K⁺ in, depolarized.' },
    { id: 3, parent: 2, label: 'Hearing loss', sources: [], note: 'Conductive or sensorineural.' },
    { id: 4, parent: 0, label: 'Pitch', sources: [], note: 'Place and frequency.' },
    { id: 5, parent: 0, label: 'Direction', sources: [], note: 'Sooner and louder.' },
    { id: 6, parent: 0, label: 'Pathway', sources: [], note: 'MGN, temporal lobe.' },
  ],
  connections: [
    { code: '4D.1', label: 'Sound', why: 'Frequency, intensity and decibels.' },
    { code: '4B.1', label: 'Fluids', why: 'Pressure is force per area.' },
    { code: '3A.2', label: 'Nerve cell', why: 'What K⁺ does elsewhere.' },
    { code: '6A.4', label: 'Other senses', why: 'The neighbors in the inner ear keep balance.' },
    { code: '7A.1', label: 'Biological bases', why: 'The temporal lobe.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 6A.', 'Scope and key rules follow a point list made from UWorld Behavioral Sciences (chapter 11), your Khan Academy notes and your review sheet. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Pressure gain, kinds of hearing loss, bone conduction, the map of pitches (Greenwood’s formula) and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
