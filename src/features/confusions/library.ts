/**
 * Built-in comparisons of concepts students often mix up. Standard MCAT
 * content written for this app; each example is a short original scenario.
 * AAMC codes follow the 2015+ content outline. Research-method pairs (skills)
 * belong to the Scientific Inquiry and Reasoning Skills, which have no
 * outline code.
 */
export type Side = 'a' | 'b'

export interface ConfusionSide {
  name: string
  /** The one-line essence. */
  gist: string
  /** Study tint (1–12). */
  tint: number
}

export interface ConfusionPair {
  id: string
  title: string
  emoji: string
  section: 'bb' | 'cp' | 'ps' | 'skills'
  codes: string[]
  a: ConfusionSide
  b: ConfusionSide
  /** The one question that tells them apart. */
  tell: string
  rows: { aspect: string; a: string; b: string }[]
  /** Sorting game: which side does each scenario belong to? */
  examples: { text: string; side: Side; why: string }[]
  traps: string[]
  /** Lower-case words or phrases that point to this pair in your mistakes. */
  keywords: string[]
  /** Science Lab module to try it in. */
  lab?: string
}

export const SECTION_LABEL: Record<ConfusionPair['section'], { label: string; emoji: string }> = {
  bb: { label: 'Bio/Biochem', emoji: '🧬' },
  cp: { label: 'Chem/Phys', emoji: '⚗️' },
  ps: { label: 'Psych/Soc', emoji: '🧠' },
  skills: { label: 'Research skills', emoji: '📊' },
}

export const CONFUSIONS: ConfusionPair[] = [
  {
    id: 'pos-neg-reinforcement',
    title: 'Positive vs negative reinforcement',
    emoji: '🍬',
    section: 'ps',
    codes: ['7C.2'],
    a: { name: 'Positive reinforcement', gist: 'Add something pleasant → the behavior increases.', tint: 2 },
    b: { name: 'Negative reinforcement', gist: 'Take away something unpleasant → the behavior increases.', tint: 1 },
    tell: 'Both make a behavior MORE likely. Was a stimulus added (positive) or removed (negative)?',
    rows: [
      { aspect: 'Stimulus', a: 'Added (something wanted)', b: 'Removed (something aversive)' },
      { aspect: 'Effect on behavior', a: 'Increases', b: 'Increases' },
      { aspect: 'What it feels like', a: 'A reward', b: 'Relief' },
      { aspect: 'Sub-types', a: 'Primary (food) or conditioned (money, praise)', b: 'Escape (end an aversive thing) and avoidance (prevent it)' },
    ],
    examples: [
      { text: 'A child gets a sticker for tidying up and starts tidying more often.', side: 'a', why: 'A sticker is added and tidying increases.' },
      { text: 'You take aspirin, the headache goes away, and next time you reach for aspirin sooner.', side: 'b', why: 'The pain is removed and taking aspirin increases.' },
      { text: 'A driver buckles the seatbelt to stop the car’s beeping.', side: 'b', why: 'The beeping is removed; buckling increases.' },
      { text: 'An employee earns a bonus for hitting a target and works harder next quarter.', side: 'a', why: 'A bonus is added; effort increases.' },
      { text: 'A student starts studying early so they never feel panic the night before.', side: 'b', why: 'Avoidance learning: an aversive feeling is prevented, so early studying increases.' },
      { text: 'A dog gets a treat each time it sits on command and sits faster.', side: 'a', why: 'A treat is added; sitting increases.' },
      { text: 'Parents stop nagging once the dishes are done, so the teen does the dishes sooner.', side: 'b', why: 'Nagging is removed; doing dishes increases.' },
    ],
    traps: [
      '“Negative” means subtracted, not bad. Negative reinforcement still strengthens behavior.',
      'Negative reinforcement is not punishment. If the behavior goes up, it is reinforcement.',
      'Escape vs avoidance: escape ends an aversive thing already happening; avoidance stops it from starting.',
    ],
    keywords: ['reinforcement', 'reinforcer', 'escape learning', 'avoidance learning', 'operant'],
  },
  {
    id: 'punishment-reinforcement',
    title: 'Punishment vs reinforcement',
    emoji: '⚖️',
    section: 'ps',
    codes: ['7C.2'],
    a: { name: 'Punishment', gist: 'Makes a behavior LESS likely.', tint: 7 },
    b: { name: 'Reinforcement', gist: 'Makes a behavior MORE likely.', tint: 2 },
    tell: 'Look at the behavior afterwards: did it go down (punishment) or up (reinforcement)?',
    rows: [
      { aspect: 'Goal', a: 'Decrease the behavior', b: 'Increase the behavior' },
      { aspect: 'Positive version (add)', a: 'Add something aversive (a fine, scolding)', b: 'Add something pleasant (praise, money)' },
      { aspect: 'Negative version (remove)', a: 'Remove something pleasant (lose the phone, time-out)', b: 'Remove something aversive (stop the alarm)' },
      { aspect: 'Long-term use', a: 'Suppresses behavior; works best paired with reinforcing an alternative', b: 'Builds and maintains behavior' },
    ],
    examples: [
      { text: 'A teen loses phone privileges after breaking curfew and breaks curfew less.', side: 'a', why: 'Negative punishment: something pleasant is removed and the behavior drops.' },
      { text: 'A driver gets a speeding ticket and drives slower afterwards.', side: 'a', why: 'Positive punishment: a fine is added and speeding drops.' },
      { text: 'A rat presses a lever to switch off a mild shock and presses more often.', side: 'b', why: 'Negative reinforcement: the shock is removed and pressing increases.' },
      { text: 'A child is praised for sharing and shares more.', side: 'b', why: 'Positive reinforcement.' },
      { text: 'A toddler touches a hot pan, gets burned and stops touching it.', side: 'a', why: 'Positive punishment: pain is added and the behavior drops.' },
      { text: 'A player is benched after a foul and commits fewer fouls.', side: 'a', why: 'Negative punishment: playing time is removed.' },
      { text: 'Good grades get a student excused from chores, and the grades stay high.', side: 'b', why: 'Negative reinforcement: chores are removed and studying is maintained.' },
    ],
    traps: [
      'The classic trap: calling negative reinforcement “punishment”. Decide by the direction of the behavior, then by add vs remove.',
      'Extinction (no consequence at all) is different from punishment.',
    ],
    keywords: ['punishment', 'punish', 'reinforcement', 'time-out', 'operant'],
  },
  {
    id: 'sn1-sn2',
    title: 'SN1 vs SN2',
    emoji: '🔄',
    section: 'cp',
    codes: ['5D.8'],
    a: { name: 'SN1', gist: 'Two steps through a carbocation; rate depends on substrate only.', tint: 6 },
    b: { name: 'SN2', gist: 'One concerted backside attack; rate depends on substrate and nucleophile.', tint: 1 },
    tell: 'Can the substrate make a stable carbocation (3°, polar protic, weak nucleophile) or is it unhindered with a strong nucleophile?',
    rows: [
      { aspect: 'Mechanism', a: 'Two steps: leaving group leaves, then nucleophile adds to a carbocation', b: 'One concerted step' },
      { aspect: 'Rate law', a: 'rate = k[substrate]', b: 'rate = k[substrate][nucleophile]' },
      { aspect: 'Best substrate', a: '3° > 2° (stable carbocation)', b: 'Methyl > 1° > 2°; 3° essentially never' },
      { aspect: 'Nucleophile', a: 'Weak, often the solvent (H2O, ROH)', b: 'Strong, often anionic (CN⁻, I⁻, RS⁻)' },
      { aspect: 'Solvent', a: 'Polar protic', b: 'Polar aprotic (acetone, DMSO, DMF)' },
      { aspect: 'Stereochemistry', a: 'Racemization (planar carbocation), often not perfectly 50:50', b: 'Inversion of configuration' },
      { aspect: 'Rearrangements', a: 'Possible (hydride or methyl shifts)', b: 'None' },
    ],
    examples: [
      { text: 'tert-Butyl bromide sits in aqueous ethanol at room temperature and forms tert-butanol.', side: 'a', why: '3° substrate, weak nucleophile, polar protic solvent.' },
      { text: 'Methyl iodide reacts with NaCN in DMSO.', side: 'b', why: 'Unhindered substrate, strong nucleophile, polar aprotic solvent.' },
      { text: 'Optically pure (R)-2-bromo-2-methylbutane gives a nearly racemic product.', side: 'a', why: 'Racemization means a planar carbocation intermediate.' },
      { text: 'The product has the opposite configuration to the starting material.', side: 'b', why: 'Backside attack inverts the stereocenter.' },
      { text: 'Doubling the nucleophile concentration doubles the rate.', side: 'b', why: 'Second-order rate law.' },
      { text: 'The product carbon skeleton has rearranged.', side: 'a', why: 'Only a carbocation can rearrange.' },
      { text: '1-Bromobutane with sodium iodide in acetone.', side: 'b', why: '1° substrate, good nucleophile, aprotic solvent (Finkelstein).' },
    ],
    traps: [
      'A good leaving group helps BOTH mechanisms.',
      'Polar aprotic solvent speeds SN2 because it leaves the nucleophile unsolvated; it does not favour SN1.',
      '2° substrates can go either way. Decide by the nucleophile and the solvent.',
    ],
    keywords: ['sn1', 'sn2', 'substitution', 'nucleophile', 'carbocation', 'backside attack', 'inversion', 'racemi'],
  },
  {
    id: 'e1-e2',
    title: 'E1 vs E2',
    emoji: '⤴️',
    section: 'cp',
    codes: ['5D.8'],
    a: { name: 'E1', gist: 'Two steps through a carbocation; weak base, heat.', tint: 6 },
    b: { name: 'E2', gist: 'One concerted step with a strong base; anti-periplanar geometry needed.', tint: 4 },
    tell: 'Is there a strong base (E2) or just heat and a weak base/acid with a substrate that can make a carbocation (E1)?',
    rows: [
      { aspect: 'Mechanism', a: 'Leaving group leaves, then a β-H is removed from the carbocation', b: 'Base removes β-H as the leaving group leaves, in one step' },
      { aspect: 'Rate law', a: 'rate = k[substrate]', b: 'rate = k[substrate][base]' },
      { aspect: 'Base', a: 'Weak (water, alcohol), often with acid and heat', b: 'Strong (ethoxide, hydroxide, tert-butoxide)' },
      { aspect: 'Substrate', a: '3° > 2°', b: '3° > 2° > 1°' },
      { aspect: 'Geometry', a: 'No requirement; rearrangements possible', b: 'β-H and leaving group anti-periplanar' },
      { aspect: 'Major alkene', a: 'Zaitsev (more substituted)', b: 'Zaitsev with small bases; Hofmann (less substituted) with bulky bases' },
      { aspect: 'Competes with', a: 'SN1', b: 'SN2' },
    ],
    examples: [
      { text: 'tert-Butanol is heated with concentrated H2SO4 to make an alkene.', side: 'a', why: 'Acid-catalyzed dehydration through a 3° carbocation.' },
      { text: '2-Bromobutane with sodium ethoxide; the rate depends on both reagents.', side: 'b', why: 'Strong base, second-order rate law.' },
      { text: 'Potassium tert-butoxide gives mostly the less substituted alkene.', side: 'b', why: 'A bulky strong base gives the Hofmann product by E2.' },
      { text: 'The reaction only works when the leaving group and the β-H can line up anti to each other.', side: 'b', why: 'Anti-periplanar requirement of E2.' },
      { text: 'A methyl shift gives an unexpected alkene.', side: 'a', why: 'Rearrangement means a carbocation.' },
      { text: 'A 3° alkyl halide is warmed in ethanol with no added base.', side: 'a', why: 'Weak base, carbocation-friendly substrate.' },
    ],
    traps: ['Heat favours elimination over substitution.', 'A strong bulky base pushes even 1° substrates toward E2.', 'E1 and SN1 share the same first step, so they usually happen together.'],
    keywords: ['e1', 'e2', 'elimination', 'zaitsev', 'hofmann', 'anti-periplanar', 'dehydration'],
  },
  {
    id: 'competitive-noncompetitive',
    title: 'Competitive vs noncompetitive inhibition',
    emoji: '🛑',
    section: 'bb',
    codes: ['1A.5', '5E.1'],
    a: { name: 'Competitive', gist: 'Fights substrate for the active site: Km ↑, Vmax unchanged.', tint: 1 },
    b: { name: 'Noncompetitive', gist: 'Binds elsewhere, E and ES alike: Km unchanged, Vmax ↓.', tint: 3 },
    tell: 'Can enough substrate overcome it? Yes → competitive. No → noncompetitive.',
    rows: [
      { aspect: 'Binding site', a: 'Active site', b: 'Allosteric site' },
      { aspect: 'Binds', a: 'Free enzyme only', b: 'Free enzyme and ES complex equally (Ki = Ki′)' },
      { aspect: 'Apparent Km', a: 'Increases', b: 'Unchanged' },
      { aspect: 'Apparent Vmax', a: 'Unchanged', b: 'Decreases' },
      { aspect: 'More substrate helps?', a: 'Yes, it outcompetes the inhibitor', b: 'No' },
      { aspect: 'Lineweaver–Burk', a: 'Lines cross on the y-axis', b: 'Lines cross on the x-axis' },
    ],
    examples: [
      { text: 'Flooding the reaction with substrate brings the rate back to normal.', side: 'a', why: 'Only competitive inhibition can be outcompeted.' },
      { text: 'Apparent Km unchanged, apparent Vmax lower.', side: 'b', why: 'Classic noncompetitive pattern.' },
      { text: 'The inhibitor looks structurally like the substrate.', side: 'a', why: 'Substrate analogues fit the active site.' },
      { text: 'Lineweaver–Burk lines meet on the x-axis.', side: 'b', why: 'Same −1/Km, different 1/Vmax.' },
      { text: 'Ethanol is given to treat methanol poisoning by occupying alcohol dehydrogenase’s active site.', side: 'a', why: 'Ethanol competes with methanol for the active site.' },
      { text: 'Increased apparent Km with unchanged Vmax.', side: 'a', why: 'Competitive.' },
      { text: 'The inhibitor binds just as well whether or not substrate is bound.', side: 'b', why: 'Equal affinity for E and ES is pure noncompetitive.' },
    ],
    traps: [
      'Noncompetitive ≠ uncompetitive. Uncompetitive binds only ES and lowers BOTH Km and Vmax (parallel LB lines).',
      'Mixed inhibitors bind E and ES with different affinities, so Km can go up or down.',
      'Irreversible inhibitors lower Vmax too, but adding substrate or diluting never restores it.',
    ],
    keywords: ['competitive', 'noncompetitive', 'non-competitive', 'uncompetitive', 'inhibitor', 'inhibition', 'km', 'vmax', 'lineweaver'],
    lab: 'enzyme-inhibition',
  },
  {
    id: 'retro-proactive',
    title: 'Retroactive vs proactive interference',
    emoji: '🧠',
    section: 'ps',
    codes: ['6B.4'],
    a: { name: 'Retroactive interference', gist: 'New learning disrupts OLD memories (acts backward in time).', tint: 3 },
    b: { name: 'Proactive interference', gist: 'Old learning disrupts NEW memories (acts forward in time).', tint: 5 },
    tell: 'Which memory is hard to get at? The old one → retroactive. The new one → proactive.',
    rows: [
      { aspect: 'Direction', a: 'New → old (backward)', b: 'Old → new (forward)' },
      { aspect: 'Memory that suffers', a: 'The older one', b: 'The newer one' },
      { aspect: 'Memory cue', a: 'Retro = back', b: 'Pro = forward' },
    ],
    examples: [
      { text: 'After learning Spanish, you struggle to recall French words you learned years ago.', side: 'a', why: 'New Spanish disrupts old French.' },
      { text: 'You keep writing last year’s date in January.', side: 'b', why: 'The old habit disrupts the new date.' },
      { text: 'After moving, you can’t remember your old phone number.', side: 'a', why: 'The new number disrupts the old one.' },
      { text: 'You keep dialling your old number after getting a new one.', side: 'b', why: 'The old number disrupts the new one.' },
      { text: 'Old swing habits get in the way of learning a new tennis technique.', side: 'b', why: 'Old learning disrupts new learning.' },
      { text: 'Learning the new office layout makes you forget where things were in the old office.', side: 'a', why: 'New learning disrupts the old memory.' },
    ],
    traps: ['Name the interference by the direction it acts, not by which memory is newer.', 'Not the same as retrograde/anterograde amnesia, which are about brain injury, not competing memories.'],
    keywords: ['interference', 'retroactive', 'proactive', 'forgetting'],
  },
  {
    id: 'validity-reliability',
    title: 'Validity vs reliability',
    emoji: '🎯',
    section: 'skills',
    codes: [],
    a: { name: 'Validity', gist: 'Does it measure what it claims to (and do the conclusions hold)?', tint: 2 },
    b: { name: 'Reliability', gist: 'Does it give the same result again and again?', tint: 4 },
    tell: 'Is the problem being WRONG (validity) or being INCONSISTENT (reliability)?',
    rows: [
      { aspect: 'Question', a: 'Is it measuring the right thing?', b: 'Is it consistent?' },
      { aspect: 'Kinds', a: 'Internal, external, construct, content, criterion, face', b: 'Test–retest, inter-rater, internal consistency, parallel forms' },
      { aspect: 'Relationship', a: 'A valid measure must be reasonably reliable', b: 'A reliable measure can still be invalid' },
      { aspect: 'Dartboard', a: 'Darts centred on the bullseye', b: 'Darts tightly grouped (anywhere)' },
    ],
    examples: [
      { text: 'A bathroom scale reads 5 lb heavy every single time.', side: 'a', why: 'Consistent (reliable) but wrong: a validity problem.' },
      { text: 'Two raters give the same essays very different scores.', side: 'b', why: 'Inter-rater reliability is low.' },
      { text: 'An “intelligence” test that mostly measures reading speed.', side: 'a', why: 'Construct validity: it measures the wrong thing.' },
      { text: 'A lab finding doesn’t hold in real classrooms.', side: 'a', why: 'External validity (generalizability).' },
      { text: 'A personality quiz gives a different type when retaken a week later.', side: 'b', why: 'Test–retest reliability is low.' },
      { text: 'A confounding variable, not the treatment, explains the effect.', side: 'a', why: 'Internal validity is threatened.' },
      { text: 'Items meant to measure the same trait don’t correlate with each other.', side: 'b', why: 'Low internal consistency.' },
    ],
    traps: ['Reliable does not mean valid.', 'Internal validity = can we trust cause and effect; external validity = does it generalize.'],
    keywords: ['validity', 'valid', 'reliability', 'reliable', 'confound', 'generaliz'],
  },
  {
    id: 'accuracy-precision',
    title: 'Accuracy vs precision',
    emoji: '🎯',
    section: 'skills',
    codes: [],
    a: { name: 'Accuracy', gist: 'How close measurements are to the true value.', tint: 2 },
    b: { name: 'Precision', gist: 'How close repeated measurements are to each other.', tint: 6 },
    tell: 'Compare with the TRUE value (accuracy) or with each other (precision)?',
    rows: [
      { aspect: 'Compared with', a: 'The true value', b: 'The other measurements' },
      { aspect: 'Hurt by', a: 'Systematic error (bias)', b: 'Random error' },
      { aspect: 'Fixed by', a: 'Calibration, removing the bias', b: 'Better instruments, careful technique, more trials' },
      { aspect: 'Research-design twin', a: 'Validity', b: 'Reliability' },
    ],
    examples: [
      { text: 'An uncalibrated balance always reads 0.5 g high.', side: 'a', why: 'Systematic error hurts accuracy.' },
      { text: 'Repeated pipetted volumes scatter widely around the right value.', side: 'b', why: 'Random error: the average may be right, but precision is poor.' },
      { text: 'A thermometer reads 37.1, 37.1 and 37.2 °C for water that is really 40 °C.', side: 'a', why: 'Very precise, but inaccurate.' },
      { text: 'Hand-timed reaction times vary from trial to trial.', side: 'b', why: 'Random error reduces precision.' },
      { text: 'You always read the meniscus from above, so every volume is a bit off in the same direction.', side: 'a', why: 'Parallax is systematic, so it hurts accuracy.' },
    ],
    traps: ['High precision with a consistent offset still means low accuracy.', 'Averaging more trials improves precision of the mean but does not remove a systematic error.'],
    keywords: ['accuracy', 'accurate', 'precision', 'precise', 'systematic error', 'random error'],
  },
  {
    id: 'sensitivity-specificity',
    title: 'Sensitivity vs specificity',
    emoji: '🩺',
    section: 'skills',
    codes: [],
    a: { name: 'Sensitivity', gist: 'Of the people WITH the condition, the share who test positive: TP / (TP + FN).', tint: 7 },
    b: { name: 'Specificity', gist: 'Of the people WITHOUT the condition, the share who test negative: TN / (TN + FP).', tint: 1 },
    tell: 'Start from who really has it (sensitivity) or who really doesn’t (specificity)?',
    rows: [
      { aspect: 'Formula', a: 'TP / (TP + FN)', b: 'TN / (TN + FP)' },
      { aspect: 'Keeps low', a: 'False negatives', b: 'False positives' },
      { aspect: 'Best for', a: 'Screening and ruling OUT (SnNout)', b: 'Confirming and ruling IN (SpPin)' },
      { aspect: 'Changes with prevalence?', a: 'No (a property of the test)', b: 'No (PPV and NPV are the ones that change)' },
      { aspect: 'Lower the positive cut-off', a: 'Goes up', b: 'Goes down' },
    ],
    examples: [
      { text: 'Of 100 patients with the cancer, 92 test positive.', side: 'a', why: 'Starts from people with the condition: sensitivity = 92%.' },
      { text: 'Of 200 healthy people, 190 test negative.', side: 'b', why: 'Starts from people without it: specificity = 95%.' },
      { text: 'A screening test for a deadly, treatable disease must rarely miss a case.', side: 'a', why: 'Few false negatives = high sensitivity.' },
      { text: 'Before a risky surgery you want to be sure a positive result is real.', side: 'b', why: 'Few false positives = high specificity.' },
      { text: 'A negative result on this test reliably rules the disease out.', side: 'a', why: 'SnNout: high sensitivity, negative rules out.' },
      { text: 'A positive result on this test reliably rules the disease in.', side: 'b', why: 'SpPin: high specificity, positive rules in.' },
    ],
    traps: ['Sensitivity is not PPV. PPV starts from the positive TESTS; sensitivity starts from the sick PEOPLE.', 'Prevalence changes PPV and NPV, not sensitivity or specificity.', 'Raising one usually lowers the other when you move the cut-off.'],
    keywords: ['sensitivity', 'specificity', 'false positive', 'false negative', 'ppv', 'npv', 'predictive value', 'screening'],
  },
  {
    id: 'prokaryote-eukaryote',
    title: 'Prokaryotic vs eukaryotic processes',
    emoji: '🦠',
    section: 'bb',
    codes: ['1B.5', '1B.6', '1B.8', '1B.9', '2B.2'],
    a: { name: 'Prokaryotes', gist: 'No nucleus: coupled transcription–translation, operons, 70S ribosomes.', tint: 6 },
    b: { name: 'Eukaryotes', gist: 'Nucleus: processed mRNA, separate steps, 80S ribosomes.', tint: 5 },
    tell: 'Is there a nucleus separating transcription from translation?',
    rows: [
      { aspect: 'Transcription & translation', a: 'Coupled, both in the cytoplasm', b: 'Separated: nucleus, then cytoplasm' },
      { aspect: 'mRNA processing', a: 'Essentially none', b: '5′ cap, poly-A tail, splicing of introns' },
      { aspect: 'Gene organization', a: 'Operons; polycistronic mRNA', b: 'Mostly one gene per mRNA; enhancers and silencers' },
      { aspect: 'Ribosomes', a: '70S (50S + 30S)', b: '80S (60S + 40S) in the cytosol' },
      { aspect: 'First amino acid', a: 'N-formylmethionine', b: 'Methionine' },
      { aspect: 'RNA polymerases', a: 'One', b: 'Three (I: rRNA, II: mRNA, III: tRNA and 5S rRNA)' },
      { aspect: 'Chromosomes', a: 'Usually one circular, one origin', b: 'Several linear, many origins, telomeres' },
      { aspect: 'Electron transport chain', a: 'Plasma membrane', b: 'Inner mitochondrial membrane' },
      { aspect: 'Cell division', a: 'Binary fission', b: 'Mitosis and meiosis' },
    ],
    examples: [
      { text: 'Ribosomes start translating an mRNA before transcription has finished.', side: 'a', why: 'Only possible without a nuclear membrane.' },
      { text: 'A spliceosome removes introns from pre-mRNA.', side: 'b', why: 'Splicing is a eukaryotic processing step.' },
      { text: 'One promoter controls three genes for lactose use.', side: 'a', why: 'The lac operon.' },
      { text: 'Translation begins with N-formylmethionine.', side: 'a', why: 'fMet is the bacterial start amino acid.' },
      { text: 'Telomerase maintains chromosome ends.', side: 'b', why: 'Linear chromosomes need telomeres.' },
      { text: 'Oxidative phosphorylation happens at the plasma membrane.', side: 'a', why: 'No mitochondria.' },
      { text: 'RNA polymerase II transcribes protein-coding genes.', side: 'b', why: 'Eukaryotes have three RNA polymerases.' },
    ],
    traps: ['Mitochondria and chloroplasts have their own 70S ribosomes (endosymbiont origin).', 'Archaea are prokaryotes but have histones and some eukaryote-like transcription machinery.'],
    keywords: ['prokaryot', 'eukaryot', 'operon', 'bacteria', 'bacterial', 'splicing', 'intron', '70s', '80s', 'fmet', 'polycistronic'],
  },
]

export const confusionById = (id: string | undefined) => CONFUSIONS.find((c) => c.id === id)
