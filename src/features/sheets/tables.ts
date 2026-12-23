import type { SheetTable } from './sheet'

/**
 * Hand-made comparison tables for the subtopics after 4E, one or two each.
 * Facts follow the lessons; the first cell of a row stays visible in cover mode.
 */
const t = (emoji: string, title: string, head: string[], ...rows: string[][]): SheetTable => ({ emoji, title, head, rows })

export const TABLES: Record<string, SheetTable[]> = {
  '5B.1': [
    t('📐', 'Shapes by electron regions', ['Bonds + lone pairs', 'Shape', 'Angle', 'Hybrid', 'Example'],
      ['2 + 0', 'linear', '180°', 'sp', 'CO₂'],
      ['3 + 0', 'trigonal planar', '120°', 'sp²', 'BF₃'],
      ['4 + 0', 'tetrahedral', '109.5°', 'sp³', 'CH₄'],
      ['3 + 1', 'trigonal pyramidal', 'about 107°', 'sp³', 'NH₃'],
      ['2 + 2', 'bent', 'about 104.5°', 'sp³', 'H₂O']),
    t('👯', 'The isomer family', ['Kind', 'What differs', 'Properties'],
      ['Constitutional', 'which atoms are connected', 'different'],
      ['Conformers', 'only a turned single bond', 'same molecule'],
      ['Enantiomers', 'every chiral center flipped', 'same, except rotation of light and chiral partners'],
      ['Diastereomers', 'some centers flipped, or cis and trans', 'different']),
  ],
  '5B.2': [
    t('🧲', 'The ladder of forces, strongest first', ['Force', 'Between', 'Example'],
      ['Ion–ion', 'full charges', 'NaCl crystal'],
      ['Ion–dipole', 'an ion and a polar molecule', 'salt in water'],
      ['Hydrogen bond', 'H on F, O or N and a lone pair on F, O or N', 'water, DNA pairs'],
      ['Dipole–dipole', 'polar molecules', 'acetone'],
      ['London dispersion', 'all molecules, stronger when large and flat', 'I₂, hydrocarbons']),
    t('🌡️', 'Stronger grip means', ['Property', 'Goes'],
      ['Boiling point', 'up'], ['Viscosity', 'up'], ['Surface tension', 'up'], ['Vapor pressure', 'down']),
  ],
  '5D.1': [
    t('🧬', 'DNA against RNA', ['Feature', 'DNA', 'RNA'],
      ['Sugar', 'deoxyribose (H at 2′)', 'ribose (OH at 2′)'],
      ['Bases', 'A, G, C, T', 'A, G, C, U'],
      ['Strands', 'usually two, antiparallel', 'usually one, folded'],
      ['In strong base', 'stable backbone', 'breaks, because the 2′-OH attacks']),
    t('🔤', 'Purines and pyrimidines', ['Family', 'Bases', 'Rings'], ['Purines', 'A, G', 'two'], ['Pyrimidines', 'C, U, T', 'one']),
  ],
  '5D.2': [
    t('🏘️', 'Amino acid families', ['Family', 'Letters', 'Where'],
      ['Hydrophobic', 'G A V L I M P F W', 'mostly inside'],
      ['Polar, uncharged', 'S T N Q C Y', 'surface, active sites'],
      ['Acidic (−)', 'D E', 'surface, salt bridges'],
      ['Basic (+)', 'K R, and H in part', 'surface, binds DNA']),
    t('🧱', 'Four levels of structure', ['Level', 'What it is', 'Held by'],
      ['Primary', 'the sequence', 'peptide bonds'],
      ['Secondary', 'helix and sheet', 'hydrogen bonds of the backbone'],
      ['Tertiary', 'fold of one chain', 'side chains'],
      ['Quaternary', 'several chains', 'contacts between chains']),
    t('⚗️', 'Two ways to make amino acids', ['Synthesis', 'Starts from', 'R comes from'],
      ['Strecker', 'aldehyde + ammonia + cyanide', 'the aldehyde'], ['Gabriel', 'phthalimide + bromomalonate', 'the alkyl halide']),
  ],
  '5D.3': [
    t('🍳', 'How to unfold a protein', ['Tool', 'What it breaks'],
      ['Heat', 'the weak contacts'], ['pH far from normal', 'salt bridges and hydrogen bonds'], ['Urea', 'hydrogen bonds and the hydrophobic core'], ['SDS', 'hydrophobic contacts, and coats the chain with minus charge'], ['Reducing agent (DTT)', 'disulfide bonds only'], ['Boiling in strong acid', 'the peptide bonds too, so 1° is lost']),
  ],
  '5D.4': [
    t('🚪', 'Proteins in the membrane', ['Kind', 'How it works', 'Energy'],
      ['Channel', 'a tunnel', 'none, downhill only'], ['Carrier', 'turns for each load, can be saturated', 'none, or a gradient'], ['Pump', 'moves uphill', 'ATP directly'], ['Receptor', 'passes on a message', 'only the signal goes in']),
    t('🚶', 'The motors', ['Motor', 'Rail', 'Direction'], ['Myosin', 'actin', 'mostly the plus end, pulls muscle'], ['Kinesin', 'microtubule', 'plus end, outward'], ['Dynein', 'microtubule', 'minus end, inward']),
    t('🩸', 'Oxygen curve', ['Shift', 'Caused by', 'Affinity'], ['Right', 'more CO₂, H⁺, 2,3-BPG or heat', 'lower, O₂ is let go'], ['Left', 'the opposite, and fetal hemoglobin', 'higher, O₂ is held']),
  ],
  '5D.5': [
    t('🧈', 'Lipid classes', ['Lipid', 'Made of', 'Job'],
      ['Triacylglycerol', 'glycerol + 3 fatty acids', 'store energy'], ['Phospholipid', 'glycerol + 2 fatty acids + phosphate', 'membrane'], ['Sphingolipid', 'sphingosine + 1 fatty acid + head', 'membrane, myelin'], ['Wax', 'long acid + long alcohol', 'waterproofing'], ['Steroid', 'four fused rings', 'membrane, hormones'], ['Prostaglandin', '20 carbons, by COX', 'local signal']),
    t('🥕', 'Fat-soluble vitamins', ['Vitamin', 'Job'], ['A', 'vision'], ['D', 'calcium and bone'], ['E', 'antioxidant'], ['K', 'clotting']),
  ],
  '5D.6': [
    t('🍬', 'Disaccharides', ['Sugar', 'Parts', 'Bond', 'Reducing?'],
      ['Maltose', 'glucose + glucose', 'α-1,4', 'yes'], ['Lactose', 'galactose + glucose', 'β-1,4', 'yes'], ['Sucrose', 'glucose + fructose', 'α-1,β-2', 'no']),
    t('⛓️', 'Polysaccharides', ['Chain', 'Bonds', 'Job'], ['Starch', 'α-1,4 with some α-1,6', 'plant store'], ['Glycogen', 'α-1,4 with many α-1,6', 'animal store'], ['Cellulose', 'β-1,4', 'plant walls, not digested by us']),
  ],
  '5D.7': [
    t('🎯', 'What attacks the C=O', ['Partner', 'Gives'],
      ['1 alcohol', 'hemiacetal'], ['2 alcohols, acid', 'acetal (stable in base)'], ['Primary amine', 'imine (C=N)'], ['Secondary amine', 'enamine'], ['HCN', 'cyanohydrin'], ['NaBH₄ or LiAlH₄', 'alcohol'], ['An enolate', 'aldol']),
    t('🌡️', 'Two enolates', ['Enolate', 'Conditions', 'Forms at'], ['Kinetic', 'strong bulky base (LDA), −78 °C, not reversible', 'the less crowded α-carbon'], ['Thermodynamic', 'warm, reversible', 'the more substituted α-carbon']),
  ],
  '5D.8': [
    t('🪜', 'Oxidizing an alcohol', ['Alcohol', 'PCC', 'Chromic acid'], ['Primary', 'aldehyde', 'carboxylic acid'], ['Secondary', 'ketone', 'ketone'], ['Tertiary', 'no reaction', 'no reaction']),
    t('🔁', 'SN1 against SN2', ['Feature', 'SN1', 'SN2'], ['Steps', 'two, through a carbocation', 'one'], ['Rate depends on', 'substrate only', 'substrate and nucleophile'], ['Best carbon', 'tertiary', 'methyl, then primary'], ['Stereochemistry', 'mostly racemic', 'inversion']),
  ],
  '5D.9': [
    t('🍋', 'What a carboxylic acid becomes', ['Add', 'Get'], ['Alcohol + acid', 'ester'], ['Amine + heat or activation', 'amide'], ['A second acid', 'anhydride'], ['SOCl₂', 'acid chloride'], ['LiAlH₄', 'primary alcohol'], ['Br₂ + PBr₃', 'Br at the α-carbon'], ['Heat, with a β C=O', 'loses CO₂']),
  ],
  '5D.10': [
    t('🎿', 'Reactivity, highest first', ['Derivative', 'Leaving group', 'Temper'], ['Acid chloride', 'Cl⁻', 'violent with water'], ['Anhydride', 'carboxylate', 'fast'], ['Ester', 'alkoxide', 'needs acid or base'], ['Amide', 'amide ion or amine', 'boil for hours or use an enzyme'], ['Carboxylate', 'none', 'hardly reacts']),
  ],
  '5D.11': [
    t('🚕', 'The quinone taxi', ['Form', 'Electrons', 'In the cell'], ['Quinone', 'empty', 'ubiquinone, Q'], ['Semiquinone', 'one', 'radical, halfway'], ['Hydroquinone', 'two (and 2 H⁺)', 'ubiquinol, QH₂']),
    t('⚖️', 'How acidic is the OH?', ['Group', 'pKa'], ['Carboxylic acid', '4 to 5'], ['Phenol', 'about 10'], ['Alcohol', '16 to 18']),
  ],
  '5D.12': [
    t('💍', 'Where is nitrogen’s lone pair?', ['Ring', 'Lone pair', 'Basic?', 'Seen in'], ['Pyridine', 'outside the ring', 'yes', 'niacin (vitamin B₃)'], ['Pyrrole', 'part of the ring', 'no', 'heme'], ['Imidazole', 'one of each', 'yes, at one N', 'histidine'], ['Indole', 'part of the ring', 'no', 'tryptophan']),
  ],
  '1A.1': [
    t('✂️', 'Cutting tools', ['Tool', 'Cuts'], ['Trypsin', 'after Lys and Arg'], ['Chymotrypsin', 'after Phe, Trp and Tyr'], ['DTT', 'disulfide bonds'], ['Hot 6 M HCl', 'every peptide bond']),
    t('⚡', 'Which pKa values give the pI?', ['Amino acid', 'Average', 'pI'], ['Neutral', 'COOH and NH₃⁺', 'about 6'], ['Acidic (D, E)', 'the two lowest', 'about 3'], ['Basic (K, R, H)', 'the two highest', 'about 7.8 (H) to 10.8 (R)']),
  ],
  '1A.2': [
    t('🔬', 'Which method answers it?', ['Method', 'Sorts by', 'Direction'], ['SDS-PAGE', 'mass', 'to the anode, small runs far'], ['Native gel', 'charge, size and shape', 'depends on the charge'], ['Isoelectric focusing', 'pI', 'stops where pH = pI'], ['Two-dimensional gel', 'pI, then mass', 'both']),
  ],
  '1A.3': [
    t('🛡️', 'Antibody words', ['Word', 'Means'], ['Antigen', 'what is recognized'], ['Epitope', 'the exact spot on it'], ['Paratope', 'the matching site on the antibody'], ['Affinity', 'strength of one site'], ['Avidity', 'strength of all sites together']),
    t('💪', 'Sarcomere in a contraction', ['Part', 'What it does'], ['A band', 'stays the same'], ['I band', 'shrinks'], ['H zone', 'shrinks'], ['Troponin', 'binds Ca²⁺'], ['Tropomyosin', 'moves off the myosin sites']),
  ],
  '1A.4': [
    t('🗂️', 'Seven enzyme classes', ['Class', 'Does'], ['Oxidoreductase', 'moves electrons'], ['Transferase', 'moves a group'], ['Hydrolase', 'cuts with water'], ['Lyase', 'cuts without water, often makes a double bond'], ['Isomerase', 'rearranges'], ['Ligase', 'joins, pays with ATP'], ['Translocase', 'moves things across a membrane']),
    t('💊', 'B vitamins and their coenzymes', ['Vitamin', 'Coenzyme', 'Carries'], ['B₁ thiamine', 'TPP', 'two-carbon units'], ['B₂ riboflavin', 'FAD', 'electrons'], ['B₃ niacin', 'NAD⁺', 'electrons'], ['B₅ pantothenate', 'coenzyme A', 'acyl groups'], ['B₆ pyridoxine', 'PLP', 'amino groups']),
  ],
  '1A.5': [
    t('🚧', 'Inhibitors', ['Type', 'Binds', 'KM', 'Vmax', 'Lineweaver-Burk'], ['Competitive', 'free enzyme, same seat', 'up', 'same', 'lines cross on the y-axis'], ['Uncompetitive', 'enzyme with substrate', 'down', 'down', 'parallel lines'], ['Noncompetitive', 'both equally', 'same', 'down', 'lines cross on the x-axis'], ['Mixed', 'both, one better', 'up or down', 'down', 'cross in between'], ['Irreversible', 'for good', 'same', 'down', 'like less enzyme']),
    t('🎛️', 'How the cell controls enzymes', ['Tool', 'Speed', 'Reversible?'], ['Allosteric', 'at once', 'yes'], ['Phosphate', 'seconds to minutes', 'yes, by a phosphatase'], ['Zymogen cutting', 'fast', 'no']),
  ],
  '4C.1': [
    t('⚡', 'Four related quantities', ['Quantity', 'From a point charge', 'Unit', 'Vector?'], ['Force F', 'k q₁q₂ / r²', 'N', 'yes'], ['Field E', 'k Q / r²', 'N/C', 'yes'], ['Potential energy U', 'k q₁q₂ / r', 'J', 'no'], ['Potential V', 'k Q / r', 'V = J/C', 'no']),
  ],
  '4C.2': [
    t('🔌', 'Series and parallel', ['Circuit', 'Same for all', 'Combine by'], ['Resistors in series', 'current', 'adding R'], ['Resistors in parallel', 'voltage', 'adding 1/R'], ['Capacitors in series', 'charge', 'adding 1/C'], ['Capacitors in parallel', 'voltage', 'adding C']),
    t('📟', 'Meters', ['Meter', 'Connect it', 'Its resistance'], ['Ammeter', 'in series', 'near zero'], ['Voltmeter', 'in parallel', 'huge']),
  ],
  '4C.3': [
    t('🧭', 'Electric against magnetic', ['Feature', 'Electric field', 'Magnetic field'], ['Made by', 'any charge', 'moving charges'], ['Acts on', 'any charge', 'moving charges only'], ['Direction of force', 'along the field', 'sideways to field and motion'], ['Work', 'can change the speed', 'none']),
  ],
  '4C.4': [
    t('🔋', 'Galvanic and electrolytic', ['Feature', 'Galvanic', 'Electrolytic'], ['ΔG', 'negative', 'positive'], ['Cell voltage', 'positive', 'negative'], ['Anode', 'oxidation, sign −', 'oxidation, sign +'], ['Cathode', 'reduction, sign +', 'reduction, sign −'], ['Electrons run', 'anode to cathode', 'anode to cathode']),
  ],
  '4C.5': [
    t('🔌', 'The cell as a circuit', ['Part of the cell', 'Acts like'], ['Lipid bilayer', 'capacitor'], ['Ion channel', 'resistor'], ['Ion gradient', 'battery'], ['Myelin', 'insulation']),
    t('🐙', 'Who makes the myelin?', ['Cell', 'Where', 'Wraps'], ['Oligodendrocyte', 'central nervous system', 'several axons'], ['Schwann cell', 'peripheral nervous system', 'one axon']),
  ],
  '2A.1': [
    t('🚚', 'Ways across', ['Transport', 'Direction', 'Pays with', 'Example'], ['Simple diffusion', 'downhill', 'nothing', 'O₂, CO₂'], ['Facilitated diffusion', 'downhill', 'nothing, needs a protein', 'glucose by GLUT'], ['Primary active', 'uphill', 'ATP', '3 Na⁺ out, 2 K⁺ in'], ['Secondary active', 'uphill', 'an ion gradient', 'Na⁺ with glucose']),
    t('💧', 'Tonicity', ['Solution', 'Water moves', 'Animal cell'], ['Hypotonic', 'in', 'swells'], ['Isotonic', 'no net flow', 'stays'], ['Hypertonic', 'out', 'shrivels']),
    t('🧷', 'Cell junctions', ['Junction', 'Like', 'Job'], ['Tight', 'zipper', 'seals'], ['Desmosome', 'button', 'holds, with keratin'], ['Gap', 'phone line', 'passes ions and small molecules'], ['Hemidesmosome', 'anchor', 'holds the cell to the basal lamina']),
  ],
  '2A.2': [
    t('🏙️', 'Rooms of the cell', ['Organelle', 'Job', 'Remember'], ['Nucleus', 'stores DNA', 'two membranes with pores'], ['Nucleolus', 'makes rRNA and ribosome subunits', 'no membrane'], ['Mitochondrion', 'ATP', 'own DNA, from the mother'], ['Rough ER', 'secreted and membrane proteins', 'ribosomes on it'], ['Smooth ER', 'lipids, detox, Ca²⁺', 'no ribosomes'], ['Golgi', 'sorts and ships', 'cis in, trans out'], ['Lysosome', 'digests', 'pH about 5'], ['Peroxisome', 'very long fatty acids', 'makes and destroys H₂O₂']),
  ],
  '2A.3': [
    t('🧵', 'Three filaments', ['Filament', 'Size', 'Made of', 'Job'], ['Microfilament', '7 nm', 'actin', 'crawling, microvilli, cleavage furrow'], ['Intermediate', 'about 10 nm', 'keratin, lamins and others', 'rope: resists pulling'], ['Microtubule', '25 nm, hollow', 'tubulin', 'rails, spindle, cilia']),
    t('🌀', 'Microtubule patterns', ['Pattern', 'Where'], ['9 + 2', 'moving cilia and flagella'], ['9 + 0', 'primary cilium'], ['9 triplets', 'centriole and basal body']),
  ],
  '2A.4': [
    t('🧱', 'Four tissues', ['Tissue', 'Sign', 'Job'], ['Epithelium', 'tight tiles, polar, no vessels', 'cover, absorb, secrete'], ['Connective', 'few cells, much matrix', 'support'], ['Muscle', 'actin and myosin', 'contract'], ['Nerve', 'neurons and glia', 'signal']),
    t('🔲', 'Epithelium by place', ['Type', 'Place'], ['Simple squamous', 'air sacs, capillaries'], ['Stratified squamous', 'skin'], ['Simple columnar', 'gut'], ['Pseudostratified', 'windpipe']),
  ],
  '4A.1': [
    t('🧭', 'Which equation?', ['Not mentioned', 'Use'], ['distance', 'v = v₀ + at'], ['final speed', 'd = v₀t + ½at²'], ['time', 'v² = v₀² + 2ad'], ['acceleration', 'd = ½(v₀ + v)t']),
    t('📉', 'Reading motion graphs', ['Graph', 'Slope', 'Area under it'], ['x against t', 'velocity', 'no use'], ['v against t', 'acceleration', 'displacement'], ['a against t', 'no use here', 'change in velocity']),
  ],
  '4A.2': [
    t('⚖️', 'Newton’s three laws', ['Law', 'Says', 'Trap'], ['First', 'no net force, no change of motion', 'moving evenly needs no force'], ['Second', 'F(net) = ma', 'use the net force'], ['Third', 'forces come in pairs', 'the two act on different bodies']),
    t('🛷', 'On a ramp', ['Part of the weight', 'Size'], ['Along the ramp', 'mg sin θ'], ['Into the ramp', 'mg cos θ'], ['Kinetic friction', 'μₖ mg cos θ']),
  ],
  '4A.3': [
    t('🪨', 'Is it in equilibrium?', ['Case', 'Answer', 'Why'], ['Book on a table', 'yes, static', 'at rest, forces cancel'], ['Skydiver at terminal velocity', 'yes, dynamic', 'even motion, a = 0'], ['Ball at its highest point', 'no', 'v = 0, but a = g'], ['Satellite in a circle', 'no', 'its direction changes']),
  ],
  '4A.4': [
    t('➕', 'The sign of work', ['Force and motion', 'Work'], ['Same direction', 'positive'], ['Opposite', 'negative'], ['Right angle', 'zero']),
    t('↩️', 'Conservative or not', ['Force', 'Conservative?', 'Energy goes to'], ['Gravity', 'yes', 'mgh'], ['Spring', 'yes', '½kx²'], ['Electric', 'yes', 'qV'], ['Friction, drag', 'no', 'heat']),
  ],
  '4A.5': [
    t('💰', 'Where the energy sits', ['Form', 'Formula', 'Double the variable'], ['Kinetic', '½mv²', 'v doubled: × 4'], ['Height', 'mgh', 'h doubled: × 2'], ['Spring', '½kx²', 'x doubled: × 4'], ['Capacitor', '½CV²', 'V doubled: × 4']),
  ],
  '4A.6': [
    t('🕰️', 'What sets the period?', ['System', 'Period', 'Does not matter'], ['Pendulum', '2π√(L/g)', 'mass, small swings'], ['Spring', '2π√(m/k)', 'g, amplitude']),
    t('🎢', 'In one swing', ['Place', 'Speed', 'Force and acceleration'], ['Middle', 'greatest', 'zero'], ['Ends', 'zero', 'greatest']),
  ],
  '3A.1': [
    t('🚦', 'Gas and brake', ['Organ', 'Sympathetic', 'Parasympathetic'], ['Heart', 'faster', 'slower'], ['Pupil', 'wider', 'narrower'], ['Airways', 'wider', 'narrower'], ['Digestion', 'slower', 'faster'], ['Last transmitter', 'norepinephrine (mostly)', 'acetylcholine']),
    t('🔤', 'Names inside and outside the CNS', ['What', 'Central', 'Peripheral'], ['Group of cell bodies', 'nucleus', 'ganglion'], ['Bundle of axons', 'tract', 'nerve']),
  ],
  '3A.2': [
    t('⚡', 'EPSP, IPSP and spike', ['Signal', 'Size', 'Spreads'], ['EPSP', 'graded, depolarizes', 'fades'], ['IPSP', 'graded, usually hyperpolarizes', 'fades'], ['Action potential', 'all or none', 'full height all the way']),
    t('🧹', 'The helpers', ['Glia', 'Job'], ['Astrocyte', 'feeds neurons, blood-brain barrier'], ['Oligodendrocyte', 'myelin in the CNS'], ['Schwann cell', 'myelin in the PNS'], ['Microglia', 'eat germs and debris'], ['Ependymal cell', 'makes brain fluid'], ['Satellite cell', 'supports ganglia']),
  ],
  '3A.3': [
    t('🔋', 'Where each ion wants the voltage', ['Ion', 'More of it', 'Equilibrium potential'], ['K⁺', 'inside', 'about −90 mV'], ['Na⁺', 'outside', 'about +60 mV'], ['Ca²⁺', 'outside', 'above +100 mV'], ['Cl⁻', 'outside', 'negative, near rest']),
  ],
  '3A.4': [
    t('🔔', 'Three doorbells', ['Receptor', 'Speed', 'What follows', 'Example'], ['Gated channel', 'milliseconds', 'ions flow', 'acetylcholine at muscle'], ['G protein-coupled', 'seconds', 'second messengers', 'glucagon, epinephrine'], ['Tyrosine kinase', 'minutes and longer', 'dimer, phosphates, Ras', 'insulin, growth factors']),
    t('🅖', 'G proteins', ['Type', 'Enzyme', 'Messenger'], ['Gs', 'adenylate cyclase on', 'cAMP up'], ['Gi', 'adenylate cyclase off', 'cAMP down'], ['Gq', 'phospholipase C', 'IP₃, DAG, Ca²⁺']),
  ],
  '3A.5': [
    t('🧱', 'Counting terpenes', ['Name', 'Carbons', 'Isoprenes'], ['Monoterpene', '10', '2'], ['Sesquiterpene', '15', '3'], ['Diterpene', '20', '4'], ['Triterpene', '30', '6'], ['Tetraterpene', '40', '8']),
  ],
  '3A.6': [
    t('🗺️', 'Hormone map', ['Gland', 'Hormone', 'Main effect'],
      ['Posterior pituitary', 'ADH, oxytocin', 'saves water; birth and milk release'],
      ['Anterior pituitary', 'FSH, LH, ACTH, TSH, prolactin, GH', 'drives other glands; milk; growth'],
      ['Thyroid', 'T₃, T₄ and calcitonin', 'metabolic rate; calcium down'],
      ['Parathyroid', 'PTH', 'calcium up, phosphate down'],
      ['Adrenal cortex', 'aldosterone, cortisol, androgens', 'salt, sugar, sex'],
      ['Adrenal medulla', 'epinephrine, norepinephrine', 'fight or flight'],
      ['Pancreas, β cells', 'insulin', 'blood glucose down'],
      ['Pancreas, α cells', 'glucagon', 'blood glucose up']),
  ],
  '3A.7': [
    t('🔑', 'Doorbell or key', ['Feature', 'Peptide', 'Steroid', 'Thyroid hormone'], ['Made from', 'amino acids', 'cholesterol', 'tyrosine'], ['Stored', 'yes, in vesicles', 'no', 'yes, in the gland'], ['In blood', 'mostly free', 'on a carrier', 'on a carrier'], ['Receptor', 'cell surface', 'inside', 'inside'], ['Effect', 'fast, short', 'slow, long', 'slow, long']),
    t('🔎', 'Find the fault', ['End hormone', 'Tropic hormone', 'Fault'], ['low', 'high', 'the gland'], ['high', 'low', 'the gland, or a pill'], ['low', 'low', 'pituitary or hypothalamus'], ['high', 'high', 'pituitary or hypothalamus']),
  ],
  '5A.1': [
    t('🍋', 'Which salt does what', ['Parents', 'Example', 'Solution'], ['Strong acid + strong base', 'NaCl', 'neutral'], ['Strong acid + weak base', 'NH₄Cl', 'acidic'], ['Weak acid + strong base', 'NaHCO₃, NaCH₃COO', 'basic']),
    t('💪', 'Strong acids to know', ['Acid', 'Name'], ['HCl', 'hydrochloric'], ['HBr', 'hydrobromic'], ['HI', 'hydroiodic'], ['HNO₃', 'nitric'], ['H₂SO₄', 'sulfuric (first H⁺)'], ['HClO₄', 'perchloric']),
  ],
  '5A.2': [
    t('🏷️', 'Ions to know', ['Ion', 'Name'], ['NH₄⁺', 'ammonium'], ['NO₃⁻', 'nitrate'], ['NO₂⁻', 'nitrite'], ['SO₄²⁻', 'sulfate'], ['SO₃²⁻', 'sulfite'], ['CO₃²⁻', 'carbonate'], ['HCO₃⁻', 'bicarbonate'], ['PO₄³⁻', 'phosphate'], ['MnO₄⁻', 'permanganate'], ['OH⁻', 'hydroxide']),
  ],
  '5A.3': [
    t('🧂', 'Will it dissolve?', ['Ion', 'Rule'], ['Na⁺, K⁺, NH₄⁺', 'always soluble'], ['NO₃⁻', 'always soluble'], ['Cl⁻, Br⁻, I⁻', 'soluble, except with Ag⁺, Pb²⁺, Hg₂²⁺'], ['SO₄²⁻', 'soluble, except with Ba²⁺, Sr²⁺, Pb²⁺']),
    t('🏁', 'Q against Ksp', ['Compare', 'Means'], ['Q < Ksp', 'more can dissolve'], ['Q = Ksp', 'just saturated'], ['Q > Ksp', 'a solid falls out']),
    t('📏', 'Units of concentration', ['Unit', 'Meaning'], ['Molarity, M', 'moles per liter of solution'], ['Molality, m', 'moles per kilogram of solvent'], ['Mole fraction, X', 'moles over all moles'], ['ppm', 'mg per kg']),
  ],
  '5A.4': [
    t('🏔️', 'pH at the equivalence point', ['Titration', 'pH there', 'Why'], ['Strong acid + strong base', '7', 'nothing left that reacts with water'], ['Weak acid + strong base', 'above 7', 'the conjugate base remains'], ['Weak base + strong acid', 'below 7', 'the conjugate acid remains']),
  ],
  '7A.1': [
    t('🧠', 'Parts of the brain', ['Part', 'Job'], ['Medulla', 'breathing, heartbeat'], ['Cerebellum', 'balance, smooth movement'], ['Thalamus', 'relay for all senses but smell'], ['Hypothalamus', 'hunger, thirst, hormones'], ['Amygdala', 'fear, emotion'], ['Hippocampus', 'new memories']),
    t('🗺️', 'Four lobes', ['Lobe', 'Job'], ['Frontal', 'planning, movement, Broca'], ['Parietal', 'touch, space'], ['Temporal', 'hearing, Wernicke, memory'], ['Occipital', 'seeing']),
    t('💬', 'Transmitters', ['Transmitter', 'Known for'], ['Glutamate', 'main exciter'], ['GABA', 'main brake in the brain'], ['Dopamine', 'reward, movement'], ['Serotonin', 'mood, sleep'], ['Acetylcholine', 'muscles, memory']),
  ],
  '7A.2': [
    t('🎭', 'Seven schools', ['School', 'Personality comes from', 'Names'], ['Psychoanalytic', 'unconscious conflict', 'Freud, Jung, Adler, Horney'], ['Humanistic', 'growth and free will', 'Rogers, Maslow'], ['Trait', 'stable dimensions', 'Allport, Cattell, Eysenck'], ['Biological', 'genes and brain', 'Eysenck'], ['Behaviorist', 'reinforcement', 'Skinner'], ['Social cognitive', 'person, behavior and environment together', 'Bandura'], ['Situational', 'the moment', 'no one school']),
  ],
  '7A.3': [
    t('🩺', 'Tell them apart', ['Disorder', 'Key sign', 'Time'], ['Generalized anxiety', 'worry about many things', '6 months'], ['Major depression', 'five signs, one is mood or loss of interest', '2 weeks'], ['Bipolar I', 'a full mania', '1 week'], ['Bipolar II', 'hypomania and major depression', 'hypomania 4 days'], ['PTSD', 'reliving, avoiding, numb, on guard', 'over 1 month'], ['Schizophrenia', 'delusions, hallucinations, disorganized', '6 months']),
    t('🧓', 'Two kinds of lost neurons', ['Disease', 'Seen in the brain', 'Transmitter', 'First sign'], ['Alzheimer’s', 'amyloid outside, tau inside', 'acetylcholine', 'new memories'], ['Parkinson’s', 'Lewy bodies, substantia nigra', 'dopamine', 'movement']),
  ],
  '7A.4': [
    t('🚀', 'Theories of motivation', ['Theory', 'You act because'], ['Instinct', 'it is inborn'], ['Drive reduction', 'a need makes tension you want to lower'], ['Arousal', 'you look for a middle level'], ['Incentive', 'a reward pulls you'], ['Maslow', 'lower needs come first'], ['Self-determination', 'you want autonomy, competence, relatedness'], ['Expectancy', 'you believe effort pays']),
  ],
  '7A.5': [
    t('🚪', 'Small first or big first', ['Trick', 'First request', 'Then'], ['Foot in the door', 'small', 'the bigger real one'], ['Door in the face', 'huge, refused', 'the smaller real one']),
    t('🛣️', 'Two routes to persuasion', ['Route', 'You look at', 'Lasts'], ['Central', 'the arguments', 'longer'], ['Peripheral', 'speaker, looks, mood', 'shorter']),
  ],
  '1B.1': [
    t('🔬', 'Proof that genes are DNA', ['Experiment', 'Showed'], ['Griffith', 'something from dead bacteria transforms living ones'], ['Avery', 'only destroying DNA stops it'], ['Hershey-Chase', 'phage DNA enters the cell, protein stays out']),
    t('🌡️', 'Harder or easier to melt', ['Change', 'Tm'], ['More G–C', 'up'], ['Longer strand', 'up'], ['More salt', 'up'], ['Mismatches', 'down']),
  ],
  '1B.2': [
    t('👷', 'The crew at the fork', ['Enzyme', 'Job'], ['Helicase', 'unwinds'], ['SSB', 'keeps strands apart'], ['Topoisomerase', 'removes twist ahead of the fork'], ['Primase', 'makes RNA primers'], ['Polymerase III', 'builds most of the new strand (bacteria)'], ['Polymerase I', 'replaces primers with DNA (bacteria)'], ['Ligase', 'joins the pieces'], ['Telomerase', 'extends the ends, with its own RNA']),
    t('🛤️', 'Two new strands', ['Strand', 'Built', 'Pieces'], ['Leading', 'toward the fork', 'one'], ['Lagging', 'away from the fork', 'Okazaki fragments']),
  ],
  '1B.3': [
    t('🧰', 'Who mends what', ['Repair', 'Fixes', 'How'], ['Proofreading', 'a wrong letter just added', 'polymerase cuts 3′ to 5′'], ['Mismatch repair', 'wrong pairs after copying', 'fixes the new strand'], ['Base excision', 'one damaged base', 'glycosylase first'], ['Nucleotide excision', 'bulky damage, UV dimers', 'cuts out a stretch'], ['Homologous recombination', 'double-strand breaks', 'copies the sister, accurate'], ['End joining', 'double-strand breaks', 'glues, may lose letters']),
  ],
  '1B.4': [
    t('✏️', 'Mutations', ['Kind', 'Change', 'Protein'], ['Silent', 'another codon, same amino acid', 'same'], ['Missense', 'another amino acid', 'one letter different'], ['Nonsense', 'a stop codon', 'too short'], ['Frameshift', '1 or 2 letters in or out', 'wrong from there on']),
    t('🚦', 'Codons to know', ['Codon', 'Means'], ['AUG', 'start, methionine'], ['UAA, UAG, UGA', 'stop']),
  ],
  '1B.5': [
    t('🏭', 'Three RNA polymerases (eukaryotes)', ['Polymerase', 'Makes'], ['I', 'rRNA (most)'], ['II', 'mRNA'], ['III', 'tRNA']),
    t('🎩', 'Finishing an mRNA', ['Step', 'What it is for'], ['5′ cap', 'ribosome binds, protects'], ['Poly-A tail', 'longer life'], ['Splicing', 'takes out introns, joins exons']),
  ],
  '1B.6': [
    t('🍳', 'Bacteria and eukaryotes', ['Feature', 'Bacteria', 'Eukaryotes'], ['Ribosome', '70S (30S + 50S)', '80S (40S + 60S)'], ['Finds the start by', 'Shine-Dalgarno', 'the 5′ cap, then scanning'], ['First amino acid', 'formyl-methionine', 'methionine'], ['Place', 'cytoplasm, while transcribing', 'cytoplasm, after the nucleus']),
    t('🪑', 'Three seats on the ribosome', ['Site', 'Holds'], ['A', 'the arriving tRNA'], ['P', 'the growing chain'], ['E', 'the empty tRNA on its way out']),
  ],
  '1B.7': [
    t('🧶', 'Two kinds of chromatin', ['Kind', 'Packing', 'Genes'], ['Euchromatin', 'loose, light', 'active'], ['Heterochromatin', 'dense, dark', 'mostly silent']),
    t('📍', 'Places on a chromosome', ['Name', 'What it is'], ['Telomere', 'repeats that protect the ends'], ['Centromere', 'DNA of the waist'], ['Kinetochore', 'protein plate for the spindle']),
  ],
  '1B.8': [
    t('🥛', 'When does lac run?', ['Glucose', 'Lactose', 'lac operon'], ['high', 'no', 'off'], ['high', 'yes', 'very low'], ['low', 'no', 'off'], ['low', 'yes', 'high']),
    t('🎚️', 'lac against trp', ['Operon', 'Type', 'Small molecule', 'Default'], ['lac', 'inducible, breaks down', 'allolactose takes the repressor off', 'off'], ['trp', 'repressible, builds', 'tryptophan puts the repressor on', 'on']),
  ],
  '1B.9': [
    t('🎗️', 'Two kinds of cancer genes', ['Gene', 'Normal job', 'What goes wrong', 'Hits'], ['Oncogene', 'gas (as proto-oncogene)', 'gain of function', 'one'], ['Tumor suppressor', 'brake (p53, Rb)', 'loss of function', 'two']),
    t('🔏', 'Marks', ['Mark', 'Effect'], ['Histone acetylation (HAT)', 'opens, more reading'], ['Acetyl removed (HDAC)', 'closes'], ['DNA methylation', 'silences'], ['miRNA, siRNA', 'block or destroy mRNA']),
  ],
  '1B.10': [
    t('🧪', 'Which blot?', ['Blot', 'Finds', 'Probe'], ['Southern', 'DNA', 'nucleic acid'], ['Northern', 'RNA', 'nucleic acid'], ['Western', 'protein', 'antibody']),
    t('♨️', 'One PCR cycle', ['Step', 'Temperature', 'What happens'], ['Denature', 'about 95 °C', 'strands separate'], ['Anneal', 'about 60 °C', 'primers bind'], ['Extend', 'about 72 °C', 'polymerase copies']),
    t('🌱', 'Stem cell power', ['Kind', 'Can become'], ['Totipotent', 'everything, placenta too'], ['Pluripotent', 'every body tissue'], ['Multipotent', 'a related family of cells']),
  ],
  '4B.1': [
    t('🌊', 'Which law?', ['Question', 'Law', 'Key idea'], ['Pressure at a depth', 'P₀ + ρgh', 'depth only, not shape'], ['Does it float?', 'Archimedes', 'weight of the fluid pushed away'], ['Speed in a narrow part', 'Continuity', 'narrow is fast'], ['Pressure where it is fast', 'Bernoulli', 'fast means low pressure'], ['Flow through a long tube', 'Poiseuille', 'grows with r⁴'], ['Smooth or whirling?', 'Reynolds number', 'high means turbulent']),
  ],
  '4B.2': [
    t('🫀', 'Along the vessels', ['Vessel', 'Pressure', 'Speed', 'Job'], ['Artery', 'highest', 'fast', 'pressure store'], ['Arteriole', 'biggest drop', 'slowing', 'resistance'], ['Capillary', 'low', 'slowest', 'exchange'], ['Vein', 'lowest', 'faster again', 'volume store, valves']),
  ],
  '4B.3': [
    t('🎈', 'Gas laws', ['Law', 'Fixed', 'Says'], ['Boyle', 'n, T', 'P and V opposite'], ['Charles', 'n, P', 'V grows with T'], ['Gay-Lussac', 'n, V', 'P grows with T'], ['Avogadro', 'P, T', 'V grows with n'], ['Dalton', 'T, V', 'partial pressures add up']),
    t('🧊', 'Real gases', ['Letter', 'Corrects for'], ['a', 'attraction between molecules'], ['b', 'size of the molecules']),
  ],
  '7B.1': [
    t('👥', 'What the others do to you', ['Effect', 'When', 'Result'], ['Social facilitation', 'watched', 'easy tasks better, hard ones worse'], ['Deindividuation', 'aroused and anonymous', 'restraint falls'], ['Bystander effect', 'an emergency, many witnesses', 'help less likely'], ['Social loafing', 'a shared task', 'less effort each']),
    t('🙇', 'Conformity, compliance, obedience', ['Word', 'You follow', 'Study'], ['Conformity', 'a group', 'Asch, lines'], ['Compliance', 'a request', 'foot in the door'], ['Obedience', 'an authority', 'Milgram, 65%']),
  ],
  '7B.2': [
    t('🗳️', 'Polarization or groupthink', ['Effect', 'What changes', 'Cause'], ['Group polarization', 'the opinion gets more extreme', 'new arguments, comparison'], ['Groupthink', 'doubts are swallowed', 'wish for harmony']),
  ],
  '7B.3': [
    t('📜', 'How strong is the norm?', ['Norm', 'Break it and you are', 'Example'], ['Folkway', 'rude', 'table manners'], ['More', 'wrong', 'cheating'], ['Taboo', 'unthinkable', 'incest']),
    t('🚧', 'Why deviance?', ['Theory', 'In one word', 'Idea'], ['Differential association', 'taught', 'learned from people close by'], ['Labeling', 'named', 'the reaction makes it stick'], ['Strain', 'blocked', 'the honest way to the goal is shut']),
  ],
  '7B.4': [
    t('🎓', 'Learning a new role', ['Word', 'Means', 'Example'], ['Anticipatory socialization', 'practicing ahead', 'a suit before the first job'], ['Resocialization', 'old habits replaced', 'boot camp'], ['Hidden curriculum', 'taught without being said', 'waiting your turn']),
    t('🌏', 'How culture travels', ['Word', 'Direction'], ['Transmission', 'to the next generation'], ['Diffusion', 'to another culture'], ['Assimilation', 'a group blends into another']),
  ],
  '1C.1': [
    t('🧫', 'The evidence, in order', ['Who', 'Did', 'Showed'], ['Griffith', 'dead smooth + living rough bacteria', 'something is passed on'], ['Avery', 'destroyed one substance at a time', 'without DNA it stops'], ['Hershey and Chase', 'labelled S (protein) and P (DNA)', 'DNA goes in, protein stays out'], ['Watson and Crick', 'the double helix', 'the shape explains copying']),
  ],
  '1C.2': [
    t('🎲', 'Ratios to recognize', ['Cross', 'Ratio'], ['Aa × Aa, genotypes', '1 : 2 : 1'], ['Aa × Aa, phenotypes', '3 : 1'], ['Aa × aa', '1 : 1'], ['AaBb × AaBb', '9 : 3 : 3 : 1']),
    t('🌸', 'What the heterozygote shows', ['Dominance', 'Heterozygote', 'Example'], ['Complete', 'the dominant trait', 'tall peas'], ['Incomplete', 'a blend', 'pink flowers'], ['Codominance', 'both', 'blood type AB']),
    t('👪', 'Reading a pedigree', ['Pattern', 'Clue'], ['Recessive', 'skips generations'], ['Dominant', 'every affected child has an affected parent'], ['X-linked recessive', 'mostly males, no father to son'], ['Mitochondrial', 'all children of an affected mother']),
  ],
  '1C.3': [
    t('🔀', 'Mitosis and meiosis', ['Feature', 'Mitosis', 'Meiosis'], ['Divisions', 'one', 'two'], ['Cells made', '2, diploid', '4, haploid'], ['Homologues pair', 'no', 'yes, in prophase I'], ['Crossing over', 'normally no', 'yes'], ['Result', 'identical', 'all different']),
    t('✂️', 'Chromosome mutations', ['Kind', 'What happens'], ['Deletion', 'a piece is lost'], ['Duplication', 'a piece is there twice'], ['Inversion', 'a piece is turned around'], ['Translocation', 'a piece moves to another chromosome']),
  ],
  '1C.4': [
    t('🧮', 'Hardy-Weinberg', ['Symbol', 'Stands for'], ['p', 'frequency of the dominant allele'], ['q', 'frequency of the recessive allele'], ['p²', 'homozygous dominant people'], ['2pq', 'carriers'], ['q²', 'homozygous recessive people: start here']),
    t('🔎', 'Which cross?', ['Cross', 'Partner'], ['Testcross', 'homozygous recessive'], ['Backcross', 'one of the parents'], ['F1 × F1', 'gives the F2']),
  ],
  '1C.5': [
    t('📊', 'Three patterns of selection', ['Pattern', 'Winner', 'Example'], ['Stabilizing', 'the middle', 'birth weight'], ['Directional', 'one end', 'resistant bacteria'], ['Disruptive', 'both ends', 'very small and very large beaks']),
    t('🎲', 'Chance in small groups', ['Event', 'What happens'], ['Bottleneck', 'most die, a few remain'], ['Founder effect', 'a few leave and start anew'], ['Drift', 'allele frequencies wander by chance']),
  ],
  '5E.1': [
    t('🧾', 'Inhibitors in one look', ['Type', 'Km', 'Vmax'], ['Competitive', 'up', 'same'], ['Noncompetitive (pure)', 'same', 'down'], ['Uncompetitive', 'down', 'down']),
  ],
  '5E.2': [
    t('🚕', 'Electron taxis', ['Carrier', 'Used for', 'Habit'], ['NADH', 'burning fuel', 'comes and goes'], ['NADPH', 'building, and keeping glutathione reduced', 'comes and goes'], ['FADH₂', 'burning fuel', 'stays on its enzyme']),
    t('🏁', 'Q against Keq', ['Compare', 'ΔG', 'Runs'], ['Q < Keq', 'negative', 'forward'], ['Q = Keq', 'zero', 'no net change'], ['Q > Keq', 'positive', 'backward']),
  ],
  '5E.3': [
    t('🔥', 'When does it run by itself?', ['ΔH', 'ΔS', 'Spontaneous'], ['negative', 'positive', 'always'], ['positive', 'negative', 'never'], ['positive', 'positive', 'when hot'], ['negative', 'negative', 'when cold']),
    t('📒', 'Four special changes', ['Process', 'What is zero', 'So'], ['Adiabatic', 'q', 'ΔU = w'], ['Isochoric', 'w', 'ΔU = q'], ['Isothermal (ideal gas)', 'ΔU', 'q = −w'], ['Isobaric', 'ΔP', 'q = ΔH']),
  ],
  '5E.4': [
    t('⏱️', 'Reaction order', ['Order', 'Straight line', 'Half-life'], ['0', '[A] against t', 'shorter as [A] falls'], ['1', 'ln[A] against t', 'always the same'], ['2', '1/[A] against t', 'longer as [A] falls']),
    t('⚖️', 'Le Châtelier', ['You do', 'It shifts', 'Does K change?'], ['Add a reactant', 'toward products', 'no'], ['Squeeze the volume', 'toward fewer moles of gas', 'no'], ['Heat an endothermic reaction', 'toward products', 'yes, up'], ['Heat an exothermic reaction', 'toward reactants', 'yes, down'], ['Add a catalyst', 'not at all', 'no']),
  ],
  '6A.1': [
    t('🎯', 'Signal detection', ['Signal', 'You say yes', 'You say no'], ['There', 'hit', 'miss'], ['Not there', 'false alarm', 'correct rejection']),
    t('📡', 'Sensors', ['Sensor', 'Answers to'], ['Photoreceptor', 'light'], ['Mechanoreceptor', 'pressure, sound, movement'], ['Chemoreceptor', 'scents and tastes'], ['Thermoreceptor', 'temperature'], ['Nociceptor', 'damage']),
  ],
  '6A.2': [
    t('👁️', 'Rods and cones', ['Feature', 'Rods', 'Cones'], ['Light', 'dim', 'bright'], ['Color', 'no', 'yes'], ['Where', 'outer retina', 'fovea'], ['Detail', 'low', 'high']),
    t('✂️', 'Where is the cut?', ['Cut', 'What is lost'], ['Optic nerve', 'one whole eye'], ['Middle of the chiasm', 'both outer halves'], ['Right optic tract', 'left half in both eyes'], ['Left optic tract', 'right half in both eyes']),
  ],
  '6A.3': [
    t('👂', 'Three parts of the ear', ['Part', 'Contains', 'Job'], ['Outer', 'pinna, canal, to the eardrum', 'collects air waves'], ['Middle', 'hammer, anvil, stirrup', 'raises the pressure'], ['Inner', 'cochlea with hair cells', 'makes the signal']),
    t('🎵', 'Where on the cochlea?', ['Tone', 'Place'], ['High', 'base, at the entrance'], ['Low', 'apex, at the end']),
  ],
  '6A.4': [
    t('👅', 'Five tastes', ['Taste', 'Tells of', 'Way in'], ['Sweet', 'energy', 'G protein'], ['Umami', 'protein', 'G protein'], ['Bitter', 'maybe poison', 'G protein'], ['Salty', 'minerals', 'ion channel'], ['Sour', 'acid', 'ion channel']),
    t('⚖️', 'Balance', ['Part', 'Senses'], ['Semicircular canals', 'turning the head'], ['Utricle', 'straight, mostly level movement and tilt'], ['Saccule', 'straight, mostly up and down']),
    t('🩹', 'Two pain fibers', ['Fiber', 'Myelin', 'Pain'], ['A-delta', 'thin', 'fast, sharp'], ['C', 'none', 'slow, dull']),
  ],
  '6A.5': [
    t('🧩', 'Gestalt principles', ['Principle', 'You group things that'], ['Similarity', 'look alike'], ['Proximity', 'are close'], ['Continuity', 'follow a smooth line'], ['Closure', 'nearly make a whole']),
    t('🏞️', 'Depth cues', ['Cue', 'Eyes', 'Idea'], ['Retinal disparity', 'two', 'the two pictures differ'], ['Convergence', 'two', 'eyes turn inward'], ['Interposition', 'one', 'the near thing covers the far one'], ['Linear perspective', 'one', 'parallel lines meet'], ['Motion parallax', 'one', 'near things rush past']),
  ],
  '1D.1': [
    t('⚖️', 'Steady state or equilibrium', ['Feature', 'Steady state', 'Equilibrium'], ['Levels', 'constant', 'constant'], ['Net flow', 'yes', 'none'], ['ΔG', 'not zero', 'zero'], ['Cell', 'alive', 'dead']),
  ],
  '1D.2': [
    t('🍞', 'Links and who can eat them', ['Sugar', 'Link', 'Can we digest it?'], ['Starch, glycogen', 'α-1,4 and α-1,6', 'yes'], ['Cellulose', 'β-1,4', 'no'], ['Lactose', 'β-1,4', 'yes, with lactase'], ['Sucrose', 'α-1,β-2', 'yes']),
  ],
  '1D.3': [
    t('🚪', 'One-way steps and their detours', ['Glycolysis valve', 'Way back (gluconeogenesis)'], ['Hexokinase', 'glucose 6-phosphatase'], ['PFK-1', 'fructose 1,6-bisphosphatase'], ['Pyruvate kinase', 'pyruvate carboxylase, then PEPCK']),
    t('🧾', 'The bill for one glucose', ['Pathway', 'Result'], ['Glycolysis', '2 ATP net, 2 NADH, 2 pyruvate'], ['Fermentation', 'no extra ATP, NAD⁺ comes back'], ['Cori cycle', 'costs 4 net'], ['Pentose phosphate pathway', 'NADPH and ribose']),
    t('🔑', 'Hexokinase and glucokinase', ['Feature', 'Hexokinase', 'Glucokinase'], ['Where', 'most tissues', 'liver, β cells'], ['Km', 'low: always hungry', 'high: works after a meal']),
  ],
  '1D.4': [
    t('🎚️', 'What turns the valves', ['Signal', 'PFK-1 (glycolysis)'], ['AMP', 'on'], ['Fructose 2,6-bisphosphate', 'on'], ['ATP', 'off'], ['Citrate', 'off']),
    t('📦', 'Glycogen', ['Feature', 'Building', 'Breaking'], ['Main enzyme', 'glycogen synthase', 'glycogen phosphorylase'], ['Hormone', 'insulin', 'glucagon, epinephrine'], ['With phosphate it is', 'off', 'on'], ['Glucose arrives or leaves as', 'UDP-glucose', 'glucose 1-phosphate']),
  ],
  '1D.5': [
    t('🎡', 'What one turn yields', ['Product', 'Per acetyl-CoA', 'Per glucose'], ['NADH', '3', '6'], ['FADH₂', '1', '2'], ['GTP', '1', '2'], ['CO₂', '2', '4']),
    t('🚦', 'Pyruvate dehydrogenase', ['State', 'By', 'Activity'], ['With phosphate', 'kinase', 'off'], ['Without phosphate', 'phosphatase', 'on']),
  ],
}
