import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ArcLab, BodyMap, CordSteps, CutLab, GasLab, HeartTable, StressSteps, WireSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3A.1 Nervous system: four lessons, in teaching order. */
export const nervous: LearnSubtopic = {
  code: '3A.1',
  hook: 'Your foot leaves the nail before you know that you stepped on it.',
  passages: [
    {
      id: 'heart',
      title: 'Gas, brake, and neither',
      text: ['The heart gets nerves from both parts of the autonomic nervous system. To find out how strongly each works at rest, volunteers lie still and are given two drugs.', 'Drug P blocks the receptors for acetylcholine on the heart, drug S those for norepinephrine. The heart rate is measured after each (Table 1).'],
      figure: () => h(HeartTable),
    },
  ],
  lessons: [
    {
      id: '3A.1-1',
      title: 'The control room',
      emoji: '🧠',
      blurb: 'What the nervous system does, and how it is built.',
      covers: [0, 1, 2, 3, 4],
      slides: [
        { kind: 'story', title: 'Catch!', emoji: '⚾', text: ['Someone shouts, a ball flies toward you. Your eyes see it, your brain works out the path, your legs step aside, your hand closes. All in less than a second.', 'Hundreds of muscles, and nobody trips over anybody else. For this the body needs a **control room** and a lot of **cable**.'] },
        { kind: 'teach', title: 'Three jobs', text: ['**1. Take in:** what is happening outside and inside?', '**2. Work it out:** compare, remember, decide (**integration**).', '**3. Answer:** move muscles, drive glands.', 'It holds all organs together (**high-level control**) and lets you **adapt**: you shiver in the cold, you learn that the stove is hot.'], remember: 'In, think, out.' },
        { kind: 'explore', title: 'The map', text: 'Tap brain, cord and both kinds of fiber.', visual: () => h(BodyMap) },
        { kind: 'teach', title: 'Two halves, three neurons', text: ['**Central** (CNS): brain and spinal cord.', '**Peripheral** (PNS): everything else. 31 pairs of spinal nerves and most of the 12 pairs of cranial nerves.', '• **Sensory** neurons (**a**fferent): **a**rrive at the CNS', '• **Motor** neurons (**e**fferent): **e**xit the CNS, to an effector: a muscle or gland', '• **Interneurons**: in between, inside the CNS. By far the **most**.'], remember: 'Afferent arrives, efferent exits.' },
        { kind: 'check', question: { id: '3A.1-1a', prompt: 'A neuron tells your salivary gland to get going. What kind is it?', options: ['Efferent', 'Afferent', 'Interneuron', 'Sensory'], answer: 0, why: ['It leads out, to an effector. Glands count too.', 'That would bring news in.', 'It leaves the CNS.', 'It gives an order.'] } },
        { kind: 'animate', title: 'A slice of spinal cord', visual: CordSteps, steps: ['**Gray matter:** cell bodies and dendrites, a butterfly inside. **White matter:** axons in fatty myelin, outside. Its tracts going **up** are sensory, those going **down** are motor. In the **brain** it is the other way around: gray outside, white inside.', '**Sensory** fibers enter at the **back** (dorsal). Their cell bodies sit in a knot just outside, the **dorsal root ganglion**.', '**Motor** fibers leave at the **front** (ventral). Their cell bodies sit in the gray matter.', 'Soon after, both run together in one **spinal nerve**.'] },
        { kind: 'match', title: 'Same thing, two names', intro: 'It depends on whether it lies inside or outside the CNS.', pairs: [['Cell bodies, outside', 'Ganglion'], ['Cell bodies, inside', 'Nucleus'], ['Bundle of axons, outside', 'Nerve'], ['Bundle of axons, inside', 'Tract']] },
        { kind: 'mnemonic', title: 'Two in one', phrase: 'SAME DAVE', parts: [{ cue: 'SAME', means: 'Sensory Afferent, Motor Efferent' }, { cue: 'DAVE', means: 'Dorsal Afferent, Ventral Efferent' }], note: 'A classic, widely used mnemonic.' },
        { kind: 'teach', title: 'Who does what in the brain?', text: ['Just the overview, the details come in 7A:', '• **cerebrum:** thinking, senses, movement on purpose', '• **cerebellum:** balance, smooth movement', '• **brainstem:** breathing, heartbeat, waking', '• **thalamus:** relay station for the senses', '• **hypothalamus:** hunger, thirst, temperature, **hormones**'], remember: 'The deeper, the older, the more vital.' },
        { kind: 'check', question: { id: '3A.1-1b', prompt: 'The dorsal root of a spinal nerve is cut. What is lost in that patch of the body?', options: ['Feeling', 'Movement', 'Both', 'Neither'], answer: 0, why: ['Only sensory fibers enter at the back.', 'Those leave at the front.', 'That would be so for the whole spinal nerve.', 'All news comes through there.'] } },
      ],
    },
    {
      id: '3A.1-2',
      title: 'Gas and brake',
      emoji: '🏎️',
      blurb: 'Sympathetic against parasympathetic.',
      covers: [5],
      slides: [
        { kind: 'story', title: 'Lunch and a bear', emoji: '🐻', text: ['You sit in the grass after a big lunch. Heart slow, stomach busy, eyes half shut. Then something growls behind you.', 'Within a second your heart races, your pupils are wide, your mouth is dry. Nobody asked you. A part of your nervous system works **without** your will.'] },
        { kind: 'teach', title: 'The family tree', text: ['The peripheral nervous system splits:', '• **somatic:** skeletal muscles and skin. On purpose (and reflexes).', '• **autonomic:** heart, vessels, gut, glands. By itself.', 'And the autonomic one again:', '• **sympathetic:** fight or flight, the **gas**', '• **parasympathetic:** rest and digest, the **brake**. Much of it runs in the **vagus** nerve.'], remember: 'Sympathetic: stress. Parasympathetic: peace.' },
        { kind: 'explore', title: 'Press the pedals', text: 'Watch all four organs at once. Which one goes the other way?', visual: () => h(GasLab) },
        { kind: 'teach', title: 'Antagonists', text: ['Most organs get **both**, and the two pull in **opposite** directions. So the body can steer finely, like a car with gas AND brake.', 'At rest both are on all the time. For the heart, the brake is the stronger one then.', '**Exceptions:** the **adrenal medulla** gets only sympathetic nerves. So do most blood vessels and sweat glands.'], remember: 'Two hands on one steering wheel.' },
        { kind: 'animate', title: 'One neuron or two', visual: WireSteps, steps: ['**Somatic:** one motor neuron goes all the way to the muscle.', '**Autonomic:** always **two** in a row. The **preganglionic** neuron has its cell body in the CNS, the **postganglionic** one in a **ganglion** outside. In the parasympathetic the ganglion lies close to the organ.', 'In the **sympathetic** the ganglion lies close to the spinal cord. The second neuron releases **norepinephrine**.', 'In the **adrenal medulla** the gland itself takes the place of the second neuron. It releases epinephrine **into the blood**.'] },
        { kind: 'teach', title: 'The transmitters', text: ['• **first** neuron (preganglionic): always **acetylcholine**', '• **second** (postganglionic), parasympathetic: **acetylcholine**', '• **second**, sympathetic: **norepinephrine** (exception: sweat glands, acetylcholine)', 'Where do they start? **Sympathetic:** middle of the cord (thoracic, lumbar). **Parasympathetic:** both ends (brainstem, sacral). (From top to bottom the cord is cervical, thoracic, lumbar, sacral.)'], remember: 'Only the last step of the gas pedal is norepinephrine.' },
        { kind: 'bubbles', title: 'Pop the bear mode', rounds: [{ target: 'SYMPATHETIC', hits: ['Wide pupils', 'More sugar in the blood', 'Wide airways', 'Racing heart'], misses: ['Much saliva', 'Busy gut', 'Slow heart'], lesson: 'Everything you need to run is turned up. Everything that can wait is turned down.' }] },
        { kind: 'mnemonic', title: 'Rest', phrase: 'Parachute: slows you down gently', parts: [{ cue: 'Para', means: 'Parasympathetic' }, { cue: 'Slows down', means: 'Heart rate, pupils, airways become smaller' }, { cue: 'Then you eat', means: 'Digestion and saliva go up' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3A.1-2a', prompt: 'Eye drops block acetylcholine receptors in the iris. What happens to the pupil?', options: ['It widens', 'It narrows', 'Nothing', 'It twitches'], answer: 0, why: ['The brake is gone, the gas wins. Eye doctors do it this way.', 'Acetylcholine narrows it, and that is blocked.', 'The pupil gets both kinds of nerve.', 'One side simply falls away.'] } },
        { kind: 'check', question: { id: '3A.1-2b', prompt: 'How do the somatic and the autonomic road differ?', options: ['Somatic: one neuron from the CNS. Autonomic: two', 'Somatic: two neurons. Autonomic: one', 'Only the somatic uses acetylcholine', 'Only the autonomic is efferent'], answer: 0, why: ['With a ganglion in between.', 'It is the reverse.', 'Both do.', 'Both lead out.'] } },
      ],
    },
    {
      id: '3A.1-3',
      title: 'Faster than thought',
      emoji: '🦵',
      blurb: 'Reflex arcs, spinal cord and brain.',
      covers: [6, 7, 8],
      slides: [
        { kind: 'story', title: 'The little hammer', emoji: '🔨', text: ['You sit at the doctor’s, your legs dangle. A tap below the kneecap, and your leg kicks. You didn’t want it to. You couldn’t have stopped it.', 'The tap has pulled a tendon. For your body this means: “Knees are giving way!” And the spinal cord acts, **before** the brain has heard about it.'] },
        { kind: 'explore', title: 'Follow the signal', text: 'Compare the two reflexes. What is new in the second?', visual: () => h(ArcLab) },
        { kind: 'teach', title: 'The five stations', text: ['**1.** receptor (senses)', '**2.** sensory neuron', '**3.** spinal cord', '**4.** motor neuron', '**5.** effector (acts)', '**Monosynaptic:** sensory straight to motor. One synapse. Knee jerk.', '**Polysynaptic:** at least one **interneuron**. Pulling away from a nail or the stove, and the other leg straightens to hold you.', 'Reflexes of the **autonomic** system are always polysynaptic.'], remember: 'Receptor, in, cord, out, effector.' },
        { kind: 'check', question: { id: '3A.1-3a', prompt: 'You burn your finger on a pan. In what order do things happen?', options: ['Hand pulls away, then it hurts', 'It hurts, then the hand pulls away', 'The brain gives the order, then the hand pulls away', 'Hand pulls away, and the brain never hears of it'], answer: 0, why: ['The arc through the cord is shorter than the road to the brain.', 'You don’t wait for the pain.', 'It isn’t needed for this.', 'It is told, only later.'] } },
        { kind: 'teach', title: 'A loop that calms itself', text: ['The knee jerk is a **feedback loop**:', 'muscle is **stretched** → sensor fires → the same muscle **contracts** → it is **no longer** stretched → sensor falls silent', 'So the answer removes its own cause: **negative feedback**. In this way your muscles keep you upright all day, without your thinking of it.'], remember: 'The answer switches off the alarm.' },
        { kind: 'explore', title: 'Play the doctor', text: 'Damage one road. What does the hammer tell you?', visual: () => h(CutLab) },
        { kind: 'teach', title: 'And the brain?', text: ['It isn’t needed for a spinal reflex, but it can **meddle**. You can hold on to a hot cup because it was expensive.', 'Most of the time it **dampens** spinal reflexes. If the road from the brain is cut, they become **stronger**. But it can also **boost** a reflex: the mere thought of a lemon makes your mouth water.', '**Supraspinal** circuits run through the brainstem or brain: blinking, keeping your balance, narrowing of the pupil in light.'], remember: 'The cord acts, the brain has a say.' },
        { kind: 'mnemonic', title: 'The arc', phrase: 'Really Smart Cats Move Elegantly', parts: [{ cue: 'Really', means: 'Receptor' }, { cue: 'Smart', means: 'Sensory neuron' }, { cue: 'Cats', means: 'Cord' }, { cue: 'Move', means: 'Motor neuron' }, { cue: 'Elegantly', means: 'Effector' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3A.1-3b', prompt: 'A doctor finds no knee jerk, but the patient feels the hammer clearly and can’t move the leg. What is damaged?', options: ['The motor side', 'The sensory side', 'The cord far above', 'The brain'], answer: 0, why: ['News gets in, no orders get out.', 'Then they wouldn’t feel anything.', 'Then the reflex would still be there.', 'The reflex doesn’t need it.'] } },
      ],
    },
    {
      id: '3A.1-4',
      title: 'Nerves meet hormones',
      emoji: '🐕',
      blurb: 'How brain and glands work together.',
      covers: [9, 0],
      slides: [
        { kind: 'story', title: 'The dog behind the fence', emoji: '🐕', text: ['A dog barks right next to you. You jump: that was the **nerve**. Your heart is still pounding after minutes: that is a **hormone**. And after a stressful week you sleep badly: that is one too.', 'One scare, three clocks.'] },
        { kind: 'animate', title: 'Two roads to the adrenal gland', visual: StressSteps, steps: ['The **hypothalamus** sits in the middle: part of the brain, and boss of the glands.', '**Fast road:** sympathetic nerves reach the adrenal **medulla**. Epinephrine shoots into the blood.', '**Slow road:** three hormones one after the other. At the end the adrenal **cortex** releases **cortisol**: more sugar, less inflammation.', 'Cortisol slows down hypothalamus **and** pituitary. The more there is, the less is ordered: **negative feedback**.'] },
        { kind: 'teach', title: 'Letter or loudspeaker', text: ['**Nerve:** milliseconds, one exact address, short.', '**Hormone:** seconds to days, through the blood to **all** cells, but only those with the **receptor** answer. Lasts longer.', 'The same molecule can do both: **norepinephrine** is a transmitter at a nerve ending and a hormone in the blood.', 'More on this in 3A.6 and 3A.7.'], remember: 'Nerves call, hormones broadcast.' },
        { kind: 'check', question: { id: '3A.1-4a', prompt: 'A patient takes a high dose of a cortisol copy for months. What happens to their ACTH?', options: ['It falls', 'It rises', 'It stays the same', 'It turns into cortisol'], answer: 0, why: ['The brain measures much “cortisol” and orders less.', 'Feedback here is negative.', 'The copy fits the same receptors.', 'It is a different kind of molecule.'] } },
        { kind: 'match', title: 'Nerve or hormone?', intro: 'Match the feature.', pairs: [['One exact target', 'Nerve'], ['Travels in the blood', 'Hormone'], ['Hypothalamus', 'Links the two'], ['Adrenal medulla', 'Nerve in, hormone out']] },
        { kind: 'mnemonic', title: 'Adrenal gland', phrase: 'Middle: quick Mail. Crust: slow Chemistry', parts: [{ cue: 'Middle, Mail', means: 'Medulla: nerve, epinephrine, seconds' }, { cue: 'Crust, Chemistry', means: 'Cortex: ACTH, cortisol, minutes to hours' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3A.1-4b', prompt: 'Why does your heart go on pounding for minutes after a scare?', options: ['Epinephrine is still in the blood', 'The nerves fire on without end', 'Cortisol has not come yet', 'The parasympathetic drives it'], answer: 0, why: ['It must first be broken down.', 'They stop quickly.', 'It isn’t the brake for this.', 'It slows the heart.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Nervous system', sources: [], note: 'In, think, out.' },
    { id: 1, parent: 0, label: 'Central', sources: [], note: 'Brain and spinal cord.' },
    { id: 2, parent: 0, label: 'Peripheral', sources: [], note: 'Afferent in at the back, efferent out at the front.' },
    { id: 3, parent: 2, label: 'Somatic', sources: [], note: 'Skeletal muscle, one neuron.' },
    { id: 4, parent: 2, label: 'Autonomic', sources: [], note: 'Two neurons in a row.' },
    { id: 5, parent: 4, label: 'Sympathetic', sources: [], note: 'Gas: norepinephrine at the end.' },
    { id: 6, parent: 4, label: 'Parasympathetic', sources: [], note: 'Brake: acetylcholine at the end.' },
    { id: 7, parent: 1, label: 'Reflex', sources: [], note: 'Closes in the cord. The brain hears of it later.' },
    { id: 8, parent: 1, label: 'Hypothalamus', sources: [], note: 'Bridge to the hormones.' },
  ],
  connections: [
    { code: '3A.2', label: 'Nerve cell', why: 'How one neuron works.' },
    { code: '4C.5', label: 'Nerve cell as a circuit', why: 'How the spike travels.' },
    { code: '3A.6', label: 'Hormones', why: 'The hypothalamus drives the glands.' },
    { code: '3B.8', label: 'Muscle system', why: 'The effector of most reflexes.' },
    { code: '3B.2', label: 'Circulatory system', why: 'Heart rate and vessels.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3A.', 'Scope and key rules follow a point list made from your books: Kaplan Biology 2026-27, chapter 4, pp. 263–274, your Endocrine and Nervous question set and the Kaplan Neuroanatomy sheet. The finished lessons were compared with them, and every answer key was worked by hand.', 'Sweat glands as an exception, blood vessels with only sympathetic nerves, the lumbar origin of the sympathetic, the heart without nerves, stronger reflexes after an injury of the cord, and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except where noted) and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
