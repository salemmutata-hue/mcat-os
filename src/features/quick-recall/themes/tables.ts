/**
 * The themed quizzes of Quick Recall as plain tables. Each line starts with
 * the AAMC subtopic the answer counts for; "-" leaves a cell empty.
 *
 * ~ draws a molecule from SMILES (see smiles.ts; "!" colours the side chain),
 * @ draws a lens or mirror, and {…} holds reagents or conditions. R, R′ and R″
 * stand for any carbon group.
 */

/** group | general structure */
export const GROUPS = `
5B.1 | Alkene | ~[R]C=C[R′]
5B.1 | Alkyne | ~[R]C#C[R′]
5D.8 | Alcohol | ~[R]O
5D.11 | Phenol | ~OC1=CC=CC=C1
5D.8 | Ether | ~[R]O[R′]
5D.2 | Thiol | ~[R]S
5D.2 | Disulfide | ~[R]SS[R′]
5D.2 | Amine | ~[R]N
5D.7 | Aldehyde | ~[R]C([H])=O
5D.7 | Ketone | ~[R]C(=O)[R′]
5D.7 | Imine | ~[R]C([R′])=N[R″]
5D.7 | Hemiacetal | ~[R]C([H])(O)O[R′]
5D.7 | Acetal | ~[R]C([H])(O[R′])O[R′]
5D.9 | Carboxylic acid | ~[R]C(=O)O
5D.10 | Ester | ~[R]C(=O)O[R′]
5D.10 | Amide | ~[R]C(=O)N
5D.10 | Acid anhydride | ~[R]C(=O)OC(=O)[R′]
5D.10 | Acyl chloride | ~[R]C(=O)Cl
5D.9 | Nitrile | ~[R]C#N
5D.8 | Alkyl halide | ~[R]Br
5D.1 | Phosphate ester | ~[R]OP(=O)(O)O
`

/** structure | IUPAC name */
export const IUPAC = `
5B.1 | ~CC(C)CC | 2-Methylbutane
5B.1 | ~C1CCCCC1 | Cyclohexane
5B.1 | ~CC=CC | But-2-ene
5B.1 | ~CC#CC | But-2-yne
5D.8 | ~CC(O)CC | Butan-2-ol
5D.8 | ~CC(C)CO | 2-Methylpropan-1-ol
5D.8 | ~OCCO | Ethane-1,2-diol
5D.8 | ~CCOCC | Ethoxyethane
5D.8 | ~CC(Br)C | 2-Bromopropane
5D.2 | ~CCS | Ethanethiol
5D.2 | ~CCCN | Propan-1-amine
5D.2 | ~CC(N)C(=O)O | 2-Aminopropanoic acid
5D.11 | ~CC1=CC=C(O)C=C1 | 4-Methylphenol
5D.7 | ~CCC([H])=O | Propanal
5D.7 | ~CC(C)CC([H])=O | 3-Methylbutanal
5D.7 | ~CCC(=O)C | Butan-2-one
5D.7 | ~CCC(=O)CC | Pentan-3-one
5D.7 | ~O=C1CCCCC1 | Cyclohexanone
5D.9 | ~CCC(=O)O | Propanoic acid
5D.9 | ~CC(O)C(=O)O | 2-Hydroxypropanoic acid
5D.9 | ~OC(=O)CCC(=O)O | Butanedioic acid
5D.9 | ~CCC#N | Propanenitrile
5D.10 | ~CC(=O)OCC | Ethyl ethanoate
5D.10 | ~CCC(=O)OC | Methyl propanoate
5D.10 | ~CC(=O)N | Ethanamide
5D.10 | ~CC(=O)N(C)C | N,N-Dimethylethanamide
5D.10 | ~CC(=O)OC(=O)C | Ethanoic anhydride
5D.10 | ~CC(=O)Cl | Ethanoyl chloride
`

/** reactants | product, for any R */
export const GROUP_REACTIONS = `
5D.8 | ~[R]CO {PCC} | ~[R]C([H])=O
5D.8 | ~[R]CO {Na₂Cr₂O₇, H₂SO₄} | ~[R]C(=O)O
5D.8 | ~[R]C(O)[R′] {Na₂Cr₂O₇, H₂SO₄} | ~[R]C(=O)[R′]
5D.7 | ~[R]C([H])=O {1. NaBH₄  2. H₂O} | ~[R]CO
5D.7 | ~[R]C(=O)[R′] {1. NaBH₄  2. H₂O} | ~[R]C(O)[R′]
5D.9 | ~[R]C(=O)O {1. LiAlH₄  2. H₂O} | ~[R]CO
5D.7 | ~[R]C([H])=O + ~[R′]O {H⁺} | ~[R]C([H])(O)O[R′]
5D.7 | ~[R]C([H])=O + 2 ~[R′]O {H⁺, remove water} | ~[R]C([H])(O[R′])O[R′]
5D.7 | ~[R]C(=O)[R′] + ~[R″]N {mild acid} | ~[R]C([R′])=N[R″]
5D.7 | ~[R]C(=O)[R′] + HCN | ~[R]C([R′])(O)C#N
5D.9 | ~[R]C(=O)O + ~[R′]O {H⁺, heat} | ~[R]C(=O)O[R′]
5D.9 | ~[R]C(=O)O {SOCl₂} | ~[R]C(=O)Cl
5D.9 | 2 ~[R]C(=O)O {heat, remove water} | ~[R]C(=O)OC(=O)[R]
5D.10 | ~[R]C(=O)Cl + 2 NH₃ | ~[R]C(=O)N
5D.10 | ~[R]C(=O)Cl + ~[R′]O {pyridine} | ~[R]C(=O)O[R′]
5D.10 | ~[R]C(=O)O[R′] {NaOH, water} | ~[R]C(=O)[O-] + ~[R′]O
5D.10 | ~[R]C(=O)O[R′] {H₃O⁺, excess water} | ~[R]C(=O)O + ~[R′]O
5D.8 | ~[R]Br + ~[R′][O-] | ~[R]O[R′]
5D.9 | ~[R]Br + CN⁻ | ~[R]C#N
5D.2 | 2 ~[R]S {oxidation} | ~[R]SS[R]
5D.2 | ~[R]SS[R] {reduction} | 2 ~[R]S
`

/** reactants | product | name of the reaction */
export const REACTIONS = `
5D.9 | ~CC(=O)O + ~CO {H⁺, heat} | ~CC(=O)OC | Fischer esterification
5D.10 | ~CC(=O)OC + ~CCO {H⁺} | ~CC(=O)OCC + ~CO | Transesterification
5D.10 | ~CCC(=O)OCC {NaOH, water} | ~CCC(=O)[O-] + ~CCO | Saponification
5D.10 | ~CC(=O)OC(=O)C + 2 NH₃ | ~CC(=O)N + ~CC(=O)[O-] | Ammonolysis of an anhydride
5D.10 | ~CC(=O)NC {H₃O⁺, heat} | ~CC(=O)O + ~C[NH3+] | Amide hydrolysis
5D.2 | 2 ~NCC(=O)O {remove water} | ~NCC(=O)NCC(=O)O | Peptide bond formation
5D.2 | ~CC([H])=O {1. NH₄Cl, KCN  2. H₃O⁺} | ~CC([NH3+])C(=O)O | Strecker synthesis
5D.2 | 2 ~CCS {oxidation} | ~CCSSCC | Disulfide bond formation
5D.8 | ~CCCO {PCC} | ~CCC([H])=O | Oxidation of a primary alcohol, stopped halfway
5D.8 | ~CCCO {Na₂Cr₂O₇, H₂SO₄} | ~CCC(=O)O | Full oxidation of a primary alcohol
5D.8 | ~CC(O)CC {Na₂Cr₂O₇, H₂SO₄} | ~CC(=O)CC | Oxidation of a secondary alcohol
5D.8 | ~CCO + TsCl {pyridine} | ~CCO[Ts] | Tosylate formation
5D.8 | ~CCCBr + OH⁻ | ~CCCO + Br⁻ | SN2 substitution
5D.7 | ~CC(=O)C {1. NaBH₄  2. H₂O} | ~CC(O)C | Hydride reduction of a ketone
5D.7 | ~CC(=O)C + 2 ~CO {H⁺, remove water} | ~CC(C)(OC)OC | Acetal (ketal) formation
5D.7 | ~CC(=O)C + ~CN {mild acid} | ~CC(C)=NC | Imine formation
5D.7 | ~CC(=O)C + ~CNC {mild acid} | ~CC(=C)N(C)C | Enamine formation
5D.7 | ~CC(=O)C + HCN | ~CC(C)(O)C#N | Cyanohydrin formation
5D.7 | 2 ~CC([H])=O {NaOH, cold} | ~CC(O)CC([H])=O | Aldol addition
5D.7 | 2 ~CC([H])=O {NaOH, heat} | ~CC=CC([H])=O | Aldol condensation
5D.7 | ~CC(=C)O {trace acid or base} | ~CC(=O)C | Keto–enol tautomerization
5D.10 | 2 ~CC(=O)OCC {1. NaOCH₂CH₃  2. H₃O⁺} | ~CC(=O)CC(=O)OCC + ~CCO | Claisen condensation
5D.9 | ~CCC(=O)CC(=O)O {heat} | ~CC(=O)CC + CO₂ | Decarboxylation of a β-keto acid
5D.9 | ~CC(=O)O {SOCl₂} | ~CC(=O)Cl | Acyl chloride formation
5D.11 | ~OC1=CC=C(O)C=C1 {oxidation} | ~O=C1C=CC(=O)C=C1 | Hydroquinone to quinone
`

/** reagent | what it does */
export const REAGENTS = `
5D.8 | PCC | Oxidizes a primary alcohol only to the aldehyde
5D.8 | Na₂Cr₂O₇ with H₂SO₄ | Oxidizes a primary alcohol all the way to the acid
5D.7 | NaBH₄ | Mild: reduces aldehydes and ketones, not acids
5D.9 | LiAlH₄ | Strong: reduces even acids, esters and amides
5D.9 | SOCl₂ | Turns a carboxylic acid into an acyl chloride
5D.8 | TsCl | Turns –OH into a good leaving group
5D.7 | HOCH₂CH₂OH with acid | Protects a ketone or aldehyde as a cyclic acetal
5D.7 | LDA | Strong, bulky base that makes the kinetic enolate
5D.6 | Tollens’ reagent (Ag⁺ in NH₃) | Leaves a silver mirror with aldehydes
5D.6 | Benedict’s reagent (Cu²⁺) | Turns brick red with reducing sugars
5D.2 | Ninhydrin | Turns purple with amino acids
5D.2 | β-Mercaptoethanol or DTT | Breaks disulfide bonds by reducing them
5D.2 | DCC | Activates a –COOH so a peptide bond can form
5D.7 | HCN | Adds to a carbonyl to give a cyanohydrin
5D.5 | H₂ with Pd or Ni | Turns C=C into C–C, as in hardening oils
`

/** name | three-letter code | one-letter code | structure at pH 7 | side chain */
export const AMINO = `
1A.1 | Glycine | Gly | G | ~[NH3+]CC(=O)[O-] | Nonpolar, not aromatic
1A.1 | Alanine | Ala | A | ~![NH3+]C(C)C(=O)[O-] | Nonpolar, not aromatic
1A.1 | Valine | Val | V | ~![NH3+]C(C(C)C)C(=O)[O-] | Nonpolar, not aromatic
1A.1 | Leucine | Leu | L | ~![NH3+]C(CC(C)C)C(=O)[O-] | Nonpolar, not aromatic
1A.1 | Isoleucine | Ile | I | ~![NH3+]C(C(C)CC)C(=O)[O-] | Nonpolar, not aromatic
1A.1 | Methionine | Met | M | ~![NH3+]C(CCSC)C(=O)[O-] | Nonpolar, not aromatic
1A.1 | Proline | Pro | P | ~![NH2+]1C(CCC1)C(=O)[O-] | Nonpolar, not aromatic
1A.1 | Phenylalanine | Phe | F | ~![NH3+]C(CC1=CC=CC=C1)C(=O)[O-] | Aromatic, no charge
1A.1 | Tyrosine | Tyr | Y | ~![NH3+]C(CC1=CC=C(O)C=C1)C(=O)[O-] | Aromatic, no charge
1A.1 | Tryptophan | Trp | W | ~![NH3+]C(CC1=CNC2=C1C=CC=C2)C(=O)[O-] | Aromatic, no charge
1A.1 | Serine | Ser | S | ~![NH3+]C(CO)C(=O)[O-] | Polar, no charge, not aromatic
1A.1 | Threonine | Thr | T | ~![NH3+]C(C(O)C)C(=O)[O-] | Polar, no charge, not aromatic
1A.1 | Cysteine | Cys | C | ~![NH3+]C(CS)C(=O)[O-] | Polar, no charge, not aromatic
1A.1 | Asparagine | Asn | N | ~![NH3+]C(CC(=O)N)C(=O)[O-] | Polar, no charge, not aromatic
1A.1 | Glutamine | Gln | Q | ~![NH3+]C(CCC(=O)N)C(=O)[O-] | Polar, no charge, not aromatic
1A.1 | Aspartate (aspartic acid) | Asp | D | ~![NH3+]C(CC(=O)[O-])C(=O)[O-] | Acidic
1A.1 | Glutamate (glutamic acid) | Glu | E | ~![NH3+]C(CCC(=O)[O-])C(=O)[O-] | Acidic
1A.1 | Lysine | Lys | K | ~![NH3+]C(CCCC[NH3+])C(=O)[O-] | Basic
1A.1 | Arginine | Arg | R | ~![NH3+]C(CCCNC(=[NH2+])N)C(=O)[O-] | Basic
1A.1 | Histidine | His | H | ~![NH3+]C(CC1=CN=CN1)C(=O)[O-] | Basic
`

/** quantity | SI unit | the same unit written out */
export const UNITS = `
4A.2 | Force | newton (N) | kg·m/s²
4A.4 | Energy, work or heat | joule (J) | N·m
4A.4 | Power | watt (W) | J/s
4B.1 | Pressure | pascal (Pa) | N/m²
4A.6 | Frequency | hertz (Hz) | 1/s
4C.1 | Electric charge | coulomb (C) | A·s
4C.2 | Current | ampere (A) | C/s
4C.1 | Electric potential | volt (V) | J/C
4C.2 | Resistance | ohm (Ω) | V/A
4C.2 | Capacitance | farad (F) | C/V
4C.3 | Magnetic field | tesla (T) | N/(A·m)
4D.4 | Lens power | diopter (D) | 1/m
4A.1 | Speed | m/s | -
4A.1 | Acceleration | m/s² | -
4A.2 | Momentum | kg·m/s | -
4A.5 | Spring constant | N/m | -
4B.1 | Density | kg/m³ | -
4B.1 | Viscosity | Pa·s | -
4C.1 | Electric field | N/C | -
4D.1 | Sound intensity | W/m² | -
4D.1 | Sound level | decibel (dB) | -
4E.1 | Radioactivity | becquerel (Bq) | -
5A.3 | Molarity | mol/L | -
5E.3 | Specific heat | J/(kg·K) | -
4B.3 | Absolute temperature | kelvin (K) | -
4E.5 | Amount of substance | mole (mol) | -
`

/** prefix | power of ten */
export const PREFIXES = `
4A.1 | giga (G) | 10⁹
4A.1 | mega (M) | 10⁶
4A.1 | kilo (k) | 10³
4A.1 | deci (d) | 10⁻¹
4A.1 | centi (c) | 10⁻²
4A.1 | milli (m) | 10⁻³
4A.1 | micro (µ) | 10⁻⁶
4A.1 | nano (n) | 10⁻⁹
4A.1 | pico (p) | 10⁻¹²
4A.1 | femto (f) | 10⁻¹⁵
`

/** job | technique | how it works */
export const LAB = `
5C.1 | Simplest setup for liquids that boil over 25 °C apart (all below 150 °C) | Simple distillation | Boil and condense once, at normal pressure
5C.1 | Separate liquids that boil less than 25 °C apart | Fractional distillation | Many boil–condense cycles up a packed column
5C.1 | Distill a liquid that would break down at its boiling point | Vacuum distillation | Low pressure lowers the boiling point
5C.1 | Pull a compound from water into ether | Liquid–liquid extraction | Two liquids that don’t mix; like dissolves like
5C.1 | Purify a solid with a little impurity | Recrystallization | Dissolve hot, let pure crystals form on cooling
5C.1 | Catch a solid that sits in a liquid | Filtration | A paper holds back the solid
5C.1 | Check quickly on a small plate if a reaction is finished | Thin-layer chromatography (TLC) | A solvent climbs a silica plate, spots compared by Rf
5C.1 | Separate tiny amounts of volatile compounds in a gas stream | Gas chromatography | An inert gas carries vapors through a long column
5C.1 | Separate folded proteins by size on a column | Size-exclusion chromatography | Porous beads slow down small molecules
5C.1 | Hold back proteins of one charge on a column | Ion-exchange chromatography | Charged beads bind the opposite charge
5C.1 | Fish out one protein with its ligand or antibody | Affinity chromatography | Beads carry something only the target binds
5C.1 | Compare the masses of denatured proteins | SDS-PAGE | A detergent gives all proteins the same charge per mass
5C.1 | Separate proteins by their pI | Isoelectric focusing | Proteins stop in a pH gradient where they are neutral
4D.3 | See which functional groups a molecule has | Infrared (IR) spectroscopy | Bonds stretch and bend at their own wavenumbers
4D.3 | Count the kinds of hydrogen and their neighbors | ¹H NMR | Nuclei in a magnet absorb radio waves
4D.3 | Study conjugated double bonds | UV–visible spectroscopy | Light lifts electrons from HOMO to LUMO
4E.1 | Find the masses of isotopes or fragments | Mass spectrometry | Ions bend in a magnetic field by mass-to-charge ratio
5A.4 | Find an unknown acid concentration with a known base | Titration | Add measured volumes until the equivalence point
5E.3 | Measure the heat a reaction gives off | Calorimetry | Track the temperature change of the surroundings
`

/** where you look | what you find there */
export const FIRST_OUT = `
5C.1 | Distillation: collected first | The liquid with the lowest boiling point
5C.1 | Gas chromatography: reaches the detector first | The liquid with the lowest boiling point
5C.1 | TLC on silica: travels farthest | The least polar compound
5C.1 | Silica column: comes out first | The least polar compound
5C.1 | Reverse-phase HPLC: comes out first | The most polar compound
5C.1 | TLC on silica: stays lowest | The most polar compound
5C.1 | Size exclusion: comes out first | The largest protein
5C.1 | SDS-PAGE: travels farthest | The smallest protein
5C.1 | SDS-PAGE: stays near the top | The largest protein
5C.1 | Size exclusion: comes out last | The smallest protein
5C.1 | Anion exchanger: sticks to the beads | The negatively charged protein
5C.1 | Cation exchanger: sticks to the beads | The positively charged protein
5C.1 | Native gel: moves toward the positive end | The negatively charged protein
5C.1 | Extraction with NaOH: moves into the water layer | The acidic compound
5C.1 | Extraction with HCl: moves into the water layer | The basic compound (an amine)
`

/** peak | what it shows */
export const PEAKS = `
4D.3 | IR: broad, 3200–3600 cm⁻¹ | O–H of an alcohol
4D.3 | IR: very broad, 2500–3300 cm⁻¹ | O–H of a carboxylic acid
4D.3 | IR: sharp, around 3300–3500 cm⁻¹ | N–H of an amine or amide
4D.3 | IR: strong and sharp, around 1700 cm⁻¹ | C=O (carbonyl)
4D.3 | IR: around 2200 cm⁻¹ | Triple bond
4D.3 | IR: around 1650 cm⁻¹, weaker | C=C double bond
4D.3 | ¹H NMR: 0 ppm | TMS, the reference
4D.3 | ¹H NMR: about 1 ppm | H on a plain alkyl carbon, no O or C=O nearby
4D.3 | ¹H NMR: 2 to 2.5 ppm | H on a carbon next to C=O
4D.3 | ¹H NMR: 3.3 to 4.5 ppm | H on a carbon next to O
4D.3 | ¹H NMR: 4.6 to 6 ppm | H on an alkene C=C, not aromatic
4D.3 | ¹H NMR: 6.5 to 8 ppm | H on an aromatic ring
4D.3 | ¹H NMR: 9 to 10 ppm | H of an aldehyde
4D.3 | ¹H NMR: 10.5 to 12 ppm | H of a carboxylic acid
`

/** formula | name | strength */
export const ACIDS_BASES = `
5A.1 | HCl | Hydrochloric acid | Strong acid
5A.1 | HBr | Hydrobromic acid | Strong acid
5A.1 | HI | Hydroiodic acid | Strong acid
5A.1 | HNO₃ | Nitric acid | Strong acid
5A.1 | H₂SO₄ | Sulfuric acid | Strong acid
5A.1 | HClO₄ | Perchloric acid | Strong acid
5A.1 | HClO₃ | Chloric acid | Strong acid
5A.1 | HF | Hydrofluoric acid | Weak acid
5A.1 | HNO₂ | Nitrous acid | Weak acid
5A.1 | H₂SO₃ | Sulfurous acid | Weak acid
5A.1 | HClO | Hypochlorous acid | Weak acid
5A.1 | H₃PO₄ | Phosphoric acid | Weak acid
5A.1 | H₂CO₃ | Carbonic acid | Weak acid
5A.1 | CH₃COOH | Acetic acid | Weak acid
5A.1 | HCOOH | Formic acid | Weak acid
5A.1 | HCN | Hydrocyanic acid | Weak acid
5A.1 | LiOH | Lithium hydroxide | Strong base
5A.1 | NaOH | Sodium hydroxide | Strong base
5A.1 | KOH | Potassium hydroxide | Strong base
5A.1 | Ca(OH)₂ | Calcium hydroxide | Strong base
5A.1 | Sr(OH)₂ | Strontium hydroxide | Strong base
5A.1 | Ba(OH)₂ | Barium hydroxide | Strong base
5A.1 | NH₃ | Ammonia | Weak base
5A.1 | CH₃NH₂ | Methylamine | Weak base
5A.1 | C₅H₅N | Pyridine | Weak base
`

/** acid | conjugate base */
export const CONJUGATES = `
5A.1 | HCl | Cl⁻
5A.1 | HNO₃ | NO₃⁻
5A.1 | HNO₂ | NO₂⁻
5A.1 | HClO₄ | ClO₄⁻
5A.1 | HClO | ClO⁻
5A.1 | H₂SO₄ | HSO₄⁻
5A.1 | HSO₄⁻ | SO₄²⁻
5A.1 | H₃PO₄ | H₂PO₄⁻
5A.1 | H₂PO₄⁻ | HPO₄²⁻
5A.1 | HPO₄²⁻ | PO₄³⁻
5A.1 | H₂CO₃ | HCO₃⁻
5A.1 | HCO₃⁻ | CO₃²⁻
5A.1 | NH₄⁺ | NH₃
5A.1 | H₃O⁺ | H₂O
5A.1 | H₂O | OH⁻
5A.1 | CH₃COOH | CH₃COO⁻
5A.1 | HF | F⁻
5A.1 | HCN | CN⁻
`

/** drawing or description | which one */
export const DEVICES = `
4D.4 | @convex-lens | Convex lens
4D.4 | @concave-lens | Concave lens
4D.4 | @concave-mirror | Concave mirror
4D.4 | @convex-mirror | Convex mirror
4D.4 | Corrects nearsightedness (myopia) | Concave lens
4D.4 | Corrects farsightedness (hyperopia) | Convex lens
4D.4 | A magnifying glass | Convex lens
4D.4 | The lens inside your eye | Convex lens
4D.4 | A passenger-side car mirror | Convex mirror
4D.4 | A store security mirror | Convex mirror
4D.4 | A magnifying makeup mirror | Concave mirror
4D.4 | A bathroom mirror | Flat (plane) mirror
4D.4 | Its image is always as tall as you | Flat (plane) mirror
`

/** the quantity | its sign or value */
export const OPTICS_SIGNS = `
4D.4 | f of a convex lens | Positive
4D.4 | f of a concave mirror | Positive
4D.4 | f of a concave lens | Negative
4D.4 | f of a convex mirror | Negative
4D.4 | i of a real image | Positive
4D.4 | i of a virtual image | Negative
4D.4 | m of an upright image | Positive
4D.4 | m of an inverted image | Negative
4D.4 | Lens power of nearsighted glasses | Negative
4D.4 | Lens power of reading glasses | Positive
4D.4 | m of a real image from one lens | Negative
4D.4 | m of a virtual image from one lens | Positive
`

/** drawing | molecule of metabolism */
export const METABOLITES = `
1D.3 | ~CC(=O)C(=O)[O-] | Pyruvate
1D.3 | ~CC(O)C(=O)[O-] | Lactate
1D.3 | ~O=C([H])C(O)C[OPO₃²⁻] | Glyceraldehyde 3-phosphate
1D.3 | ~OCC(=O)C[OPO₃²⁻] | Dihydroxyacetone phosphate (DHAP)
1D.3 | ~C=C([OPO₃²⁻])C(=O)[O-] | PEP
1D.5 | ~CC(=O)[SCoA] | Acetyl-CoA
1D.5 | ~C(C(=O)[O-])(CC(=O)[O-])(O)CC(=O)[O-] | Citrate
1D.5 | ~[O-]C(=O)CC(C(=O)[O-])C(O)C(=O)[O-] | Isocitrate
1D.5 | ~[O-]C(=O)CCC(=O)C(=O)[O-] | α-Ketoglutarate
1D.5 | ~[O-]C(=O)CCC(=O)[SCoA] | Succinyl-CoA
1D.5 | ~[O-]C(=O)CCC(=O)[O-] | Succinate
1D.5 | ~[O-]C(=O)C=CC(=O)[O-] | Fumarate
1D.5 | ~[O-]C(=O)CC(O)C(=O)[O-] | Malate
1D.5 | ~[O-]C(=O)CC(=O)C(=O)[O-] | Oxaloacetate
1D.6 | ~[O-]C(=O)CC(=O)[SCoA] | Malonyl-CoA
1D.6 | ~CC(=O)CC(=O)[O-] | Acetoacetate
1D.6 | ~CC(O)CC(=O)[O-] | 3-Hydroxybutyrate
1D.6 | ~OCC(O)CO | Glycerol
1D.6 | ~NC(=O)N | Urea
`

/** start | product | enzyme, in the order of glycolysis and the citric acid cycle */
export const PATHWAY = `
1D.3 | Glucose | Glucose 6-phosphate | Hexokinase (glucokinase in liver)
1D.3 | Glucose 6-phosphate | Fructose 6-phosphate | Phosphoglucose isomerase
1D.3 | Fructose 6-phosphate | Fructose 1,6-bisphosphate | Phosphofructokinase-1 (PFK-1)
1D.3 | Fructose 1,6-bisphosphate | DHAP and glyceraldehyde 3-phosphate | Aldolase
1D.3 | Glyceraldehyde 3-phosphate | 1,3-Bisphosphoglycerate | Glyceraldehyde 3-phosphate dehydrogenase
1D.3 | 1,3-Bisphosphoglycerate | 3-Phosphoglycerate | Phosphoglycerate kinase
1D.3 | 3-Phosphoglycerate | 2-Phosphoglycerate | Phosphoglycerate mutase
1D.3 | 2-Phosphoglycerate | PEP | Enolase
1D.3 | PEP | Pyruvate | Pyruvate kinase
1D.5 | Pyruvate | Acetyl-CoA | Pyruvate dehydrogenase complex
1D.5 | Acetyl-CoA + oxaloacetate | Citrate | Citrate synthase
1D.5 | Citrate | Isocitrate | Aconitase
1D.5 | Isocitrate | α-Ketoglutarate | Isocitrate dehydrogenase
1D.5 | α-Ketoglutarate | Succinyl-CoA | α-Ketoglutarate dehydrogenase
1D.5 | Succinyl-CoA | Succinate | Succinyl-CoA synthetase
1D.5 | Succinate | Fumarate | Succinate dehydrogenase (complex II)
1D.5 | Fumarate | Malate | Fumarase
1D.5 | Malate | Oxaloacetate | Malate dehydrogenase
`

/** start | product | enzyme, outside those two pathways */
export const SIDE_STEPS = `
1D.3 | DHAP | Glyceraldehyde 3-phosphate | Triose phosphate isomerase
1D.3 | Pyruvate | Lactate | Lactate dehydrogenase
1D.3 | Pyruvate | Oxaloacetate | Pyruvate carboxylase
1D.3 | Oxaloacetate | PEP | PEP carboxykinase (PEPCK)
1D.3 | Fructose 1,6-bisphosphate | Fructose 6-phosphate | Fructose 1,6-bisphosphatase
1D.3 | Glucose 6-phosphate | Glucose | Glucose 6-phosphatase
1D.3 | Glucose 6-phosphate | 6-Phosphogluconolactone + NADPH | Glucose 6-phosphate dehydrogenase (G6PD)
1D.4 | Glycogen | Glucose 1-phosphate | Glycogen phosphorylase
1D.4 | UDP-glucose | A longer glycogen chain | Glycogen synthase
1D.6 | Acetyl-CoA | Malonyl-CoA | Acetyl-CoA carboxylase
1D.6 | Malonyl-CoA | Palmitate | Fatty acid synthase
1D.6 | HMG-CoA | Mevalonate | HMG-CoA reductase
`

/** pathway | rate-limiting enzyme */
export const RATE_LIMITING = `
1D.4 | Glycolysis | PFK-1
1D.4 | Gluconeogenesis | Fructose 1,6-bisphosphatase
1D.4 | Making glycogen | Glycogen synthase
1D.4 | Breaking glycogen | Glycogen phosphorylase
1D.5 | Citric acid cycle | Isocitrate dehydrogenase
1D.3 | Pentose phosphate pathway | G6PD
1D.6 | Making fatty acids | Acetyl-CoA carboxylase
1D.6 | Burning fatty acids | Carnitine acyltransferase I
1D.6 | Making cholesterol | HMG-CoA reductase
1D.6 | Making ketone bodies | HMG-CoA synthase
1D.6 | Urea cycle | Carbamoyl phosphate synthetase I
`

/** enzyme and signal | effect */
export const SWITCHES = `
1D.4 | AMP on PFK-1 | Turns it on
1D.4 | Fructose 2,6-bisphosphate on PFK-1 | Turns it on
1D.4 | ATP on PFK-1 | Turns it off
1D.4 | Citrate on PFK-1 | Turns it off
1D.4 | AMP on fructose 1,6-bisphosphatase | Turns it off
1D.4 | Fructose 2,6-bisphosphate on fructose 1,6-bisphosphatase | Turns it off
1D.4 | Glucose 6-phosphate on muscle hexokinase | Turns it off
1D.4 | Fructose 1,6-bisphosphate on pyruvate kinase | Turns it on
1D.4 | ATP on pyruvate kinase | Turns it off
1D.4 | Alanine on pyruvate kinase | Turns it off
1D.4 | Acetyl-CoA on pyruvate carboxylase | Turns it on
1D.4 | Glucagon on glycogen phosphorylase | Turns it on
1D.4 | Insulin on glycogen synthase | Turns it on
1D.4 | Glucagon on glycogen synthase | Turns it off
1D.5 | Acetyl-CoA on pyruvate dehydrogenase | Turns it off
1D.5 | NADH on pyruvate dehydrogenase | Turns it off
1D.5 | Ca²⁺ on pyruvate dehydrogenase in muscle | Turns it on
1D.5 | ADP on isocitrate dehydrogenase | Turns it on
1D.5 | NADH on isocitrate dehydrogenase | Turns it off
1D.6 | Citrate on acetyl-CoA carboxylase | Turns it on
1D.6 | Palmitoyl-CoA on acetyl-CoA carboxylase | Turns it off
1D.6 | Malonyl-CoA on carnitine acyltransferase I | Turns it off
1D.6 | Epinephrine on hormone-sensitive lipase | Turns it on
1D.6 | Insulin on hormone-sensitive lipase | Turns it off
1D.3 | NADPH on G6PD | Turns it off
`

/** process | place in the cell */
export const PLACES = `
1D.3 | Glycolysis | Cytosol
1D.3 | Pentose phosphate pathway | Cytosol
1D.3 | Lactic acid fermentation | Cytosol
1D.4 | Making glycogen | Cytosol
1D.6 | Making fatty acids | Cytosol
1D.5 | Pyruvate to acetyl-CoA | Mitochondrial matrix
1D.5 | Citric acid cycle, all but one step | Mitochondrial matrix
1D.6 | β-Oxidation of fatty acids | Mitochondrial matrix
1D.6 | Making ketone bodies | Mitochondrial matrix
1D.7 | Electron transport chain | Inner mitochondrial membrane
1D.7 | ATP synthase | Inner mitochondrial membrane
1D.5 | Succinate dehydrogenase | Inner mitochondrial membrane
1D.7 | Where pumped H⁺ piles up | Intermembrane space
1D.3 | Glucose 6-phosphatase | Endoplasmic reticulum
1D.6 | Urea cycle | Half in the matrix, half in the cytosol
`

/** poison or drug | what it does */
export const BLOCKERS = `
1D.7 | Rotenone | Blocks complex I
1D.7 | Antimycin A | Blocks complex III
1D.7 | Cyanide | Blocks complex IV
1D.7 | Carbon monoxide on the electron transport chain | Blocks complex IV
1D.7 | Oligomycin | Plugs the H⁺ channel of ATP synthase
1D.7 | DNP | Lets H⁺ leak back, so energy turns into heat
1D.7 | Thermogenin in brown fat | Lets H⁺ leak back, so energy turns into heat
1D.5 | Malonate | Competes with succinate at complex II
1D.3 | Fluoride | Blocks enolase, so PEP is not made
1D.6 | Statins | Block HMG-CoA reductase, so less cholesterol is made
`

/** fuel | can your body make glucose from it? */
export const TO_GLUCOSE = `
1D.3 | Lactate | Yes
1D.3 | Pyruvate | Yes
1D.3 | Glycerol | Yes
1D.3 | Oxaloacetate | Yes
1D.6 | Alanine | Yes
1D.6 | Glutamine | Yes
1D.6 | Propionyl-CoA from odd-chain fat | Yes
1D.3 | Acetyl-CoA | No
1D.6 | Palmitate (16 carbons) | No
1D.6 | Leucine | No
1D.6 | Lysine | No
1D.6 | Acetoacetate | No
`

/** hormone | made in | chemical type | main job */
export const HORMONES = `
3A.6 | ADH (vasopressin) | Hypothalamus | Peptide or protein | Puts water back into the blood in the collecting duct
3A.6 | Oxytocin | Hypothalamus | Peptide or protein | Squeezes the uterus and lets milk out
3A.6 | CRH | Hypothalamus | Peptide or protein | Makes the pituitary release ACTH
3A.6 | TRH | Hypothalamus | Peptide or protein | Makes the pituitary release TSH
3A.6 | GnRH | Hypothalamus | Peptide or protein | Makes the pituitary release FSH and LH
3A.6 | ACTH | Anterior pituitary | Peptide or protein | Makes the adrenal cortex release cortisol
3A.6 | TSH | Anterior pituitary | Peptide or protein | Makes the thyroid release T₃ and T₄
3A.6 | FSH | Anterior pituitary | Peptide or protein | Grows follicles, or acts on Sertoli cells
3A.6 | LH | Anterior pituitary | Peptide or protein | Triggers ovulation, or testosterone release
3A.6 | Prolactin | Anterior pituitary | Peptide or protein | Makes milk
3A.6 | Growth hormone | Anterior pituitary | Peptide or protein | Makes a child’s long bones grow, partly through IGF-1
3A.6 | T₃ and T₄ | Thyroid | Amino acid derivative | Set the metabolic rate
3A.6 | Calcitonin | Thyroid | Peptide or protein | Lowers blood Ca²⁺
3A.6 | PTH | Parathyroid glands | Peptide or protein | Frees Ca²⁺ from bone and dumps phosphate in urine
3A.6 | Cortisol | Adrenal cortex | Steroid | Long stress: more glucose, less inflammation
3A.6 | Aldosterone | Adrenal cortex | Steroid | Saves Na⁺ and dumps K⁺ in the kidney
3A.6 | Epinephrine | Adrenal medulla | Amino acid derivative | Fight or flight: fast heart, open airways
3A.6 | Insulin | β cells of the pancreas | Peptide or protein | Moves glucose into muscle and fat
3A.6 | Glucagon | α cells of the pancreas | Peptide or protein | First answer to low blood glucose: the liver releases it
3A.6 | Testosterone | Testes | Steroid | Drives male traits such as a deep voice and beard
3A.6 | Estradiol | Ovaries | Steroid | Rebuilds the uterine lining after a period
3A.6 | Progesterone | Ovaries | Steroid | Keeps the uterine lining ready after ovulation
3A.6 | Melatonin | Pineal gland | Amino acid derivative | Sets the sleep rhythm
3A.6 | Erythropoietin | Kidneys | Peptide or protein | Makes more red blood cells
3A.6 | ANP | Heart | Peptide or protein | Dumps Na⁺ to lower blood pressure
1D.8 | Leptin | Fat cells | Peptide or protein | Says enough fat is stored
1D.8 | Ghrelin | Stomach | Peptide or protein | Makes you hungry
`

/** what happens | hormone that rises */
export const TRIGGERS = `
3A.6 | Blood glucose rises after a meal | Insulin
3A.6 | α cells sense low blood glucose | Glucagon
3A.6 | Blood Ca²⁺ falls | PTH
3A.6 | Blood Ca²⁺ rises | Calcitonin
3A.6 | Blood gets too concentrated | ADH
3A.6 | Blood K⁺ rises | Aldosterone
3A.6 | Extra blood stretches the atria | ANP
3A.6 | The kidney gets too little oxygen | Erythropoietin
3A.6 | A baby’s head presses on the cervix | Oxytocin
3A.6 | It gets dark | Melatonin
3A.6 | Nerves fire on the adrenal medulla | Epinephrine
3A.7 | ACTH reaches the adrenal cortex (biggest rise) | Cortisol
3A.7 | TSH reaches the thyroid | T₃ and T₄
3A.7 | Estrogen peaks in mid-cycle | LH
1D.8 | The stomach is empty | Ghrelin
1D.8 | Fat stores grow | Leptin
`

/** drawing | hormone */
export const HORMONE_DRAWINGS = `
3A.5 | ~O=C1CCC2(C)C(=C1)CCC1C2CCC2(C)C1CCC2O | Testosterone
3A.5 | ~OC1=CC2=C(C=C1)C1C(CC2)C2CCC(O)C2(C)CC1 | Estradiol
3A.5 | ~O=C1CCC2(C)C(=C1)CCC1C2CCC2(C)C1CCC2C(=O)C | Progesterone
3A.5 | ~O=C1CCC2(C)C(=C1)CCC1C2C(O)CC2(C)C1CCC2(O)C(=O)CO | Cortisol
3A.7 | ~OC1=CC=C(C=C1O)C(O)CNC | Epinephrine
3A.7 | ~OC1=CC=C(C=C1O)C(O)CN | Norepinephrine
3A.7 | ~OC1=CC=C(C=C1O)CCN | Dopamine
3A.7 | ~OC1=C(I)C=C(C=C1I)OC1=C(I)C=C(C=C1I)CC(N)C(=O)O | T₄ (thyroxine)
3A.7 | ~OC1=CC=C(C=C1I)OC1=C(I)C=C(C=C1I)CC(N)C(=O)O | T₃
3A.7 | ~COC1=CC2=C(C=C1)NC=C2CCNC(=O)C | Melatonin
`

/** condition | what is wrong */
export const ENDOCRINE_DISEASE = `
3A.7 | Type 1 diabetes | β cells are destroyed, no insulin
3A.7 | Type 2 diabetes | Cells answer insulin weakly
3A.7 | Diabetes insipidus | Too little ADH, or kidneys ignore it
3A.7 | SIADH | Too much ADH dilutes the blood
3A.7 | Cushing syndrome | Too much cortisol
3A.7 | Addison disease | Too little cortisol and aldosterone
3A.7 | Conn syndrome | Too much aldosterone
3A.7 | Goiter from too little iodine | Low T₃ and T₄, high TSH
3A.7 | Graves disease | Antibodies switch on the TSH receptor
3A.7 | Gigantism | Too much growth hormone in a child
3A.7 | Acromegaly | Too much growth hormone in an adult
3A.7 | Pheochromocytoma | An adrenal medulla tumor pours out epinephrine and norepinephrine
`
