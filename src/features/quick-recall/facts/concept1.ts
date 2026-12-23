/** Foundational concept 1. The format is explained in ../facts.ts. */
export const CONCEPT_1 = `
## 1A.1
@ One-letter codes
Alanine | A
Arginine | R
Asparagine | N
Aspartate | D
Cysteine | C
Glutamine | Q
Glutamate | E
Glycine | G
Histidine | H
Isoleucine | I
Leucine | L
Lysine | K
Methionine | M
Phenylalanine | F
Proline | P
Serine | S
Threonine | T
Tryptophan | W
Tyrosine | Y
Valine | V
@> Which kind of side chain?
Aspartate | Acidic, negative at pH 7
Glutamate | Acidic, negative at pH 7
Lysine | Basic
Arginine | Basic
Histidine | Basic
Serine | Polar, no charge
Threonine | Polar, no charge
Asparagine | Polar, no charge
Glutamine | Polar, no charge
Phenylalanine | Aromatic
Tryptophan | Aromatic
Tyrosine | Aromatic
Valine | Nonpolar, no ring
Leucine | Nonpolar, no ring
Isoleucine | Nonpolar, no ring
Alanine | Nonpolar, no ring
@ The odd ones out
Glycine | Not chiral, side chain is just H
Proline | Side chain loops back to the N, breaks helices
Cysteine | Makes disulfide bonds, R configuration
Histidine | Side chain pKa near 6, works around body pH
Methionine | First amino acid of a new chain
Tryptophan | Largest, with an indole ring
@ pKa and charge
α-COOH | pKa about 2
α-NH₃⁺ | pKa about 9 to 10
Side chain of Asp or Glu | pKa about 4
Side chain of Lys | pKa about 10.5
Side chain of Arg | pKa about 12.5
Side chain of His | pKa about 6
@> Net charge
pH far below pI | Positive
pH far above pI | Negative
pH = pI | Zero
Neutral amino acid at pH 1 | Positive
Neutral amino acid at pH 12 | Negative
## 1A.2
@ Four levels
Primary | Order of the amino acids
Secondary | α helix and β sheet
Tertiary | 3D fold of one chain
Quaternary | Several chains together
@ Where do they cut?
Trypsin | After Lys and Arg
Chymotrypsin | After Phe, Trp and Tyr
Cyanogen bromide | After Met
Hot 6 M HCl | At every peptide bond
@ Lab methods
SDS-PAGE | Sorts by mass only
Native gel | Sorts folded proteins by size, shape and charge
Isoelectric focusing | Stops where charge is zero
Edman degradation | Reads the sequence from the N-terminus
Western blot | Finds one protein with an antibody
Bradford assay | Measures how much protein, by a blue color
@ Fold words
α helix | Coil with H bonds 4 residues apart
β sheet | Strands side by side, parallel or not
Domain | Part that folds and works on its own
Chaperone | Helps others fold
Prosthetic group | Tightly bound helper, like heme
Conjugated protein | Protein with a non-protein part
## 1A.3
@ Immune words
Antigen | What the antibody binds
Epitope | The exact spot that is bound
Paratope | Binding site on the antibody
Affinity | Strength of a single site
Avidity | Strength of all sites together
Opsonization | Tagging for phagocytes
@ Motors and rails
Myosin | Actin
Kinesin | Microtubule, toward the plus end
Dynein | Microtubule, toward the minus end
@ Structural proteins
Collagen | Triple helix in connective tissue
Elastin | Stretches and springs back
Keratin | Hair, nails, skin
Actin | Thin filaments
Tubulin | Microtubules
@ Binding helpers
Ligand | Whatever is bound
Competitive ligand | Fights for the same site
Cadherin | Glues cell to cell, needs Ca²⁺
Integrin | Links the cell to its matrix
Selectin | Holds on to sugars of other cells
## 1A.4
@ Six classes at work
Moves electrons | Oxidoreductase
Moves a functional group | Transferase
Cuts a bond with water | Hydrolase
Cuts a bond without water | Lyase
Turns a molecule into its isomer | Isomerase
Joins two with ATP | Ligase
@ Name to job
Kinase | Adds phosphate from ATP
Phosphatase | Takes phosphate off with water
Phosphorylase | Splits a bond with inorganic phosphate
Dehydrogenase | Takes electrons, often to NAD⁺
Carboxylase | Adds CO₂, uses biotin
Mutase | Moves a group within the molecule
Synthase | Builds without needing ATP
@ Fit and helpers
Lock and key | Active site is already the right shape
Induced fit | Active site closes around the substrate
Cofactor | Metal ion such as Mg²⁺ or Zn²⁺
Coenzyme | Small organic helper
Active site | Where the substrate is changed
Active site’s best fit | The transition state
@ B vitamins
B1, thiamine | TPP
B2, riboflavin | FAD
B3, niacin | NAD⁺
B5, pantothenic acid | Coenzyme A
B6, pyridoxine | PLP, moves amino groups
B7, biotin | Carries CO₂
B9, folate | Carries one-carbon units
## 1A.5
@ Curves
Michaelis-Menten | v = Vmax[S] ÷ (Km + [S])
Lineweaver-Burk y-intercept | 1/Vmax
Lineweaver-Burk x-intercept | −1/Km
Lineweaver-Burk slope | Km/Vmax
[S] = Km | v = half of Vmax
Sigmoid curve | Cooperative enzyme
@ Where does it bind?
Competitive inhibitor | Active site
Noncompetitive inhibitor | Another site, enzyme with or without substrate equally
Uncompetitive inhibitor | Only the enzyme-substrate complex
Irreversible inhibitor | Covalently, for good
@ Switches
Allosteric activator | Shifts to the R state
Allosteric inhibitor | Shifts to the T state
Feedback inhibition | End product slows an early step
Zymogen | Inactive until cut
Phosphorylation | Reversible covalent switch
Isozyme | Other form, same reaction
@ Inactive form of
Trypsin | Trypsinogen
Pepsin | Pepsinogen
Thrombin | Prothrombin
Fibrin | Fibrinogen
Chymotrypsin | Chymotrypsinogen
## 1B.1
@ DNA basics
Two rings | Purine
One ring | Pyrimidine
Reads 5′ to 3′ next to 3′ to 5′ | Antiparallel strands
A = T and G = C | Chargaff’s rule
Backbone | Sugar and phosphate
Center | Base pairs stacked
@ Three helices
B-DNA | Right-handed, the usual form
A-DNA | Right-handed, short and wide, dry
Z-DNA | Left-handed, zigzag
@ Melt and rejoin
Denaturation | Strands separate
Annealing | Strands find each other
Tm | Half of the DNA is single-stranded
260 nm | Absorbance rises as DNA melts
Hybridization | Strands from different sources pair
@> Melting temperature
More G–C | Higher
More salt | Higher
More A–T | Lower
Very high pH | Lower
Shorter strands | Lower
## 1B.2
@ Fork crew
Helicase | Unzips the helix
Topoisomerase | Relieves twisting ahead of the fork
Single-strand binding protein | Keeps strands apart
Primase | Lays down an RNA primer
DNA polymerase III | Main builder in bacteria
DNA polymerase I | Swaps primers for DNA in bacteria
Ligase | Seals the last gap
Telomerase | Lengthens chromosome ends
@ Replication words
Semiconservative | One old and one new strand
Leading strand | Made in one piece
Lagging strand | Made in pieces, away from the fork
Okazaki fragment | One of those pieces
Origin of replication | Where copying begins
Replisome | The whole copying machine
@ Direction
New DNA grows | 5′ to 3′
Template is read | 3′ to 5′
Bacterial chromosome | One origin on a circle
Human chromosome | Many origins on a line
## 1B.3
@ Which repair?
Wrong base left after copying | Mismatch repair
Thymine dimer from UV | Nucleotide excision repair
Uracil from deaminated cytosine | Base excision repair
Both strands broken, sister copy used | Homologous recombination
Both strands broken, ends glued | Nonhomologous end joining
Wrong base caught while copying | Proofreading by the polymerase
@ Repair words
Glycosylase | Cuts off just the damaged base
AP site | Spot without a base
MSH2 and MLH1 | Mismatch repair genes
BRCA1 and BRCA2 | Help fix double-strand breaks
Xeroderma pigmentosum | Can’t cut out UV damage
Methylated strand in bacteria | Marks the old, correct strand
## 1B.4
@ Codons
AUG | Start, methionine
UAA, UAG, UGA | Stop
Number of codons | 64
Codons for amino acids | 61
Bases in one codon | 3
@ Mutations
Silent | Same amino acid
Missense | Another amino acid
Nonsense | New stop codon
Frameshift | One or two bases added or lost
Conservative | New amino acid is chemically similar
Transition | Purine for purine, or pyrimidine for pyrimidine
Transversion | Purine for pyrimidine, or the reverse
@ Code words
Degenerate | Several codons for one amino acid
Unambiguous | Each codon means only one thing
Wobble | Loose pairing at the third base
Anticodon | Three bases on the tRNA
Central dogma | DNA to RNA to protein
Reading frame | How the letters are grouped in threes
## 1B.5
@ RNA types
mRNA | Carries the message
tRNA | Brings amino acids
rRNA | Builds and runs the ribosome
snRNA | Splices, as part of snRNPs
miRNA | Silences messages
hnRNA | Raw transcript before processing
@ RNA polymerases
RNA polymerase I | Most rRNA
RNA polymerase II | mRNA
RNA polymerase III | tRNA and 5S rRNA
Sigma factor | Finds the promoter in bacteria
@ Finish the message
5′ cap | Protects the front, ribosome lands there
Poly-A tail | Protects the back end
Splicing | Introns out, exons joined
Alternative splicing | Several proteins from one gene
Exon | Stays in the mRNA
Intron | Cut out
@ On the gene
Promoter | Whole region where the polymerase settles
TATA box | About 25 bases before the start
+1 | First base transcribed
Template strand | Read by the polymerase
Coding strand | Same as the RNA, but T for U
## 1B.6
@ Ribosome sites
A site | New tRNA arrives
P site | Holds the growing chain
E site | Empty tRNA leaves
@ Ribosome sizes
Bacterial ribosome | 70S
Bacterial subunits | 50S and 30S
Human ribosome in the cytosol | 80S
Human subunits | 60S and 40S
@ Translation crew
Aminoacyl-tRNA synthetase | Loads the right amino acid on tRNA
Peptidyl transferase | Makes the peptide bond (an rRNA)
Release factor | Reads the stop codon
Signal sequence | Sends the ribosome to the ER
GTP | Powers most steps
Shine-Dalgarno sequence | Landing spot in bacterial mRNA
@ After translation
Phosphorylation | Adds phosphate
Glycosylation | Adds sugars
Ubiquitination | Marks for the proteasome
Prenylation | Adds a lipid anchor
Proteolytic cleavage | Cuts it to the active form
Carboxylation | Adds COOH, helps bind Ca²⁺
## 1B.7
@ Packing
Histone | Positive spool protein
Nucleosome | DNA around eight histones
H1 | Linker histone
Euchromatin | Loose and active
Heterochromatin | Tight and silent
@ Parts of a chromosome
Telomere | Repeats at the ends (TTAGGG)
Centromere | Waist where sister chromatids join
Kinetochore | Protein where the spindle attaches
Origin | Where replication starts
@ DNA by copies
Single-copy DNA | Most genes
Satellite DNA | Short repeats in a row
Transposon | Can jump
Gene for rRNA | Many copies in the nucleolus
Barr body | Silenced X
## 1B.8
@ Parts of the lac operon
lacZ | β-Galactosidase, splits lactose
lacY | Permease, lets lactose in
lacI | Repressor gene
Operator | Repressor binds here
Promoter | RNA polymerase binds here
CAP | Activator that works with cAMP
@ lac operon, how busy?
Lactose yes, glucose no | High
Lactose yes, glucose yes | Low
Lactose no, glucose yes | Off, and CAP is not bound
Lactose no, glucose no | Off, though CAP is bound
@ Operon words
Inducible | Usually off, switched on (lac)
Repressible | Usually on, switched off (trp)
Inducer | Takes the repressor off
Corepressor | Helps the repressor bind
Negative control | A bound protein blocks
Positive control | A bound protein helps
## 1B.9
@ Gene switches
Enhancer | DNA far away that boosts transcription
Silencer | DNA that lowers transcription
Transcription factor | Protein that binds control DNA
Gene amplification | More copies of the gene
@> More or less transcription?
Histone acetylation | More
DNA methylation of a promoter | Less
Histone deacetylation | Less
Enhancer with activator bound | More
@ Epigenetic tools
HAT | Adds acetyl groups to histones
HDAC | Removes acetyl groups
DNA methyltransferase | Adds CH₃ to cytosine
RISC with siRNA | Cuts a matching mRNA
Dicer | Chops double-stranded RNA
@> Oncogene or tumor suppressor?
RAS | Oncogene (when mutated)
MYC | Oncogene (when mutated)
HER2 | Oncogene (when mutated)
p53 | Tumor suppressor
Rb | Tumor suppressor
BRCA1 | Tumor suppressor
## 1B.10
@ Blots
Southern | DNA
Northern | RNA
Western | Protein
@ PCR step
About 95 °C | Strands separate
About 55 °C | Primers bind
About 72 °C | Taq builds new DNA
@ DNA tools
Restriction enzyme | Cuts at a palindrome
Ligase | Joins cut ends
Vector | Carries the gene in, like a plasmid
Reverse transcriptase | Makes cDNA from mRNA
Taq polymerase | Survives heat
CRISPR-Cas9 | Cuts where a guide RNA leads
Dideoxynucleotide | Stops the chain in Sanger sequencing
@ Library and gene words
Genomic library | All DNA, introns too
cDNA library | Only expressed genes, no introns
RT-PCR | Starts from RNA
qPCR | Counts copies as they are made
FISH | Glowing probe on a chromosome
Knockout mouse | Lacks one gene on purpose
Transgenic mouse | Has an added gene
## 1C.1
@ Who showed what?
Griffith | Dead smooth bacteria transform living rough ones
Avery, MacLeod and McCarty | The transforming stuff is DNA
Hershey and Chase | Phage injects DNA, not protein
Meselson and Stahl | Replication is semiconservative
Watson and Crick | Double helix model
Franklin | X-ray picture of the helix
@ Labels
³²P | Marks DNA
³⁵S | Marks protein
¹⁵N | Makes DNA heavier
## 1C.2
@ Gene words
Genotype | The alleles you have
Phenotype | What shows
Homozygous | Two same alleles
Heterozygous | Two different alleles
Hemizygous | Only one copy, like X genes in males
Allele | Version of a gene
Locus | Place on the chromosome
Wild type | Most common form in nature
@ More patterns
Codominance | Both show fully, like blood type AB
Incomplete dominance | A blend in between
Penetrance | Share of carriers who show it at all
Expressivity | How strongly it shows
Pleiotropy | One gene, many traits
Epistasis | One gene hides another
Polygenic | Many genes, one trait
@ Ratios
Aa × Aa, phenotypes | 3 : 1
Aa × Aa, genotypes | 1 : 2 : 1
AaBb × AaBb, unlinked | 9 : 3 : 3 : 1
Aa × aa | 1 : 1
AaBb × aabb, unlinked | 1 : 1 : 1 : 1
@ Pedigree clue
Skips generations, both sexes alike | Autosomal recessive
In every generation, both sexes alike | Autosomal dominant
Mostly males, never father to son | X-linked recessive
From mother to all her children only | Mitochondrial
## 1C.3
@ Which stage?
Crossing over | Prophase I
Homologous pairs line up | Metaphase I
Homologous pairs separate | Anaphase I
Sister chromatids separate | Anaphase II
@> Mitosis or meiosis?
2 identical cells | Mitosis
4 different cells | Meiosis
Pairing of homologues | Meiosis
Body growth and repair | Mitosis
Makes gametes | Meiosis
@ Chromosome accidents
Deletion | A piece is lost
Duplication | A piece is there twice
Inversion | A piece is turned around
Translocation | A piece moves to another chromosome
Nondisjunction | Chromosomes fail to separate
Aneuploidy | Wrong number of chromosomes
@ Chromosome counts
Trisomy 21 | Down syndrome
45, X | Turner syndrome
47, XXY | Klinefelter syndrome
Human gamete | 23 chromosomes
Human body cell | 46 chromosomes
## 1C.4
@ Crosses and maps
Testcross | Unknown × homozygous recessive
Backcross | Offspring × parent
1 centimorgan | 1% recombination
Linked genes | Recombine less than 50% of the time
Unlinked genes | Recombine 50% of the time
@ Hardy-Weinberg letters
p | Frequency of the dominant allele
q | Frequency of the recessive allele
p² | Homozygous dominant
2pq | Heterozygous
q² | Homozygous recessive
p + q | 1
@> Does it break Hardy-Weinberg?
Large population | No, it is required
Random mating | No, it is required
Mutation | Yes
Migration | Yes
Natural selection | Yes
## 1C.5
@ Shapes of selection
Stabilizing | Middle wins
Directional | One extreme wins
Disruptive | Both extremes win
@ Evolution words
Fitness | Fertile offspring you leave behind
Genetic drift | Chance changes in a small group
Founder effect | A few start a new population
Bottleneck | Disaster leaves only a few
Gene flow | Alleles move between populations
Inclusive fitness | Your offspring plus help to relatives
@ How species relate
Divergent evolution | Same ancestor, now different
Convergent evolution | Different ancestors, similar answer
Parallel evolution | Related species change in similar ways
Coevolution | Two species shape each other
@ Barriers
Prezygotic | No fertilization happens
Postzygotic | Hybrid is weak or sterile
Allopatric speciation | Split by geography
Sympatric speciation | Split in the same place
@ Close to each other
Mutualism | Both gain
Commensalism | One gains, the other doesn’t care
Parasitism | One gains, the other is harmed
## 1D.1
@ Energy words
Exergonic | Releases free energy
Endergonic | Needs free energy
Coupling | A downhill reaction pays for an uphill one
Catabolism | Breaks down, releases energy
Anabolism | Builds up, costs energy
@ Carriers
NADH | Electrons for the transport chain, 2.5 ATP
FADH₂ | Electrons for the transport chain, 1.5 ATP
NADPH | Electrons for building and for glutathione
ATP | Phosphate groups
Coenzyme A | Acyl groups
@ ATP facts
ATP to ADP | About −30 kJ/mol
ATP is unstable because | Negative phosphates repel
Transfer of phosphate to a protein | Phosphorylation
Phosphate moved directly from substrate to ADP | Substrate-level phosphorylation
ATP made with the proton gradient | Oxidative phosphorylation
## 1D.2
@ Sugar transporters
GLUT2 | Liver and pancreas, low affinity
GLUT4 | Muscle and fat, needs insulin
SGLT | Gut and kidney, pulls glucose in with Na⁺
GLUT1 | Red blood cells and most tissues, always on
@ Split the sugar
Lactase | Lactose
Sucrase | Sucrose
Maltase | Maltose
Amylase | Starch
@ Glycogen
Glycogenesis | Builds glycogen
Glycogenolysis | Breaks glycogen
Glycogen synthase | Adds glucose with α-1,4 links
Glycogen phosphorylase | Cuts α-1,4 links with phosphate
Branching enzyme | Makes α-1,6 branches
Glucose 6-phosphatase | Frees glucose, in liver but not muscle
## 1D.3
@ Glycolysis enzymes
Hexokinase | Glucose to glucose 6-phosphate in most tissues
Glucokinase | The same step in liver, high Km
PFK-1 | Rate-limiting step of glycolysis
Aldolase | Cuts six carbons into two threes
GAPDH | Makes the NADH
Pyruvate kinase | Last step, makes ATP and pyruvate
Lactate dehydrogenase | Renews NAD⁺ without oxygen
@> Net yield per glucose in glycolysis
ATP | 2
NADH | 2
Pyruvate | 2
CO₂ | 0
O₂ used | 0
@ Gluconeogenesis swaps
Pyruvate carboxylase | Pyruvate to oxaloacetate
PEPCK | Oxaloacetate to PEP
Fructose 1,6-bisphosphatase | Undoes PFK-1
Glucose 6-phosphatase | Undoes hexokinase
@ Where does it happen?
Glycolysis | Cytosol of all cells
Gluconeogenesis | Mostly liver
Pentose phosphate pathway makes | NADPH and ribose 5-phosphate
Rate-limiting enzyme of the pentose pathway | G6PD
Yeast without oxygen | Ethanol and CO₂
Muscle without enough oxygen | Lactate
## 1D.4
@ Rate-limiting enzyme of
Glycolysis | PFK-1
Gluconeogenesis | Fructose 1,6-bisphosphatase
Glycogen making | Glycogen synthase
Glycogen breakdown | Glycogen phosphorylase
Citric acid cycle | Isocitrate dehydrogenase
Pentose phosphate pathway | G6PD
Fatty acid making | Acetyl-CoA carboxylase
Fatty acid oxidation | Carnitine acyltransferase I
@> Effect on PFK-1
AMP | Speeds it up
Fructose 2,6-bisphosphate | Speeds it up
ATP | Slows it down
Citrate | Slows it down
@> Insulin or glucagon?
Stores glycogen | Insulin
Makes fat | Insulin
Moves GLUT4 to the surface | Insulin
Breaks liver glycogen | Glucagon
Starts gluconeogenesis | Glucagon
## 1D.5
@ Cycle order: what comes next?
Acetyl-CoA + oxaloacetate | Citrate
Citrate | Isocitrate
Isocitrate | α-Ketoglutarate
α-Ketoglutarate | Succinyl-CoA
Succinyl-CoA | Succinate
Succinate | Fumarate
Fumarate | Malate
Malate | Oxaloacetate
@ Made in one turn, per acetyl-CoA
NADH | 3 of them
FADH₂ | 1, from succinate
CO₂ | 2 of them
GTP (or ATP) | 1, from succinyl-CoA
@ Pyruvate to the cycle
Pyruvate dehydrogenase | Pyruvate to acetyl-CoA
Location of the cycle | Mitochondrial matrix
Location of succinate dehydrogenase | Inner membrane
High NADH | Slows the cycle
High ADP or Ca²⁺ | Speeds the cycle
## 1D.6
@ Fat traffic
Chylomicron | Carries food fat from the gut
VLDL | Carries fat made in the liver
LDL | Brings cholesterol to tissues
HDL | Takes cholesterol back to the liver
Albumin | Carries free fatty acids
@ Fat enzymes
Pancreatic lipase | Digests fat in the gut
Hormone-sensitive lipase | Frees fat from fat cells
Lipoprotein lipase | Unloads fat from blood particles
Carnitine shuttle | Brings fatty acids into the matrix
Acetyl-CoA carboxylase | First committed step of making fatty acids
HMG-CoA reductase | Rate-limiting step of cholesterol
@> Making or breaking fatty acids?
In the cytosol | Making
In the matrix | Breaking
Uses NADPH | Making
Makes NADH and FADH₂ | Breaking
Needs malonyl-CoA | Making
@ One round of β-oxidation gives
Shorter by | 2 carbons
Electron carriers | 1 NADH and 1 FADH₂
Two-carbon product | Acetyl-CoA
Odd-chain leftover | Propionyl-CoA
@ Protein breakdown
Transamination | Moves NH₂ to α-ketoglutarate
Deamination | Frees ammonia
Urea cycle | Turns ammonia into urea in the liver
Glucogenic | Can become glucose
Only ketogenic | Leucine and lysine
Ketone bodies | Made in the liver when carbs run low
## 1D.7
@ Complexes
Complex I | Takes electrons from NADH
Complex II | Takes electrons from succinate, pumps nothing
Complex III | Passes electrons to cytochrome c
Complex IV | Hands electrons to O₂, makes water
ATP synthase | Makes ATP as H⁺ flows back
@ Carriers and poisons
Ubiquinone (CoQ) | Moves electrons inside the membrane
Cytochrome c | Moves electrons in the intermembrane space
Cyanide | Blocks complex IV
Oligomycin | Blocks ATP synthase
Uncoupler (DNP) | Leaks H⁺, makes heat
@ Yields
1 NADH | About 2.5 ATP
1 FADH₂ | About 1.5 ATP
1 glucose | About 30 to 32 ATP
1 GTP | 1 ATP
@ Gradient words
Proton motive force | pH difference plus voltage
Intermembrane space | High H⁺
Matrix | Low H⁺
F₀ | H⁺ channel in the membrane
F₁ | Head that makes ATP
Cytochrome c in the cytosol | Starts apoptosis
## 1D.8
@ Hormones of fuel
Insulin | Stores fuel after a meal
Glucagon | Raises blood sugar between meals
Epinephrine | Fast fuel for fight or flight
Cortisol | Long stress: glucose up, protein down
Thyroid hormones | Turn up the metabolic rate
@ Favorite fuel
Red blood cell | Glucose only
Brain in a long fast | Ketones and glucose
Resting muscle | Fatty acids
Sprinting muscle | Its own glycogen, to lactate
@ Hunger signals
Leptin | From fat cells: enough stored
Ghrelin | From the stomach: hungry
Orexin | From the hypothalamus: eat and stay awake
@ Measuring metabolism
Respiratory quotient of carbs | 1.0
Respiratory quotient of fat | About 0.7
Respiratory quotient | CO₂ made ÷ O₂ used
Basal metabolic rate | Energy used at complete rest
BMI | kg ÷ m²
`
