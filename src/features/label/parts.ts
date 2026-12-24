/**
 * The blank diagrams as plain text, so every label is easy to check:
 *
 *   ## neuron | Neuron and synapse | ⚡ | 3A.2 | mind | 400
 *      id | title | emoji | AAMC subtopic | group | height (the width is always 400)
 *   > What the drawing shows.
 *   ! Name; Name             extra names in the tray that belong nowhere
 *   nucleus | Nucleus | 104,112 | 4,150,l | Holds the DNA | cell nucleus
 *      id | name | the spot it points at | its blank | what it is or does | also right when typed
 *
 * A blank is placed by its left edge (l), right edge (r) or middle (m).
 * "< frontal" at the end of a line: the part lies inside that other part, so the two
 * are never offered as choices together. The drawings themselves are in art/.
 */
export const DIAGRAM_TEXT = `
## neuron | Neuron and synapse | ⚡ | 3A.2 | mind | 420
> A nerve cell, with its end drawn larger below.
! Astrocyte; Sarcolemma
dendrites | Dendrites | 62,62 | 4,24,l | Branches that receive signals from other cells | dendrite
soma | Cell body (soma) | 92,124 | 4,166,l | Makes the proteins and gathers the incoming signals | cell body;soma
nucleus | Nucleus | 112,104 | 150,24,m | Holds the DNA of the cell | cell nucleus
hillock | Axon hillock | 146,126 | 200,60,l | Adds up the signals; the action potential starts here | hillock
axon | Axon | 171,144 | 150,196,m | The long wire that carries the action potential away from the cell body |
myelin | Myelin sheath | 254,150 | 240,100,l | Insulation that makes the signal faster; made by Schwann cells or, in the brain and cord, by oligodendrocytes | myelin
node | Node of Ranvier | 280,150 | 262,196,m | Bare gap full of voltage-gated Na⁺ channels, where the signal is renewed | nodes of ranvier;ranvier node
terminal | Axon terminal | 376,146 | 396,64,r | The end of the axon, where the signal is passed on | synaptic knob;synaptic bouton;terminal;nerve terminal;axon terminals;presynaptic terminal
vesicles | Synaptic vesicles | 180,274 | 4,262,l | Small bags of neurotransmitter; Ca²⁺ makes them fuse with the membrane | vesicles;vesicle;synaptic vesicle
cleft | Synaptic cleft | 262,341 | 396,334,r | The gap the neurotransmitter diffuses across | cleft;synaptic gap
receptors | Receptors | 170,359 | 4,340,l | Bind the neurotransmitter on the next cell | receptor;neurotransmitter receptors;postsynaptic receptors

## brain | Brain from the side | 🧠 | 7A.1 | mind | 370
> The left side of the brain. The front is on the left.
! Hippocampus; Hypothalamus
frontal | Frontal lobe | 96,122 | 4,60,l | Planning, decisions, impulse control and voluntary movement | frontal
motor | Primary motor cortex | 180,80 | 120,20,m | Sends the commands for voluntary movement; the strip just in front of the central sulcus | motor cortex;precentral gyrus;motor strip | < frontal
touch | Somatosensory cortex | 210,84 | 262,20,m | Receives touch, pressure, temperature and pain; the strip just behind the central sulcus | primary somatosensory cortex;sensory cortex;postcentral gyrus | < parietal
parietal | Parietal lobe | 262,98 | 396,62,r | Touch, and where things are in space | parietal
occipital | Occipital lobe | 336,166 | 396,122,r | Where the signals from the eyes end up: vision | occipital
temporal | Temporal lobe | 190,216 | 100,326,m | Hearing, understanding speech, and memory | temporal
broca | Broca’s area | 118,172 | 4,190,l | Producing speech. Damage: broken, effortful speech, good understanding | brocas area;broca | < frontal
wernicke | Wernicke’s area | 258,176 | 4,232,l | Understanding speech. Damage: fluent speech without meaning | wernickes area;wernicke | < temporal
cerebellum | Cerebellum | 306,246 | 396,300,r | Balance, posture and smooth, coordinated movement |
pons | Pons | 234,262 | 4,270,l | Bridge between the medulla and the higher brain; helps control breathing and sleep |
medulla | Medulla oblongata | 252,304 | 250,350,m | Vital reflexes: heart rate, breathing and blood pressure | medulla

## eye | Eye | 👁️ | 6A.2 | mind | 370
> An eyeball cut in half. Light comes in from the left.
! Cochlea; Optic chiasm
cornea | Cornea | 75,182 | 4,214,l | Clear front window; bends the light the most |
aqueous | Aqueous humor | 94,160 | 4,60,l | Watery fluid in front of the lens | aqueous;aqueous humour
iris | Iris | 112,142 | 4,120,l | Colored muscle ring that sets the size of the pupil |
pupil | Pupil | 112,186 | 4,300,l | The opening that lets light in |
lens | Lens | 136,204 | 90,346,m | Fine focus: rounder for near things, flatter for far things |
ciliary | Ciliary muscle | 130,122 | 100,22,m | Contracts to let the lens get rounder (accommodation) | ciliary body;ciliary muscles
vitreous | Vitreous humor | 214,140 | 214,22,m | Clear jelly that fills the back of the eye and keeps its shape | vitreous;vitreous humour
sclera | Sclera | 296,79 | 330,22,m | The tough white outer coat |
choroid | Choroid | 312,104 | 396,72,r | Dark layer with blood vessels that feeds the retina and soaks up stray light |
retina | Retina | 309,136 | 396,122,r | The layer of rods and cones that turns light into signals |
fovea | Fovea | 317,184 | 396,174,r | Packed with cones: the sharpest vision | fovea centralis | < retina
disc | Optic disc (blind spot) | 319,222 | 396,292,r | Where the axons leave the eye; no rods or cones here | optic disc;optic disk;blind spot | < retina
nerve | Optic nerve | 352,236 | 396,346,r | Carries the signals from the ganglion cells to the brain | cranial nerve ii

## ear | Ear | 👂 | 6A.3 | mind | 350
> The outer, middle and inner ear. Sound comes in from the left.
! Retina; Vagus nerve
pinna | Pinna | 50,140 | 4,60,l | The outer flap; catches sound and guides it in | auricle
canal | Ear canal | 122,184 | 4,290,l | Leads the sound to the eardrum | auditory canal;external auditory canal;external auditory meatus
eardrum | Eardrum (tympanic membrane) | 170,166 | 100,22,m | Vibrates when sound hits it | eardrum;tympanic membrane
malleus | Malleus (hammer) | 186,148 | 226,60,m | First of the three small bones; moves with the eardrum | malleus;hammer
incus | Incus (anvil) | 208,144 | 226,98,m | The middle one of the three small bones | incus;anvil
stapes | Stapes (stirrup) | 232,172 | 156,262,m | Last small bone; pushes on the oval window | stapes;stirrup
oval | Oval window | 251,176 | 204,300,m | The opening through which the push enters the fluid of the cochlea |
round | Round window | 263,205 | 262,338,m | Bulges out to release the pressure in the cochlea |
canals | Semicircular canals | 290,92 | 330,22,m | Sense the rotation of the head | semicircular canal
cochlea | Cochlea | 310,204 | 396,262,r | Coiled tube with the hair cells of hearing |
nerve | Auditory nerve | 366,168 | 396,112,r | Carries the sound signals to the brain | cochlear nerve;vestibulocochlear nerve;cranial nerve viii
tube | Eustachian tube | 222,250 | 344,294,m | Evens out the air pressure in the middle ear; leads to the throat | auditory tube;eustachian

## heart | Heart | ❤️ | 3B.2 | body | 430
> Seen from the front, so the right side of the heart is on your left. Blue is low in oxygen, red is high.
! Hepatic portal vein; Carotid artery
svc | Superior vena cava | 120,86 | 4,50,l | Brings oxygen-poor blood from the head and arms | svc
ivc | Inferior vena cava | 82,350 | 4,404,l | Brings oxygen-poor blood from the lower body | ivc
ra | Right atrium | 112,196 | 4,154,l | Receives oxygen-poor blood from the body |
tricuspid | Tricuspid valve | 134,251 | 4,262,l | The right AV valve: stops flow back into the right atrium | right atrioventricular valve;right av valve
rv | Right ventricle | 140,322 | 4,312,l | Pumps blood to the lungs |
pv | Pulmonary valve | 187,246 | 4,206,l | Semilunar valve at the exit to the lungs | pulmonic valve;pulmonary semilunar valve
pa | Pulmonary artery | 306,136 | 396,100,r | The artery with oxygen-poor blood: right ventricle to lungs | pulmonary arteries;pulmonary trunk
veins | Pulmonary veins | 350,192 | 396,158,r | The veins with oxygen-rich blood: lungs to left atrium | pulmonary vein
la | Left atrium | 296,204 | 396,222,r | Receives oxygen-rich blood from the lungs |
mitral | Mitral valve | 280,251 | 396,270,r | The left AV valve, with two flaps | bicuspid valve;left atrioventricular valve;left av valve
lv | Left ventricle | 254,322 | 396,326,r | Thickest wall: pumps blood to the whole body |
aortic | Aortic valve | 231,246 | 396,380,r | Semilunar valve at the exit to the body | aortic semilunar valve
aorta | Aorta | 226,66 | 226,20,m | The largest artery: carries oxygen-rich blood to the body |
septum | Septum | 209,320 | 209,414,m | Muscle wall that keeps the two sides apart | interventricular septum;ventricular septum

## nephron | Nephron | 💧 | 3B.6 | body | 440
> One filter unit of the kidney. The arrows show where blood and filtrate flow.
! Ureter; Hepatic portal vein
afferent | Afferent arteriole | 60,84 | 4,44,l | Brings blood in to be filtered |
glomerulus | Glomerulus | 118,112 | 4,196,l | Ball of capillaries where the blood is filtered | glomerular capillaries
capsule | Bowman’s capsule | 122,75 | 122,20,m | Cup that catches the filtrate | bowmans capsule;bowman capsule;glomerular capsule
efferent | Efferent arteriole | 60,142 | 4,120,l | Takes the blood away; being narrow, it keeps the filtration pressure up |
pct | Proximal convoluted tubule | 180,92 | 224,56,m | Takes back most of the salt and water, and normally all the glucose and amino acids | pct;proximal tubule
descending | Descending limb | 214,300 | 4,288,l | Lets water out, but not salt | descending limb of the loop of henle;descending loop of henle;descending loop;descending
ascending | Ascending limb | 256,300 | 396,252,r | Pumps salt out, but holds water in; the filtrate gets dilute | ascending limb of the loop of henle;ascending loop of henle;ascending loop;ascending;thick ascending limb
dct | Distal convoluted tubule | 300,112 | 396,20,r | Fine-tunes salt; aldosterone acts here and in the collecting duct | dct;distal tubule
duct | Collecting duct | 350,330 | 396,376,r | ADH opens water channels here to concentrate the urine | collecting tubule
vasa | Vasa recta | 184,360 | 4,376,l | Capillaries along the loop that carry water away and keep the medulla salty | peritubular capillaries

## digestive | Digestive system | 🍎 | 3B.5 | body | 470
> Seen from the front, so the liver is on your left.
! Spleen; Trachea
salivary | Salivary glands | 179,72 | 4,40,l | Make saliva with amylase, which starts on starch | salivary gland;salivary
esophagus | Esophagus | 200,130 | 396,96,r | Pushes food down to the stomach by peristalsis | oesophagus
liver | Liver | 150,196 | 4,150,l | Makes bile, and handles nutrients, drugs and toxins |
gallbladder | Gallbladder | 158,232 | 4,212,l | Stores and concentrates bile | gall bladder
stomach | Stomach | 244,206 | 396,166,r | Acid and pepsin start on protein; churns food into chyme |
pylorus | Pyloric sphincter | 199,241 | 4,262,l | Ring of muscle that lets chyme out of the stomach bit by bit | pylorus
pancreas | Pancreas | 252,252 | 396,232,r | Sends enzymes and bicarbonate to the duodenum; also makes insulin and glucagon |
duodenum | Duodenum | 178,268 | 4,312,l | First part of the small intestine: most digestion happens here | | < small
small | Small intestine | 210,340 | 396,340,r | Digests, then absorbs most nutrients through villi | jejunum;ileum;jejunum and ileum;small bowel
large | Large intestine (colon) | 136,350 | 4,376,l | Takes back water and salts; home of gut bacteria | large intestine;colon;large bowel
rectum | Rectum | 200,424 | 396,430,r | Stores feces before they leave |

## sarcomere | Sarcomere | 💪 | 3B.9 | body | 436
> One contracting unit of a striated muscle, relaxed. Below: a thin filament, drawn larger.
! Sarcolemma; T tubule
z | Z line | 60,140 | 4,40,l | The border of a sarcomere; thin filaments are anchored here | z disc;z disk;z lines
thin | Thin filament (actin) | 100,96 | 116,56,m | Slides over the thick filament; keeps its own length | thin filament;actin;actin filament;thin filaments
titin | Titin | 318,114 | 396,22,r | Springy protein that ties the thick filament to the Z line |
m | M line | 200,84 | 200,22,m | The middle, where the thick filaments are held together |
thick | Thick filament (myosin) | 236,158 | 280,56,m | Its heads pull the thin filaments in | thick filament;myosin;myosin filament;thick filaments
i | I band | 60,204 | 60,242,m | Thin filaments only; gets shorter in a contraction |
h | H zone | 200,204 | 200,242,m | Thick filaments only; gets shorter in a contraction | h band
a | A band | 262,226 | 274,256,m | The whole length of the thick filament; never changes | 
tropomyosin | Tropomyosin | 70,334 | 60,298,m | Long strand that covers the myosin-binding sites on actin |
troponin | Troponin | 254,330 | 250,298,m | Ca²⁺ binds here, which moves tropomyosin out of the way |
head | Myosin head | 190,370 | 190,420,m | Grabs actin and makes the power stroke; ATP makes it let go | myosin heads;cross bridge;crossbridge

## cell | Animal cell | 🦠 | 2A.2 | cell | 390
> A cell cut open.
! Cell wall; Chloroplast
nucleus | Nucleus | 180,176 | 130,20,m | Holds the DNA, inside a double membrane | cell nucleus
nucleolus | Nucleolus | 212,196 | 220,20,m | Makes rRNA and starts building ribosomes | | < nucleus
rough | Rough ER | 270,180 | 396,150,r | Studded with ribosomes: makes proteins for export, membranes and lysosomes | rough endoplasmic reticulum;rer
smooth | Smooth ER | 116,248 | 4,300,l | Makes lipids and steroids, detoxifies, stores Ca²⁺ | smooth endoplasmic reticulum;ser
golgi | Golgi apparatus | 272,276 | 396,310,r | Modifies, sorts and ships proteins | golgi;golgi body;golgi complex
mito | Mitochondrion | 110,114 | 4,60,l | Makes most of the ATP; has its own DNA | mitochondria
lysosome | Lysosome | 196,313 | 140,372,m | Acidic bag of enzymes that breaks down waste and old parts | lysosomes
peroxisome | Peroxisome | 62,190 | 4,150,l | Breaks down very long fatty acids; makes and destroys H₂O₂ | peroxisomes
centrioles | Centrioles | 290,104 | 396,60,r | A pair that organizes the spindle for cell division | centriole;centrosome
ribosome | Free ribosomes | 148,300 | 4,346,l | Make proteins that stay in the cytosol | ribosome;ribosomes;free ribosome
membrane | Plasma membrane | 369,192 | 396,236,r | Phospholipid bilayer that decides what gets in and out | cell membrane

## fork | Replication fork | 🧬 | 1B.2 | cell | 400
> DNA being copied. The fork moves to the right. Small arrows show the direction of building, 5′ to 3′.
! RNA polymerase; Telomerase
topo | Topoisomerase | 356,190 | 396,250,r | Cuts and rejoins the DNA ahead of the fork to release the twist (DNA gyrase in bacteria) | dna gyrase;gyrase;dna topoisomerase
helicase | Helicase | 286,190 | 340,120,m | Unzips the double helix using ATP | dna helicase
ssb | Single-strand binding proteins | 238,246 | 330,316,m | Keep the opened strands apart | ssb;ssbs;ssb proteins;single strand binding protein;single stranded binding proteins;single stranded binding protein
leading | Leading strand | 120,102 | 66,56,m | Built in one go, toward the fork |
pol | DNA polymerase III | 212,92 | 214,56,m | Adds nucleotides 5′ to 3′; needs a primer to start | dna polymerase;dna pol iii;pol iii;dna pol;dna polymerase 3
primase | Primase | 206,276 | 226,374,m | Lays down short RNA primers | dna primase
primer | RNA primer | 171,289 | 152,346,m | Short start made of RNA; replaced by DNA later | primer
okazaki | Okazaki fragment | 96,300 | 92,380,m | One short piece of the lagging strand | okazaki fragments;okazaki | < lagging
ligase | DNA ligase | 58,306 | 40,346,m | Seals the nicks between the pieces | ligase
lagging | Lagging strand | 100,264 | 100,232,m | Built in pieces, away from the fork |

## chain | Electron transport chain | 🔋 | 1D.7 | cell | 330
> The inner membrane of a mitochondrion. Yellow is the path of the electrons.
! Cytosol; Cytochrome P450
space | Intermembrane space | 372,96 | 396,20,r | Protons pile up here, so the pH is lower | inter membrane space
c1 | Complex I | 46,170 | 46,262,m | Takes electrons from NADH; pumps protons | nadh dehydrogenase;complex 1
c2 | Complex II | 110,186 | 118,300,m | Takes electrons from FADH₂; pumps no protons | succinate dehydrogenase;complex 2
q | Coenzyme Q (ubiquinone) | 142,166 | 84,60,m | Carries electrons inside the membrane to complex III | coenzyme q;ubiquinone;coq;ubiquinol;q;coenzyme q10
c3 | Complex III | 186,170 | 200,262,m | Passes electrons to cytochrome c; pumps protons | complex 3
cytc | Cytochrome c | 226,130 | 222,60,m | Small protein on the outer face that carries one electron at a time | cyt c
c4 | Complex IV | 264,170 | 262,300,m | Gives the electrons to O₂ and makes water; pumps protons | cytochrome c oxidase;cytochrome oxidase;complex 4
synthase | ATP synthase | 338,216 | 396,262,r | Protons flow back through it, which turns ADP into ATP | complex v;complex 5
matrix | Matrix | 74,314 | 4,314,l | The inside, where the citric acid cycle runs | mitochondrial matrix

## glycolysis | Glycolysis: the molecules | 🍬 | 1D.3 | paths | 560
> Ten steps from glucose to pyruvate. Dots are carbons, P is a phosphate.
! Citrate; Fructose 2,6-bisphosphate
glucose | Glucose | 160,30 | 4,30,l | The six-carbon start |
g6p | Glucose 6-phosphate | 160,84 | 4,84,l | Trapped in the cell by its phosphate | g6p
f6p | Fructose 6-phosphate | 160,138 | 4,138,l | The same atoms, rearranged | f6p
fbp | Fructose 1,6-bisphosphate | 134,192 | 4,192,l | Two phosphates: ready to be split in two | f16bp;fbp;f16bisphosphate;fructose 16 bisphosphate
dhap | DHAP | 104,254 | 4,254,l | Three carbons; must turn into its twin to go on | dihydroxyacetone phosphate
g3p | Glyceraldehyde 3-phosphate | 296,254 | 396,226,r | Three carbons; the one that goes on. From here everything happens twice | g3p;gap;pgal;glyceraldehyde phosphate
bpg | 1,3-Bisphosphoglycerate | 187,312 | 4,312,l | High-energy: gives its phosphate to ADP | 13bpg;bpg;13bisphosphoglycerate
pg3 | 3-Phosphoglycerate | 176,366 | 4,366,l | What is left after the first ATP is made | 3pg
pg2 | 2-Phosphoglycerate | 176,420 | 4,420,l | The phosphate moved to carbon 2 | 2pg
pep | PEP | 176,474 | 4,474,l | High-energy: gives its phosphate to ADP in the last step | phosphoenolpyruvate;phosphoenol pyruvate
pyruvate | Pyruvate | 176,528 | 4,528,l | The three-carbon end; two per glucose | pyruvic acid

## glycolysis-enzymes | Glycolysis: the enzymes | 🛠️ | 1D.3 | paths | 560
> The same ten steps. Now name who does each one.
! Citrate synthase; Lactate dehydrogenase
hexokinase | Hexokinase | 206,57 | 396,57,r | Spends the first ATP; the liver version is glucokinase | glucokinase
pgi | Phosphoglucose isomerase | 206,111 | 396,111,r | Turns the glucose form into the fructose form | glucose 6 phosphate isomerase;phosphohexose isomerase;pgi;glucose phosphate isomerase
pfk | PFK-1 | 206,165 | 396,165,r | The rate-limiting step; spends the second ATP | phosphofructokinase;phosphofructokinase 1;pfk
aldolase | Aldolase | 200,221 | 4,221,l | Cuts six carbons into two threes |
tpi | Triose phosphate isomerase | 203,254 | 4,280,l | Turns DHAP into glyceraldehyde 3-phosphate | tpi;tim;triosephosphate isomerase
gapdh | GAPDH | 240,284 | 396,300,r | Adds a phosphate and makes NADH | glyceraldehyde 3 phosphate dehydrogenase;g3p dehydrogenase;g3pdh
pgk | Phosphoglycerate kinase | 206,339 | 396,339,r | Makes the first ATP | pgk;3 phosphoglycerate kinase
pgm | Phosphoglycerate mutase | 206,393 | 396,393,r | Moves the phosphate from carbon 3 to 2 | pgm
enolase | Enolase | 206,447 | 396,447,r | Takes out water and leaves a high-energy phosphate |
pk | Pyruvate kinase | 206,501 | 396,501,r | Makes the last ATP; cannot run backward | pk

## citric | Citric acid cycle: the molecules | 🎡 | 1D.5 | paths | 410
> One turn, clockwise. Dots are carbons.
! Lactate; Palmitate
acetyl | Acetyl-CoA | 103,34 | 48,34,m | Brings two carbons in | acetyl coa;acetylcoa;acetyl coenzyme a
citrate | Citrate | 258,90 | 300,52,m | Six carbons: the first product | citric acid
isocitrate | Isocitrate | 345,158 | 396,118,r | Citrate with its OH group moved |
akg | α-Ketoglutarate | 340,264 | 396,298,r | Five carbons, after the first CO₂ leaves | alpha ketoglutarate;a ketoglutarate;akg;ketoglutarate
succinyl | Succinyl-CoA | 262,336 | 306,380,m | Four carbons on a high-energy bond, after the second CO₂ leaves | succinyl coa;succinylcoa
succinate | Succinate | 150,336 | 140,380,m | Four carbons, after GTP is made | succinic acid
fumarate | Fumarate | 64,264 | 4,304,l | Has a trans double bond, after FADH₂ is made |
malate | Malate | 64,160 | 4,126,l | Water was added to the double bond | malic acid
oaa | Oxaloacetate | 124,94 | 4,84,l | Four carbons: ready to meet the next acetyl-CoA | oaa;oxaloacetic acid

## citric-enzymes | Citric acid cycle: the enzymes | ⚙️ | 1D.5 | paths | 410
> The same turn. Now name the enzyme on each arrow.
! Hexokinase; Pyruvate kinase
cs | Citrate synthase | 200,90 | 216,28,m | Joins acetyl-CoA and oxaloacetate |
aconitase | Aconitase | 286,126 | 396,104,r | Moves the OH group |
idh | Isocitrate dehydrogenase | 318,190 | 396,218,r | The rate-limiting step; makes NADH and the first CO₂ | idh
kgdh | α-Ketoglutarate dehydrogenase | 286,298 | 396,328,r | Makes NADH and the second CO₂ | alpha ketoglutarate dehydrogenase;a ketoglutarate dehydrogenase;akgdh;ketoglutarate dehydrogenase;alpha ketoglutarate dehydrogenase complex
scs | Succinyl-CoA synthetase | 200,334 | 200,388,m | Makes GTP (or ATP) directly | succinyl coa synthetase;succinate thiokinase
sdh | Succinate dehydrogenase | 114,298 | 4,318,l | Makes FADH₂; it is also complex II | complex ii;sdh
fumarase | Fumarase | 78,212 | 4,212,l | Adds water | fumarate hydratase
mdh | Malate dehydrogenase | 114,126 | 4,112,l | Makes the last NADH of the turn | mdh
`
