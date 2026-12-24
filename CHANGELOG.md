# Changelog

All notable changes. Format based on [Keep a Changelog](https://keepachangelog.com/);
versions follow [SemVer](https://semver.org/).

## [Unreleased]
### Added (Start my day)
- ☀️ One button at the top of Home that takes you through the day one step at a
  time: a Learn lesson, Explain it back, due flashcards, 10 practice questions and
  one CARS passage. A thin guide stays above the other pages with the step you are on,
  and a "Next" button when it is done.
  - Steps tick from what you really did. You can skip a step, tap any step to do it
    in another order, or hide the guide.
  - After a lesson, Explain it back opens with its subtopic filled in. When you
    have finished a subtopic's lessons, practice opens its questions.
  - It takes the place of the "Do this next" card's old steps. Today's Loop is
    unchanged, right below.
### Added (Label from Memory)
- 🏷️ New page with 15 blank diagrams: heart, nephron, digestive system,
  sarcomere, neuron and synapse, brain, eye, ear, animal cell, replication fork,
  electron transport chain, and glycolysis and the citric acid cycle (molecules
  and enzymes). Drag the names in (two don't belong) or type them; small spelling
  slips are fine.
- A label you miss is due the next day in your daily review on Flashcards, as the
  drawing with one blank. There is still only one review schedule.
- Learn subtopics with a diagram link to it.
### Added (listen mode)
- 🎧 Listen to any Learn lesson, for walks and drives. It reads the lesson out loud
  with your device's own free voice, asks the questions, waits while you answer
  out loud, then gives the answer. It carries on into the next lesson by itself.
  - Formulas and symbols are read as words ("Ca²⁺" is "calcium", "m/s²" is
    "meters per second squared").
  - You choose the speed, the voice and how long you get to answer.
  - The screen stays on while it plays, and the moon button gives a dim, warm night view
    you can still read. A fully black screen has its own button.
  - Listening doesn't count as progress. Hands-on slides stay on screen only.
### Changed (combined pages)
- Overlapping pages are now tabs of one page, so the menu has seven fewer entries.
  No page was deleted, and old links, pins and search still work.
  - My misses: Exam Review, Mistake Notebook and Point Recovery.
  - Performance Analytics: What I miss, Confidence and Blind spots.
  - Practice Sets: My sets and the Question Pipeline.
  - AAMC Content Map: the outline and Subjects & Topics.
  - Home: Today and the AI Study Coach. Today's Loop and yesterday's quiz showed
    on both; they are now only on Today.
### Changed (whole-app cleanup)
- ⚡ The app opens much faster: it downloads about 0.55 MB to start instead of
  2.7 MB. Each page and each Learn lesson is downloaded when you open it.
- Pages that need the same data ask for it once instead of several times (Home
  asked 67 times for 24 different things).
- Long lists (Question Bank, Mistake Notebook, flashcard Review) show 50 at a
  time with a "Show more" button.
- Study Next suggests the same first new topic as Learn, the Knowledge Map and
  the coach (4E.1 to begin with), with the other sections as alternatives.
- On phones the scratch-pad and music tabs are slimmer and cover less text.
### Fixed (whole-app cleanup)
- Tasks, study sessions, topics, answers, mistakes and library files are now
  read in full past 1,000 rows. Before, older ones were left out of the numbers.
- The coverage links in the Question Pipeline led to an error page; they now
  open the Content Map on that category.
- New pages open at the top, Back returns to where you were, and links to a
  part of a page go there. Browser tabs carry the page's name.
- A page that breaks shows a message with a Reload button instead of a blank app.
- Practice questions say what is missing when "Submit answer" is grey.
- MCAT Wrapped rounds its changes; small phone layout fixes.

### Added (guided problems: all of physics and general chemistry)
- 🧗 Guided Problems now has 63 kinds. New ones: 4C electricity, 4A motion and
  energy, 5A acids and solutions, 4B fluids and gases, 5E heat and rates, and
  4D sound and light. Buttons at the top switch between areas.
### Fixed
- Listen mode: a tap on Play right after the page appeared could do nothing.
### Added
- 🧗 Guided Problems (/problems, under Practice & review → Skill drills): 15 kinds
  of 4E calculation, from half-life and photon energy to limiting reactants. For
  each kind you watch one solved, fill in the missing steps of the next (starting
  with the first move), then do fresh ones on your own. A wrong answer says what
  probably went wrong. Two alone in a row, without a hint, and that kind is yours.
  Linked from the 4E lessons and subtopic pages. Problems done alone feed the
  Brain Model as Application. No migration, no AI.
- 📆 One review schedule: every fact you play in Quick Recall now comes back just
  before you'd forget it, timed by the same scheduler as your flashcards. The
  Flashcards page shows them beside your decks, with up to 10 new facts a day
  from subtopics you finished in Learn. Today's Loop and the coach count them too.
- 🧠 Five Psych/Soc themes in Quick Recall: Who said it? (thinkers, studies,
  theories), Ages and stages, Look-alike terms (the look-alike is always among
  the choices), Brain and disorders, and Sociology. After a miss, the card now
  also shows what your wrong pick would have been right for.
- 🎯 Weak spots on Summary Sheets: facts you got wrong the last time you played
  them in Quick Recall are listed on top of the sheet and marked where the sheet
  says them. "Drill just these" plays only those facts without leaving the
  sheet, and a right answer takes a fact off the list. The overview shows which
  sheets have some. No migration.
- 🎨 Themed quizzes in Quick Recall: functional groups, organic reactions, amino
  acids, units and equations, lab techniques, strong acids and bases, lenses and
  mirrors, metabolism, hormones. Each has 3 to 8 quiz modes, such as structure → name, name →
  structure, structure → IUPAC, reactants → product and product → reactants.
  Structures and lens drawings are drawn by the app itself. Progress per mode;
  answers count as Recall in the Brain Model. No AI, no migration, no new package.
- 🏁 Foundation checkpoints in Learn (/learn/concept/1/check to /10/check): two
  research passages plus eight single questions from other subtopics, about 16 in
  all. Answers come at the end, then only the lessons you missed are listed; they
  stay on the learning map until you do them again. New questions come first each
  time, you can stop and go on later, and it can cover only finished subtopics.
  Answers feed the Brain Model. No AI, no migration, no new package.
- 🔄 An open tab now moves to the newest version by itself. It looks when you
  come back to the tab, change pages, and every ten minutes. It reloads only
  when nothing is lost (page not used yet, nothing saving, nothing playing, no
  test running); otherwise a small "Update now" note appears.
- ⚡ Quick Recall (/quick-recall): a fast tapping game, like an amino acid quiz,
  with the basic facts of all 150 AAMC subtopics. Pick subtopics on colored
  tiles, answer from up to six look-alike choices, asked in both directions.
  Misses come back a few cards later and first in the next round. Also: play
  only shaky facts, pick what you started in Learn, read a deck before playing.
  Linked from Learn. Your latest answer to each fact counts as Recall in the
  Brain Model, which sends weak recall back to the game. Facts checked against
  the book guides; clashing choices fixed. No AI, no migration.
- 📄 Summary Sheets (/sheets): a review sheet for every topic (4E) and every
  subtopic that has lessons (4E.1), put together from the lessons: big picture,
  lines to remember, key points, finished drawings, match pairs, mnemonics and
  the formulas of the equation sheet. 4E also has hand-made comparison tables,
  formula lists and common traps. Cover the answers and tap to check, short or
  full version, search across sheets, print or save as PDF (always in light
  colours). Linked from the lesson pages. New lessons get a sheet on their own.
- 📄 Summary Sheets: comparison tables for every subtopic, and on each topic sheet. Table columns no longer cut words in half,
  and words between single asterisks show in italics in lessons and sheets.
  No AI, no migration.
- 📖 Learn step by step (/learn): a storybook course inside MCAT OS. Ten
  illustrated worlds (one per AAMC foundational concept), a path through all
  150 subtopics in Knowledge Map order (4E first), subtopic pages, and lessons
  made of stories, animated diagrams, things to try, mnemonics, games and quick
  checks. Each subtopic ends with a mind map, links to related topics and
  questions over four levels up to an MCAT-style passage. First subtopic built:
  4E.1 Atomic Nucleus (5 lessons, 19 questions). First answers go to the
  Question Bank and Brain Model (Level 1 counts as Recall); finished lessons
  tick the Content Map. Test out of what you know. No AI, no migration.
- 📖 Learn: 4E.2 Electronic Structure. Six lessons (Bohr ladder, line spectra,
  orbitals and uncertainty, electron configurations and magnets, effective
  nuclear charge, photoelectric effect), 20 questions with a light-sensor
  passage, and simulations: any hydrogen jump, an orbital explorer, an electron
  configuration builder up to krypton with ions, and a photoelectric lab.
- 📖 Learn: 4E.3 Periodic Table groups. Five lessons (reading the map, alkali and
  alkaline earth metals, halogens and the oxygen group, noble gases, transition
  metals), 19 questions with an unknown-elements passage, a tappable periodic
  table, and simulations for halogen states, displacement and ion colors.
- 📖 Learn: 4E.4 Periodic trends. Five lessons (atom size, ion size, ionization
  energy, electron affinity, electronegativity), 19 questions with a potassium
  channel passage, tappable trend tables and a bond tug of war. 4E.2 and 4E.3
  corrected after a check against Salem's books (heme color, copper's role, and
  only realistic charges in the configuration builder).
- 📖 Learn: 4E.5 Stoichiometry, which completes category 4E. Six lessons (units
  and density, the mole, formulas from percentages, balancing equations,
  limiting reactants and yield, redox), 20 questions with an aspirin synthesis
  passage, and hands-on tools: a prefix ladder, a density tank, a mole scale, an
  equation balancer, an ammonia limiting-reactant lab and an oxidation-number
  explorer.
- 📖 Learn: 4E.4 and 4E.5 compared with Salem's books. Fixed: H with F is no
  longer labelled ionic, and Kr and Xe show their electronegativity. Added:
  molarity and ions, leftover reactant, balancing redox in base, ion size across
  a row.
- 📖 Learn: 5B.1 Covalent bond. Eight lessons (Lewis structures, resonance,
  polarity, shapes, sigma and pi bonds, isomers and conformers, R and S,
  polarized light with E and Z), 19 questions with a mirror-image drug passage,
  and tools: formal charge checker, resonance flipper, dipole explorer, butane
  spinner, polarimeter and E/Z swapper. Two Science Lab tools are built in.
- 📖 Learn: 5B.2 Intermolecular forces, which completes 5B. Four lessons (the
  ladder of forces, London forces, hydrogen bonds, predicting boiling points and
  solubility), 18 questions with a gecko passage, and tools: a force finder,
  halogen pots, hydride boiling points and a chain-length explorer. 5B.1
  corrected after a check against Salem's books, with line drawings added.
- 📖 Learn: 5D.1 Nucleotides and nucleic acids. Four lessons (building blocks,
  the double helix, RNA, melting and other jobs of nucleotides), 19 questions
  with an unknown-genomes passage, and tools: nucleotide builder, strand
  builder, Chargaff slider and DNA melting lab. 5B.2 corrected after a check
  against Salem's books, with vapor pressure added.
- 📖 Learn: 5D.2 Amino acids, peptides, proteins. Six lessons (the twenty,
  zwitterions, isoelectric point, peptide and disulfide bonds, levels of
  structure, Strecker and Gabriel syntheses), 19 questions with a toxin passage,
  an amino acid deck and a peptide charge lab. 5D.1 corrected after a check
  against Salem's books (helix drawing, extreme pH, hybridization).
- 📖 Learn: 5D.3 The three-dimensional protein structure. Four lessons (water and
  the hydrophobic effect, stability, quaternary structure, denaturing and
  folding), 19 questions with an enzyme passage, a free energy balance and a gel
  lab. 5D.2 corrected after a check against Salem's books, with titration curves
  and nucleophilic side chains added.
- 📖 Learn: 5D.4 Nonenzymatic protein function. Five lessons (binding and Kd,
  hemoglobin, antibodies, channels and receptors, motor proteins), 19 questions
  with a venom passage, a binding lab and a walking kinesin. 5D.3 corrected after
  a check against Salem's books, with protein families and one question added.
- 📖 Learn: 5D.5 Lipids. Five lessons (fatty acids, fat and soap, membrane
  lipids, steroids and prostaglandins, fat-soluble vitamins), 19 questions with a
  fish lipid passage, a melting lab, a soap lab and a lipid builder. 5D.4
  corrected after a check against Salem's books, with coupled transport added.
- 📖 Learn: 5D.6 Carbohydrates. Five lessons (names, stereochemistry, rings and
  mutarotation, glycosidic bonds, reactions), 19 questions with a passage on
  three unknown sugars, a Fischer lab, a mutarotation lab and a disaccharide
  explorer. 5D.5 corrected after a check against Salem's books.
- 📖 Learn: 5D.7 Aldehydes and ketones. Five lessons (the C=O, nucleophilic
  addition, acetals and imines, enols and enolates, aldol), 19 questions with a
  deuterium passage, a reaction machine, an enolate chooser, an aldol mixer and
  step-by-step mechanism drawings. 5D.6 corrected after a check against Salem's
  books, with one question added.
- 📖 Learn: 5D.8 Alcohols. Four lessons (properties, oxidation, SN1 and SN2,
  sulfonates and protecting groups), 19 questions with a passage on two routes,
  a chain length lab, an oxidation lab and an SN1 or SN2 judge. 5D.7 corrected
  after a check against Salem's books, with Grignard and Wittig added.
- 📖 Learn: 5D.9 Carboxylic acids and 5D.10 Acid derivatives. Eight lessons, 38
  questions with two passages (an ester that smells of pears, penicillin), and
  labs for acidity, ester balance, reactivity, crowding and ring strain. 5D.8
  corrected after a check against Salem's books, with elimination, the Lucas
  test, energy diagrams and the alcohol as attacker added.
- 📖 Learn: 5D.11 Phenols and 5D.12 Aromatic rings, which completes 5D. Five
  lessons, 32 questions with two passages, and labs for acidity, electron flow,
  aromatic rings and basic nitrogens. 5D.9 and 5D.10 corrected after a check
  against Salem's books, with nylon, Grignard on esters and more added.
- 📖 Learn: 1A.1 Amino acids, 1A.2 Protein structure and 1A.3 Nonenzymatic
  protein function. Nine lessons that refresh 5D.2 to 5D.4 and add the biology
  side: mutations and sickle cells, digest puzzles, gels, rivals for a binding
  site, clonal selection and the sarcomere; 48 questions with three passages.
  5D.11 and 5D.12 corrected after a check against Salem's books.
- 📖 Learn: 1A.4 Enzyme structure and function and 1A.5 Control of enzyme
  activity, which completes 1A. Twelve lessons, 37 questions with two passages,
  an energy hill, a sorting game for the seven enzyme classes, pH and heat
  curves, enzyme purification, a feedback model and an allosteric lab. Both
  compared with Salem's books and corrected. 1A.1 to 1A.3 corrected after
  a check against Salem's books.
- 📖 Learn: 4C.1 Electrostatics, the first part of electricity. Six lessons and
  19 questions, a force lab, a field map with a movable test charge, a voltage
  hill for electrons and protons, and a passage about sorting cells. Compared
  with Salem's books and corrected.
- 📖 Learn: 4C.2 Circuit elements (six lessons, 18 questions) and 4C.3 Magnetism
  (four lessons, 17 questions). A real battery, wires, bulbs, meters, plates
  with and without the battery, a right-hand trainer, circles in a magnet and a
  velocity selector.
- 📖 Learn: 4C.4 Electrochemistry (six lessons, 18 questions) and 4C.5 Nerve
  cells (three lessons, 16 questions). Galvanic and electrolytic cells, a ladder
  of metals, concentration cells, plating, lead and nickel-cadmium batteries,
  a spike simulation (Hodgkin-Huxley equations) and a race of nerve fibers.
  4C is complete. 4C.2 and 4C.3 corrected after a check against Salem's books.
- 📖 Learn: 2A.1 Plasma membrane (seven lessons, 17 questions): a wall that
  builds itself, a fluidity thermostat, who gets through the fat, the pump step
  by step, osmosis, vesicles and cell junctions. 4C.4 and 4C.5 corrected after
  a check against Salem's books.
- 📖 Learn: 2A.2 Organelles (five lessons, 16 questions), 2A.3 Cytoskeleton
  (three lessons, 16 questions) and 2A.4 Tissues (two lessons, 16 questions):
  a cell to tap, a parcel route for proteins, motors on rails, a cilium cut
  open, an epithelium builder. 2A is complete. 2A.1 corrected after a check
  against Salem's books and now teaches all colligative properties.
- 📖 Learn: 4A.1 Translational motion (four lessons, 17 questions), 4A.2 Force
  (four lessons, 17 questions), 4A.3 Equilibrium (three lessons, 16 questions)
  and 4A.4 Work (four lessons, 16 questions): motion graphs, throws, ramps,
  ropes, a wrench, a seesaw, the arm as a lever, pulleys. 2A.2 to 2A.4
  corrected after a check against Salem's books.
- 📖 Learn: 4A.5 Energy (four lessons, 16 questions) and 4A.6 Periodic motion
  (four lessons, 16 questions): a roller coaster with friction, a spring
  launcher, a stairs test, and drawings that move by themselves with a play and
  pause button (springs, pendulums, waves). 4A is complete. 4A.1 to 4A.4
  corrected after a check against Salem's books.
- 📖 Learn: 3A.1 Nervous system (four lessons, 16 questions) and 3A.2 Nerve cell
  (four lessons, 16 questions): a slice of spinal cord with running reflexes, a
  gas and brake for heart, eye, lungs and gut, a two-push axon, a synapse step by
  step, votes at the axon hillock. 4A.5 and 4A.6 corrected after a check.
- 📖 Learn: 3A.3 Electrochemistry at the membrane (two lessons, 16 questions) and
  3A.4 Biosignaling (three lessons, 16 questions): balance voltages for four
  ions, four gates to open, G proteins step by step, a signal avalanche, insulin
  and Ras. 3A.1 and 3A.2 corrected after a check against Salem's books.
- 📖 Learn: 3A.5 Lipids as signals (two lessons), 3A.6 Glands (four) and 3A.7
  Hormone action (three), 48 questions: snap isoprenes together, a body map of
  glands, water and calcium alarms, doorbell against key, free and bound
  hormone, broken feedback loops. This completes 3A. 3A.3 and 3A.4 corrected
  after a check (agonists and antagonists now have their own slide).
- 📖 Learn: 5A.1 Acids and bases (five lessons, 20 questions) and 5A.2 Ions in
  solutions (two lessons, 16 questions): a pH ladder, hot water, strong against
  weak acids, a seesaw of salts, water against buffer, the buffer of the blood,
  16 ion cards, water coats, hot and cold packs, a lamp for electrolytes. 3A.5
  and 3A.6 corrected after a check (prolactin, growth hormone, endorphins).
- 📖 Learn: 5A.3 Solubility (four lessons, 16 questions) and 5A.4 Titration
  (three lessons, 16 questions): one salt solution in five units, Ksp traps, a
  common ion, silver separated from lead, acid and ammonia as ion thieves,
  titration curves, indicators and a redox titration. This completes 5A.
- Learning dashboard: 7A.1 Biological Bases of Behavior (6 lessons, 20 questions) and 7A.2
  Personality (4 lessons, 16 questions): tappable brain, split-brain test, twin studies, gene and
  diet, teenage brain, defense mechanisms, Big Five and seven schools explaining one student.
  Corrections to 5A after the comparison with the books.
- Learning dashboard: 7A.3 Psychological Disorders (5 lessons, 20 questions), 7A.4 Motivation
  (3 lessons, 16 questions) and 7A.5 Attitudes (3 lessons, 16 questions). This completes 7A.
- Learning dashboard: 1B.1 Nucleic Acid Structure (3 lessons, 16 questions), 1B.2 DNA Replication
  (3 lessons, 16 questions) and 1B.3 Repair of DNA (2 lessons, 16 questions). Corrections to 7A.3,
  7A.4 and 7A.5 after the comparison with the books.
- Learning dashboard: 1B.4 Genetic Code (2 lessons, 16 questions), 1B.5 Transcription (3 lessons,
  16 questions) and 1B.6 Translation (3 lessons, 16 questions), with a gene to break and a ribosome
  to drive. Corrections to 1B.1 to 1B.3 after the comparison with the books.
- Learning dashboard: 1B.7 Chromosome Organization (2 lessons, 16 questions), 1B.8 Prokaryotic Gene
  Control (2 lessons, 16 questions) and 1B.9 Eukaryotic Gene Control (3 lessons, 16 questions), with a
  lac switchboard and mutants. Corrections to 1B.4 to 1B.6 after the comparison with the books.
- Learning dashboard: 1B.10 Biotechnology (5 lessons, 21 questions): cloning, PCR, gels and blots,
  sequencing, CRISPR, stem cells and ethics, with a plate to screen and a DNA trace to match. This
  completes 1B. Small corrections to 1B.7 to 1B.9 after the comparison with the books.
- Learning dashboard: 4B.1 Fluids (4 lessons, 20 questions), 4B.2 Circulatory System (3 lessons,
  16 questions) and 4B.3 Gas Phase (4 lessons, 20 questions), with a float tank, a hose, a ride
  through the body and a box of moving gas. Small corrections to 1B.10.
- **Learn 7B, social processes:** 11 lessons and 68 questions on the presence of others, group decisions,
  norms and deviance, and socialization, with Asch's lines, Milgram's versions, a bystander experiment, a
  groupthink meeting and one theft seen through three theories. Small corrections to 4B.
- **Learn 1C, heredity and evolution:** 18 lessons and 97 questions on the proof that genes are DNA, Mendel,
  meiosis and mutation, gene maps and Hardy-Weinberg, and evolution, with Griffith's mice, the blender
  experiment, Punnett squares, family trees, an X-linked calculator, chance on five islands and a DNA clock.
- **Learn 5E, energy, heat and speed:** 15 lessons and 83 questions on enzymes in review, energy in the cell,
  thermodynamics, and kinetics with equilibrium, with a cold tile, a PV diagram, a heating curve, a map of
  states, an order detective game, a two-product hill and a syringe of brown gas. Small corrections to 1C.
- **Learn 6A, the senses:** 17 lessons and 83 questions on thresholds and signal detection, vision, hearing,
  touch, taste, smell, balance and perception, with a real blind spot test, cuts in the visual pathway, an
  unrolled cochlea, a spinning chair, depth cues to switch on and the Gestalt principles to try.
- Learn 1D.1 to 1D.5 (energy basics, carbohydrates as fuel, glycolysis and its
  neighbors, regulation and glycogen, the citric acid cycle): 16 lessons with 84
  questions, written from Salem's class slides in Google Drive. New things to try:
  the ten steps with a coin counter, a carbon to paint and follow, the PFK-1 valve
  with four sliders, a gate opened by messages and the cycle turn by turn.
- Learn 1D.6 to 1D.8 (fats and proteins, oxidative phosphorylation, hormones and
  the whole body): 12 lessons with 50 questions, written from Salem's class slides
  in Google Drive. New things to try: an ATP counter for any fatty acid, a harbor of
  lipoproteins, a poison cabinet for the respiratory chain, the ATP bill with both
  shuttles, two days without food and what each organ eats. This completes 1D.
- Learn: "Just looking around" switch. While it is on, lessons and questions open
  freely and nothing is recorded: no progress, no Content Map ticks, no Brain Model.
- Learn: "Start over" for one lesson, a subtopic or a whole foundational concept.
  You choose whether it also unticks the Content Map points and deletes the logged
  answers, and it asks before it does anything.
- 🎺 Learn, 4D complete: sound (decibels, Doppler, pipes and strings, ultrasound),
  light as a wave (slits, films, polarized light), how molecules absorb light
  (IR, UV and visible, color, NMR) and mirrors, lenses and the eye. With a spring
  you can stiffen, six IR and six NMR spectra to read, a carrot to build out of
  double bonds, and glasses to fit. Spectra are drawn from typical peak positions
  and say so.
- 🪞 Learn, 8A complete: self-concept (esteem, efficacy, locus of control, personal
  and social identity) and how identity forms (Freud, Erikson, Marcia, Vygotsky,
  Kohlberg, Cooley, Mead, reference groups, culture and gender). With eight doors
  through a life, six reasons for the same act, and a real mirror study to read.
- 🦠 Learn, 2B complete: cell theory, bacteria (structure, Gram stain, growth, genes,
  resistance) and viruses (structure, life cycles, HIV, prions and viroids). With a
  swan-neck flask, a staining bench where you can skip steps, a flagellar motor,
  a sleeping phage to wake up, and HIV drugs matched to the step they stop.
- 🧪 Learn, 5C complete: separating and purifying (extraction, distillation, TLC,
  HPLC and gas chromatography, protein columns, gels, purity and yield, enantiomers).
  With a separatory funnel, a TLC plate with a solvent slider, four protein columns
  and a three-gel puzzle.
- 🏛️ Learn, 9A complete: how society is built (six theories, institutions from
  school to medicine, culture). With six pairs of glasses for one hospital, sorting
  games, a culture lag chart and the milk-and-genes story.
- 👶 Learn, 2C complete: cell division, cancer genes and cell death, egg and sperm,
  the embryo, and how cells decide. With a cell-cycle clock, animated mitosis and
  neurulation, a germ-layer sorter, a first-week map and a morphogen gradient.
- **Learn step by step: 6B, attention, thinking, sleep, memory and language.** 25 lessons and 80 level
  questions: a two-ear listening game, a blink-and-find-the-change scene, the juice glass, the bank teller
  puzzle, a night you can slide through, jet lag, a word list to try yourself, false memories, LTP step by
  step, and a listening booth for aphasias.
- **Learn step by step: 3B.1 breathing and 3B.2 heart and blood.** 11 lessons and 32 level questions: a
  chest you can pull open, two connected alveoli, breathing against pH, one heartbeat in slow motion with
  its valves, the tug of war at a capillary, blood types, and the oxygen curve at work.
- **Learn step by step: 3B.3 lymph and 3B.4 the immune system.** 7 lessons and 32 level questions: a drain you
  can clog, a splinter step by step, who shows what on which MHC, one B cell growing into a clone, first and
  second contact, and an antibody taken apart.
- **Learn step by step: 3B.5 digestion and 3B.6 the kidney.** 10 lessons and 32 level questions: a bite's trip
  through the gut, enzymes against pH, bile splitting fat, a wall that folds itself 600 times larger, taps at
  the glomerulus, full sugar carriers, the salt machine, and ADH against urine.
- **Learn step by step: 3B.7 reproduction, 3B.8 muscles and 3B.9 the muscle cell.** 10 lessons and 48 level
  questions: the cycle day by day with and without a pregnancy, the baby's three shortcuts before the first
  breath, a nerve signal reaching a muscle, twitches that add up, a sarcomere you can pull together, and one
  myosin stroke in slow motion.
- **Learn step by step: 3B.10 bones and 3B.11 skin. All of 3B (organ systems) is now built.** 5 lessons and 32 level
  questions with two passages: a long bone and a ring of compact bone to tap through, joints that bend, a calcium
  bank run by two hormones, bone mass over a lifetime, the last trip of a skin cell, and a thermostat to turn.
- Learn 3B.7 to 3B.9: corrections and additions after checking them against Salem's books (M line, theca and
  granulosa cells, female external anatomy, why each fetal shunt closes).
- **Learn step by step: 8B judging others (attribution, prejudice, stereotypes).** 8 lessons and 48 level questions
  with three passages: three clues to turn, the same person in four places, how a scapegoat is made, two pairs of
  glasses for customs, a self-fulfilling prophecy to cut, and what worry does to working memory. Invented teams only.
- **Learn step by step: 6C emotion and stress.** 6 lessons and 32 level questions with two passages: six faces and
  what they're good for, one bear in five theories, two roads to the amygdala, an arousal curve, stress appraisal in
  two questions, epinephrine and cortisol in two waves, and ways of coping.
- **Learn step by step: 7C learning and attitude change.** 11 lessons and 64 level questions with four passages: a
  clock you stop hearing, a dog to train through extinction and recovery, four reinforcement boxes and schedules,
  rats in a maze, the Bobo doll, mirror neurons, an ad agency with two routes, and the one-dollar lie.
- **Learn step by step: 8C social interaction.** 12 lessons and 64 level questions with four passages: hats, groups and
  offices, front stage and back stage, bee dances and faces, attachment, bystanders, foraging, hawks and doves,
  Hamilton’s rule, and rules that discriminate although nobody means harm.
- **Learn step by step: 9B population and 10A inequality. The course is complete.** 19 lessons and 96 level questions
  with six passages: cohorts, boxes on a form, population pyramids through five stages, migration, movements, cities,
  two districts, the social ladder, two poverty lines, health gaps and hurdles to care. Learn now has lessons for every
  AAMC subtopic: 582 lessons and 2,560 level questions. A dozen links between older lessons now point to the right subtopic.
- Learn 4E.1: corrections and additions after checking it against Salem's books.
  The atom builder no longer says stable F-19 and neon isotopes are "not found
  in nature". Subtopic pages now name the book pages used.
- 🩺 Setup health check (Settings, top): checks every database update the app
  needs (tables, columns, "kind" rules, functions, file storage) and whether the
  `ai` and `notify` functions are the expected versions, then lists exactly
  which SQL files to run, in order, and which function to redeploy. Needs
  migration 20261220000200 → supabase-setup-check.sql to see rules and
  functions; without it, tables and columns are still checked.
- 🧠 The Brain Model now chooses your work: Study Next, Today's Loop, Mixed
  Practice and Catch up pick from the gaps it found and show the finding and
  numbers behind each pick. With too little evidence they keep their usual rules.
- 💾 One-tap backup and restore (Settings → Back up your data). "Back up
  everything" saves every list in your account (every table, read page by
  page so nothing is cut off at 1,000 rows), your profile and preferences, and
  this browser's settings (theme, layout, tutor style, music…) to one file;
  the text read from your books is optional. "Restore from a backup" shows what
  is inside, then writes it back: items already there are skipped (restoring
  twice is safe), a backup from another account or from local mode gets fresh
  ids, and anything that cannot be written is listed in plain words. Uploaded
  files themselves are not inside. No migration.
- 🏠 Simpler home and menu. Home opens with **Do this next**: one big next
  step from Today's Loop, the loop's other steps as chips, and today's open
  planner tasks; then **Pinned pages** as colourful tiles. The menu is now
  Search, Home, Pinned, and four groups that open on tap (Plan, Learn,
  Practice & review, Progress), each split into short sections; the group of
  the page you're on opens by itself. **Search pages** (Ctrl K / ⌘ K, or the
  🔍 in the top bar) finds every page by name, keyword or what it does,
  including pages hidden in Settings and a few sub-pages (Study phases,
  Distractor Detective, Reverse Flashcards, Review schedule). Pin any page
  with ☆ in the top bar or in search; pins sync to your account (prefs
  `pins`). No page or link was removed. No migration.
- 🏭 Question Pipeline (/pipeline): writes batches of original practice
  questions (passage-based and stand-alone) for the topics your Brain Model
  says you need most, then areas where you get few right, then areas with too
  little evidence. Every question is checked by a second, independent AI pass
  that solves it without the key and looks for flaws; only questions that pass
  are saved, and the page shows what was thrown away and why. Questions are
  tagged with the AAMC area, Content Map subtopic and skill, so your answers
  feed back into the Brain Model. Optional: one batch written automatically
  each day. Needs the `ai` redeploy (2026-12-20b).
- 🧍 Everyday examples for Psych/Soc: every one of the 170 starter terms now
  has a short made-up story about someone that shows the concept without naming
  it (the way MCAT Psych/Soc questions work). Shown in the term list, on new
  term cards ("Everyday story"), and on Psych/Soc Content Map and topic pages
  (tap to reveal the concept). Spot the Concept (/spot): rounds of 10 stories
  with 4 choices from the same area, the giveaway words highlighted after you
  answer, your pick's definition next to the right one, per-area tries and
  misses, "Redo my misses", and missed terms to flashcards in one tap (prefs
  `spotConcept`, no migration, no AI).
- 🧠 Brain Model (/brain): a learning profile for every AAMC science
  category and Content Map subtopic, built only from your practice answers,
  logged questions, flashcard reviews and Explain it back checks. Ten
  dimensions (recall, application, experimental evidence, explaining, speed,
  confidence, retention, under pressure, unfamiliar material, connections),
  each with its count and likely range; under 5 observations it says "too
  little". Per-subject dashboard (Biochemistry, Biology, Gen Chem, Orgo,
  Physics, Psychology, Sociology) with Recall / Apply / Retain / Reasoning
  columns, and a "Your next assignment" card that turns the biggest gap
  (e.g. recall ahead of application) into a task for today. No migration, no AI.
- 📈 CARS reading performance: every timed CARS test (daily passage, CARS
  sets, exam CARS sections) now logs per passage your reading time before
  the first answer (also per 100 words), revisits, highlights and time per
  question. The CARS Trainer shows the numbers, recent passages and "What to
  work on" recommendations (from 3 passages, each with its own numbers:
  read faster/slower, map the passage, highlight more/less, cap long
  questions, pace). The daily passage now climbs a 5-level ladder: 75%+ in
  time moves up, 40% or less (or over time) moves down; levels come from
  your own passages sorted by sentence length and long words (an estimate),
  with 11 down to 9 minutes. Needs supabase-cars-training.sql.
- 🪑 Author's chair (/cars/author): a new situation the passage never
  mentions, and you pick how the author would most likely respond; the reveal
  explains why and marks the deciding line in the passage. 🪤 CARS trap
  training (/cars/traps): the seven CARS traps (extreme, unsupported, outside
  knowledge, partly correct, misrepresented author, scope shift, contradicts
  the passage) with a tap-to-learn legend; full questions where you pick the
  supported answer and name the trap in every other choice; a quick trap
  sorter that starts with your weakest trap; spotted/fell-for counts per
  trap. Both come with 4 original built-in passages (labelled, not AAMC) and
  "New round from my files" / "New AI-written passage" (AI action
  `cars_drill`; lines the AI quotes are checked against the passage; rounds
  kept on this device). Needs the `ai` redeploy (2026-12-20a) for AI rounds
  and supabase-cars-training.sql for the log.
- 📌 CARS Evidence mode (switch on CARS practice sets and on the CARS
  Trainer): in tutor mode you select the passage line(s) that prove your
  answer and press "Mark as evidence" before you can submit. After the answer,
  the passage shows your evidence next to the lines the explanation leans on
  (quotes and shared words, no AI, labelled as a best guess), with a verdict
  (matches / partly / different lines) and whether your evidence echoes the
  trap you picked. The CARS Trainer shows your accuracy by verdict. Needs
  migration 20261220000100 → supabase-cars-training.sql (adds the CARS kinds
  to question_training).
- 🧹 Realistic emergency catch-up: the Planner names the days you missed and
  how much work is left; Catch up spreads missed work (new "Most catch-up a
  day" limit, 1h 30m by default), counts only what is left of started tasks,
  makes room for due reviews (within 3 days) and practice exams (within 7) by
  moving low/medium-priority upcoming tasks later, keeps a missed exam review
  after its missed exam, flags "Later than ideal", lets you untick any change,
  shows before/after bars per day, and can undo the whole catch-up.
- 🎯 Practice this topic, on Subjects & Topics pages and AAMC Content Map
  topic pages: first the questions in your own question files tagged with the
  topic (new vs done, which files, your % right here, 5/10/20, tutor or
  timed), then "Write 5/10 questions" from the tagged chapters of your review
  books (labelled AI-written, cites pages, never from question files), and a
  link to ask the AI tutor about the topic. Replaces the old "Coming to this
  workspace: Not built yet" card. No migration, no `ai` redeploy.
- 📖 Tagged book pages open the book: on a topic page ("Where to read"),
  an AAMC Content Map topic page, the "See it" tiles ("Read it · p. 13–24")
  and a book's contents list in the Resource Library, tapping a chapter opens
  your PDF in the app's reader at its first page. A coloured strip in the
  reader shows the tagged pages ("Page 3 of 12", next page, back to start).
  Long lists show the first 6 chapters with "Show all". Files the reader
  can't open (web links) open where they live.
- 🪟 Side by side: two pages of MCAT OS on one screen (button at the top of
  every page, and next to each tagged chapter). For example notes on one side
  and the textbook or a video on the other. Drag the divider to resize,
  swap sides, pick what each side shows, open a side in its own window, or
  keep one side full screen. Stacks top/bottom on narrow screens, is
  remembered on this device, and works in the home-screen app. The reader
  also has a "New window" button for Safari's own iPad Split View.
### Fixed
- Leaving the book reader could blank the whole app (pdf.js 6 moved
  `destroy()` to the loading task).
- 🎵 Study music: a Spotify player on every page (🎵 tab on the right edge).
  Paste a Spotify playlist, album, song, artist or podcast link, or pick one of
  Spotify's study playlists; it keeps playing while you change pages and when
  minimized. Uses Spotify's free embed player (no Spotify developer app);
  full songs need you signed in to Spotify in the browser. Your links are
  saved to your profile (prefs `music`, no migration). Can be hidden in
  Settings → Show or hide.
- 🏔️ AAMC percentiles on the Score Log, from AAMC's 2026–27 percentile table
  (in effect May 1, 2026 – April 30, 2027): percentile next to every total and
  section score, on Latest / Best / target, and a percentile scale card with
  your latest, best and target marked. Values copied from the AAMC PDF into
  `src/data/aamcPercentiles.ts`; a note appears once the table expires.
- 🔭 Experiment and Research Room (/research): work a study through ten steps
  (read the background, research question, hypothesis, variables, controls,
  predict the results, interpret the figure, evaluate conclusions,
  limitations, next evidence). Tap-a-sentence, sorting, select-all and
  sketch-the-graph tasks with explanations; the results stay hidden until you
  predict them. Six original studies over three levels (single question → two
  variables → observational data and overreaching claims); each level opens
  after a study of the level below. Data are illustrative and labelled as
  such. A reasoning profile shows right/answered per step from your real
  answers. Linked from Experiment Passages and Data Drills. Saved in profile
  preferences (`researchRoom`); no migration, no AI.
- 🧩 Puzzles (/puzzles): a daily puzzle from questions you missed before
  (still-wrong ones first, no repeats within 14 days, 3 tries with wrong picks
  crossed out, explanation and See-it tiles after) and a 3-minute Puzzle Rush
  (one try each, 3 strikes, personal best). Puzzle streak and first-try count.
  Practice only: not saved as answers. Results in prefs `puzzles`; no migration.
- 🎬 Game Review + Passage Autopsy (/game-review): replay a finished set one
  question at a time. Each answer is labelled Brilliant / Solid / Slow win /
  Lucky / Mistake / Blunder from its time vs AAMC pace, confidence and answer
  changes; a timeline coloured by label (grouped by passage); per question the
  recorded time, confidence, answer change, flag, crossed-out choices,
  highlights, "why I picked", trap and logged cause; per passage the time,
  score, highlights and flags. Timed tests now keep a replay record (flags,
  highlights, crossed-out choices) on the device. No migration, no AI.
- ⌚ Training Load & Readiness (/training-load): this week's study load (Study
  Log minutes, card time, question time) against your usual week, with zones
  (below usual / productive / high / overreaching, after 14 days of records);
  sleep and energy per day (prefs `recoveryLog`, no migration); today's
  readiness from the weakest of sleep, energy and load; weekly accuracy with
  likely ranges.
- 👀 See it, then fix it: after a miss or unsure answer in tutor mode, colourful
  tiles to the matching Science Lab simulation, Confusion Library pair, video
  from your library, mnemonics and Content Map topic; the same "See it" tiles
  on every Content Map topic page. Matching is by AAMC code (no AI, no migration).
- 🔁 Today's Loop on the Dashboard and Coach: warm up (due cards) → learn
  (Study Next topic or 25 learning minutes) → practise (20 questions) → fix
  (a cause for every miss) → reflect (check-in). Rings fill from today's
  real records, the next step has a Start button, a 7-day history and a
  loop streak; confetti when the loop closes. No migration, no AI.
- 🎁 MCAT Wrapped (/wrapped, Insights): weekly and monthly story-style recaps
  built only from recorded activity: the big numbers with change vs the period
  before, most improved section (needs 10+ answers on each side, says when the
  gain could be noise), academic nemesis, biggest comeback (missed questions
  redone right), most productive time of day and best day, what tripped you up
  (traps, mistake types, look-alike pairs from your notes), concepts mastered
  (mistakes mastered, cards reaching 21 days), all-time personal records with
  NEW markers, consistency strip, retention trends, badges earned and study
  methods (time used + any method clearly above your usual). Play it full
  screen as a story, download a 1080×1920 picture, download a stand-alone
  report (print to PDF), or share (no migration).
- 🏅 Rewards (/rewards, Insights), all optional with a master switch and one
  switch per part: achievement badges and subject awards (bronze/silver/gold
  per section) worked out from real activity with the day earned; weekly
  challenges (three a week, easy/normal/hard); mystery boxes (one per 200
  points: sticker, science fact, streak freeze or a treat from your list); your
  own reward list bought with points (spending never lowers your level);
  unlockable color themes by level (tokens only, light and dark); an avatar
  next to your level with extra characters unlocked by badges; protected
  streak with rest weekdays, one-off rest days and up to 3 banked freezes;
  celebration style (confetti, emoji rain or off). Saved in profile
  preferences `rewards` (no migration).
- 🗂️ Study phases (Planner → Study phases, /planner/phases): six adjustable
  phases (diagnostic and baseline, content review, integrated practice,
  advanced application, full-length preparation, final review) split from
  today to the exam. Change any phase's length; dates, study days and planned
  hours come from your weekly availability, days off, a workload capacity
  (light 60% / steady 80% / full) and a daily cap. "Plan the next 7 days"
  previews blocks in each day's phase mix (a full-length once a week on the
  roomiest day) that fill only the time existing tasks leave free, then adds
  them. The Coach shows your current phase. Saved in profile preferences
  (`phases`); no migration.
- 🚨 Emergency catch-up: Catch up now defaults to "Most important first":
  due reviews, practice exams and high-priority tasks get the first free room
  (an exam waits for a day long enough), uses your weekly hours, never lands
  on or after the exam day, and skips low-priority work that cannot fit
  within 7–28 days. The preview shows why each task moved and each affected
  day's load before anything changes.
- 🧠 Science Lab, Psychology & Sociology batch (the lab now covers all six
  subjects): classical conditioning (Rescorla–Wagner acquisition, extinction,
  rest and Kamin blocking), operant conditioning (FR/VR/FI/VI cumulative
  records and the reinforcement/punishment grid), memory (forgetting curves,
  cramming vs spaced reviews), cognitive biases (base-rate neglect drawn as
  1000 people, 12 biases with scenarios), research methods (power, Type I/II
  error, sample size, study designs; links to the research skills mnemonics)
  and social interaction (published Asch, Darley & Latané and Milgram results,
  plus everyday scenarios).
- 🎭 AI Tutor personalities: "Who's teaching?" picker with The Professor,
  The Examiner, The Researcher, The Socratic Tutor, The Skeptic, The
  Storyteller, The Surgeon and The Accountability Coach. All use the same `ai`
  function and grounding rules (your books, with pages); only the voice
  changes. The Coach gets your real study log (minutes vs weekly goal, tasks
  done/overdue, exam date) and never invents numbers. Saved questions show who
  answered. Needs `ai` redeploy 2026-12-15b.
- 🎓 Teach Me, Professor Salem (AI Tutor tab, /tutor?mode=teach): you teach,
  an AI student (Maya, 10; Jordan, undergrad; Dr. Reyes, MCAT examiner) asks
  clarifying questions, challenges gaps and asks for examples for up to 5
  turns, with an AI clarity meter. Classes are saved in the tutor chat; the
  report card is the Explain it back check of everything you taught; a ladder
  tracks which of the three levels you taught per topic. Needs `ai` redeploy
  2026-12-15b; no migration.
- 🫀 Science Lab, Biology batch: membrane transport (Fick vs saturable
  carriers; Nernst and GHK resting potential with adjustable K⁺ and Na⁺),
  osmosis and tonicity (NaCl, glucose, CaCl₂, urea; red cells shrink, swell or
  burst), cardiovascular physiology (pressure–volume loop, CO, EF, blood
  pressure, 1/r⁴ resistance), endocrine feedback (HPA and thyroid axes with
  primary, secondary, tertiary and drug patterns), respiratory physiology
  (alveolar ventilation, alveolar gas equation, altitude, pH) and kidney
  physiology (afferent/efferent arterioles, Starling forces, GFR, filtration
  fraction, clearance).
- 🛟 Point Recovery Center (/recovery, Insights): where you lose questions,
  counted only from causes you confirmed (Mistake Notebook types, full-length
  debrief sorting, traps you named) and what the app recorded exactly. Shows
  questions missed by cause (grouped, with potentially avoidable ones marked),
  recurring errors (same cause 3+ times, same cause in the same AAMC area),
  most common distractor types, questions lost to timing, answer changes
  (right → wrong, wrong → right), right answers by guessing, recommended
  corrective exercises with one-tap "Add to today", and a personalized
  training session (a redo set of the questions behind your findings plus
  today's top exercises). Counts questions, never promises scaled-score gains.
- Timed tests and exams now record your first and final choice when you
  change an answer (question_training kind `answer_change`, migration
  20261215000200 → supabase-answer-changes.sql), and set "changed answer" on
  the attempt. If the SQL hasn't been run, answers still save and the test
  says so.
- 🧪 Science Lab, Organic Chemistry batch: molecular geometry (VSEPR shapes,
  angles, hybridisation, polarity, with a drawn molecule), stereochemistry
  (Fischer projections: swap, rotate and replace groups, CIP priorities and
  R/S with the shortcut explained), functional group identification (groups
  highlighted in aspirin, cysteine, acetaminophen and more; suffix priority),
  reaction recognition (SN1/SN2/E1/E2 from substrate, reagent, solvent and
  heat; carbonyl and redox reagent table), spectroscopy (schematic IR spectra
  you can scan, ¹H NMR n + 1 splitting and shift ranges, degrees of
  unsaturation) and acidity and basicity trends (real pKa values by factor,
  proton-transfer K). Lab charts can now run a reversed x axis.
- CARS Trainer resets: "Start over" on today's CARS passage deletes today's
  set (and its answers) so it can be started again, and "Reset CARS from my
  files" deletes every CARS set made on that page from your files, after a
  confirmation that says how many sets and answers go. AI-written passages,
  exams, mixed sets and your question files stay. No migration.
- 🧲 Science Lab, Physics batch: electrical circuits (series, parallel and
  R₁ + R₂∥R₃ with every voltage, current and power, plus RC charging), fluid
  dynamics (continuity, Bernoulli, Poiseuille r⁴), pressure and buoyancy
  (four fluids, floating fraction, gauge pressure with depth), refraction
  (Snell, critical angle, total internal reflection), lenses and mirrors
  (thin-lens equation with a live ray diagram), waves and sound (Doppler,
  decibels, string/open/closed harmonics), forces and motion (projectiles on
  Earth, Moon and Mars) and work and energy (ramp with friction, energy
  bar chart). Lab charts now break a line at an asymptote and keep marker
  labels inside the chart.
- 🧪 Sandbox mode (/sandbox, sidebar above Settings): try features, test
  questions, simulate exams and troubleshoot without touching real study
  statistics. Answers, sessions, tasks, exams, attempts, mistakes, flashcard
  reviews, scores and goals go to a separate store in this browser; topics,
  notes, flashcards and mnemonics are edited on sandbox copies; books, question
  files and notebooks are read-only. Banner on every page with "Leave sandbox";
  "Start over" erases the sandbox only. No migration.
- ⚗️ Science Lab, General Chemistry batch: acid–base equilibrium, titration
  curves, buffers, chemical equilibrium (ICE table, Q vs K, time course),
  Le Chatelier (N₂O₄ ⇌ 2 NO₂ with seven stresses, exact re-equilibration and
  van 't Hoff), gas laws (Boyle/Charles/Gay-Lussac plus van der Waals),
  thermodynamics (ΔG = ΔH − TΔS, crossover, K) and electrochemistry (10
  half-cells, Nernst, ΔG and K). pH everywhere comes from an exact charge
  balance, so dilute solutions and titration endpoints are right.
- 🧬 Question Mutation Engine: after a miss (or an unsure answer) in tutor
  mode, and from Question Training, "Make variations" asks the AI for 1–5
  original variations of that question: new numbers, new context, graph or
  table, reverse reasoning, cross-subject, experiment passage, or harder.
  Each one is grounded in pages from your own read textbooks when they cover
  the topic, any variation sharing an 8-word run with the original is thrown
  out, and a second blind solve must agree with the answer key or it is
  dropped. Kept variations are saved as a practice set "🧬 Variations · …",
  marked "AI-generated variation, not official AAMC or publisher material".
  New `ai` action `mutate_question` (FUNCTION_VERSION 2026-12-15a; redeploy).
- Fixed: going from one practice set straight to another kept the old
  set's mode and position; each set now opens fresh.
- 🔁 Reverse Flashcards (/training/reverse, also linked from Flashcards):
  you see the answer ("Apparent Km increases; Vmax is unchanged") and build
  the question: the mechanism and why. 30 built-in MCAT mechanisms
  (enzyme inhibition, hemoglobin, ADH, feedback loops, SN1/SN2, optics,
  circuits, operant conditioning, inheritance…), or your own text
  flashcards back to front. Type or say your answer, reveal the mechanism,
  see which key ideas your answer mentions (a simple word match, labelled
  as such) and grade yourself; missed and new cards come first. Uses the
  `question_training` table. No AI.
- 🙈 Blind Review: when a timed practice set ends (after the confidence
  ratings, before the answer key), pick questions to revisit with no clock;
  flagged, omitted and unsure/guessed ones are picked for you. Answer each
  again with a new confidence and optional reasoning, then see timed vs
  untimed side by side (right both times / fixed without the clock /
  changed a right answer / wrong both times). Saved per question with the
  original answer, confidence and time, the revised answer, confidence,
  reasoning and final correctness; Question Training compares timed and
  untimed accuracy and gives a takeaway after 8 reviewed questions. "Skip,
  show the answer key" keeps the old flow. Not offered inside full-length
  exams. Uses the `question_training` table. No AI.
- 🕵️ Distractor Detective: after a miss in tutor mode, "What trap got you?"
  logs the trap behind the choice you picked in one tap (10 kinds: true but
  irrelevant, wrong relationship, opposite direction, wrong units, unsupported
  assumption, misread data, confused terms, extreme language, answers a
  different question, outside the passage), with a defense tip. The drill
  (/training/detective) shows the right answer of a question you've already
  answered (misses first) and asks why each wrong choice is wrong: pick the
  trap, say why, then check yourself against the explanation. Question
  Training shows the traps that catch you (all time and last 30 days) and
  your most common trap once it has caught you 3 times. Uses the
  `question_training` table from the Predict the Answer migration. No AI.
- 🔮 Predict the Answer: a "Predict before choices" switch on practice sets
  (tutor mode). The choices stay hidden while you write (or say) your own
  answer; reveal them, tap the choice that matches your prediction (or
  "None of them"), then answer as usual. Each answer is sorted into
  prediction held / choices helped / choices misled you / wrong prediction
  / missed, shown right after the answer and summarized on the new
  Question Training page (/training), with a takeaway after 10
  predictions. Saved in the new `question_training` table (needs migration
  20261215000100 → supabase-question-training.sql). No AI.
- 🧮 Mental Math (/mental-math, under Practice): no-calculator drills for 14
  MCAT calculation skills (scientific notation, logs, exponents, fractions,
  estimation, percentages, ratios, unit conversions, dimensional analysis,
  square roots, proportional reasoning, graph reading, equation rearranging,
  MCAT shortcuts). Problems are built by fixed rules, so every answer is
  exact; wrong choices are the classic slips. Practice 10 (with a
  how-to after each) or 1- and 2-minute races with personal records per
  skill and for mixed sets. Levels adapt per skill (3 quick right answers
  up, 2 misses down). Accuracy over the last 20, average time and race
  history are saved in your profile. No migration, no AI.
- 🧪 Study Method Experiment (/methods): for 8 methods (textbook, video,
  flashcards, practice, teaching aloud, diagrams, handwritten notes,
  simulations), accuracy on never-seen questions in the same area 1, 7 and 14
  days after studying, plus the difference from your usual first-try accuracy
  there. Sample sizes, likely ranges and caveats shown; cells wait for 10+
  answers. Episodes come from existing data, plus a one-tap log saved in
  profile preferences (`methodLog`; no migration).
- ⚗️ Science Lab (/lab), Biochemistry batch: seven interactive simulations
  (Michaelis–Menten, enzyme inhibition, Lineweaver–Burk, protein structure and
  folding, amino acid charge, metabolic pathway regulation, hemoglobin O₂
  curve). Each has Explore (sliders, drag on the graph with finger or Pencil),
  Predict (commit first, then see the model's outcome) and Challenge (fresh
  numeric or applied problems with worked steps). Equations, assumptions and
  sources are shown; everything is computed in the app, no AI. Your record is
  saved in profile preferences.
- 🔀 Confusion Library (/confusions): ten look-alike pairs (reinforcement,
  punishment, SN1/SN2, E1/E2, inhibition, interference, validity/reliability,
  accuracy/precision, sensitivity/specificity, prokaryotic/eukaryotic) side by
  side with the one question that tells them apart, traps, a sorting
  challenge, links to Content Map codes, mnemonics and the lab. Suggests pairs
  from your mistake notes and new comparisons from phrases like "confused X
  with Y"; you can make your own.
- Mnemonics page accepts `?section=` (used by the research-skills links).
- 🔦 Blind Spot Detector (/blind-spots): finds where study activity may look
  like mastery: reading/video/notes without practice, strong flashcards with
  weak passage questions, leaning on familiar (repeat) questions, videos with no
  recall afterwards, topics repeatedly put off, areas not tested in 21+ days,
  studied-but-barely-tested areas, and untimed vs timed gaps. Each finding shows
  its numbers and adds a next step to today's plan in one tap (no migration).
- 🔋 Mental Endurance (/endurance): how accuracy, speed and guessing change
  across a sitting or full-length. First vs last 20, quarters, hour into the
  sitting, time of day, passage reading speed, before/after breaks, after hard
  passages, guessing toward the end and the drop-off point. Timed tests are
  laid out by question order and time spent. Every figure shows its count and
  likely range; trends wait for 3 sittings of 10+ answers; differences are
  only called when the ranges don't overlap (no migration).
- 🧭 Socratic tutor on misses: in tutor mode a fresh miss keeps the right
  answer hidden and offers "Find my mistake". The AI starts from what you
  picked and your "Why did I pick that?" notes, asks one leading question at
  a time (up to 3 replies, typed or spoken), then wraps up by naming the
  step that went wrong. A tutor turn that gives the answer away is
  rejected. What you found is saved on the attempt (what_learned) for Exam
  Review. "Just show me the answer" is always one tap away. Needs the `ai`
  redeploy (FUNCTION_VERSION 2026-12-14d). No migration.
- 🔬 Experiment Passages (/experiments, under Practice): search recent papers
  (last two years, with an abstract) on Europe PMC by topic or one-tap topic
  chips per section, read the abstract, and have the AI write an original
  MCAT-style experiment passage with 5 questions (design, results,
  background). A results table only when the abstract states the numbers;
  any passage with a number that is not in the abstract is thrown away. The
  source (title, journal, year, DOI) is printed under the passage. Passage
  tables now render as real tables in tutor mode. Needs the `ai` redeploy
  (FUNCTION_VERSION 2026-12-14c). No migration.
- 🔥 Pacing heatmap on Timing Drills: average time per question by section ×
  passage / stand-alone (and AAMC skill 1–4 when the question has one),
  coloured from quick to very slow against AAMC pace, with % right and the
  answer count in each cell, plus "Where your minutes go" (time over target).
- ⏭️ Skip-and-return drills: a Timing Drills option. Once a question passes
  its target time you're nudged to guess, skip and come back; the last
  question offers "Return to skipped" and the return pass is marked. Recent
  drills show how many you skipped and how many of those you got right on
  return (kept on this device). No migration.
- 🔀 Mixed Practice (/mixed, under Practice): interleaved sets of 10/20/30
  questions that jump between topics and sections, up to 40% due spaced
  redos, up to 40% from weak topics that are due, the rest fresh (unused
  first) from your own question files. No topic twice in a row when it can
  be avoided. Colourful preview of the order and why each question is there;
  tutor or timed (AAMC science pace). Same mix all day until started.
  No migration.
- 🎯 Confidence Calibration (/calibration, under Progress): compares each
  confidence tap (💯 sure … 🎲 guessed) with how often it was right, against a
  labelled reference line; flags overconfident / underrated feelings after 5
  answers; lists 🍀 lucky guesses and ⚠️ sure-but-wrong misses (click to
  reveal, one-tap redo set); content areas you under- or over-rate. Tutor
  mode now rates confidence with one-tap coloured chips instead of a menu.
  No migration (uses answers you already rate).
- 🧹 Settings → Clear blank-page recall: removes saved recall attempts,
  drawings and the misses recall logged in the Mistake Notebook (after a
  confirm). Other notes, mistakes and Content Map progress stay. The weekly
  debrief on the Coach no longer counts blank-page recall misses as question
  mistakes, so they stop driving its "recurring mistake" and suggestion.
- 🙈 Hide a coach step: every step on Today's Coach (Coach page and Dashboard)
  has a hide button: "Hide today" or "Stop showing". Hidden steps are listed
  under Today's focus with "Show again" / "Show all again" (this device,
  localStorage mcat-os:coach-hidden).
- 🗓️ Settings → Clear a plan: remove the not-yet-done tasks of one plan MCAT
  OS built (content review schedule, AAMC materials schedule, Content Map
  blocks, weekly debrief changes, check-in reviews), after a confirm. Done
  tasks and your own tasks are kept. No migration.
- Knowledge Map: one road map with a clear start. The order now puts every
  area after everything it builds on in any section (it used to only check
  within a section, so 1A said "learn 5B first" while 1A was step 1). A
  "Start here / Your next step" card, step numbers on every area, tabs for
  each section's own order (plus CARS as a daily track alongside), and
  "Builds on (earlier steps)" / "Next: step N" in the area panel. The review
  schedule builder and the Coach use the same order.
- ⏸️ Suspend / unsuspend a whole flashcard deck (Flashcards → deck ⚙ options),
  like Anki: every card in the deck and its nested decks is kept with its
  progress but never comes up until unsuspended. Suspended decks show a
  "Suspended" tag (or "n suspended" when only some cards are). No migration.
- Equation Drills: Upload an equation sheet (PDF, photo/screenshot or text
  file). "Quick scan" (no AI) finds "Name: formula" lines; "Read with AI"
  (new `extract_equations` action, FUNCTION_VERSION 2026-12-14b) also
  reads scanned pages and photos, writes LaTeX and picks up what the
  symbols mean. Review, untick, edit, pick a section, then they join your
  drills and the sheet (marked 📥, deletable). Saved in your profile
  preferences (`myEquations`, up to 150). Shares the file reading with the
  mnemonic upload (`src/lib/docImport.ts`).
- Mnemonics: word acronyms (SNOW DROP, FLAT PEG, PVT TIM HALL…) show as
  one row per word, so they read across and line up down the columns.
  Pieces that go together share a colour (S+D, N+R, W+P in SNOW DROP;
  FLAT vs PEG; SAME DAVE pairs). Your own: tick "Letters in the same
  column go together", with a live preview while you edit.
- Weekly debrief on the Coach page: one thing that improved (accuracy by AAMC area
  or science skill against the 4 weeks before), one mistake that keeps coming back
  (Mistake Notebook type, else an area missed 2+ times, else losing between your
  last two choices) with your own notes quoted, and one suggested change for next
  week (e.g. "Add a 15-minute graph and experiment drill next week?"). One tap
  adds it to the planner on your first study day next week. No migration.
- "Why did I pick that?" in tutor-mode practice sets and the CARS Trainer: before
  you submit, tap the two choices you were between and jot what decided it; CARS
  passages also ask "Which line in the passage supports your choice?" (with a
  button to use highlighted text). After the answer shows, and again in Exam
  Review, you see your pick beside the answer, whether the right answer was your
  runner-up, and a box for why the wrong answer looked convincing. Exam Review
  adds a card counting misses where the answer was your other choice vs not in
  your two. Stored in the existing attempt fields (no migration).
- Blank-page recall (/recall, Practice menu, and a button on each Content Map topic):
  your notes stay hidden while you type or draw (handwriting canvas) everything
  you remember. Then the AAMC outline points appear beside your attempt with
  your own notes; mark each Got it / Partly / Missed. Saving keeps the attempt as a
  note (and the drawing as a handwritten note) on the topic, ticks the points you
  got on the Content Map, and can send each missed point to Mistake to mastery.
  No migration.
- Mistake to mastery on the Mistake Notebook: every mistake climbs
  Logged → Fixed (you write the rule) → Redone (a fresh try right, due the
  next day) → Mastered (right again a week later). A miss drops it back to
  Fixed. Shows the ladder with counts, what's due, a dot per try, and makes a
  flashcard from the mistake and its fix. Needs migration 20261214000400.
- Content review schedule can break each area into its AAMC Content Map
  subtopics (on by default): one task per subtopic in outline order, areas
  still in the Knowledge Map road-map order, the area's reading on its first
  subtopic, subtopics at Practicing/Ready to Review skipped. Planner tasks
  about a subtopic link to it on the map; the map has "Plan my content review".
- Mnemonics: Upload a PDF, photo/screenshot or text file of mnemonics you
  found. "Quick scan" (no AI) finds simple "ACRONYM: what it's for" lists;
  "Read with AI" (new `extract_mnemonics` action, FUNCTION_VERSION
  2026-12-14a) reads any layout, including scanned pages drawn as
  pictures, and suggests AAMC areas. Review, untick or edit, link a topic,
  then save. Needs the `ai` redeploy for the AI part.
- 💬 Study buddy nudges (opt-in per link): Settings → Study buddy link →
  "Let them send me nudges". Your buddy's page then has quick nudges and a
  short message box (≤280 characters, 5 an hour / 20 a day per link). Nudges
  show in Settings (with a count in the top bar) and go to your phone within
  the hour if notifications are on. Migration 20261214000300
  (supabase-buddy-messages.sql): buddy_messages, buddy_links.allow_messages,
  buddy_send(); `notify` NOTIFY_VERSION 2026-12-14a (redeploy).
- AAMC Content Map (/content-map): the official outline ("What's on the
  MCAT Exam?", AAMC © 2020) as a study path. 150 subtopic headings and their
  bullet points across all 31 content categories, with codes, disciplines and
  concept shares; CARS tab (passage practice + the three CARS skills) and a
  Reasoning skills tab (the four scientific inquiry skills with the AAMC's
  "questions will ask you to…" lists and your accuracy per skill).
  Each subtopic has a page with four statuses (Not Started, Learning,
  Practicing, Ready to Review), outline points to tick (coverage), practice
  logging with mistakes (accuracy, kept separate, "No practice yet"), spaced
  reviews, attached videos/chapters/decks and "Add to my plan". Progress
  lives on an ordinary topic (link one you already have). Filters for
  section, status and due reviews, plus search. "Study next" card on the
  dashboard and map: due reviews, then repeated misses, then started topics,
  then the next uncovered topic that fits today's free time, with the reason.
  Needs migration 20261214000200.
- Mnemonics page (/mnemonics): 44 widely used MCAT mnemonics with AAMC codes
  (FLAT PEG, CADET face right, OIL RIG, glycolysis and Krebs sentences,
  Piaget, OCEAN…), each piece a colourful tap-to-reveal tile; search and
  section/AAMC filters; a recall game that marks each "I know it" or
  "Learning"; save a built-in one or write your own (acronym builder from a
  list, "Suggest one with AI" through the existing card_help action),
  linked to AAMC areas, a topic and a flashcard ("Mnemonics" deck).
  Topic pages list their mnemonics. Needs migration 20261214000100.
### Fixed
- CARS passages from question files: the file reader gave every question the
  first passage in a book (each later passage was dropped as if it were the
  last question's explanation), and a long question such as "Assume that…" or
  "Suppose…" was cut in two with its first sentences saved as a "passage".
  Now a new passage (with a "Passage II" heading, or any long text with no
  answer in it) goes with its own questions, and a numbered or scenario
  question stays whole. Press "Read all again" in Question Bank → Question
  files to re-read files imported before this fix. No migration.
- Mnemonics: built-in mnemonics you saved before the word rows and pair
  colours came in (SNOW DROP, SE PI, FLAT PEG…) now show in the new layout
  too, keeping your own wording. Copies whose letters you changed stay as
  you left them.
- Notifications: when a test push fails, Settings now shows the real
  reason per device (which step failed, or the push service's own answer)
  instead of pointing to the logs. `notify` (2026-12-10d) also trims
  spaces/quotes from pasted secrets, checks the private key's length, and
  falls back to PKCS#8 when a runtime won't import the key as JWK.
- Notifications: "Send a test" found 0 devices because the `notify`
  function read them as the service role, which new Supabase projects don't
  grant table access to. The test now reads your devices as you, and shows
  per device what the push service answered. Migration 003000 grants the
  service role read access for the hourly reminders. Redeploy `notify`
  (version 2026-12-10c) and run supabase-notify-grants.sql.
- Notifications: the `notify` function no longer uses the web-push npm
  library (its Node crypto calls can fail in Supabase's runtime); it now
  encrypts and signs pushes with the built-in Web Crypto API. Opening the
  function's address shows whether it is running and has its keys, and the
  Settings card no longer says "not deployed" for every failure: it tells
  apart not deployed, Verify JWT on, and a function that crashed. Redeploy
  `notify` with the newest notify-edge-function.ts.
- Video library: adding playlists that share videos (for example a
  "Master Playlist" plus subject playlists) failed with "ON CONFLICT DO
  UPDATE command cannot affect row a second time". Each video is now saved
  once, filed under its smallest (most specific) playlist. Channels now
  load up to 1,000 playlists (was 200), the picker says when a channel has
  more, and an empty filter on Khan Academy suggests topic words instead.
- Video library: adding YouTube links failed with "Failed to execute
  'fetch' on 'Window': Illegal invocation" (the browser's fetch was called
  on the wrong object). Pasting several channels now lists playlists from
  all of them, with a filter box (for example "MCAT").
- Data Drills: answered items came back unanswered after leaving the page.
  Your answers are now saved as you go, so done items stay done. The "Your
  drills" chart is now one labelled column per day instead of one wide block.
- Formulas: question passages, stems, choices and explanations (practice,
  timed tests, exams, Exam Review) and flashcards now typeset $…$ formulas
  instead of showing raw dollar signs. Book text that lost its subscripts
  ("H2O", "CO2", "10^-7") is shown as H₂O, CO₂, 10⁻⁷; words like B12 or PE1
  are left alone.
- CARS Trainer stuck on "Loading your CARS practice…": the page now shows your
  stats right away and loads passages from your question files on their own,
  several requests at a time. Pages also no longer restart loading every time
  you come back to the tab (a new sign-in object made every page reload).
- Predicted score: removed the 🔮 next to the title.
- Vercel no longer builds a preview for every `claude/*` and `codex/*` branch
  push, only `main`. The free plan allows 100 deployments a day, and previews
  used them up on 2026-12-10, which blocks the live site from updating.
- Timing Drills: Bio/Biochem (and any section) was missing from "Your pace" when
  its answers came from a question file without AAMC category tags. Answers are
  now also sorted by the file they came from (e.g. "UWorld Biology"), and every
  section always shows, with a "pick it for your next drill" link when empty.
- AI Tutor: "Could not search your sources: canceling statement due to statement timeout" on big libraries with common words (e.g. "polar vs non polar amino acids"). Search now looks for pages with all the words first, then two, then any, ranks at most 3,000 pages per step and reads text only for the pages it returns; short bits like "vs" are ignored. About 20× faster on a 60,000-page test library. Needs migration 002400.
- Phones and iPads: no screen scrolls sideways any more. Long words, links
  and file names wrap; one-column layouts can shrink; card headers wrap
  their buttons below the title; the flashcard heatmap and the analytics
  week table show fewer weeks when narrow. Side-by-side layouts (notebook
  panels, review schedule, notes, Knowledge Map) now switch by the space
  next to the sidebar instead of the screen width, so on an iPad the
  notebook chat is full width instead of a thin column. Checked every page
  at 360, 390, 768, 820, 1024, 1180 and 1366 px.

### Changed
- Quick Recall: ages follow the lesson (identity 12 to 18, intimacy 18 to 40,
  phallic 3 to 6), and more Psych/Soc choices that could both be right are kept apart.
- AI Tutor answers faster: a chat question now sends Gemini only the part
  of each found page that is about the question (up to 10 pages, about a
  third of what it sent before), and when Gemini says it is busy the `ai`
  function tries gemini-3.5-flash at once instead of making you wait.
  Set the GEMINI_FALLBACK_MODEL secret to change it, or to "none" to turn
  it off. Needs the `ai` redeploy.

### Added
- 👯 Study buddy link (Settings): a private, unguessable link a friend can
  open without signing in. It shows only numbers for the last 7 days (study
  time, questions and % right, cards reviewed, plan tasks done, streak,
  days to the exam), the titles of your planner tasks for today and the
  next 6 days, and an optional name you choose. No books, notes, task notes,
  cards, questions or email. Turn a link off at any time. Migration 20261213000100
  (supabase-buddy-links.sql): table buddy_links and buddy_progress(), the
  only thing signed-out visitors can call.
- 🔁 Sync with Anki (Flashcards page): two-way sync of card text with Anki
  on your computer through the free AnkiConnect add-on (code 2055492159).
  Pick which MCAT OS decks go to Anki and which Anki decks come here; edits
  on one side are copied to the other, and when a card changed in both
  places you choose which to keep. Cards are linked by their Anki note
  (from .apkg import or a pull) or an `mcatos::<id>` tag on pushed notes.
  Nothing is ever deleted, review history stays in each app, and notes with
  pictures, sounds or clozes are only edited in Anki. Works from Chrome,
  Edge or Firefox on the computer where Anki runs. No migration.
- 📸 Cards from a photo (Flashcards page): take or choose a photo of your
  notes, a textbook page, a slide or a whiteboard. It is shrunk in the
  browser (≤1600 px JPEG), the AI you chose for "Writing" (Gemini, OpenAI or
  Claude) writes cards only from what it can read, and you keep the ones you
  want (deck Photos::<date>, labelled AI). The photo isn't saved. `ai`
  action photo_cards; needs the `ai` redeploy.
- ⏳ Focus timer (/focus): Pomodoro-style focus blocks (Classic 25/5, Deep
  50/10, MCAT section 90/10, or your own) with a long break every few
  rounds, a progress ring and a countdown in the top bar and browser tab on
  every page. Background sounds made in the browser (brown, pink, white
  noise, soft rain) and a chime when a block or break ends. Each finished
  block is logged to the Study Log, tagged with the activity, subject and
  planner task you picked; stopping early logs only the minutes that ran.
  Breaks never start the next block by themselves. Points: +1 for every
  full 10 minutes in a logged study session. No migration.
- 📝 Video notes: in the video player, "Make notes" has Gemini watch the
  lecture (public videos up to 3 hours; low resolution, about 100 tokens a
  second) and write a summary, key points with times you can tap to jump
  to, flip term cards and a short quiz, all labelled AI. Or paste the
  transcript and your chosen AI uses only that. "Make flashcards" turns the
  terms (and quiz questions) into cards in a Videos::<playlist> deck. Notes
  are saved on the video, so they are made once. Needs migration 003100
  (supabase-video-notes.sql) and the `ai` redeploy.
- 📺 Video library (/videos): paste a YouTube video, a course playlist or
  a channel (then pick its playlists). Real titles, lengths and thumbnails
  come from YouTube (read-only Google sign-in). The AI sorts each video into
  AAMC areas from its title and description (labelled "AI guess"; change
  them any time). Browse by AAMC area or by playlist, filter by section,
  channel or watched, play inside the app (privacy-enhanced embed), mark
  watched, and add a video to today's plan sized to its real length. Topic
  pages list the videos for their areas. Needs migration 002900 and the
  YouTube Data API turned on in Google Cloud.
- 🔔 Phone notifications (free web push): Settings → Notifications. A
  morning plan (tasks planned, flashcards due, misses to redo) and an
  evening nudge (daily check-in, and a heads-up when the study streak needs
  a session today), each at a time you choose, per device. Nothing is sent
  when there is nothing real to say. iPhone/iPad: the card walks through
  Add to Home Screen first (Apple only allows it there). Needs migration
  002800, the hourly schedule SQL, the `notify` function and 3 secrets.
- 🎚️ AI per task (Settings): choose the company and model separately for
  reading & sorting books, teaching & tutor, writing questions & cards, and
  quick help. For example, Claude Haiku for Read & tag and Claude Opus for
  the tutor. Tasks left on "Same as the main choice" follow AI provider.
- 🤖 Claude as a third AI choice: Settings → AI provider → Claude
  (Anthropic), with a model picker. Sonnet 5.5 is the default (fast, $2/$10
  per million tokens), Opus 5.5 is for hard explanations ($4/$20), and Haiku
  5.5 is the cheapest. Answers use strict JSON output, so they always fit
  the app. If a safety check declines a request, the API retries on a
  suitable model in the same call. Needs the ANTHROPIC_API_KEY secret and
  the `ai` redeploy (version 2026-12-10c).
- 📁 Uploads go to your Google Drive: Resource Library → Upload now puts
  files in a "MCAT OS" folder in your Drive by default (15 GB free, no 50 MB
  limit), with only the link and details saved in the app. Google asks once
  to let MCAT OS add files (`drive.file`: it can only see files it made).
  PDFs are also kept on this device so the reader opens them straight away.
  "App storage" (Supabase) is still there as the other choice. Uploading to
  Drive also works in local mode.
- 📖 Book reader: your PDFs (from Drive or uploads) open inside the app at
  /library/:id/read instead of jumping to Google. Select words to highlight
  them (4 colours), pin typed notes, write with the pen or highlighter pen
  (Apple Pencil pressure, "Pencil only" lets fingers scroll), erase ink, zoom,
  jump to a page, and it reopens where you stopped. A side list shows your
  marks, Pencil pages and notes linked to the book. A highlight can become a
  flashcard (deck "Book highlights") or a question for the AI Tutor. Book
  links, notebook citations and note links now open the reader at the page.
  The book is kept in this device's browser storage after the first open, so
  it opens instantly and without Google sign-in next time. Needs migration
  002700 (book_marks).
- 🎭 CARS Trainer → By passage type: accuracy and minutes a passage for
  humanities vs social sciences passages. Sorted by the words in each passage
  (a labelled best guess; unclear ones go to "Not sure"), minutes only from
  fully timed passages.
- 🔔 Coach → Weekly plan reminder: pick a day and time and download a
  repeating "Plan your MCAT week" event with an alert for Apple, Google or
  Outlook Calendar (free, no email service). Your next 7 days of open tasks
  as text, with "Send to my phone" (share sheet) and Copy.
- Data Drills: trends by kind of item (graph, table, design, statistics),
  "How to work it" lessons for each kind (steps, a common trap, and a link
  to ask the AI Tutor), and a "Past drills" log to reopen any earlier day.
- AI Tutor and notebooks: older questions fold into a "Past questions" list,
  so the newest answer isn't buried. Nothing is deleted.
- Dashboard "Today's plan": the next 5 open tasks with "Show more", and
  finished tasks move to a "Done today" list at the bottom, crossed out.
- 😴 Coach → Sleep and test-day routine: log when you went to bed and got
  up; the last 14 mornings show hours slept and whether you were up on your
  test-day time (within 30 min of your test-day rhythm). Plus a test-day
  checklist (confirmation, ID, route, snacks, layers, light day before,
  alarms). Highlighted in the last 14 days before your exam. Synced to your
  account.
- Σ Equation Drills (/equations): 85 MCAT equations (physics, chemistry,
  bio/biochem, stats & research). See the name, pick the formula out of 4;
  the ones you know least come first. Full equation sheet with units and tips,
  ✓ on the ones you know. Progress synced to your account.
- 🌅 Yesterday's misses: a quick morning quiz (Coach and a Dashboard card) on
  the questions you got wrong yesterday and haven't got right since, up to 10.
  Practice only: it doesn't save answers, so scores and the 3/7-day redos are
  unchanged.
- 🎨 More ways to make it yours: 15 colors (new coral, lime, indigo, sky,
  brown, slate), about 80 emoji in groups (study, science, mood, nature, fun)
  plus any emoji from your keyboard (kept whole, like 👩‍⚕️). Notebooks now
  pick their color and icon in Notebook settings, next to Rename, instead of
  the small palette on the card.
- 👁️ Settings → Show or hide: switch off the pop-up pencil, points and levels,
  the daily line, confetti, or any sidebar page. Nothing is deleted; synced
  to your account (profiles.preferences.visibility).
- ⭐ Your level on every page: a badge in the top bar with "N pts to Lv X"
  and a progress bar, confetti when you level up, and a bigger "points to
  next level" line plus how to earn points on the wins card.
- 💬 Daily line on the Dashboard: a pep talk or science joke a day with the
  real countdown to test day (written for MCAT OS).
- 🧠 Psych/Soc term cards (Flashcards): a starter deck of 170 key terms for
  AAMC areas 6A–10A, one deck per area under "Psych/Soc terms". Pick areas,
  peek at the terms, and add them; terms you already have are skipped. The
  definitions are short general-knowledge summaries written for MCAT OS, and
  every card says so, so check them against your own book.
- 🚦 Readiness gate (Coach and Score Log): two plain checks from your own
  records. 1) Your last 3 AAMC full-lengths all at or above your target score,
  shown as three tiles. 2) Content gaps down to zero: every AAMC area that is
  weak in your answers (40%+ missed with 5+ answers) or not reviewed yet,
  weak ones first. Not a prediction; CARS counts only in the scores.
- 🗣️ AI Tutor → Explain it back (active recall): pick a topic, explain it from
  memory (typed or said out loud), and the AI checks it against your own read
  pages only: what you got right, what you left out and what to fix, each with
  page numbers, plus a follow-up question and its 0-4 rating (labelled as the
  AI's judgment). Saved in the tutor chat. Needs the `ai` redeploy.
- 🧪 Experiment & Data Drills (/data-drills): six quick items a day on reading
  line and bar graphs, tables (proportions, not raw counts), experiment design
  (independent/dependent variable, control, confounds) and statistics
  (p-values, correlation, error bars, error types, power, skew). Written by the
  app from its own templates (no AI, no copied questions), the same set on
  every device for a given day; explanations after each answer; daily streak
  and a 14-day chart saved to your account.
- 🔎 Full-length debrief (Score Log → 🔎 Debrief on any full-length). Day 1:
  sort every miss by section, question # and topic into Content, Misread,
  Timing or Reasoning, and note why you picked your answer (It sounded right,
  Outside knowledge, Down to two, Guessed, Changed my answer, Rushed). Day 2:
  each miss gets a fix suggestion, links (Timing Drills, flashcards, redo),
  "Add a review to today" for content misses, a "What I did" note and
  Mark fixed. "Debrief trends" on the Score Log shows each exam's mix of misses,
  the reasons behind wrong picks, and plain findings with their counts.
  Needs migration 002600 (supabase-fl-debrief.sql).
- 📦 AAMC Materials (/aamc): check off the official AAMC material (Sample Test,
  Practice Exams 1–6, question packs, Independent Question Bank, Section Bank
  Vol. 1–2, CARS Question Bank) with questions done per product, or skip what
  you don't have. Full-lengths logged as AAMC in the Score Log tick themselves.
  A schedule puts one full-length a week on your chosen day, the last one a week
  before test day (so the last four sit in the final four weeks), each with a
  two-day review; packs first, Section Bank in the last 8 weeks, CARS
  throughout; rest days and days off respected. "Add to my plan" creates
  planner tasks, and "Update my plan" replaces only its own open tasks.
  Progress is saved to your account (profile preferences; no new migration).
- Pop-up scratch pad on every page: a side tab opens a whiteboard you can
  keep small or make big, draw with Apple Pencil or a finger (palm rejection
  once a pen is seen), pick from 5 inks, erase, undo, start a new sheet, and
  save the sheet as a handwritten note. Minimizing keeps your sheet.
- 🎨 Make it yours: pick a color and an icon for each kind of task (Settings), and for each flashcard deck, note and notebook (their 🎨 button). The month calendar now shows small colored task chips with icons and titles instead of bare dots; planner rows show the icon too. Saved to your account (migration 002500) so every device matches, and kept on this device until then.
- 🔮 Predicted score (estimate) on the Score Log and each full-length's review, next to your AAMC-based range: your last 60 days of practice (20+ answers a section) mapped onto 118–132, tuned by how your logged AAMC scores compared with your practice at the time (shift capped at 4 points). Always labelled as an estimate, never an AAMC score.
- Fun layer: a "🎉 Today's wins" card on the Dashboard with points (from real answers, right answers, flashcard reviews, finished tasks, full-lengths and check-ins), levels with names, three small daily goals with colored progress bars, and a surprise pick-me-up (tap for another; written for MCAT OS, not quotes from anyone). Confetti when you finish a practice set, a timed test or a full-length, and once a day when all three goals are done. Confetti is skipped when your device asks for reduced motion.
- Test-day mode for full-length exams (🎬 switch on the section screen): no pause, an exam-style bar with Navigation and Flag for Review, a timeline of the whole day (tutorial, sections, 10/30/10-minute breaks, end-of-day questions) with clock times, and breaks that run on the clock: coming back late takes that time off the next section, like the real test.
- Weak topics on repeat (Exam Review): topics where you missed 4+ of your last 10 come back 1, 3, 7 and 14 days after you practise them, stretching out as you string together good days (60%+ right). "Practise 10" builds a set from your files (fresh questions first), or from your past answers in that topic. Topics you've turned around show as 💪. The coach adds a "Practise …" step when one is due.
- Full-length exam review: for each section, how you spent your time (pace vs AAMC, questions that took over twice the pace, time on right vs wrong answers), how sure you were (right/wrong × sure/unsure), and a score range taken only from your own logged AAMC scores (last 3 within 60 days), never an estimate.
- CARS Trainer: "Today's CARS passage": one passage a day from your files
  (the same one all day), timed at 10 minutes with a clock on every
  question, a day streak, and "Review my reasoning", which opens Exam
  Review on just that set so you can tap Check my reasoning on each miss.
  Exam Review accepts ?set= to show one set.
- Settings → AI provider says whether the deployed `ai` function is up to
  date or needs redeploying (the function now reports its version).
- Timing Drills (/drills): short timed sets (5–20 questions) from your
  question files in one section, kept in file order so passages stay
  together, at AAMC pace or 15% faster. A clock for each question shows
  your time on it and how far ahead or behind pace you are. "Your pace"
  shows seconds per question against AAMC pace by section, how often you
  are quick, on pace or slow and how many of those you got right, with
  tips from those numbers. No migration.
- AI Study Coach: test-day rhythm. Set when your exam starts, how early
  you get up and how much you sleep, and see bedtime, wake-up, start and
  finish (7h 5m with breaks). "Add rehearsals to my plan" puts full-lengths
  at test time on a weekday every 1 or 2 weeks, leaving the last week free.
  The coach reminds you of your hours in the final weeks, or asks you to
  set them 6 weeks out. Saved on this device; no migration.
- Score Log (/scores): type in full-length practice exam scores (AAMC or
  other companies) with the four section scores; the total adds itself up.
  Shows latest, best, recent average and points to your target, a trend
  line with the target dashed, and section averages with the lowest one
  marked. The coach asks for a full-length when you are in the last 10
  weeks and none is logged in 14 days. "Reset my test data" can clear it.
  Needs migration 002300 (score_logs).
- Exam Review: spaced redo. Each missed question comes back 3 days later
  and once more 7 days after the miss; a wrong redo starts it over, and two
  right redos lock it in. "Redo n due questions" makes a set of the due
  ones, and the AI Study Coach adds a step when redos are due. Worked out
  from your answers, so no migration.
- Exam Review: "Check my reasoning" under each missed question. Type or
  say how you chose your answer and the AI (labelled with its model) says
  which kind of mistake it was, what you got right, where it went wrong,
  the right path step by step and what to do next time. "Save to Mistake
  Notebook" files it with a review date in 3 days. Needs the updated `ai`
  function (action reasoning_review). No migration.
- One updatable study plan: when you already have a schedule, the builder
  offers "Update it" (default). It re-plans from your start day in road map
  order, skips pages and practice sets you already finished, leaves time
  your own planner tasks take, and moves unfinished schedule tasks instead
  of copying them; tasks the new order no longer has are removed (finished
  tasks and your own tasks are never touched). A preview says how many move,
  are added, removed or stay. "Add a separate plan" is still there.
- The AI Study Coach (and its Dashboard card) says which areas this week's
  schedule covers and how many of its tasks are done, with a link to update
  the plan. The Knowledge Map's road map links to "Build or update my plan".
- Voice typing: a mic button next to the AI Tutor and notebook question box,
  the daily check-in answers, typed notes and the Mistake Notebook form. Tap
  to talk, tap again to stop. It uses the browser's free speech-to-text
  (Chrome and Safari may send the audio to Google or Apple to do this) and
  is hidden in browsers without it. No AI cost, no new package.
- AI Study Coach: "Your week" for this week or last (Monday–Sunday): days
  studied, planned tasks done, Study Log time, questions and raw percent,
  flashcard reviews, areas checked off and check-in moods, each compared
  with the week before. "For next week" gives simple rule-based tips that
  name the numbers they come from, and lists what confused you with an
  "Ask the tutor" link. No migration.
- AI Study Coach: a 2-minute daily check-in (how today felt as one of five
  faces, what you learned, what confused you, what to review, tomorrow's
  focus), saved once per day (migration 002200, table `reflections`). The
  next briefing turns it into steps: your focus, "Clear up" and "Review"
  (opening the AI Tutor with the question filled in, not sent), and asks
  for today's check-in until it's done. "Add review to tomorrow's plan"
  makes a 30-minute task. A coloured two-week strip and earlier check-ins
  to read back or delete. Included in export and in "Reset my test data".
- Settings → "Reset my test data": tick what to clear (study plan, study
  log, answers to sets/tests/exams, logged questions and Mistake Notebook,
  learned check-offs, goals), type RESET, and only those are cleared. Books,
  notes, notebooks, flashcards, topics and question files are never touched.
- Road map from the Knowledge Map: the review schedule builder has a new
  default order, "Road map: groundwork first" (an area comes after what it
  builds on in its section, sections mixed); the AI Study Coach shows "Next
  on your road map"; and the Knowledge Map lists the numbered road map with
  a link to build a schedule in that order.
- Dashboard: "Your coach today" at the top (countdown, phase and the first
  three steps from the AI Study Coach), and a real "Exam reviews" card in
  place of an old placeholder. A new widget now appears at its default place
  in a saved layout instead of at the bottom.
- Knowledge Map page (the last sidebar placeholder): all 31 AAMC areas per
  section with arrows from groundwork to what builds on it (usual prep-book
  order, labelled as general guidance), coloured by your status from your
  own answers and checked-off topics (learned, strong, weak, started, not
  started). Tap an area for its numbers, what to learn first and what it
  leads to; "Shore these up first" lists weak areas with shaky groundwork.
- AI Study Coach page (sidebar, was "Not built yet"): a daily briefing with
  days to the exam, your phase (content review, practice, final week), next
  goal, today/yesterday tasks, cards due and areas learned, then "Today's
  focus" steps in order (catch up, today's tasks, due cards, top findings
  from your answers, plan the week), each saying what it is based on and
  linking to the page. Rule-based from your own records; no AI cost.
- AI Tutor page (sidebar, was "Not built yet"): ask anything and get an
  answer only from the books you have read, with page citations. Search all
  books or one subject, and pick a style (just answer, explain simply, MCAT
  depth, step by step, quiz me back, analogy). Chats are saved in an
  "AI Tutor (whole library)" notebook.
- Google Calendar sync can give each task a time: blocks are placed in your
  free time (between hours you choose, with 10-minute breaks) instead of a
  stack of all-day events. Tasks that don't fit stay all-day.
- Sidebar "Goals & Milestones" and "Calendar" now open real pages (they
  still showed "Not built yet"): your goals with countdowns, and the study
  month with goal flags plus Google Calendar sync and the .ics download.
- Dashboard: "Week ahead" (planned time for the next 7 days with goal
  flags) and "Quick links" (favourite and recently opened resources) replace
  two out-of-date placeholders.
- Google Calendar: sync planner tasks into a separate "MCAT OS study plan"
  calendar (all-day, shown as free) after previewing every add, change and
  removal; and "Check my Google Calendar" on the content review schedule reads
  busy times (no event details) to suggest study hours per weekday. Narrow
  scopes only: calendar.app.created and calendar.freebusy.
### Fixed
- AI Tutor / notebook search timed out on a whole library ("canceling
  statement due to statement timeout"). Pages now keep their search words in
  an indexed column (migration 002100), so searching 25+ books takes well
  under a second.
- "Check my Google Calendar" read only the main calendar and could report
  no busy time at all. It now reads busy times from every calendar you show,
  says which calendars it checked, and explains when Google reports none.
- .ics export: semicolons in task titles are now escaped.
- Goals and milestones (migration 002000): dated goals such as full-lengths,
  finishing content review or a target score, with countdowns on the Study
  Planner, flags in the month view and "Next goal" on the Dashboard. With an
  exam date set, suggested dates (content done ~10 weeks out, a full-length
  every other week) can be added with one tap.
- Study Planner "Add to calendar": download tasks in a date range as an
  .ics file (all-day events with time and reading notes) for Google, Apple
  or Outlook calendars. Nothing is sent anywhere; no Google sign-in.
- Your usual week: in the content review schedule, set different study time
  for each weekday (work, church, classes) and add single days off. Each day
  gets only what fits; days the daily flashcards and CARS would fill are left
  free. Saved in this browser and used by Catch up too (days off skipped).
- Study Planner month view: whole weeks with done/total, planned time and
  coloured dots per task type for each day; missed days in red, finished
  days in green; tap a day to open it.
- Settings: delete your account (migration 001900, `delete_my_account()`):
  uploaded files are removed first, then every row, after typing DELETE.
  Local mode can erase this browser's data. Export now shows when you last
  exported, reports errors, and can remind you on the Dashboard every 7, 14
  or 30 days. The Anki integration now shows as available.
- Performance Analytics "Week by week": raw percent for each of the last 8
  weeks (with the number of answers), a table by exam section, and the
  change between the last two weeks with 10+ answers.
- CARS Trainer (/cars): start 1–9 passages from your own CARS question
  files (whole passages kept together, new ones first) or AI-written
  original passages (labelled), then tutor mode or timed. Tracks passages
  done, raw %, minutes per passage against the 10-minute AAMC pace,
  accuracy by CARS skill, week-by-week raw % and recent passages. CARS sets
  now always get CARS timing, even when their questions have no CARS tag.
- Performance Analytics "Why am I stuck?": simple rules over your answers,
  planner and flashcards (weak areas not reviewed yet, reviewed but still
  missed, sure-but-wrong, passages vs stand-alone, data questions, rushing,
  slow misses, misses not redone, card retention and backlog, unfinished
  plan, missing confidence ratings). Each finding shows the counts behind
  it and a next step, and only appears with enough data.
- Study Planner "Catch up": when tasks from earlier days are unfinished,
  either fit them (in order) into the first days that still have room under
  a daily limit, or push the whole plan back by the study days missed so
  order and spacing stay the same. Rest days are kept free; missed
  flashcard/CARS blocks can be skipped. Every move is previewed first.
- Content review schedule (Study Planner → Build a review schedule): spreads
  the AAMC content areas over the days you choose (start, days, hours a day,
  reading pace, rest days, mixed or one section at a time, preferred
  publisher). Each area gets real page ranges from your tagged books (split
  to fit the day, never the same pages twice) and then 10 practice
  questions; areas with no book say so honestly. Optional daily flashcards
  and CARS. Preview first, warns when it won't fit, and can replace an
  earlier schedule's unfinished tasks. No migration.
- Flashcards: "Still fuzzy? Ask AI" after flipping a card (opens by itself
  for cards missed 2+ times) and "AI help" in "Cards you keep missing":
  explain the card or make a mnemonic, clearly labelled as AI-written from
  general knowledge, and "Add to card" saves it to the card's Extra note.
  "Cards you keep missing" groups leech cards by AAMC area or deck and can
  add a review to the study plan. Needs the updated `ai` function
  (action `card_help`).
- Anki package import (.apkg/.colpkg, both the older and the current
  zstd format), read in the browser with sql.js: cards (including cloze),
  nested decks, tags, suspended cards, scheduling (Anki's FSRS values, or an
  estimate from SM-2 interval and ease) and review history (so streak,
  heatmap and true retention carry over). Pictures and sounds are uploaded
  privately (optional, with the size shown first) and shown on cards.
  Importing the same package again skips cards already imported. New
  dependencies: sql.js, fflate, fzstd.
- Cards have a "Show answer" button, and pictures and sounds on cards.
- Anki-style flashcard decks (migration 001800): a deck list with New, Learn
  and Due per deck and nested decks ("A::B"); per-deck options to rename,
  set a finish-by date (new cards a day spread to fit) or new cards a day,
  postpone due reviews, and delete the deck with its cards. Create empty
  decks.
- Studying is faster: the next card shows at once while the rating saves in
  the background (a failed save puts the card back and says so). Pause or
  delete a card while studying. Cards from missed questions show their
  passage; cards can have an "Extra" note on the back.
- Flashcard streak and review heatmap, "studied N cards today", and true
  retention (young/mature) tables; add-ons (confetti, a study cat, heatmap,
  retention) can be turned on and off.
- Performance Analytics (`/analytics`): what kinds of questions you keep
  missing, for all practice or one exam (`?exam=<id>`). Shows sure-but-wrong,
  unsure, slow (over 1.5× AAMC pace) and rushed misses; miss rate by section,
  reasoning skill and passage vs stand-alone; and AAMC areas ranked worst
  first (5+ answers to be ranked; the rest listed apart, with counts).
- Study plan from the analysis: tick weak areas and get a redo of misses plus,
  per area, content review (citing read chapters tagged to it), flashcards and
  10 practice questions (CARS: passages), spread over 3–14 days, then add the
  ticked tasks to the Study Planner. Exam results link to it. No migration.
- Exam Simulator can fill short sections with AI-written questions: science
  sections from chapters you've read (citing pages, via the practice-set
  writer), CARS with original humanities/social-science passages (new `ai`
  action `generate_cars`). Each question says whether it came from your
  files or was AI-written; anything that couldn't be filled is listed.
  Needs the updated `ai` function.
- Exam Simulator: full-length (or half-length) exams built from your own
  question files, sorted into Chem/Phys, CARS, Bio/Biochem and Psych/Soc by
  their AAMC tags or file name. Sections run in AAMC order as timed tests at
  the AAMC pace, with optional 10/30/10-minute breaks (kept across reloads),
  then raw percent per section and overall, with links to review. Sections
  without questions are left out and said so. Needs migration 001700
  (supabase-exams.sql).
- AI-written flashcards: on Flashcards, pick an AAMC area and part of a read
  chapter (up to 15 pages), and the AI writes up to 25 cards from those
  pages only, each answer ending with the book and page. Review them, leave
  any out, and save to a deck. Question files are never used. Needs the
  updated `ai` function (new `generate_cards` action).
- Flashcards with spaced repetition (FSRS, the scheduler Anki uses): decks,
  typed cards linked to a topic, a flip card to study with Again / Hard /
  Good / Easy (each showing when the card comes back), keyboard keys and
  undo, 20 new cards a day, paused cards, browse/edit/delete. Cards from
  missed questions (question and choices on the front, answer and
  explanation on the back). Anki "Notes in Plain Text" or CSV import and an
  export Anki can import. Dashboard "Flashcards due" and a flashcard box on
  each topic page. Needs migration 001600 (supabase-flashcards.sql).
  New dependency: `ts-fsrs` (the reference FSRS scheduler, MIT, no network).
- "Teach me" is now an interactive lesson: one small step at a time, each
  with a picture (a tappable flow, a cycle, a side-by-side comparison, or a
  formula with each symbol explained) and a quick multiple-choice check with
  the reason, then key takeaways, a score and a self-test. Page chips and
  "Fill gaps" marking work as before. Older lessons still open as text.
- Formulas and symbols are typeset (KaTeX) in answers, lessons, study guides,
  quizzes and mind-map notes; mind-map boxes, games and voices get readable
  text (ΔG°) instead of raw LaTeX. The tutor is asked to write formulas in
  LaTeX. New dependency: `katex` (typesetting; no network use).
- Content review check-offs: mark topics and subtopics as learned (round
  check on Subjects & Topics, "Mark as learned" on a topic's page), with
  progress per AAMC area, per exam section and overall, and a "Topics not
  learned yet" filter. Needs migration 001500 (supabase-topic-learned.sql).
- Timed test mode for any practice set, at the AAMC pace (95 min per 59
  science questions, 90 per 53 CARS): one clock, pause, flag, highlight,
  cross out choices, a review screen, confidence rated at the end, then
  answers and explanations. Omitted questions count as not correct.
- Exam Review page: every answered question judged by your latest try,
  filtered to missed or right-but-unsure, by section, with the explanation
  and a one-click redo set (up to 59 questions).
- Link chips open a preview instead of a new tab, so the note stays in view:
  side by side (split screen; bottom half on a phone) or as a floating pop-up,
  remembered per device. Books show the linked page (drawn with pdf.js, page
  forward/back, or the saved text), topics show their summary and notes,
  notes show read-only, and web links load in a sandboxed frame. "Expand"
  opens the full thing as before.
- Mind maps you can zoom into: tap a box, then "Zoom into …" to make a deeper
  map of just that concept (saved, so reopening is free). A trail at the top
  goes back to the overview, boxes with a deeper map show 🔍, and the map has
  zoom in/out buttons.
- "Fill gaps with general MCAT knowledge" (Studio switch, per device): where
  your pages don't cover something, chat, Teach me, study guides and mind maps
  may add it from the AAMC outline and general science. It is always marked 🌐
  ("Beyond your sources" box, dashed boxes, "General knowledge" chips) and never
  carries a page number; the `ai` function strips any page markers from it.
  Off by default; needs the updated `ai` function.
- Link chips inside handwritten notes: the new link tool drops a colourful
  chip wherever you tap, pointing to a book or file (at a page), a topic,
  another note, or a web address (http/https only). Tap a chip with a finger
  (or the scroll tool, or Enter) to open it; with the link tool, tap it to
  change or remove it; with the select tool, drag it. A book chip also adds
  the book to the note's "Written from" list. No migration needed.
- Visual, interactive study material (Salem is a visual learner):
  - Study guides are colourful: emoji idea cards, flip-cards for key terms,
    numbered process steps, and a self-test whose answers stay hidden until
    you tap "Show answer" (with an explanation and a "did you get it?" tally).
  - "Teach me" ends with the same tap-to-reveal self-check.
  - Mind maps get a colour per branch. Tap any box to see a short explanation
    and its pages, and to open its branch.
  - New Studio "Games": match terms to meanings, put a process in order, and
    sort items into groups (tap, or drag on a computer). Needs migration 001400.
  - Audio lessons: "Make it expressive" records the lesson once with lively
    Gemini voices (two hosts, about 9¢ for 7 minutes), saved privately so
    replays are free. Device voices stay free.
  - New colour tokens `tint-1`…`tint-6` for categorical colour.
- Handwritten notes outside notebooks: Personal notes and each topic page
  have their own handwritten notes (same Apple Pencil canvas, PDF import).
- Note links: a note (handwritten or typed) can be general or for a topic,
  and can list the books/files (and page) it was written from. Topic pages
  and the Resource Library show the notes back. Needs migration 001300.
- Partial eraser ("Rub out part") that removes only what it touches, next to
  the whole-stroke eraser.
- Audio lessons in notebooks (Studio → Audio lesson): a two-host
  conversation (Sam explains, Riley asks) written only from your sources,
  read aloud by your device's built-in voices (free, no extra AI cost), with
  play/pause, skip, speed, the current line highlighted, and the page under
  each line. Needs the updated `ai` function.
- Mind maps in notebooks (Studio → Mind map): a branching map of a topic
  built only from your sources, with branches you can open and close, the
  page under each idea (tap to read it), and an outline view. Needs the
  updated `ai` function.
- Handwritten notes in notebooks (GoodNotes-style, our own design): pages
  in portrait or landscape, or an endless whiteboard; blank, lined, grid or
  dotted paper; pen with Apple Pencil pressure, highlighter, eraser, typed
  text, pictures (move and resize), undo/redo, zoom, pinch and "draw with
  Apple Pencil only" so fingers scroll. Saves automatically. "Import a PDF to
  write on" turns any PDF (for example a GoodNotes export) into pages. Needs
  migration 001200. New dependency: `perfect-freehand` (MIT, ~3 kB) for
  pressure-sensitive ink.
- OpenAI as a second AI provider: Settings → AI provider switches every AI
  feature between Gemini and OpenAI and shows which keys the server has.
  Needs the `OPENAI_API_KEY` secret (optional `OPENAI_MODEL`, default
  `gpt-6.1-terra`) and the updated `ai` function.

### Fixed
- "Draw with Apple Pencil only" is now strict: only the Pencil draws; fingers
  and a mouse scroll and zoom, and a palm resting on the screen no longer
  interrupts a stroke.
- Deleting a notebook in local mode now removes its handwritten notes too.
- Gemini "prepayment credits are depleted" errors now quote Google and say
  where the prepaid balance lives, and a per-minute or daily limit whose text
  mentions billing is no longer reported as a billing problem.
- Notebooks (NotebookLM-style): one notebook per MCAT subject (one click
  creates Biochemistry, Biology, General Chemistry, Organic Chemistry,
  Physics, Psychology & Sociology and CARS), subtopics (your own, or one per
  AAMC category), and sources: chapters of read books tagged with the
  notebook's categories, plus any file or page range you add. Chat with the
  sources and the Studio's "Teach me" lessons and study guides answer only
  from those pages; every claim cites a numbered page you can tap to read,
  and anything the sources don't cover is said plainly. Needs migration
  001100 and the updated `ai` function (new `teach` action).
- Subjects & Topics shows what your library covers for each AAMC area:
  practice questions from your files, reading sources and pages, and a
  "Covered / Needs more / Nothing yet" flag. A "Show" dropdown filters the
  outline to the areas that need more. Each area links to its reading,
  "Practise N questions from your files" (Question Bank with that topic
  picked) and "Make new questions from your reading".
- "Add topics from my library" creates one topic per area that has
  material, after you review the list; each opens its workspace.
### Fixed
- Reading more than 1,000 tagged sections from Supabase (it was cut off).
- Question reader fixes from the real NextStep QBook text (now about 1,970 of
  2,001 questions found, all but a handful answered): wrapped choices that
  continue with a capital letter or a second sentence, arrows lost as " ! ",
  "152. 845 of…" question starts, copyright footers, answers that continue
  after a repeated "Answers" page header, and answers whose explanation
  discusses "A) … B) …". Sets with missing answers list which question
  numbers lack them, and the full message is shown (not cut off).
- The question reader handles books that number choices "1. 2. 3. 4." with
  answers like "1) Correct - B" (300 High-Yield), and books whose ANSWERS
  sections restart numbering in each chapter (NextStep QBook). Explanations
  that discuss choices as "B: …" are no longer mistaken for questions.
- Question Bank checks each set with a missing answers file and says whether
  that file is already in the library (not read yet, unreadable, or filed
  under another type) or has to be downloaded again, with the expected name.
- Sets with missing answers explain why: fewer questions found than the file
  name says, picture-only choices, explanations that don't name the answer,
  or an answer section that couldn't be matched. Answer-key headings like
  "ANSWER KEY W/ EXPLANATIONS 85" are recognised, and UWorld exports use
  "NN% answered correctly" when exactly one choice has that share.
- UWorld Q&A exports (答案 / (Q&A)) now give their answers: the answer is the
  one choice the explanation doesn't rule out as "(Choice X)", the question id
  comes from "QID:", and explanations are saved. Questions-only copies are
  matched to them by wording or by their answer choices. Handles "[34%]" on
  its own line, choices repeated across a page break, and figure captions.
- "Sort file types" in the Library: suggests type fixes from file names and
  folders (e.g. "MCAT Prep Books Uworld" → Textbook, QBANK folders, 题目/答案
  and (Q)/(Q&A) files → Question bank), shown for review before applying.
### Changed
- New imports no longer treat a publisher name (UWorld) as meaning "question
  bank"; review books from any publisher are typed as textbooks.
- Question files are matched by set: 题目, 答案, (Q) and (Q&A) copies of one
  set are grouped, renamed copies are skipped as duplicates (their questions
  are removed so nothing is doubled), and sets with no answers file are flagged.
  When the answers file holds the full questions, it is used as the source.
- Answer keys at the back of books (or after each chapter), e.g. "Answer Key …
  12. C The enzyme…", are read and matched to question numbers, with their
  explanations. Question numbers up to 9999.
- Question Bank from your own files: reads the questions in question files
  (UWorld 题目/答案 exports, Examkrackers, practice exams…) in the browser for
  free, pairs each 题目 file with its 答案 file, and takes answers from answer
  keys, "Correct answer" lines or the check mark on the right choice (never
  from user percentages). Files the reader can't handle can be read with
  Gemini after a cost estimate and confirmation. Questions stay private.
- "Practice from your files": tutor-mode sets drawn from imported questions,
  by file, publisher or topic, skipping questions already done; each answer
  is logged with the file name and question id.
- Publisher on every resource (Kaplan, UWorld, Examkrackers, Princeton Review,
  Blueprint, Berkeley Review, AAMC, Khan Academy, …), recognised from the
  file and folder names, with a Library filter.
- "Write practice questions from this" on each read book: a practice set
  written only from that book's chapters.
### Changed
- Review books from any publisher (e.g. UWorld MCAT Biology, Examkrackers) can
  now be used to write practice questions. Only question files (QBank exports,
  题目/答案, answer keys, blocks, practice exams) are still excluded.
- Practice Sets (`/practice`): choose AAMC content categories and a size
  (5–20). The app picks chapters of your read textbooks tagged with those
  categories (never question banks, practice exams or answer keys such as
  UWorld files), sends their saved page text to Gemini, and saves original
  AAMC-style questions: one passage with 4 questions plus 1 discrete per 5,
  four choices, explanation, AAMC skill and the cited pages. Tutor mode shows
  the answer, explanation, "Based on <book>, p. …" with Open book, and offers
  the Mistake Notebook. Every answer is logged in the Question Bank with
  confidence and time. Raw percent only, never a scaled score.
- Topic workspaces link "Practice questions on this topic" from Where to read.
- Migration `20261208000900_practice_sets.sql` (safe to re-run):
  `practice_sets`, `practice_questions`. Requires redeploying `ai`.
### Changed
- Read & tag no longer fails Drive files when the hourly Google sign-in is
  blocked as a pop-up: the run pauses with a "Sign in to Google" button and
  continues after you click it. Tokens are refreshed before they expire.
- When Gemini is overloaded ("high demand"), Read & tag waits and retries;
  if it stays busy only that file fails (retried next run) and the run goes on.
  Requires redeploying `ai`.
- Gemini model is now `gemini-3.5-flash-lite` (Google retired 2.5 Flash-Lite
  for new users). If Google retires a model and names its replacement, the
  `ai` function switches to it automatically; the `GEMINI_MODEL` secret can
  also set the model without code changes. Requires redeploying `ai`.
- Read & tag stops after the same error twice in a row instead of failing
  every file; failed files are retried on the next run from their saved text.
### Added
- Read & tag works on Gemini's free tier: when the per-minute limit is hit it
  waits and retries; when the daily limit is hit it pauses, keeps the text it
  already read ("Text saved · tagging pending") and the next run continues
  without downloading the file again. Requires redeploying the `ai` function.
- Read & tag (Gemini): the app downloads each PDF (from Drive or your
  uploads), pulls the text out in the browser page by page (pdf.js), splits it
  into chapter-sized sections and asks Gemini (`gemini-2.5-flash-lite`, via the
  Supabase Edge Function `ai`) which AAMC content categories each section
  covers. Real page numbers are kept. Scanned PDFs without a text layer are
  marked "No text" instead of guessed. Library rows show "Show contents";
  topic workspaces get a "Where to read" card listing matching page ranges.
- Settings → AI usage: this month's Gemini calls, tokens and estimated cost
  from the `ai_usage` log (real counts only).
- Migration `20261208000800_resource_text_and_tags.sql` (safe to re-run):
  resource text status, `resource_pages`, `resource_sections`, `ai_usage`.
- New dependency `pdfjs-dist` (Mozilla's PDF reader; loaded only when reading
  PDFs) so text extraction runs in the browser for free instead of a paid
  server.
- Upload a whole folder from the computer (subfolders included): folder names
  are kept as the resource's folder path and used to guess type and subject;
  hidden system files are skipped.
- Find duplicates: groups resources that are the same file (Drive
  fingerprint or upload fingerprint), the same link saved twice, the same name
  and size, or similar names; keep one and remove the extra copies from the
  library (Drive files are never touched). Re-scanning Drive fills in
  fingerprints and sizes for files imported earlier.
- Upload from this computer: files go to a private Supabase Storage bucket
  (only the owner can read them, opened via 1-hour signed links), up to 50 MB
  each; duplicates are skipped and type/subject are suggested from the name.
- Migration `20261208000700_resource_uploads_duplicates.sql` (safe to re-run).
- Import from Google Drive: paste a Drive folder link, sign in with Google
  (read-only), and every file in the folder tree (subfolders and shortcuts
  included) is listed with a suggested type and subject from its file and
  folder names, then imported as resources. Re-scanning only adds new files.
  Only names, types and links are read, not file contents.
- Resources gain a subject, folder path and source; filter by subject.
- Migration `20261208000600_resource_drive_import.sql` (safe to re-run).
- Resource Library (`/library`): save links to your own study materials
  (Google Drive files and folders, Google Docs/Slides, YouTube, any web page),
  with type, topic, notes and favorites; search and filter by topic or type;
  "Add several" pastes many links at once. Topic workspaces get a Resources
  section. Only the link is stored; no Google sign-in is needed yet.
- Migration `20261208000500_resources.sql` (safe to re-run) with RLS tests;
  `scripts/test-db.sh` now re-applies the newest migration to prove it is re-runnable.
- Question Bank: log any practice question with result, answers, confidence,
  changed answer, time and reflection; summary of accuracy and of answers that
  were correct *with confidence* (guessed correct answers don't count as mastery).
- Mistake Notebook: 16 mistake categories, review dates, status, due list and
  pattern counts (with a note when there is too little data).
- Dashboard: practice widget uses logged questions; real strongest/weakest
  topics (only with ≥10 attempts per topic); mistakes-to-review widget.
- Topic workspace shows logged questions and mistakes for the topic.
- Migration `20261208000400_question_attempts_mistakes.sql` with RLS tests.

### Added
- Subjects & Topics: the official AAMC outline (4 sections, 10 foundational
  concepts, 31 content categories, 3 CARS skills) with your own topics placed
  in one or more categories; browse by section or by subject; search.
- Topic workspaces: overview, categories, notes, subtopics, linked tasks, and
  time/accuracy from linked study sessions; honest placeholders for later features.
- Personal Notes page with search and topic filter.
- Planner: week view, editing tasks, linking tasks to topics, "move to
  tomorrow" for overdue tasks, minutes logged against each task.
- Study Log: link sessions to topics.
- Installable app (web app manifest and icons for phone home screens).
- Migration `20261208000300_curriculum_topics_notes.sql` with RLS tests.
### Fixed
- Live Supabase rejected every request with "permission denied" because new
  projects don't grant table access automatically. Added migration
  `20261208000200_grant_table_access.sql`, and made the database tests stop
  granting access implicitly so this is caught in CI.

## [0.1.0] — 2026-12-08 — Foundation
### Added
- Project scaffold: Vite, React 19, TypeScript, Tailwind CSS v4, React Router, Vitest.
- Design system: forest/sage/cream/gold tokens with light, dark and system themes;
  UI components (Button, Card, Field, Input, Select, Textarea, Badge, Alert, Stat,
  EmptyState, PageHeader, Spinner).
- Responsive app shell with grouped, collapsible sidebar and mobile drawer.
- Authentication architecture: Supabase email/password (sign up, sign in, reset,
  change password, sign out) with a clearly labelled local mode when no keys exist.
- Repository data layer with Supabase and browser-storage implementations.
- Settings: profile, exam date, target score, weekly hours goal, time zone,
  appearance, integrations status, JSON data export.
- Dashboard with customizable widgets driven only by real data; honest
  placeholders for modules that do not exist yet.
- Study Planner (study tasks) and Study Log (sessions with timer).
- Placeholder pages for all planned modules, with roadmap phase.
- Database migration `20261208000100_foundation.sql`: profiles, study_tasks,
  study_sessions, RLS policies, triggers; RLS test suite and `scripts/test-db.sh`.
- Documentation: PROJECT, AGENTS, CLAUDE, ROADMAP, STATUS, ARCHITECTURE,
  DATABASE, INTEGRATIONS, CHANGELOG, README.
