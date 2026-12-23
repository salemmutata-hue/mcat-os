import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { CyclinLab, CycleLab, DishLab, DrugLab, FlowTable, GuardLab, MitosisSteps, PartsLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 2C.1 Mitosis: five lessons, in teaching order. */
export const mitosis: LearnSubtopic = {
  code: '2C.1',
  hook: 'While you read this sentence, millions of your cells are becoming two. Each time, two meters of thread have to be copied and shared out without a knot.',
  passages: [
    {
      id: 'flow',
      title: 'Where do the cells stand?',
      text: ['A researcher treats human cells with two drugs for a day. Then a machine measures the DNA content of each cell: the single amount means G1, the double amount G2 or M, anything between means S (Table 1).'],
      figure: () => h(FlowTable),
    },
  ],
  lessons: [
    {
      id: '2C.1-1',
      title: 'A day in the life of a cell',
      emoji: '🕰️',
      blurb: 'G1, S, G2, M, and the side road G0.',
      covers: [6],
      slides: [
        { kind: 'story', title: 'The bakery', emoji: '🥐', text: ['A bakery wants to open a second shop. First it **grows** and buys ovens. Then someone **copies the recipe book**, all of it, page by page. Then the copy is **checked**. Only on the last day do they split up.', 'The splitting makes the headlines. But most of the time was **preparation**.'] },
        { kind: 'explore', title: 'Once around the clock', text: 'Move through 24 hours. When does the DNA double, and what stays 46?', visual: () => h(CycleLab) },
        { kind: 'teach', title: 'The phases', text: ['**G1:** grow, make organelles. **S:** copy the DNA. **G2:** check, repair, prepare. **M:** divide.', '**Interphase** = G1 + S + G2, about **90%** of the time.', '**G0:** left the cycle. Nerve and heart muscle cells mostly **for good**, liver cells can **come back**.', '**How long is a phase?** Share of the cells in it × length of the cycle. 5% in M with 24 hours: 1.2 hours.'], remember: 'Grow, Synthesize, Get ready, Move apart.' },
        { kind: 'teach', title: 'Counting without tears', text: ['**Count the centromeres.** That’s the number of chromosomes.', 'After S: still **46** chromosomes, but **92** chromatids and twice the DNA.', 'In **anaphase** the centromeres part: for a moment **92** chromosomes. After division: 46 again.'], remember: 'One waist, one chromosome.' },
        { kind: 'mnemonic', title: 'Order', phrase: 'Go Sally Go, Make Children', parts: [{ cue: 'Go', means: 'G1' }, { cue: 'Sally', means: 'S' }, { cue: 'Go (again)', means: 'G2' }, { cue: 'Make', means: 'Mitosis' }, { cue: 'Children', means: 'Cytokinesis' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '2C.1-1a', prompt: 'A cell has 46 chromosomes and 92 chromatids. Where might it be?', options: ['G2', 'G1', 'G0', 'Right after cytokinesis'], answer: 0, why: ['Copied, but not yet divided.', '46 chromatids.', '46 chromatids.', '46 chromatids.'] } },
      ],
    },
    {
      id: '2C.1-2',
      title: 'The equipment',
      emoji: '🧰',
      blurb: 'Centrosomes, asters, spindle, kinetochores.',
      covers: [1, 2, 3],
      slides: [
        { kind: 'story', title: 'Tug-of-war with 46 ropes', emoji: '🪢', text: ['Two teams, 46 ropes, all pulled at the same time. Every rope needs a **grip**, every team an **anchor** in the ground. If a single one slips, somebody goes home with one too many.'] },
        { kind: 'explore', title: 'Light up the parts', text: 'Tap through all six.', visual: () => h(PartsLab) },
        { kind: 'teach', title: 'Who’s who', text: ['**Centrosome:** the organizing center (MTOC). In it two **centrioles**, each of nine microtubule triplets (**2A.3**). It’s copied in S.', '**Aster:** anchors the pole. **Spindle:** kinetochore fibers pull, polar fibers push the poles apart.', '**Centromere:** a stretch of **DNA**. **Kinetochore:** the **protein** on it. **Centriole:** in the **pole**. Three words, three things!', 'Plant cells have a spindle, but **no centrioles**.'], remember: 'Mere = waist, kineto = grip, riole = pole.' },
        { kind: 'match', title: 'Where does it belong?', intro: 'Four parts.', pairs: [['Joins the sisters', 'Centromere'], ['Motor grip made of protein', 'Kinetochore'], ['Star at the pole', 'Aster'], ['Nine triplets', 'Centriole']] },
        { kind: 'mnemonic', title: 'Kinetochore', phrase: 'KINETo moves, so grab it there', parts: [{ cue: 'KINET', means: 'Kinetic = movement' }, { cue: 'grab', means: 'Spindle fibers hook on' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.1-2a', prompt: 'An antibody covers all kinetochores. What fails?', options: ['Chromosomes can’t attach to the spindle', 'The DNA isn’t copied', 'The envelope doesn’t break down', 'The centrosome isn’t copied'], answer: 0, why: ['The grip is blocked.', 'That’s in S.', 'That doesn’t need kinetochores.', 'That’s in S.'] } },
      ],
    },
    {
      id: '2C.1-3',
      title: 'PMAT: four acts',
      emoji: '🎭',
      blurb: 'Mitosis step by step, and what moves the chromosomes.',
      covers: [0, 4, 5],
      slides: [
        { kind: 'story', title: 'Headphones in your pocket', emoji: '🎧', text: ['You know what happens to **one** cable in a pocket. Now put 46 pairs in, up to several centimeters each, into something smaller than a grain of dust.', 'The solution is the same as yours: **roll them up** before you move them.'] },
        { kind: 'animate', title: 'Mitosis', visual: MitosisSteps, steps: ['The DNA is copied, but still **loose**. Two centrosomes.', '**Prophase:** threads condense, the nucleolus vanishes, the **envelope falls apart**, the spindle grows.', '**Metaphase:** **single file** at the equator. Each sister looks at her own pole.', '**Anaphase:** the glue (cohesin) is cut, the **sisters** part.', '**Telophase:** prophase backward. Envelope, nucleolus, loose threads.', '**Cytokinesis:** a ring of **actin and myosin** pinches. Two **identical**, diploid cells.'] },
        { kind: 'teach', title: 'What makes them move?', text: ['**The kinetochore fibers get shorter:** tubulin falls off at the ends, and the kinetochore holds on. **Dynein** helps pull.', '**The polar fibers slide past each other:** **kinesin** pushes the poles apart. The cell gets longer.', '**The envelope:** kinases phosphorylate the **lamins**, the mesh falls apart. In telophase the phosphates come off and it closes again.', '**Plants:** no pinching. A **cell plate** grows from the inside out.'], remember: 'Pulled by shortening, pushed by sliding.' },
        { kind: 'explore', title: 'Four experiments', text: 'What does each drug break?', visual: () => h(DrugLab) },
        { kind: 'mnemonic', title: 'PMAT', phrase: 'Prepare, Middle, Apart, Two', parts: [{ cue: 'Prepare', means: 'Prophase' }, { cue: 'Middle', means: 'Metaphase' }, { cue: 'Apart', means: 'Anaphase' }, { cue: 'Two', means: 'Telophase' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '2C.1-3a', prompt: 'You see a cell with chromosomes single file in the middle and no nuclear envelope. What happens next?', options: ['The sisters part', 'Homologues pair up', 'The DNA is copied', 'The envelope falls apart'], answer: 0, why: ['Metaphase, then anaphase.', 'That’s meiosis.', 'Long done.', 'Already happened in prophase.'] } },
      ],
    },
    {
      id: '2C.1-4',
      title: 'Three guards',
      emoji: '💂',
      blurb: 'Checkpoints, p53, cyclins and CDKs.',
      covers: [7, 8],
      slides: [
        { kind: 'story', title: 'Before takeoff', emoji: '✈️', text: ['The pilot ticks off a list. Doors? Fuel? Flaps? If **one** tick is missing, the plane stays put. Annoying, but better than the alternative.', 'Your cells have three such lists.'] },
        { kind: 'explore', title: 'You’re the guard', text: 'Let through or stop?', visual: () => h(GuardLab) },
        { kind: 'teach', title: 'The three checkpoints', text: ['**G1/S (restriction point):** Is the DNA intact? Enough food? Growth factor there? Behind it there’s no way back.', '**G2/M:** Everything copied, once and without errors? Large enough?', '**In M:** Is **every** chromosome attached to **both** poles?', '**p53** notices DNA damage and makes **p21**, which blocks the CDKs: **growth arrest**. Time for repair. If that fails: apoptosis (**2C.2**).'], remember: 'Copy? Copied? Attached?' },
        { kind: 'explore', title: 'Cyclins and kinases', text: 'What rises and falls, what stays?', visual: () => h(CyclinLab) },
        { kind: 'teach', title: 'The clockwork', text: ['**CDK:** the kinase. Always there, but **idle** alone.', '**Cyclin:** rises, switches its CDK on, is **broken down** (ubiquitin, proteasome). That’s why the cycle runs **one way**.', '**Rb** holds the door to S shut. Cyclin-CDK phosphorylates Rb, it lets go of **E2F**, and the genes for S start up.'], remember: 'CDK is the engine, cyclin the key.' },
        { kind: 'mnemonic', title: 'Cyclins', phrase: 'Cyclins cycle, kinases keep', parts: [{ cue: 'cycle', means: 'The amount rises and falls' }, { cue: 'keep', means: 'The amount stays level' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.1-4a', prompt: 'After UV light, p53 rises in a skin cell in G1. What comes next?', options: ['It pauses before S and repairs', 'It copies its DNA faster', 'It goes straight into mitosis', 'It turns into a gamete'], answer: 0, why: ['p53 makes p21, p21 blocks the CDKs.', 'Then the damage would be copied.', 'Without S?', 'Skin cells don’t do that.'] } },
      ],
    },
    {
      id: '2C.1-5',
      title: 'When nobody’s on guard',
      emoji: '🚨',
      blurb: 'How cancer cells lose control.',
      covers: [9],
      slides: [
        { kind: 'story', title: 'The party next door', emoji: '🔊', text: ['At first one guest is loud. The neighbor knocks, the guest turns it down. But one day somebody disconnects the **doorbell**. And another loses the **volume knob**.', 'It takes **several** failures before a party gets out of hand. Cancer, too.'] },
        { kind: 'explore', title: 'Two dishes', text: 'Watch day 6 and what follows.', visual: () => h(DishLab) },
        { kind: 'teach', title: 'What cancer cells can do', text: ['Divide **without a growth signal**. Ignore **stop** signals.', '**No contact inhibition**, and they divide without being **attached** to anything.', 'Switch on **telomerase**: no limit to divisions (**2C.5**). Dodge **apoptosis**.', 'Get their own blood vessels (**angiogenesis**).', '**Benign:** stays in place. **Malignant:** invades. **Metastasis:** wanders through blood or lymph and settles elsewhere.'], remember: 'It takes several hits, usually over years.' },
        { kind: 'teach', title: 'Why chemo makes hair fall out', text: ['Many drugs hit cells that **divide fast**: DNA copying, or the spindle (paclitaxel, vincristine).', 'Hair roots, gut lining and bone marrow divide fast, too. Hence hair loss, nausea and few blood cells.'], remember: 'The drug sees speed, not guilt.' },
        { kind: 'mnemonic', title: 'Metastasis', phrase: 'Meta moves its station', parts: [{ cue: 'Meta', means: 'Change' }, { cue: 'station', means: 'Stasis = place: it changes place' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.1-5a', prompt: 'A tumor is large, but stays in its capsule and invades nothing. It is', options: ['benign', 'malignant', 'metastatic', 'apoptotic'], answer: 0, why: ['It stays in place. It can still press on things.', 'Then it would invade.', 'Then it would have settled elsewhere.', 'That’s cell death.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'One cell becomes two', sources: [], note: 'Identical, diploid.' },
    { id: 1, parent: 0, label: 'Phases', sources: [], note: 'G1, S, G2, M. Side road G0.' },
    { id: 2, parent: 0, label: 'Equipment', sources: [], note: 'Pole, spindle, grip, waist.' },
    { id: 3, parent: 0, label: 'PMAT', sources: [], note: 'Prepare, Middle, Apart, Two.' },
    { id: 4, parent: 0, label: 'Checkpoints', sources: [], note: 'G1/S, G2/M, in M.' },
    { id: 5, parent: 4, label: 'Cyclin and CDK', sources: [], note: 'Key and engine.' },
    { id: 6, parent: 4, label: 'p53', sources: [], note: 'Pause, repair or die.' },
    { id: 7, parent: 0, label: 'Cancer', sources: [], note: 'Several guards gone.' },
  ],
  connections: [
    { code: '1C.3', label: 'Meiosis', why: 'There, the pairs part first.' },
    { code: '2A.3', label: 'Cytoskeleton', why: 'Microtubules and actin.' },
    { code: '1B.2', label: 'Replication', why: 'What happens in S.' },
    { code: '2C.2', label: 'Oncogenes and apoptosis', why: 'Gas, brake and emergency exit.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 2C.', 'Written with a point list from your Kaplan, UWorld, Examkrackers, McGraw-Hill and Princeton biology books. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Cohesin, lamins, p21, Rb with E2F, the drug examples and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except the classic lines) and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
