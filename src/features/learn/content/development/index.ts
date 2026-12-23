import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BeadTable, CompetenceLab, DecideLab, GeneLab, GradientLab, HandSteps, HillSteps, LensSteps, MigrateSteps, PotencyLab, RegrowLab, TalkLab, TelomereLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 2C.5 Mechanisms of development: five lessons, in teaching order. */
export const development: LearnSubtopic = {
  code: '2C.5',
  hook: 'About 200 kinds of cells, one and the same instruction book. How does a cell know which page is meant for it?',
  passages: [
    {
      id: 'beads',
      title: 'Beads with a signal',
      text: ['Researchers place a small bead soaked in a morphogen into young tissue. Near the bead cells take on fate A, farther out B, and beyond that C. They measure how far A and B reach (Table 1).'],
      figure: () => h(BeadTable),
    },
  ],
  lessons: [
    {
      id: '2C.5-1',
      title: 'Which path do I take?',
      emoji: '🛤️',
      blurb: 'Specified, determined, differentiated.',
      covers: [0, 1, 2, 3],
      slides: [
        { kind: 'story', title: 'What do you want to be?', emoji: '🎓', text: ['At five you say “firefighter”. That can **change**. At twenty you’ve signed the training contract: **committed**, though you still wear a T-shirt. At twenty-five you stand there in **uniform**.', 'Cells know these three steps, too.'] },
        { kind: 'animate', title: 'The ball on the hill', visual: HillSteps, steps: ['At the top every valley is open.', '**Specified:** leaning one way, but still **reversible**.', '**Determined:** **committed**. You can’t see it from outside.', '**Differentiated:** shape, proteins, job.'] },
        { kind: 'explore', title: 'How firm is it?', text: 'Sort four transplants.', visual: () => h(DecideLab) },
        { kind: 'explore', title: 'Same book, different pages', text: 'Which genes are lit?', visual: () => h(GeneLab) },
        { kind: 'teach', title: 'How does the decision stick?', text: ['**Unequal division:** the daughters get different factors from the cytoplasm. Or **signals** from neighbors.', '**Transcription factors** switch on their own gene, too: a loop that lasts.', 'Closed **chromatin** and methylation lock the rest (**1B.9**).', 'In the end: **four tissue types**: epithelium, connective tissue, muscle, nerve (**2A.4**).'], remember: 'The DNA stays, the reading changes.' },
        { kind: 'mnemonic', title: 'Three steps', phrase: 'Suggested, Decided, Dressed', parts: [{ cue: 'Suggested', means: 'Specified: can still change' }, { cue: 'Decided', means: 'Determined: committed' }, { cue: 'Dressed', means: 'Differentiated: you can see it' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.5-1a', prompt: 'A cell from the future skin is transplanted early into the future brain and becomes a brain cell. Beforehand it was', options: ['at most specified', 'determined', 'differentiated', 'dead'], answer: 0, why: ['It could still change.', 'Then it would have made skin.', 'Then it would have stayed skin.', 'No.'] } },
      ],
    },
    {
      id: '2C.5-2',
      title: 'Jokers',
      emoji: '🃏',
      blurb: 'Stem cells and what they can still become.',
      covers: [6],
      slides: [
        { kind: 'story', title: 'Turning back the clock', emoji: '⏪', text: ['2006, Kyoto. Shinya Yamanaka puts **four genes** into an ordinary skin cell of a mouse. Weeks later it behaves like an embryo’s cell.', 'As if you could turn a baked cake back into **dough**. Six years later: the Nobel Prize.'] },
        { kind: 'explore', title: 'What can it do?', text: 'Move from the all-rounder to the specialist.', visual: () => h(PotencyLab) },
        { kind: 'teach', title: 'Stem cells', text: ['Two abilities: **renew themselves** and **differentiate**.', '**Totipotent:** zygote and the first cells. **Pluripotent:** inner cell mass (embryonic stem cells). **Multipotent:** adult stem cells, such as in bone marrow.', '**Induced pluripotent (iPS):** made from body cells. The patient’s own cells, so little risk of rejection.', '**Asymmetric division:** one stays a stem cell, one goes on.'], remember: 'Toti: total. Pluri: plenty. Multi: a few.' },
        { kind: 'match', title: 'Which potency?', intro: 'Four cells.', pairs: [['Zygote', 'Totipotent'], ['Cell of the inner cell mass', 'Pluripotent'], ['Blood stem cell', 'Multipotent'], ['Finished nerve cell', 'No stem cell']] },
        { kind: 'mnemonic', title: 'From all to one', phrase: 'Tall Penguins March Uphill', parts: [{ cue: 'Tall', means: 'Totipotent' }, { cue: 'Penguins', means: 'Pluripotent' }, { cue: 'March', means: 'Multipotent' }, { cue: 'Uphill', means: 'Unipotent' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.5-2a', prompt: 'Why can’t cells from the inner cell mass alone make a complete pregnancy?', options: ['They can’t form the trophoblast part of the placenta', 'They have no DNA', 'They can’t divide', 'They’re haploid'], answer: 0, why: ['Pluripotent, not totipotent.', 'They have all of it.', 'They do, a lot.', 'They’re diploid.'] } },
      ],
    },
    {
      id: '2C.5-3',
      title: 'Whisper down the line',
      emoji: '📣',
      blurb: 'Signals, induction, morphogens.',
      covers: [4, 7],
      slides: [
        { kind: 'story', title: 'The smell of bread', emoji: '🥖', text: ['Right beside the bakery you smell bread **strongly**. Two streets on, **faintly**. Four streets on, not at all. With your eyes closed you could tell how far away you are.', 'That’s how a cell knows its **address**.'] },
        { kind: 'explore', title: 'The gradient', text: 'Move the cell. Then turn up the source.', visual: () => h(GradientLab) },
        { kind: 'explore', title: 'How do cells talk?', text: 'Sort four messages.', visual: () => h(TalkLab) },
        { kind: 'animate', title: 'Induction: the eye', visual: LensSteps, steps: ['A bulge of the brain grows toward the skin.', 'It signals the skin: **lens!** That’s **induction**.', 'The skin folds in, and the lens signals **back**: “become a cup!” **Reciprocal** induction.', 'The two fit exactly, because each has shaped the other.'] },
        { kind: 'explore', title: 'Not everyone hears it', text: 'What does it take for a lens?', visual: () => h(CompetenceLab) },
        { kind: 'teach', title: 'From signal to gene', text: ['**Morphogen:** one molecule, **different amounts, different fates**. In the neural tube: **Shh** much below (ventral), **BMP** much above (dorsal).', 'Signals switch on **transcription factors**. **Hox genes** say which segment is which: their order on the chromosome is the order in the body.', '**Micro-RNAs** and alternative splicing fine-tune.', '**Competent** is whoever has the receptor and the rest of the machinery.'], remember: 'Amount = address.' },
        { kind: 'mnemonic', title: 'Four ways to talk', phrase: 'Auto: myself. Para: my pal. Juxta: just touching. Endo: end of town', parts: [{ cue: 'Auto', means: 'To itself' }, { cue: 'Para', means: 'To the neighborhood' }, { cue: 'Juxta', means: 'By touch' }, { cue: 'Endo', means: 'Far, through the blood' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.5-3a', prompt: 'You move a cell closer to the source of a morphogen, early on. What do you expect?', options: ['It takes on the fate of its new address', 'It keeps its old fate in any case', 'It dies', 'It changes its DNA sequence'], answer: 0, why: ['It reads the higher amount, as long as it isn’t determined.', 'Only if it were already determined.', 'No reason to.', 'Only the reading.'] } },
      ],
    },
    {
      id: '2C.5-4',
      title: 'Wander and carve',
      emoji: '✂️',
      blurb: 'Cell migration and programmed death.',
      covers: [5, 8],
      slides: [
        { kind: 'story', title: 'Michelangelo', emoji: '🗿', text: ['A sculptor doesn’t stick arms onto the marble. He **takes away** what doesn’t belong.', 'Your hand was made like that: first a **paddle**, then five gaps.'] },
        { kind: 'animate', title: 'Fingers', visual: HandSteps, steps: ['A paddle with five rays of cartilage.', '**BMP** and other signals mark the cells in between.', '**Apoptosis:** caspases, no inflammation (**2C.2**).', 'If it doesn’t happen: webbed fingers (**syndactyly**). In a duck’s foot it’s **blocked** on purpose.'] },
        { kind: 'animate', title: 'Migration', visual: MigrateSteps, steps: ['A crest cell gives up its **cadherins** and lets go.', 'It creeps along the **matrix**, with integrins and actin.', '**Attractants** call, **repellents** bar the way.', 'At its destination it settles down and differentiates.'] },
        { kind: 'teach', title: 'Where else?', text: ['**Death as a tool:** half of all young nerve cells die, namely those that find **no partner**. Immune cells that attack your own body are sorted out.', '**Migration:** germ cells wander into the gonads, nerve cells into the cortex.', 'When it goes wrong: no nerve cells in the end of the gut (Hirschsprung). And cancer uses the same trick for **metastasis**.'], remember: 'Building means placing AND removing.' },
        { kind: 'mnemonic', title: 'Four steps of wandering', phrase: 'Let go, Look, Listen, Land', parts: [{ cue: 'Let go', means: 'Give up cadherins' }, { cue: 'Look', means: 'Follow the matrix' }, { cue: 'Listen', means: 'Attractants and repellents' }, { cue: 'Land', means: 'Settle and differentiate' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.5-4a', prompt: 'You block caspases in a mouse embryo’s paw. What do you see?', options: ['Webbing between the toes', 'Missing toes', 'Six legs', 'Inflamed toes'], answer: 0, why: ['The cells in between survive.', 'Nothing dies too much.', 'No.', 'That would be necrosis.'] } },
      ],
    },
    {
      id: '2C.5-5',
      title: 'Grow back, grow old',
      emoji: '🦎',
      blurb: 'Regeneration, senescence and aging.',
      covers: [9, 10],
      slides: [
        { kind: 'story', title: 'The salamander’s leg', emoji: '🦎', text: ['A salamander loses a leg to a fish. A few weeks later it has a **new** one, with toes, muscles and nerves. And if it’s bitten off again, it does it **again**.', 'You cut your finger and get a **scar**. Why can’t we do that?'] },
        { kind: 'explore', title: 'Who can do it?', text: 'Compare.', visual: () => h(RegrowLab) },
        { kind: 'teach', title: 'Regeneration', text: ['**Complete:** same tissue, same function. **Incomplete:** a **scar** of connective tissue (repair).', 'What it takes: **stem cells**, or cells that can **divide again** (liver), or cells that turn back (salamander).', '**In us:** liver, skin surface, gut lining and blood well; kidney a little; heart and brain hardly.'], remember: 'A scar closes, but doesn’t replace.' },
        { kind: 'explore', title: 'The fuse', text: 'Divide until it stops. Then switch on telomerase.', visual: () => h(TelomereLab) },
        { kind: 'teach', title: 'Aging', text: ['**Hayflick limit:** human cells in a dish divide about 50 times, then **senescence**: alive, but they never divide again.', '**Telomeres** (TTAGGG) shorten, because the lagging strand can’t be finished at the end (**1B.2**).', '**Telomerase** brings its own RNA as a template: a **reverse transcriptase**. On in germ cells, embryonic cells and most tumors.', 'Other causes of aging: DNA damage, oxygen radicals, misfolded proteins, tired mitochondria and stem cells.'], remember: 'A limit protects against cancer, and the price is age.' },
        { kind: 'mnemonic', title: 'Telomeres', phrase: 'Tips wear off like shoelaces', parts: [{ cue: 'Tips', means: 'The ends of the chromosomes' }, { cue: 'wear off', means: 'A bit less with every division' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.5-5a', prompt: 'A cell is alive and active, but has not divided for months, even with growth factors. Its telomeres are very short. It is', options: ['senescent', 'apoptotic', 'necrotic', 'a stem cell'], answer: 0, why: ['Permanently out of the cycle.', 'Then it would be gone.', 'Then it would have burst.', 'That would renew itself.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'How does a cell know?', sources: [], note: 'Same DNA, different reading.' },
    { id: 1, parent: 0, label: 'Three steps', sources: [], note: 'Suggested, decided, dressed.' },
    { id: 2, parent: 0, label: 'Stem cells', sources: [], note: 'Toti, pluri, multi.' },
    { id: 3, parent: 0, label: 'Signals', sources: [], note: 'Self, neighbor, touch, blood.' },
    { id: 4, parent: 3, label: 'Morphogen', sources: [], note: 'Amount = address.' },
    { id: 5, parent: 0, label: 'Migration', sources: [], note: 'Let go, look, listen, land.' },
    { id: 6, parent: 0, label: 'Carving', sources: [], note: 'Apoptosis between the fingers.' },
    { id: 7, parent: 0, label: 'Regrowing', sources: [], note: 'Liver yes, heart hardly.' },
    { id: 8, parent: 0, label: 'Aging', sources: [], note: 'Telomeres and senescence.' },
  ],
  connections: [
    { code: '2C.4', label: 'Embryogenesis', why: 'Where all this happens.' },
    { code: '1B.9', label: 'Control in eukaryotes', why: 'Transcription factors and chromatin.' },
    { code: '1B.2', label: 'Replication', why: 'Why ends get shorter.' },
    { code: '2C.2', label: 'Apoptosis', why: 'The tool for carving.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 2C.', 'Written with a point list from your Kaplan, UWorld, Examkrackers, McGraw-Hill and Princeton biology books and your reproduction question set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Hox genes, Hirschsprung, nerve cells without a partner, planarians, details on iPS cells and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
