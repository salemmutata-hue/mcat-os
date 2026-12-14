/**
 * Built-in mnemonics: widely shared MCAT memory aids (the kind found on
 * prep-company blogs, Student Doctor Network and in textbooks), written out
 * here with what each piece stands for. The science each one encodes is
 * standard MCAT content; caveats are in `notes`. Entries marked
 * `origin: 'mcat-os'` are simple letter cues written for this app where no
 * well-known mnemonic exists.
 *
 * AAMC codes follow the 2015+ content outline ("What's on the MCAT Exam?").
 */
import type { MnemonicPart } from '@/data/types'

export type MnemonicSection = 'bb' | 'cp' | 'ps' | 'skills'

export interface LibraryMnemonic {
  key: string
  title: string
  phrase: string
  parts: MnemonicPart[]
  section: MnemonicSection
  codes: string[]
  notes?: string
  origin: 'common' | 'mcat-os'
}

export const SECTION_INFO: Record<MnemonicSection, { label: string; emoji: string; tint: string; tile: string }> = {
  bb: { label: 'Bio/Biochem', emoji: '🧬', tint: 'bg-tint-5-soft text-tint-5', tile: 'bg-tint-5 text-white' },
  cp: { label: 'Chem/Phys', emoji: '⚗️', tint: 'bg-tint-1-soft text-tint-1', tile: 'bg-tint-1 text-white' },
  ps: { label: 'Psych/Soc', emoji: '🧠', tint: 'bg-tint-3-soft text-tint-3', tile: 'bg-tint-3 text-white' },
  skills: { label: 'Research & math', emoji: '📊', tint: 'bg-tint-4-soft text-tint-4', tile: 'bg-tint-4 text-white' },
}

/** Pairs written as "cue=meaning". */
function p(...pairs: string[]): MnemonicPart[] {
  return pairs.map((s) => {
    const i = s.indexOf('=')
    return { cue: s.slice(0, i), meaning: s.slice(i + 1) }
  })
}

/** Colours pieces by column: piece i and piece i + width share a colour (SNOW over DROP). */
export function paired(parts: MnemonicPart[], width: number): MnemonicPart[] {
  return parts.map((x, i) => ({ ...x, group: i % width }))
}

/** Colours pieces by word: every letter of the first word one colour, the next word another (FLAT / PEG). */
export function byWord(parts: MnemonicPart[], lengths: number[]): MnemonicPart[] {
  let i = 0
  return lengths.flatMap((n, w) => parts.slice(i, (i += n)).map((x) => ({ ...x, group: w })))
}

export const LIBRARY: LibraryMnemonic[] = [
  // ---------- Bio/Biochem ----------
  {
    key: 'flat-peg', title: 'Anterior pituitary hormones', phrase: 'FLAT PEG', section: 'bb', codes: ['3A'], origin: 'common',
    parts: byWord(p('F=Follicle-stimulating hormone (FSH)', 'L=Luteinizing hormone (LH)', 'A=Adrenocorticotropic hormone (ACTH)', 'T=Thyroid-stimulating hormone (TSH)', 'P=Prolactin', 'E=Endorphins', 'G=Growth hormone (GH)'), [4, 3]),
    notes: 'FLAT = tropic hormones (they act on other endocrine glands). PEG = direct hormones (they act on target tissues). Each word has its own colour.',
  },
  {
    key: 'adrenal-cortex', title: 'Adrenal cortex layers and hormones (outside → in)', phrase: 'GFR: Salt, Sugar, Sex', section: 'bb', codes: ['3A'], origin: 'common',
    parts: p('G=Zona glomerulosa → mineralocorticoids (aldosterone): salt', 'F=Zona fasciculata → glucocorticoids (cortisol): sugar', 'R=Zona reticularis → androgens: sex'),
    notes: '"The deeper you go, the sweeter it gets." The adrenal medulla (catecholamines) sits under all three.',
  },
  {
    key: 'calcitonin', title: 'Calcitonin vs. parathyroid hormone', phrase: 'Calci-TONE-in tones down calcium', section: 'bb', codes: ['3A'], origin: 'common',
    parts: p('Calcitonin=Lowers blood Ca²⁺ (bone builds up)', 'PTH=Raises blood Ca²⁺ (bone breaks down, kidney keeps Ca²⁺, more vitamin D activated)'),
  },
  {
    key: 'same-dave', title: 'Neuron direction and spinal roots', phrase: 'SAME DAVE', section: 'bb', codes: ['3A'], origin: 'common',
    parts: p('S=Sensory', 'A=Afferent (toward the CNS)', 'M=Motor', 'E=Efferent (away from the CNS)', 'D=Dorsal root', 'A=Afferent', 'V=Ventral root', 'E=Efferent').map((x, i) => ({ ...x, group: Math.floor(i / 2) })),
    notes: 'Read in pairs: Sensory–Afferent, Motor–Efferent, Dorsal–Afferent, Ventral–Efferent. Each pair shares a colour.',
  },
  {
    key: 'autonomic', title: 'Sympathetic vs. parasympathetic', phrase: 'Fight or flight vs. rest and digest', section: 'bb', codes: ['3A', '3B'], origin: 'common',
    parts: p('Sympathetic=Fight or flight: ↑ heart rate, bronchodilation, ↓ digestion, pupils dilate', 'Parasympathetic=Rest and digest: ↓ heart rate, ↑ digestion, pupils constrict'),
    notes: 'Both systems use acetylcholine at the ganglion; sympathetic targets mostly get norepinephrine, parasympathetic targets get acetylcholine.',
  },
  {
    key: 'wbc-order', title: 'White blood cells, most → least common', phrase: 'Never Let Monkeys Eat Bananas', section: 'bb', codes: ['3B'], origin: 'common',
    parts: p('Never=Neutrophils', 'Let=Lymphocytes', 'Monkeys=Monocytes', 'Eat=Eosinophils', 'Bananas=Basophils'),
  },
  {
    key: 'cadet', title: 'What shifts the O₂–hemoglobin curve right', phrase: 'CADET, face right!', section: 'bb', codes: ['3B', '4B'], origin: 'common',
    parts: p('C=CO₂ up', 'A=Acid (H⁺ up, pH down)', 'D=2,3-DPG (2,3-BPG) up', 'E=Exercise', 'T=Temperature up'),
    notes: 'A right shift means lower O₂ affinity, so hemoglobin unloads more O₂ to tissues (Bohr effect for CO₂ and H⁺).',
  },
  {
    key: 'seven-up', title: 'Path of sperm', phrase: 'SEVEN UP', section: 'bb', codes: ['3B'], origin: 'common',
    parts: p('S=Seminiferous tubules', 'E=Epididymis', 'V=Vas deferens', 'E=Ejaculatory duct', 'N=(Nothing)', 'U=Urethra', 'P=Penis'),
  },
  {
    key: 'sarcomere', title: 'Sarcomere bands that shrink in contraction', phrase: 'HIZ shrinks; the A band stays', section: 'bb', codes: ['3B'], origin: 'common',
    parts: p('H=H zone shortens', 'I=I band shortens', 'Z=Z lines move closer together', 'A=A band stays the same length (it is the length of the thick filament)'),
  },
  {
    key: 'germ-layers', title: 'What each germ layer becomes', phrase: 'Attract-o-derm, Means-o-derm, Endernal organs', section: 'bb', codes: ['2C'], origin: 'common',
    parts: p('Ectoderm=“Attract-o-derm”: nervous system, epidermis, hair, nails, lens of the eye (things that attract)', 'Mesoderm=“Means-o-derm”: muscle, bone, blood and heart, kidneys, gonads (means of moving and supporting)', 'Endoderm=“Endernal organs”: lining of the digestive and respiratory tracts, liver, pancreas'),
  },
  {
    key: 'pmat', title: 'Phases of mitosis', phrase: 'PMAT', section: 'bb', codes: ['2C'], origin: 'common',
    parts: p('P=Prophase: chromosomes condense, spindle forms', 'M=Metaphase: chromosomes line up in the Middle', 'A=Anaphase: sister chromatids pulled Apart', 'T=Telophase: Two nuclei form'),
    notes: 'Cytokinesis usually overlaps telophase. Interphase (G1, S, G2) comes before: "IPMAT".',
  },
  {
    key: 'cell-cycle', title: 'Cell cycle stages', phrase: 'Go Sally Go! Make Children!', section: 'bb', codes: ['2C'], origin: 'common',
    parts: p('Go=G1 (growth)', 'Sally=S (DNA synthesis)', 'Go=G2 (growth and checks)', 'Make=M (mitosis)', 'Children=Cytokinesis'),
    notes: 'Cells that stop dividing leave G1 for G0.',
  },
  {
    key: 'purines', title: 'Purines vs. pyrimidines', phrase: 'Pure As Gold · CUT the Py', section: 'bb', codes: ['1B', '5D'], origin: 'common',
    parts: p('Pure As Gold=Purines are Adenine and Guanine (two rings)', 'CUT the Py=Pyrimidines are Cytosine, Uracil, Thymine (one ring)'),
    notes: 'A pairs with T (or U) by 2 hydrogen bonds; G pairs with C by 3.',
  },
  {
    key: 'snow-drop', title: 'Blotting techniques', phrase: 'SNOW DROP', section: 'bb', codes: ['1B', '5C'], origin: 'common',
    parts: paired(p('S=Southern blot', 'N=Northern blot', 'O=(filler)', 'W=Western blot', 'D=DNA', 'R=RNA', 'O=(filler)', 'P=Protein'), 4),
    notes: 'Read down the columns: Southern–DNA, Northern–RNA, Western–Protein. Each pair shares a colour.',
  },
  {
    key: 'lil-hot', title: 'Six enzyme classes', phrase: "LI'L HOT", section: 'bb', codes: ['1A'], origin: 'common',
    parts: p('L=Ligase (joins two molecules, usually using ATP)', 'I=Isomerase (rearranges within one molecule)', 'L=Lyase (breaks or forms bonds without water or redox)', 'H=Hydrolase (breaks bonds by adding water)', 'O=Oxidoreductase (moves electrons)', 'T=Transferase (moves a functional group)'),
  },
  {
    key: 'essential-aa', title: 'Essential amino acids', phrase: 'PVT TIM HALL', section: 'bb', codes: ['1A'], origin: 'common',
    parts: p('P=Phenylalanine', 'V=Valine', 'T=Threonine', 'T=Tryptophan', 'I=Isoleucine', 'M=Methionine', 'H=Histidine', 'A=Arginine', 'L=Leucine', 'L=Lysine'),
    notes: 'Arginine is usually counted as conditionally essential (needed in the diet during growth), so many lists give nine.',
  },
  {
    key: 'glycolysis', title: 'Glycolysis intermediates in order', phrase: 'Goodness Gracious, Father Franklin Did Go By Picking Pumpkins (to) Prepare Pies', section: 'bb', codes: ['1D'], origin: 'common',
    parts: p('Goodness=Glucose', 'Gracious=Glucose-6-phosphate', 'Father=Fructose-6-phosphate', 'Franklin=Fructose-1,6-bisphosphate', 'Did=Dihydroxyacetone phosphate (DHAP, made alongside G3P and converted to it)', 'Go=Glyceraldehyde-3-phosphate', 'By=1,3-Bisphosphoglycerate', 'Picking=3-Phosphoglycerate', 'Pumpkins=2-Phosphoglycerate', 'Prepare=Phosphoenolpyruvate (PEP)', 'Pies=Pyruvate'),
    notes: 'Aldolase splits fructose-1,6-bisphosphate into DHAP + G3P, so "Did Go" happen together. Irreversible steps (the regulated ones): hexokinase, PFK-1, pyruvate kinase.',
  },
  {
    key: 'krebs', title: 'Citric acid cycle intermediates in order', phrase: "Citrate Is Krebs' Starting Substrate For Making Oxaloacetate", section: 'bb', codes: ['1D'], origin: 'common',
    parts: p('Citrate=Citrate', 'Is=Isocitrate', 'Krebs=α-Ketoglutarate', 'Starting=Succinyl-CoA', 'Substrate=Succinate', 'For=Fumarate', 'Making=Malate', 'Oxaloacetate=Oxaloacetate'),
    notes: 'Per acetyl-CoA: 3 NADH, 1 FADH₂, 1 GTP and 2 CO₂.',
  },
  {
    key: 'adek', title: 'Fat-soluble vitamins', phrase: 'ADEK', section: 'bb', codes: ['1D', '5D'], origin: 'common',
    parts: p('A=Vitamin A (vision)', 'D=Vitamin D (calcium absorption)', 'E=Vitamin E (antioxidant)', 'K=Vitamin K (clotting)'),
    notes: 'Fat-soluble vitamins are stored in fat, so they can build up; B vitamins and C are water-soluble.',
  },
  {
    key: 'oil-rig', title: 'Oxidation and reduction', phrase: 'OIL RIG', section: 'cp', codes: ['4E', '4C', '1D'], origin: 'common',
    parts: p('OIL=Oxidation Is Loss (of electrons)', 'RIG=Reduction Is Gain (of electrons)'),
    notes: 'Also "LEO the lion says GER". The species oxidized is the reducing agent.',
  },
  // ---------- Chem/Phys ----------
  {
    key: 'an-ox', title: 'Where oxidation and reduction happen', phrase: 'AN OX, RED CAT', section: 'cp', codes: ['4C'], origin: 'common',
    parts: p('AN OX=Oxidation at the ANode', 'RED CAT=REDuction at the CAThode'),
    notes: 'True for galvanic and electrolytic cells alike. The sign of the anode differs: negative in galvanic, positive in electrolytic.',
  },
  {
    key: 'fat-cat', title: 'Electron flow in a cell', phrase: 'FAT CAT', section: 'cp', codes: ['4C'], origin: 'common',
    parts: p('F=From', 'A=Anode', 'T=To', 'CAT=CAThode'),
    notes: 'Electrons always flow from anode to cathode through the wire; current is drawn the opposite way.',
  },
  {
    key: 'strong-acids', title: 'Strong acids', phrase: 'So I Brought No Clean Clothes', section: 'cp', codes: ['5A'], origin: 'common',
    parts: p('So=H₂SO₄ (sulfuric; first proton)', 'I=HI', 'Brought=HBr', 'No=HNO₃ (nitric)', 'Clean=HCl', 'Clothes=HClO₄ (perchloric)'),
    notes: 'HF is a weak acid despite F being most electronegative.',
  },
  {
    key: 'lewis', title: 'Lewis acids and bases', phrase: 'Lewis Acids Accept', section: 'cp', codes: ['5B'], origin: 'common',
    parts: p('Acid=Accepts an electron pair (electrophile)', 'Base=Donates an electron pair (nucleophile)'),
  },
  {
    key: 'fon', title: 'Atoms that hydrogen-bond', phrase: 'FON', section: 'cp', codes: ['5B'], origin: 'common',
    parts: p('F=Fluorine', 'O=Oxygen', 'N=Nitrogen'),
    notes: 'A hydrogen bond needs H attached to F, O or N, reaching a lone pair on another F, O or N.',
  },
  {
    key: 'honc', title: 'Usual number of bonds', phrase: 'HONC 1234', section: 'cp', codes: ['5B'], origin: 'common',
    parts: p('H=1 bond', 'O=2 bonds', 'N=3 bonds', 'C=4 bonds'),
  },
  {
    key: 'zame-zide', title: 'Z vs. E alkenes', phrase: 'Z = "Zame Zide"', section: 'cp', codes: ['5B'], origin: 'common',
    parts: p('Z=Zusammen: higher-priority groups on the same side', 'E=Entgegen: higher-priority groups on opposite sides ("E = Enemies")'),
  },
  {
    key: 'se-pi', title: 'Amines adding to aldehydes and ketones', phrase: 'SE PI', section: 'cp', codes: ['5D'], origin: 'common',
    parts: p('S=Secondary amine', 'E=→ Enamine', 'P=Primary amine', 'I=→ Imine').map((x, i) => ({ ...x, group: Math.floor(i / 2) })),
  },
  {
    key: 'gibbs', title: 'Gibbs free energy', phrase: 'Good Honey Tastes Sweet', section: 'cp', codes: ['5E'], origin: 'common',
    parts: p('Good=ΔG', 'Honey=ΔH', 'Tastes=T', 'Sweet=ΔS'),
    notes: 'ΔG = ΔH − TΔS. Negative ΔG = spontaneous.',
  },
  {
    key: 'em-spectrum', title: 'Electromagnetic spectrum, low → high frequency', phrase: 'Raging Martians Invaded Venus Using X-ray Guns', section: 'cp', codes: ['4D'], origin: 'common',
    parts: p('Raging=Radio', 'Martians=Microwave', 'Invaded=Infrared', 'Venus=Visible', 'Using=Ultraviolet', 'X-ray=X-rays', 'Guns=Gamma rays'),
    notes: 'Higher frequency = shorter wavelength = more energy per photon (E = hf).',
  },
  {
    key: 'roygbiv', title: 'Visible light, long → short wavelength', phrase: 'ROY G BIV', section: 'cp', codes: ['4D'], origin: 'common',
    parts: p('R=Red (~700 nm)', 'O=Orange', 'Y=Yellow', 'G=Green', 'B=Blue', 'I=Indigo', 'V=Violet (~400 nm)'),
  },
  {
    key: 'uv-no-ir', title: 'Images from one lens or mirror', phrase: 'UV NO IR', section: 'cp', codes: ['4D'], origin: 'common',
    parts: p('UV=Upright images are Virtual', 'NO=“No” in the middle: the pairs never swap', 'IR=Inverted images are Real'),
    notes: 'Real images form where light actually goes (in front of a mirror, behind a lens) and have positive image distance.',
  },
  {
    key: 'si-prefixes', title: 'Metric prefixes, big → small', phrase: 'King Henry Died By Drinking Chocolate Milk', section: 'skills', codes: ['4E'], origin: 'common',
    parts: p('King=kilo (10³)', 'Henry=hecto (10²)', 'Died=deka (10¹)', 'By=base unit', 'Drinking=deci (10⁻¹)', 'Chocolate=centi (10⁻²)', 'Milk=milli (10⁻³)'),
    notes: 'Past milli: micro (10⁻⁶), nano (10⁻⁹), pico (10⁻¹²).',
  },
  {
    key: 'sohcahtoa', title: 'Right-triangle trig', phrase: 'SOH CAH TOA', section: 'skills', codes: ['4A'], origin: 'common',
    parts: p('SOH=sin θ = Opposite / Hypotenuse', 'CAH=cos θ = Adjacent / Hypotenuse', 'TOA=tan θ = Opposite / Adjacent'),
    notes: 'Know sin and cos of 0°, 30°, 45°, 60°, 90° for vectors and inclined planes.',
  },
  // ---------- Psych/Soc ----------
  {
    key: 'rods-cones', title: 'Rods vs. cones', phrase: 'Cones = Color; Rods = Really dim light', section: 'ps', codes: ['6A'], origin: 'common',
    parts: p('Cones=Color and fine detail, bright light, packed in the fovea', 'Rods=Low light and motion, black and white, mostly in the periphery'),
  },
  {
    key: 'piaget', title: "Piaget's stages of cognitive development", phrase: 'Some People Can Fly', section: 'ps', codes: ['6B', '8A'], origin: 'common',
    parts: p('Some=Sensorimotor (0–2): object permanence', 'People=Preoperational (2–7): symbols, egocentrism, no conservation', 'Can=Concrete operational (7–11): conservation, logic about real things', 'Fly=Formal operational (11+): abstract reasoning'),
  },
  {
    key: 'freud', title: "Freud's psychosexual stages", phrase: 'Old Aged People Love Grandchildren', section: 'ps', codes: ['8A', '7A'], origin: 'common',
    parts: p('Old=Oral', 'Aged=Anal', 'People=Phallic', 'Love=Latency', 'Grandchildren=Genital'),
  },
  {
    key: 'erikson', title: "Erikson's psychosocial stages", phrase: 'T-A-I-I-I-I-G-I', section: 'ps', codes: ['8A'], origin: 'mcat-os',
    parts: p('T=Trust vs. mistrust (infancy)', 'A=Autonomy vs. shame and doubt (toddler)', 'I=Initiative vs. guilt (preschool)', 'I=Industry vs. inferiority (school age)', 'I=Identity vs. role confusion (adolescence)', 'I=Intimacy vs. isolation (young adult)', 'G=Generativity vs. stagnation (middle adult)', 'I=Integrity vs. despair (older adult)'),
    notes: 'Letter cues only: four I\'s in a row in the middle, then G, then a last I.',
  },
  {
    key: 'kohlberg', title: "Kohlberg's levels of moral reasoning", phrase: 'Pre → Con → Post', section: 'ps', codes: ['8A'], origin: 'mcat-os',
    parts: p('Pre=Preconventional: avoid punishment, get rewards', 'Con=Conventional: follow social rules, gain approval, law and order', 'Post=Postconventional: social contract and universal ethical principles'),
  },
  {
    key: 'ocean', title: 'Big Five personality traits', phrase: 'OCEAN', section: 'ps', codes: ['7A'], origin: 'common',
    parts: p('O=Openness', 'C=Conscientiousness', 'E=Extraversion', 'A=Agreeableness', 'N=Neuroticism'),
    notes: 'Also spelled CANOE. A trait theory of personality.',
  },
  {
    key: 'maslow', title: "Maslow's hierarchy of needs (bottom → top)", phrase: 'Please Stop Licking Every Sandwich', section: 'ps', codes: ['7A'], origin: 'mcat-os',
    parts: p('Please=Physiological', 'Stop=Safety', 'Licking=Love and belonging', 'Every=Esteem', 'Sandwich=Self-actualization'),
  },
  {
    key: 'operant', title: 'Operant conditioning terms', phrase: 'Positive = add, Negative = remove; Reinforce = more, Punish = less', section: 'ps', codes: ['7C'], origin: 'common',
    parts: p('Positive=Something is added', 'Negative=Something is taken away', 'Reinforcement=Behavior becomes more likely', 'Punishment=Behavior becomes less likely'),
    notes: 'Negative reinforcement (removing something unpleasant to increase a behavior) is not punishment.',
  },
  {
    key: 'schedules', title: 'Reinforcement schedules', phrase: 'Variable-ratio = slot machine', section: 'ps', codes: ['7C'], origin: 'common',
    parts: p('Fixed-ratio=Every nth response (punch card)', 'Variable-ratio=After an unpredictable number of responses (slot machine): fastest responding, most resistant to extinction', 'Fixed-interval=First response after a set time (paycheck): scalloped pattern', 'Variable-interval=First response after unpredictable time (checking email)'),
  },
  // ---------- Research skills ----------
  {
    key: 'dry-mix', title: 'Which variable goes on which axis', phrase: 'DRY MIX', section: 'skills', codes: [], origin: 'common',
    parts: p('D=Dependent variable', 'R=Responding variable', 'Y=Y-axis', 'M=Manipulated variable', 'I=Independent variable', 'X=X-axis'),
  },
]

export function libraryByKey(key: string | null | undefined): LibraryMnemonic | undefined {
  return key ? LIBRARY.find((m) => m.key === key) : undefined
}
