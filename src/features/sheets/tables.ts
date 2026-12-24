import type { SheetTable } from './sheet'

/**
 * Hand-made comparison tables for the subtopics after 4E, one to four each.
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
      ['2 + 2', 'bent', 'about 104.5°', 'sp³', 'H₂O'],
      ['5 + 0', 'trigonal bipyramidal', '90° and 120°', 'beyond the octet', 'PCl₅'],
      ['6 + 0', 'octahedral', '90°', 'beyond the octet', 'SF₆']),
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
    t('🎿', 'Reactivity, highest first', ['Derivative', 'Leaving group', 'Temper'], ['Acid chloride', 'Cl⁻', 'violent with water'], ['Anhydride', 'carboxylate', 'fast'], ['Thioester', 'thiolate', 'the cell’s choice (acetyl-CoA)'], ['Ester', 'alkoxide', 'needs acid or base'], ['Amide', 'amide ion or amine', 'boil for hours or use an enzyme'], ['Carboxylate', 'none', 'hardly reacts']),
  ],
  '5D.11': [
    t('🚕', 'The quinone taxi', ['Form', 'Electrons', 'In the cell'], ['Quinone', 'empty', 'ubiquinone, Q'], ['Semiquinone', 'one', 'radical, halfway'], ['Hydroquinone', 'two (and 2 H⁺)', 'ubiquinol, QH₂']),
    t('⚖️', 'How acidic is the OH?', ['Group', 'pKa'], ['Carboxylic acid', '4 to 5'], ['Phenol', 'about 10'], ['Alcohol', '16 to 18']),
  ],
  '5D.12': [
    t('💍', 'Where is nitrogen’s lone pair?', ['Ring', 'Lone pair', 'Basic?', 'Seen in'], ['Pyridine', 'outside the ring', 'yes', 'niacin (vitamin B₃)'], ['Pyrrole', 'part of the ring', 'no', 'heme'], ['Imidazole', 'one of each', 'yes, at one N', 'histidine'], ['Indole', 'part of the ring', 'no', 'tryptophan']),
  ],
  '1A.1': [
    t('✂️', 'Cutting tools', ['Tool', 'Cuts'], ['Trypsin', 'after Lys and Arg, but not before Pro'], ['Chymotrypsin', 'after Phe, Trp and Tyr'], ['DTT', 'disulfide bonds'], ['Hot 6 M HCl', 'every peptide bond']),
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
    t('💊', 'B vitamins and their coenzymes', ['Vitamin', 'Coenzyme', 'Carries'], ['B₁ thiamine', 'TPP', 'two-carbon units'], ['B₂ riboflavin', 'FAD', 'electrons'], ['B₃ niacin', 'NAD⁺', 'electrons'], ['B₅ pantothenate', 'coenzyme A', 'acyl groups'], ['B₆ pyridoxine', 'PLP', 'amino groups'], ['B₇ biotin', 'biotin', 'carboxyl groups (CO₂)'], ['B₉ folate', 'THF', 'one-carbon units'], ['B₁₂ cobalamin', 'methylcobalamin and others', 'methyl groups']),
  ],
  '1A.5': [
    t('🚧', 'Inhibitors', ['Type', 'Binds', 'KM', 'Vmax', 'Lineweaver-Burk'], ['Competitive', 'free enzyme, same seat', 'up', 'same', 'lines cross on the y-axis'], ['Uncompetitive', 'enzyme with substrate', 'down', 'down', 'parallel lines'], ['Noncompetitive', 'both equally', 'same', 'down', 'lines cross on the x-axis'], ['Mixed', 'both, one better', 'up or down', 'down', 'cross left of the y-axis: above the x-axis if KM is up, below if down'], ['Irreversible', 'for good', 'same', 'down', 'like less enzyme']),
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
    t('🧭', 'Electric against magnetic', ['Feature', 'Electric field', 'Magnetic field'], ['Made by', 'any charge', 'moving charges'], ['Acts on', 'any charge', 'moving charges only'], ['Direction of force', '+ along the field, − against it', 'sideways to field and motion'], ['Work', 'can change the speed', 'none']),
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
    t('🎢', 'In one swing', ['Place', 'Speed', 'Restoring force'], ['Middle', 'greatest', 'zero (a pendulum’s string still pulls inward, hardest here)'], ['Ends', 'zero', 'greatest']),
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
      ['Pancreas, α cells', 'glucagon', 'blood glucose up'],
      ['Hypothalamus', 'releasing hormones (GnRH, CRH, TRH, GHRH)', 'steers the anterior pituitary'],
      ['Ovaries', 'estrogen, progesterone', 'cycle, pregnancy'],
      ['Testes', 'testosterone', 'sperm, muscle, voice'],
      ['Pineal gland', 'melatonin', 'night and sleep'],
      ['Kidney', 'EPO', 'more red blood cells'],
      ['Heart', 'ANP', 'salt and water out, pressure down']),
  ],
  '3A.7': [
    t('🔑', 'Doorbell or key', ['Feature', 'Peptide', 'Steroid', 'Thyroid hormone'], ['Made from', 'amino acids', 'cholesterol', 'tyrosine'], ['Stored', 'yes, in vesicles', 'no', 'yes, in the gland'], ['In blood', 'mostly free', 'on a carrier', 'on a carrier'], ['Receptor', 'cell surface', 'inside', 'inside'], ['Effect', 'fast, short', 'slow, long', 'slow, long']),
    t('🔎', 'Find the fault', ['End hormone', 'Tropic hormone', 'Fault'], ['low', 'high', 'the gland'], ['high', 'low', 'the gland, or a pill'], ['low', 'low', 'pituitary or hypothalamus'], ['high', 'high', 'pituitary or hypothalamus']),
  ],
  '5A.1': [
    t('🍋', 'Which salt does what', ['Parents', 'Example', 'Solution'], ['Strong acid + strong base', 'NaCl', 'neutral'], ['Strong acid + weak base', 'NH₄Cl', 'acidic'], ['Weak acid + strong base', 'NaHCO₃, NaCH₃COO', 'basic']),
    t('💪', 'Strong acids to know', ['Acid', 'Name'], ['HCl', 'hydrochloric'], ['HBr', 'hydrobromic'], ['HI', 'hydroiodic'], ['HNO₃', 'nitric'], ['H₂SO₄', 'sulfuric (first H⁺)'], ['HClO₄', 'perchloric']),
    t('🧼', 'Strong bases to know', ['Group', 'Hydroxides'], ['Group 1', 'LiOH, NaOH, KOH'], ['Group 2, the lower ones', 'Ca(OH)₂, Sr(OH)₂, Ba(OH)₂']),
  ],
  '5A.2': [
    t('🏷️', 'Ions to know', ['Ion', 'Name'], ['NH₄⁺', 'ammonium'], ['NO₃⁻', 'nitrate'], ['NO₂⁻', 'nitrite'], ['SO₄²⁻', 'sulfate'], ['SO₃²⁻', 'sulfite'], ['CO₃²⁻', 'carbonate'], ['HCO₃⁻', 'bicarbonate'], ['PO₄³⁻', 'phosphate'], ['MnO₄⁻', 'permanganate'], ['OH⁻', 'hydroxide'], ['CH₃COO⁻', 'acetate'], ['CN⁻', 'cyanide'], ['H₂PO₄⁻', 'dihydrogen phosphate'], ['Cr₂O₇²⁻', 'dichromate']),
  ],
  '5A.3': [
    t('🧂', 'Will it dissolve?', ['Ion', 'Rule'], ['Na⁺, K⁺, NH₄⁺', 'always soluble'], ['NO₃⁻', 'always soluble'], ['Cl⁻, Br⁻, I⁻', 'soluble, except with Ag⁺, Pb²⁺, Hg₂²⁺'], ['SO₄²⁻', 'soluble, except with Ba²⁺, Sr²⁺, Pb²⁺; Ca²⁺ only slightly'], ['CO₃²⁻, PO₄³⁻, S²⁻', 'mostly insoluble, except with group 1 and NH₄⁺'], ['OH⁻', 'mostly insoluble, except with group 1 and Ba²⁺']),
    t('🏁', 'Q against Ksp', ['Compare', 'Means'], ['Q < Ksp', 'more can dissolve'], ['Q = Ksp', 'just saturated'], ['Q > Ksp', 'a solid falls out']),
    t('📏', 'Units of concentration', ['Unit', 'Meaning'], ['Molarity, M', 'moles per liter of solution'], ['Molality, m', 'moles per kilogram of solvent'], ['Mole fraction, X', 'moles over all moles'], ['ppm', 'mg per kg']),
  ],
  '5A.4': [
    t('🏔️', 'pH at the equivalence point', ['Titration', 'pH there', 'Why'], ['Strong acid + strong base', '7', 'nothing left that reacts with water'], ['Weak acid + strong base', 'above 7', 'the conjugate base remains'], ['Weak base + strong acid', 'below 7', 'the conjugate acid remains']),
  ],
  '7A.1': [
    t('🧠', 'Parts of the brain', ['Part', 'Job'], ['Medulla', 'breathing, heartbeat'], ['Cerebellum', 'balance, smooth movement'], ['Thalamus', 'relay for all senses but smell'], ['Hypothalamus', 'hunger, thirst, hormones'], ['Amygdala', 'fear, emotion'], ['Hippocampus', 'new memories']),
    t('🗺️', 'Four lobes', ['Lobe', 'Job'], ['Frontal', 'planning, movement, Broca'], ['Parietal', 'touch, space'], ['Temporal', 'hearing, Wernicke, memory'], ['Occipital', 'seeing']),
    t('💬', 'Transmitters', ['Transmitter', 'Known for'], ['Glutamate', 'main exciter'], ['GABA', 'main brake in the brain'], ['Dopamine', 'reward, movement'], ['Serotonin', 'mood, sleep'], ['Acetylcholine', 'muscles, memory'], ['Norepinephrine', 'alertness'], ['Endorphins', 'pain relief'], ['Glycine', 'brake in the spinal cord']),
  ],
  '7A.2': [
    t('🎭', 'Seven schools', ['School', 'Personality comes from', 'Names'], ['Psychoanalytic', 'unconscious conflict', 'Freud, Jung, Adler, Horney'], ['Humanistic', 'growth and free will', 'Rogers, Maslow'], ['Trait', 'stable dimensions', 'Allport, Cattell, Eysenck, McCrae and Costa (Big Five)'], ['Biological', 'genes and brain', 'Eysenck'], ['Behaviorist', 'reinforcement', 'Skinner'], ['Social cognitive', 'person, behavior and environment together', 'Bandura'], ['Situational', 'the moment', 'no one school']),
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
    t('🏭', 'Three RNA polymerases (eukaryotes)', ['Polymerase', 'Makes'], ['I', 'rRNA (most)'], ['II', 'mRNA'], ['III', 'tRNA, 5S rRNA']),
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
    t('🎲', 'Ratios to recognize', ['Cross', 'Ratio'], ['Aa × Aa, genotypes', '1 : 2 : 1'], ['Aa × Aa, phenotypes', '3 : 1'], ['Aa × aa', '1 : 1'], ['AaBb × AaBb, unlinked genes', '9 : 3 : 3 : 1']),
    t('🌸', 'What the heterozygote shows', ['Dominance', 'Heterozygote', 'Example'], ['Complete', 'the dominant trait', 'tall peas'], ['Incomplete', 'a blend', 'pink flowers'], ['Codominance', 'both', 'blood type AB']),
    t('👪', 'Reading a pedigree', ['Pattern', 'Clue'], ['Recessive', 'skips generations'], ['Dominant', 'every affected child has an affected parent'], ['X-linked recessive', 'mostly males, no father to son'], ['X-linked dominant', 'an affected father: all daughters, no sons'], ['Mitochondrial', 'all children of an affected mother']),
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
    t('📒', 'Four special changes (w = work done ON the gas)', ['Process', 'What is zero', 'So'], ['Adiabatic', 'q', 'ΔU = w'], ['Isochoric', 'w', 'ΔU = q'], ['Isothermal (ideal gas)', 'ΔU', 'q = −w'], ['Isobaric', 'ΔP', 'q = ΔH']),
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
    t('🧩', 'Gestalt principles', ['Principle', 'You group things that'], ['Similarity', 'look alike'], ['Proximity', 'are close'], ['Continuity', 'follow a smooth line'], ['Closure', 'nearly make a whole'], ['Common fate', 'move together']),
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
  '1D.6': [
    t('🧈', 'Burning and building fat', ['Feature', 'Burning (β-oxidation)', 'Building (synthesis)'], ['Place', 'matrix', 'cytosol'], ['Way in', 'carnitine', 'citrate'], ['Electrons', 'to NAD⁺ and FAD', 'from NADPH'], ['Carrier', 'CoA', 'acyl carrier protein'], ['Gate', 'carnitine acyltransferase I', 'acetyl-CoA carboxylase'], ['Insulin', 'slows it', 'speeds it up']),
    t('🔁', 'The four steps of β-oxidation', ['Step', 'What happens', 'Yield'], ['1. Oxidation', 'trans double bond between α and β', 'FADH₂'], ['2. Hydration', 'OH on the β carbon', 'none'], ['3. Oxidation of the OH', 'becomes C=O', 'NADH'], ['4. Thiolysis', 'CoA cuts', 'acetyl-CoA']),
    t('✂️', 'Two lipases', ['Lipase', 'Where', 'Job'], ['Lipoprotein lipase', 'vessel wall', 'unloads chylomicrons and VLDL'], ['Hormone-sensitive lipase', 'fat cell', 'empties the store when fasting']),
  ],
  '1D.7': [
    t('⛓️', 'The respiratory chain', ['Complex', 'Takes electrons from', 'H⁺ pumped'], ['I', 'NADH', '4'], ['II', 'succinate, through FAD', '0'], ['III', 'coenzyme Q', '4'], ['IV', 'cytochrome c, gives them to O₂', '2']),
    t('🧮', 'What a carrier is worth', ['Carrier', 'H⁺', 'ATP'], ['NADH (matrix)', '10', '2.5'], ['FADH₂', '6', '1.5'], ['Cytosolic NADH, malate-aspartate shuttle', '10', '2.5'], ['Cytosolic NADH, glycerol phosphate shuttle', '6', '1.5']),
    t('💧', 'Two sides of the dam', ['Side', 'H⁺', 'pH', 'Charge'], ['Between the membranes', 'many', 'low', 'positive'], ['Matrix', 'few', 'high', 'negative']),
  ],
  '1D.8': [
    t('📣', 'Four hormones of fuel', ['Hormone', 'Kind and source', 'What it does'], ['Insulin', 'peptide, β cells', 'glucose in, build up'], ['Glucagon', 'peptide, α cells', 'liver releases glucose'], ['Epinephrine', 'from an amino acid, adrenal medulla', 'fuel within seconds, muscle too'], ['Cortisol', 'steroid, adrenal cortex', 'genes: more glucose is made']),
    t('🍽️', 'Hungry or full?', ['Signal', 'From', 'Says'], ['Ghrelin', 'stomach', 'hungry'], ['Orexin', 'hypothalamus', 'hungry, awake'], ['CCK', 'small intestine', 'full, for this meal'], ['Leptin', 'fat tissue', 'stores are full']),
    t('🫁', 'Respiratory quotient', ['Fuel', 'CO₂ ÷ O₂'], ['Glucose', '1.0'], ['Protein', 'about 0.8'], ['Fat', '0.70']),
  ],
  '4D.1': [
    t('🎻', 'What sings, and how', ['Source', 'At the ends', 'Wavelength', 'Harmonics'], ['String, both ends fixed', 'nodes', '2L/n', 'all'], ['Open pipe', 'antinodes', '2L/n', 'all'], ['Pipe closed at one end', 'node and antinode', '4L/n', 'only odd']),
    t('🔊', 'Decibels', ['More dB', 'Intensity'], ['+3', 'about × 2'], ['+10', '× 10'], ['+20', '× 100']),
    t('🚑', 'Doppler', ['Motion', 'Wavelength', 'Pitch'], ['Source comes closer', 'shorter', 'higher'], ['Source goes away', 'longer', 'lower'], ['Only the observer moves closer', 'the same', 'higher']),
  ],
  '4D.2': [
    t('🌈', 'Which formula, which spots?', ['Setup', 'Formula', 'Gives'], ['Two slits', 'd sin θ = mλ', 'bright'], ['Grating', 'd sin θ = mλ', 'bright and sharp'], ['Single slit', 'a sin θ = pλ', 'dark'], ['Crystal, X-rays', '2d sin θ = nλ', 'bright']),
    t('🫧', 'Thin films', ['Flips', 'Bright at', 'Dark at'], ['0 or 2', '2nt = mλ', '2nt = (m + ½)λ'], ['1', '2nt = (m + ½)λ', '2nt = mλ']),
  ],
  '4D.3': [
    t('📉', 'IR peaks to know', ['Bond', 'cm⁻¹', 'Looks'], ['C=O', 'about 1700', 'sharp, strong'], ['O–H, alcohol', '3200 to 3600', 'broad'], ['O–H, acid', '2500 to 3300', 'very broad'], ['N–H', '3300 to 3500', 'NH₂ two teeth, NH one'], ['C≡N, C≡C', '2100 to 2260', 'sharp'], ['C–H', 'about 3000', 'sp³ just below, sp² just above']),
    t('🧲', 'NMR: where is the H?', ['H on or beside', 'ppm'], ['Alkyl', '0 to 2'], ['Beside C=O', '2 to 2.5'], ['Beside O or halogen', '3 to 4.5'], ['C=C', '4.5 to 6.5'], ['Aromatic ring', '6 to 8.5'], ['Aldehyde', '9 to 10'], ['Carboxylic acid', '10 to 13']),
    t('🔆', 'UV peaks', ['Molecule', 'nm'], ['DNA', '260'], ['Protein (Trp, Tyr)', '280'], ['NADH', '340']),
  ],
  '4D.4': [
    t('🔍', 'Converging lens or mirror', ['Object', 'Image'], ['Beyond 2f', 'smaller, upside down, real'], ['At 2f', 'same size, upside down, real'], ['Between f and 2f', 'bigger, upside down, real'], ['At f', 'none: the rays leave parallel'], ['Inside f', 'bigger, upright, virtual']),
    t('➕', 'Signs', ['Letter', 'Plus', 'Minus'], ['f', 'converging', 'diverging'], ['i', 'real', 'virtual'], ['m', 'upright', 'upside down']),
    t('👓', 'Glasses', ['Eye', 'Light meets', 'Lens'], ['Nearsighted (myopia)', 'in front of the retina', 'diverging, minus'], ['Farsighted (hyperopia)', 'behind the retina', 'converging, plus']),
  ],
  '8A.1': [
    t('🪞', 'Easy to mix up', ['Word', 'Question'], ['Self-esteem', 'am I worth something?'], ['Self-efficacy', 'can I do this one thing?'], ['Locus of control', 'who steers the outcome?'], ['Self-image', 'how do I see myself?'], ['Ideal self', 'who would I like to be?']),
    t('👥', 'Personal or social identity', ['Identity', 'Compared with', 'Example'], ['Personal', 'others inside my group', 'the funniest in the family'], ['Social', 'other groups', 'I’m a surgeon']),
  ],
  '8A.2': [
    t('🪜', 'Freud’s stages', ['Stage', 'Age', 'About'], ['Oral', '0 to 1', 'mouth'], ['Anal', '1 to 3', 'holding on, letting go'], ['Phallic', '3 to 6', 'Oedipus or Electra conflict'], ['Latency', '6 to puberty', 'school and friends'], ['Genital', 'from puberty', 'mature']),
    t('🚪', 'Erikson’s eight conflicts', ['Conflict', 'Age'], ['Trust or mistrust', '0 to 1'], ['Autonomy or shame and doubt', '1 to 3'], ['Initiative or guilt', '3 to 6'], ['Industry or inferiority', '6 to 12'], ['Identity or role confusion', '12 to 18'], ['Intimacy or isolation', '18 to 40'], ['Generativity or stagnation', '40 to 65'], ['Integrity or despair', 'from 65']),
    t('🧭', 'Marcia', ['Status', 'Explored?', 'Committed?'], ['Diffusion', 'no', 'no'], ['Foreclosure', 'no', 'yes'], ['Moratorium', 'yes, still searching', 'not yet'], ['Achievement', 'yes', 'yes']),
    t('⚖️', 'Kohlberg', ['Level', 'Asks', 'Stages'], ['Preconventional', 'what happens to me?', '1 punishment, 2 what’s in it for me'], ['Conventional', 'what do others and the law say?', '3 being liked, 4 law and order'], ['Postconventional', 'what is right?', '5 social contract, 6 universal principles']),
  ],
  '2B.1': [
    t('🔬', 'Who saw what', ['Name', 'Gave us'], ['Hooke', 'dead cork: the word “cell”'], ['Van Leeuwenhoek', 'living single cells'], ['Schleiden', 'plants are made of cells'], ['Schwann', 'animals are made of cells'], ['Virchow', 'cells come from cells']),
  ],
  '2B.2': [
    t('🧫', 'Prokaryote or eukaryote', ['Feature', 'Bacterium', 'Our cell'], ['Nucleus', 'no, a nucleoid', 'yes'], ['Organelles with membranes', 'no', 'yes'], ['Ribosome', '70S (30S + 50S)', '80S (40S + 60S)'], ['Division', 'fission', 'mitosis'], ['Size', '1 to 10 µm', '10 to 100 µm'], ['Flagellum', 'flagellin, rotates, H⁺', '9 + 2 tubules, whips, ATP']),
    t('🟣', 'Gram stain', ['Feature', 'Positive', 'Negative'], ['Color', 'purple', 'pink-red'], ['Peptidoglycan', 'thick', 'thin'], ['Outer membrane', 'no', 'yes, with LPS'], ['Lipoteichoic acid', 'yes', 'no']),
  ],
  '2B.3': [
    t('💨', 'Oxygen and bacteria', ['Type', 'With O₂', 'Without O₂'], ['Obligate aerobe', 'grows', 'can’t live'], ['Facultative anaerobe', 'respires', 'ferments or respires otherwise'], ['Aerotolerant', 'not harmed, doesn’t use it', 'grows the same'], ['Obligate anaerobe', 'dies', 'grows']),
    t('🤝', 'Living together', ['Kind', 'One', 'The other'], ['Mutualism', 'gains', 'gains'], ['Commensalism', 'gains', 'doesn’t care'], ['Parasitism', 'gains', 'is harmed']),
  ],
  '2B.4': [
    t('📮', 'How bacteria get genes', ['Route', 'Carrier'], ['Transformation', 'naked DNA from outside'], ['Conjugation', 'a bridge (sex pilus, F factor)'], ['Transduction', 'a phage'], ['Transposition', 'hops within the DNA']),
    t('🌉', 'Who gives to F⁻?', ['Donor', 'F factor is', 'Recipient becomes'], ['F⁺', 'a plasmid', 'F⁺'], ['Hfr', 'in the chromosome', 'usually still F⁻, with new genes']),
  ],
  '2B.5': [
    t('🧬', 'Genome and first move', ['Virus', 'First move', 'Brings along'], ['DNA', 'host makes mRNA, mostly in the nucleus', 'mostly nothing'], ['+RNA', 'straight to the ribosome', 'nothing'], ['−RNA', 'copy it to +RNA', 'RNA-dependent RNA polymerase'], ['Retrovirus', 'write it into DNA', 'reverse transcriptase']),
    t('🫧', 'With or without a coat of fat', ['Feature', 'Enveloped', 'Naked'], ['Outside', 'lipid from the host', 'protein'], ['Soap and drying', 'sensitive', 'tough'], ['Example', 'influenza, HIV', 'norovirus, polio']),
  ],
  '2B.6': [
    t('💥', 'Burst or sleep', ['Feature', 'Lytic', 'Lysogenic'], ['Phage DNA', 'makes phages at once', 'joins the chromosome (prophage)'], ['Host cell', 'bursts', 'lives and divides'], ['Transduction', 'generalized: any gene', 'specialized: the neighbors']),
    t('🦠', 'Even less than a virus', ['Agent', 'Made of', 'Harms'], ['Prion', 'only protein, folded wrong', 'nerve cells'], ['Viroid', 'only RNA, a naked ring', 'mostly plants']),
  ],
  '5C.1': [
    t('🧪', 'Who moves into the water?', ['Compound', 'Wash with'], ['Carboxylic acid', 'weak base (bicarbonate)'], ['Phenol', 'strong base (NaOH)'], ['Amine', 'acid (HCl)'], ['Neutral, amide', 'nothing: stays in the organic layer']),
    t('🏁', 'Who comes out first?', ['Method', 'Sorts by', 'First'], ['HPLC, normal phase', 'polarity', 'nonpolar'], ['HPLC, reversed phase', 'polarity', 'polar'], ['Gas chromatography', 'boiling point', 'low boiling point'], ['Size exclusion', 'size', 'large'], ['Cation exchange', 'charge', 'negative']),
    t('⚗️', 'Distillation', ['Kind', 'When'], ['Simple', 'below 150 °C, at least 25 °C apart'], ['Fractional', 'less than 25 °C apart'], ['Vacuum', 'above 150 °C']),
  ],
  '9A.1': [
    t('👓', 'Six pairs of glasses', ['Theory', 'Asks'], ['Functionalism', 'what is it good for?'], ['Conflict theory', 'who gains, who loses?'], ['Symbolic interactionism', 'what does it mean to these people?'], ['Social constructionism', 'what have we all agreed on?'], ['Exchange, rational choice', 'is it worth it to me?'], ['Feminist theory', 'who has the power, men or women?']),
    t('🎓', 'Who said it?', ['Name', 'Theory'], ['Durkheim', 'functionalism'], ['Marx, Weber', 'conflict theory'], ['Mead, Blumer', 'symbolic interactionism']),
    t('🏫', 'Functions', ['Kind', 'Means', 'School'], ['Manifest', 'intended', 'teaches reading'], ['Latent', 'not intended', 'friends meet']),
  ],
  '9A.2': [
    t('👑', 'Weber’s three kinds of authority', ['Authority', 'Rests on'], ['Traditional', 'custom'], ['Charismatic', 'the person'], ['Rational-legal', 'rules and office']),
    t('💍', 'Marriage words', ['Word', 'Means'], ['Monogamy', 'one partner'], ['Polygamy', 'several, the umbrella term'], ['Polygyny', 'several wives'], ['Polyandry', 'several husbands'], ['Endogamy', 'marry within your group'], ['Exogamy', 'marry outside it']),
    t('🏦', 'Economies', ['System', 'Who owns', 'Aim'], ['Capitalism', 'private owners', 'profit'], ['Socialism', 'common ownership', 'needs']),
  ],
  '9A.3': [
    t('🎭', 'Groups inside a culture', ['Group', 'Norms'], ['Subculture', 'its own, in step with the main ones'], ['Counterculture', 'against the main ones'], ['Microculture', 'its own, for only part of life']),
    t('🌍', 'Words about culture', ['Word', 'Means'], ['Assimilation', 'the old is given up'], ['Multiculturalism', 'each keeps its own'], ['Culture lag', 'things run ahead of ideas'], ['Culture shock', 'feeling lost in a foreign culture'], ['Ethnocentrism', 'my culture is the measure'], ['Cultural relativism', 'judge it by its own standards']),
  ],
  '2C.1': [
    t('🎬', 'PMAT', ['Phase', 'What happens'], ['Prophase', 'threads condense, envelope falls apart'], ['Metaphase', 'single file at the equator'], ['Anaphase', 'sisters part'], ['Telophase', 'two nuclei form'], ['Cytokinesis', 'the cell itself is pinched in two']),
    t('🔢', 'Counting in a human cell', ['When', 'Chromosomes', 'DNA molecules'], ['G1', '46', '46'], ['After S', '46', '92'], ['Anaphase', '92', '92'], ['Each daughter cell', '46', '46']),
    t('🧷', 'Three C words', ['Word', 'Is'], ['Centromere', 'DNA that joins the sisters'], ['Kinetochore', 'the protein grip on it'], ['Centriole', 'nine triplets at the pole']),
  ],
  '2C.2': [
    t('🚗', 'Gas and brake', ['Gene', 'Normal job', 'In cancer', 'Copies hit', 'Example'], ['Proto-oncogene', 'gas', 'gain', 'one is enough', 'RAS, MYC, HER2'], ['Tumor suppressor', 'brake', 'loss', 'usually both', 'p53, Rb, BRCA']),
    t('🚪', 'Two ways to die', ['Feature', 'Apoptosis', 'Necrosis'], ['Cell', 'shrinks', 'swells and bursts'], ['Contents', 'packed up and eaten', 'leak out'], ['Inflammation', 'no', 'yes']),
    t('🛣️', 'Two roads to apoptosis', ['Road', 'Trigger', 'Starter caspase'], ['Outer', 'death ligand and receptor', '8'], ['Inner', 'damage, cytochrome c', '9']),
  ],
  '2C.3': [
    t('🏊', 'Sperm and egg', ['Feature', 'Sperm', 'Egg'], ['Per starting cell', 'four', 'one, plus polar bodies'], ['Begins', 'at puberty', 'before birth'], ['Pauses', 'none', 'prophase I, metaphase II'], ['Brings', 'DNA, centriole', 'DNA, cytoplasm, mitochondria, mRNA']),
    t('⏸️', 'The egg’s two pauses', ['Pause', 'Cell', 'Ends with'], ['Prophase I', 'primary oocyte', 'the LH surge, just before ovulation'], ['Metaphase II', 'secondary oocyte', 'fertilization']),
    t('🛡️', 'Keeping the second sperm out', ['Block', 'How'], ['Fast', 'the voltage jumps, weak in mammals'], ['Slow', 'Ca²⁺ rises, the zona hardens']),
  ],
  '2C.4': [
    t('🧅', 'Three germ layers', ['Layer', 'Becomes'], ['Ectoderm', 'epidermis, nervous system, lens, adrenal medulla'], ['Mesoderm', 'muscle, bone, blood, heart, kidneys, gonads, adrenal cortex'], ['Endoderm', 'lining of gut and lungs, liver, pancreas, thyroid']),
    t('📅', 'The first weeks', ['Step', 'What happens'], ['Cleavage', 'many divisions without growth'], ['Blastocyst', 'hollow ball: trophoblast and inner cell mass'], ['Implantation', 'the trophoblast burrows in'], ['Gastrulation', 'one sheet becomes three layers'], ['Neurulation', 'a plate rolls up into a tube']),
  ],
  '2C.5': [
    t('🃏', 'What can it still become?', ['Potency', 'Can become', 'Example'], ['Totipotent', 'everything, placenta too', 'zygote'], ['Pluripotent', 'every tissue of the body', 'inner cell mass'], ['Multipotent', 'a few related types', 'blood stem cell']),
    t('🛤️', 'Choosing a path', ['State', 'Means'], ['Specified', 'leaning one way, reversible'], ['Determined', 'committed, not visible'], ['Differentiated', 'shape, proteins and job']),
  ],
  '6B.1': [
    t('🔦', 'Kinds of attention', ['Kind', 'Means'], ['Selective', 'one stream is picked'], ['Divided', 'two things at once, mostly fast switching']),
    t('👉', 'Two kinds of cues', ['Cue', 'Works by', 'Example'], ['Exogenous', 'grabbing you', 'a bang, a flash'], ['Endogenous', 'being understood', 'an arrow, “look left”']),
  ],
  '6B.2': [
    t('🧒', 'Piaget’s stages', ['Stage', 'Age', 'New or typical'], ['Sensorimotor', '0 to 2', 'object permanence'], ['Preoperational', '2 to 7', 'pretend play, egocentric'], ['Concrete operational', '7 to 11', 'conservation'], ['Formal operational', 'from about 12', 'abstract, “what if”']),
    t('🪤', 'Traps in thinking', ['Trap', 'Means'], ['Availability', 'what comes to mind easily seems common'], ['Representativeness', 'what looks like it must be it'], ['Confirmation bias', 'you look only for support'], ['Belief perseverance', 'you hold on after it’s disproved'], ['Functional fixedness', 'you see only the usual use'], ['Mental set', 'you stick to the old method']),
    t('💡', 'What is intelligence?', ['Name', 'Idea'], ['Spearman', 'one general factor, g'], ['Cattell', 'fluid and crystallized'], ['Gardner', 'eight or so separate ones'], ['Sternberg', 'analytic, creative, practical']),
  ],
  '6B.3': [
    t('🌙', 'Sleep stages', ['Stage', 'Waves', 'Remember'], ['Awake', 'beta, alpha when relaxed', 'small and fast'], ['N1', 'theta', 'a few minutes'], ['N2', 'theta', 'spindles, K-complexes'], ['N3', 'delta', 'deep, sleepwalking, night terrors'], ['REM', 'almost like awake', 'dreams, muscles off']),
    t('💊', 'Drugs', ['Group', 'Examples', 'Works on'], ['Depressants', 'alcohol, benzodiazepines', 'more GABA effect'], ['Stimulants', 'cocaine, amphetamines', 'more dopamine, norepinephrine'], ['Caffeine', 'coffee, a stimulant too', 'blocks adenosine receptors'], ['Opioids', 'morphine, heroin', 'endorphin receptors'], ['Hallucinogens', 'LSD, psilocybin', 'serotonin receptors']),
    t('👻', 'Bad nights', ['Feature', 'Night terror', 'Nightmare'], ['Stage', 'N3', 'REM'], ['When', 'early', 'late'], ['Memory of it', 'none', 'yes']),
  ],
  '6B.4': [
    t('🗄️', 'Three stores', ['Store', 'Holds', 'For'], ['Sensory', 'everything', 'about half a second to 4 seconds'], ['Working', '7 plus or minus 2 things', 'seconds'], ['Long-term', 'no known limit', 'up to a lifetime']),
    t('📚', 'Long-term memory', ['Kind', 'Holds', 'Type'], ['Episodic', 'events', 'explicit'], ['Semantic', 'facts', 'explicit'], ['Procedural', 'skills', 'implicit']),
    t('🧠', 'When memory fails', ['Disease', 'Cause or sign'], ['Alzheimer’s', 'plaques and tangles, acetylcholine falls'], ['Korsakoff', 'lack of thiamine, confabulation'], ['Vascular dementia', 'small strokes, in steps']),
  ],
  '6B.5': [
    t('🗣️', 'Aphasias', ['Type', 'Speech', 'Understanding'], ['Broca', 'halting, few words', 'mostly good'], ['Wernicke', 'fluent, without meaning', 'poor'], ['Conduction', 'fluent, can’t repeat', 'good'], ['Global', 'lost', 'lost']),
    t('👶', 'How do we learn to speak?', ['Theory', 'Name', 'Idea'], ['Learning', 'Skinner', 'imitate, be rewarded'], ['Nativist', 'Chomsky', 'inborn grammar device'], ['Interactionist', 'Vygotsky', 'biology and the wish to be with people']),
  ],
  '3B.1': [
    t('🌬️', 'In and out', ['Feature', 'Breathing in', 'Breathing out, at rest'], ['Diaphragm', 'contracts, drops', 'relaxes, rises'], ['Chest', 'bigger', 'smaller'], ['Pressure in the alveoli', 'below outside', 'above outside'], ['Costs', 'muscle work', 'nothing, elastic']),
    t('🧪', 'Breathing and blood pH', ['Breathing', 'CO₂', 'pH', 'Name'], ['Too little', 'up', 'down', 'respiratory acidosis'], ['Too much', 'down', 'up', 'respiratory alkalosis']),
    t('📍', 'Chemoreceptors', ['Sensor', 'Where', 'Measures'], ['Central', 'medulla', 'H⁺ made from CO₂'], ['Peripheral', 'aorta, carotids', 'H⁺, CO₂ and low O₂']),
  ],
  '3B.2': [
    t('🛣️', 'Vessels', ['Vessel', 'Wall', 'Known for'], ['Artery', 'thick, elastic', 'high pressure'], ['Arteriole', 'muscle rings', 'highest resistance'], ['Capillary', 'one cell thin', 'slowest blood, exchange'], ['Vein', 'thin, valves', 'low pressure, reservoir']),
    t('🩸', 'Blood groups (Rh not shown)', ['Group', 'Antibodies against', 'Can take red cells from'], ['A', 'B', 'A, O'], ['B', 'A', 'B, O'], ['AB', 'none', 'all'], ['O', 'A and B', 'O']),
    t('🫁', 'Hemoglobin curve', ['Shift', 'Grip on O₂', 'Because of'], ['Right', 'looser', 'more CO₂, H⁺, heat, 2,3-BPG'], ['Left', 'tighter', 'less of them, fetal hemoglobin']),
  ],
  '3B.3': [
    t('🚰', 'Blood and lymph', ['Feature', 'Blood', 'Lymph'], ['Route', 'a circle', 'one way: tissue to vein'], ['Pump', 'heart', 'leg muscles, own slow rhythm'], ['Checked in', 'spleen', 'lymph nodes']),
    t('🏫', 'Lymphoid organs', ['Kind', 'Job', 'Which'], ['Primary', 'made and trained', 'bone marrow, thymus'], ['Secondary', 'on duty', 'nodes, spleen, tonsils, gut patches']),
  ],
  '3B.4': [
    t('🖐️', 'Who shows what to whom', ['MHC', 'On', 'Shows', 'Read by'], ['I', 'all nucleated cells', 'what’s made inside', 'CD8'], ['II', 'antigen-presenting cells', 'what was swallowed', 'CD4']),
    t('🛡️', 'Cells of the defense', ['Cell', 'Job'], ['Neutrophil', 'first to come, eats'], ['Macrophage', 'eats, shows pieces'], ['Cytotoxic T (CD8)', 'kills infected cells'], ['Helper T (CD4)', 'cytokines, gets others going'], ['Regulatory T', 'holds the others back'], ['Plasma cell', 'makes antibodies'], ['Memory cell', 'waits for next time']),
    t('💉', 'Active or passive', ['Kind', 'Antibodies', 'Start', 'Lasts'], ['Active', 'you make them', 'slow', 'long'], ['Passive', 'you’re given them', 'at once', 'weeks to months']),
  ],
  '3B.5': [
    t('📨', 'Gut hormones', ['Hormone', 'Tells', 'Effect'], ['Gastrin', 'parietal cells', 'acid'], ['Secretin', 'pancreas', 'bicarbonate'], ['CCK', 'gallbladder, pancreas', 'bile, enzymes'], ['Ghrelin', 'hypothalamus', 'hunger']),
    t('🍽️', 'Where food is cut', ['Food', 'Starts in', 'Cut by'], ['Starch', 'mouth', 'amylase'], ['Protein', 'stomach', 'pepsin, then trypsin and others'], ['Fat', 'mostly small intestine', 'pancreatic lipase, with bile']),
    t('🚪', 'How it gets in', ['Nutrient', 'Way in', 'Leaves by'], ['Glucose, amino acids', 'with Na⁺', 'portal vein'], ['Fructose', 'its own door, no Na⁺', 'portal vein'], ['Fatty acids', 'diffuse in', 'lymph, as chylomicrons'], ['Vitamin B₁₂', 'ileum, with intrinsic factor', 'blood']),
  ],
  '3B.6': [
    t('🧂', 'Along the nephron', ['Part', 'What moves'], ['Glomerulus', 'filters: no cells, hardly any protein'], ['Proximal tubule', 'about 70% of salt and water back, all glucose'], ['Descending limb', 'water out'], ['Ascending limb', 'salt out, watertight'], ['Distal tubule', 'Na⁺ back, with aldosterone'], ['Collecting duct', 'water back, only with ADH']),
    t('📣', 'Three hormones', ['Hormone', 'From', 'Effect'], ['ADH', 'posterior pituitary', 'water back, blood less salty'], ['Aldosterone', 'adrenal cortex', 'Na⁺ back, K⁺ out, more blood'], ['ANP', 'heart', 'salt and water out']),
  ],
  '3B.7': [
    t('🔄', 'The cycle', ['Phase', 'Days', 'Main hormone'], ['Follicular', '1 to 13', 'FSH, estrogen'], ['Ovulation', 'about 14', 'LH surge'], ['Luteal', '15 to 28', 'progesterone']),
    t('👯', 'Same start, two ways', ['Told by', 'Testis', 'Ovary', 'Job'], ['LH', 'Leydig', 'theca', 'make androgens'], ['FSH', 'Sertoli', 'granulosa', 'care for the gamete']),
    t('🍼', 'Milk', ['Hormone', 'From', 'Job'], ['Prolactin', 'anterior pituitary', 'makes milk'], ['Oxytocin', 'posterior pituitary', 'lets it out']),
  ],
  '3B.8': [
    t('💪', 'Three muscles', ['Feature', 'Skeletal', 'Heart', 'Smooth'], ['Stripes', 'yes', 'yes', 'no'], ['Nuclei', 'many', 'one or two', 'one'], ['Control', 'at will', 'by itself (SA node)', 'by itself, autonomic nerves, hormones'], ['Tetanus', 'possible', 'no', 'possible']),
    t('🏃', 'Fibers', ['Feature', 'Red, slow', 'White, fast'], ['Fuel', 'oxygen', 'glycogen, mostly without oxygen'], ['Mitochondria, myoglobin', 'many', 'few'], ['Tires', 'late', 'soon']),
  ],
  '3B.9': [
    t('🚣', 'One stroke', ['Event', 'Myosin head'], ['ATP binds', 'lets go of actin'], ['ATP is split', 'is cocked'], ['Phosphate leaves', 'power stroke'], ['No ATP', 'stuck: rigor']),
    t('🔑', 'The calcium key', ['Protein', 'Job'], ['Tropomyosin', 'covers the sites on actin'], ['Troponin', 'binds Ca²⁺, moves tropomyosin'], ['Ryanodine channel', 'lets Ca²⁺ out of the SR'], ['SERCA', 'pumps it back, costs ATP'], ['Calmodulin', 'takes troponin’s place in smooth muscle']),
    t('📏', 'When the sarcomere shortens', ['Band', 'Changes'], ['A', 'stays'], ['H', 'shrinks'], ['I', 'shrinks']),
  ],
  '3B.10': [
    t('🦴', 'Bone cells', ['Cell', 'Job'], ['Osteoblast', 'builds'], ['Osteoclast', 'breaks down'], ['Osteocyte', 'lives walled in, senses load']),
    t('🧲', 'Calcium in the blood', ['Signal', 'Blood Ca²⁺', 'How'], ['PTH', 'up', 'frees it from bone, kidney keeps it, activates vitamin D'], ['Calcitonin', 'down', 'puts it into bone'], ['Vitamin D', 'up', 'more Ca²⁺ from food']),
    t('🪢', 'Ropes and pads', ['Tissue', 'Joins or does'], ['Tendon', 'muscle to bone'], ['Ligament', 'bone to bone'], ['Cartilage', 'cushions, no vessels']),
  ],
  '3B.11': [
    t('🧱', 'Epidermis, bottom to top', ['Layer', 'What happens'], ['Basale', 'stem cells divide'], ['Spinosum', 'held by desmosomes'], ['Granulosum', 'loses the nucleus, fills with keratin'], ['Lucidum', 'only in thick skin'], ['Corneum', 'dead scales, waterproof']),
    t('🌡️', 'Hot or cold', ['Tool', 'Too hot', 'Too cold'], ['Arterioles', 'wide', 'narrow'], ['Sweat', 'yes', 'no'], ['Muscles', 'rest', 'shiver, goose bumps']),
  ],
  '8B.1': [
    t('🕵️', 'Who gets the blame?', ['Bias', 'Rule'], ['Fundamental attribution error', 'others: the person, not the situation'], ['Actor-observer', 'me: the situation, you: your character'], ['Self-serving', 'success: me, failure: outside'], ['Just-world', 'everyone gets what they deserve']),
    t('👓', 'Glasses you can’t take off', ['Bias', 'Means'], ['Halo effect', 'one good impression shines on everything'], ['Projection', 'others think and feel like me'], ['False consensus', '“everybody does that”'], ['Primacy', 'the first impression sticks'], ['Recency', 'the latest one weighs a lot']),
  ],
  '8B.2': [
    t('🅰️', 'Think, feel, do', ['Word', 'Is', 'ABC'], ['Stereotype', 'a belief', 'cognition'], ['Prejudice', 'an attitude with a feeling', 'affect'], ['Discrimination', 'an act', 'behavior']),
    t('🌍', 'Whose yardstick?', ['View', 'Measures by'], ['Ethnocentrism', 'my own culture'], ['Cultural relativism', 'the culture it comes from']),
  ],
  '8B.3': [
    t('🔁', 'Prophecy or threat', ['Feature', 'Self-fulfilling prophecy', 'Stereotype threat'], ['Belief', 'any, in anyone’s head', 'a known, negative one about my group'], ['Works by', 'behavior', 'worry'], ['Result', 'the belief comes true', 'hard tasks suffer']),
  ],
  '6C.1': [
    t('🐻', 'One bear, four theories', ['Theory', 'Order'], ['James-Lange', 'body, then feeling'], ['Cannon-Bard', 'body and feeling together'], ['Schachter-Singer', 'body and label, then feeling'], ['Lazarus', 'appraisal, then body and feeling']),
    t('🧠', 'Alarm in the brain', ['Part', 'Job'], ['Thalamus', 'passes the senses on'], ['Amygdala', 'fear, anger'], ['Hypothalamus', 'nerves and hormones of the body'], ['Prefrontal cortex', 'plans and calms']),
  ],
  '6C.2': [
    t('🌊', 'Two waves of stress', ['Wave', 'Route', 'Hormone'], ['Fast', 'sympathetic nerve, adrenal medulla', 'epinephrine'], ['Slow', 'CRH, ACTH, adrenal cortex', 'cortisol']),
    t('⚖️', 'How do you judge it?', ['Judged as', 'Means'], ['Harm', 'it has already happened'], ['Threat', 'it’s still to come'], ['Challenge', 'I can grow with it']),
    t('🧰', 'Coping', ['Kind', 'Changes', 'Example'], ['Problem-focused', 'the cause', 'talk to the noisy neighbor'], ['Emotion-focused', 'the feeling', 'walk, breathe']),
  ],
  '7C.1': [
    t('🕰️', 'One stimulus, four words', ['Word', 'Response'], ['Habituation', 'fades with repetition'], ['Dishabituation', 'comes back after something new'], ['Sensitization', 'grows, after something strong'], ['Desensitization', 'a sensitized one goes back down']),
    t('😴', 'Not the same as adaptation', ['Feature', 'Habituation', 'Sensory adaptation'], ['Sense cell', 'goes on firing', 'fires less'], ['Who turns it down', 'the brain', 'the sense organ']),
  ],
  '7C.2': [
    t('⬜', 'Four boxes', ['Kind', 'Something is', 'Behavior'], ['Positive reinforcement', 'added', 'up'], ['Negative reinforcement', 'taken away', 'up'], ['Positive punishment', 'added', 'down'], ['Negative punishment', 'taken away', 'down']),
    t('🎰', 'Schedules', ['Schedule', 'Reward after', 'Example'], ['Fixed ratio', 'a set number', 'every tenth car wash is free'], ['Variable ratio', 'a changing number', 'slot machine'], ['Fixed interval', 'a set time', 'oven, 30 minutes'], ['Variable interval', 'a changing time', 'refreshing for results']),
    t('🔔', 'Pavlov’s words', ['Word', 'In the story'], ['Unconditioned stimulus', 'food'], ['Unconditioned response', 'drool at the food'], ['Neutral stimulus', 'the bell, before pairing'], ['Conditioned stimulus', 'the bell, after pairing'], ['Conditioned response', 'drool at the bell']),
  ],
  '7C.3': [
    t('👀', 'Learning by watching', ['Word', 'Means'], ['Modeling', 'you copy what you saw'], ['Vicarious reinforcement', 'the model is rewarded, you do it more'], ['Vicarious punishment', 'the model is punished, you do it less'], ['Vicarious emotion', 'you feel along'], ['Mirror neuron', 'fires when doing and when seeing']),
  ],
  '7C.4': [
    t('🛣️', 'Two roads to a yes', ['Feature', 'Central', 'Peripheral'], ['When', 'motivated and able', 'not'], ['What counts', 'arguments', 'looks, fame, mood'], ['Change', 'strong, lasting', 'fades']),
    t('🚶', 'Small foot, big door', ['Trick', 'First ask', 'Then ask'], ['Foot in the door', 'small', 'bigger'], ['Door in the face', 'absurdly big', 'smaller']),
    t('🔧', 'Four ways out of dissonance', ['Way', 'Example'], ['Change', 'I’ll take the train'], ['Shrink', 'one flight doesn’t matter'], ['Add', 'but I don’t eat meat'], ['Deny', 'that isn’t proven']),
  ],
  '8C.1': [
    t('🎩', 'Status and role', ['Word', 'Means'], ['Ascribed status', 'given'], ['Achieved status', 'by what you do'], ['Master status', 'outshines the others'], ['Role strain', 'too much within one role'], ['Role conflict', 'two or more roles clash'], ['Role exit', 'you give one up']),
    t('🏢', 'Organizations', ['Kind', 'Why you’re in it'], ['Utilitarian', 'pay or a diploma'], ['Normative', 'a shared cause'], ['Coercive', 'no choice']),
    t('⭕', 'Groups', ['Group', 'Is'], ['Primary', 'small, close, lasting'], ['Secondary', 'larger, for a purpose'], ['Reference', 'a yardstick, you needn’t belong']),
  ],
  '8C.2': [
    t('🎭', 'Goffman’s theater', ['Stage', 'Audience', 'You'], ['Front', 'yes', 'follow the rules'], ['Back', 'no', 'rest, swear, rehearse']),
    t('🪄', 'Managing the impression', ['Tactic', 'Sounds like'], ['Self-disclosure', 'telling about yourself'], ['Ingratiation', '“What a great question!”'], ['Self-promotion', 'naming your successes'], ['Self-handicapping', '“I hardly slept.”'], ['Aligning actions', '“Sorry, something in my eye.”']),
  ],
  '8C.3': [
    t('👨‍👧', 'Parenting styles', ['Style', 'Warmth', 'Limits'], ['Authoritarian', 'little', 'strict'], ['Authoritative', 'much', 'clear'], ['Permissive', 'much', 'few']),
    t('🧸', 'When the caregiver comes back', ['Attachment', 'The child'], ['Secure', 'seeks comfort, is calmed, explores'], ['Avoidant', 'turns away'], ['Ambivalent', 'clings and is angry, hard to calm'], ['Disorganized', 'no clear pattern']),
    t('🧬', 'Fitness', ['Fitness', 'Counts'], ['Direct', 'your own offspring'], ['Indirect', 'extra offspring of relatives, thanks to you'], ['Inclusive', 'both together']),
  ],
  '8C.4': [
    t('🚦', 'Feeling and doing', ['Case', 'Prejudice', 'Discrimination'], ['Dislikes, but serves politely', 'yes', 'no'], ['Follows an unfair rule without dislike', 'no', 'yes'], ['Dislikes and turns away', 'yes', 'yes']),
    t('🏛️', 'One person or the rules', ['Kind', 'Sits in'], ['Individual', 'one person’s act'], ['Institutional', 'laws, rules and habits'], ['Institutional, past-in-present', 'new rules that build on old ones'], ['Institutional, side-effect', 'one area pulls the next along']),
  ],
  '9B.1': [
    t('📋', 'Words that get mixed up', ['Word', 'Is about'], ['Sex', 'biology'], ['Gender', 'roles and sense of self'], ['Sexual orientation', 'whom you’re drawn to'], ['Race', 'a social category based on looks'], ['Ethnicity', 'shared culture, language, origin']),
  ],
  '9B.2': [
    t('📈', 'Demographic transition', ['Stage', 'Births', 'Deaths', 'Population'], ['1', 'high', 'high', 'steady'], ['2', 'high', 'falling', 'grows fast'], ['3', 'falling', 'low', 'grows more slowly'], ['4', 'low', 'low', 'steady'], ['5', 'below deaths', 'low', 'shrinks']),
    t('🧮', 'Rates per what?', ['Rate', 'Counted per'], ['Crude birth rate', '1,000 people'], ['General fertility rate', '1,000 women of childbearing age'], ['Total fertility rate', 'one woman’s whole life'], ['Infant mortality', '1,000 live births']),
    t('🌐', 'World system', ['Zone', 'Role'], ['Core', 'rich, sets the prices'], ['Semi-periphery', 'some industry, in between'], ['Periphery', 'raw materials, cheap labor']),
  ],
  '10A.1': [
    t('🏭', 'Living in the wrong place', ['Around you', 'Harm'], ['Fine dust', 'asthma'], ['Lead pipes and paint', 'children’s brains'], ['Noise at night', 'bad sleep, high cortisol'], ['No park, no sidewalk', 'little exercise']),
  ],
  '10A.2': [
    t('↕️', 'Mobility', ['Word', 'Means'], ['Vertical', 'up or down'], ['Horizontal', 'same level'], ['Intragenerational', 'within one life'], ['Intergenerational', 'parents and children compared']),
    t('🪙', 'Two kinds of poverty', ['Poverty', 'Means'], ['Absolute', 'basic needs aren’t met'], ['Relative', 'far below what’s usual in your society']),
    t('🧱', 'How open is the ladder?', ['System', 'Position by'], ['Caste', 'birth, for life'], ['Class', 'birth, work and money'], ['Meritocracy', 'achievement only, an ideal']),
  ],
  '10A.3': [
    t('🚑', 'Two disparities', ['Disparity', 'Question', 'Where'], ['In health', 'who gets ill?', 'here, 10A.3'], ['In health care', 'who gets good care?', '10A.4']),
    t('🌊', 'Who is ill more often?', ['Group', 'Pattern'], ['Lower class', 'more illness at every step down'], ['Men', 'die younger'], ['Women', 'live longer, more chronic illness'], ['LGBTQ people', 'more depression, minority stress']),
  ],
  '10A.4': [
    t('⚖️', 'Equality or equity', ['Word', 'Means'], ['Equality', 'the same for all'], ['Equity', 'what each one needs to reach the same goal']),
    t('🪪', 'US insurance', ['Program', 'For'], ['Medicare', 'mostly 65 and over'], ['Medicaid', 'low income']),
  ],
}
