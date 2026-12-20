/**
 * Everyday stories for the Psych/Soc starter terms, one per term id in
 * psychSocTerms.ts. MCAT Psych/Soc questions are short stories about someone,
 * and you have to spot the concept, so each story describes the concept
 * without naming it. The part of the story that gives the concept away is
 * wrapped in {braces}; the app highlights it after you answer.
 *
 * The people and events are made up for practice, written for MCAT OS. They
 * are not studies, quotes or cases from any book or prep company.
 */
export const STORIES: Record<string, string> = {
  // 6A Sensing the environment
  'absolute-threshold': 'At a hearing test, Priya presses a button whenever she hears a beep. The audiologist lowers the volume until {Priya catches the beep on only about half of the trials}.',
  'difference-threshold': 'Marco is turning up his car stereo one notch at a time. {He only notices the music got louder once the change is just big enough to detect.}',
  'webers-law': 'Lena barely notices when her coffee shop raises a $4 latte by 10 cents, but {a 10-cent rise on a 50-cent candy bar feels huge to her}.',
  'signal-detection': 'A tired radiologist on a night shift, expecting few tumors, {misses a faint shadow on one scan and flags a harmless smudge on another}. Her accuracy depends on more than how clear the images are.',
  'sensory-adaptation': 'Jae moves into an apartment that smells of fresh paint. {By the end of the week he no longer notices the smell}, though visitors still comment on it.',
  'transduction': 'When light hits Ana’s retina, {photoreceptors turn the light energy into electrical signals her neurons can carry} to the brain.',
  'rods-cones': 'Walking outside at night, Omar can see the shapes of trees but {cannot tell the colors of the parked cars until he steps under a streetlight}.',
  'trichromatic': 'Sam fails a color vision test because {one of his three types of cone cells, the one tuned to long (red) wavelengths, does not work properly}.',
  'opponent-process': 'After staring at a bright red logo for a minute, Kiara looks at a white wall and {sees a green afterimage of the logo}.',
  'parallel-processing': 'As a ball flies toward her, Dee’s brain {works out its color, speed, shape and distance all at once}, letting her catch it in a split second.',
  'feature-detection': 'In a lab, {a single neuron in a cat’s visual cortex fires strongly only when a line at one particular angle appears} on the screen.',
  'place-theory': 'An audiologist explains that Grandpa can’t hear high-pitched birdsong because {the hair cells near the base of his cochlea, where high pitches vibrate most, are damaged}.',
  'frequency-theory': 'Ravi feels the deep bass at a concert. {His auditory neurons fire at the same rate as the slow sound wave}, which is how his brain codes that low pitch.',
  'vestibular': 'After spinning on a playground ride, Maya stumbles and feels dizzy because {the fluid in her inner ear’s semicircular canals keeps moving after she stops}.',
  'kinesthesia': 'With her eyes closed, Tess can still {touch her nose because she can feel where her arm and hand are in space}.',
  'gate-control': 'Liam bangs his shin on a table and immediately rubs it hard. {The rubbing makes the throbbing feel less intense.}',

  // 6B Making sense of the environment
  'bottom-up': 'Shown a strange object she has never seen before, Bea {studies its edges, colors and parts one by one before she can say what it might be}.',
  'top-down': 'A text from a friend reads “see you at the rsetaurant.” {Ivan reads it correctly without noticing the typo, because he expects the word “restaurant.”}',
  'gestalt': 'Looking at a ring of dots with a small gap, Chloe {still sees a complete circle}.',
  'perceptual-set': 'Told that a blurry photo shows a ghost, {Nadia now sees a face in the shadows, though her brother, told nothing, sees only a curtain}.',
  'depth-cues': 'Covering one eye, Felix can still judge that the far trees are distant because {the rows of the field get closer together toward the horizon and the distant trees look smaller}.',
  'selective-attention': 'At a loud party, Zoe tunes out every conversation except her friend’s, but {she turns instantly when someone across the room says her name}.',
  'inattentional-blindness': 'While counting basketball passes in a video, {Ethan completely misses a person in a gorilla suit walking through the middle of the game}.',
  'change-blindness': 'A stranger asks Hana for directions. When workers carrying a door pass between them, the stranger is swapped for a different person, and {Hana keeps talking without noticing}.',
  'piaget-stages': 'A 4-year-old insists the tall thin glass holds more juice than the short wide one, even after watching the same juice poured between them. {His 8-year-old sister knows it is the same amount.}',
  'schema-assim-accom': 'Little Noor calls every four-legged animal a “dog.” {When she learns that cows moo and are not dogs, she makes a new category for them.}',
  'heuristics': 'After seeing news about a plane crash, Jorge decides to drive across the country instead, because {plane crashes come to mind so easily that flying feels more dangerous}.',
  'confirmation-bias': 'Convinced a new diet works, Erin {only reads reviews from people who lost weight and skips the ones saying it failed}.',
  'functional-fixedness': 'Needing to tighten a screw, Ali searches the house for a screwdriver and {never thinks of using the coin in his pocket}.',
  'belief-perseverance': 'Grace learns that the study linking vaccines to autism was retracted for fraud, but {she still believes the link is real}.',
  'fluid-crystallized': 'At 70, Henry {beats his grandkids at crossword puzzles and trivia} but {takes longer to solve brand-new logic puzzles than he used to}.',
  'multiple-intelligences': 'Kofi struggles with algebra but {can play any song by ear and reads people’s moods instantly}. His teacher says he is smart in different ways.',
  'circadian': 'After flying from New York to Tokyo, Mei {feels wide awake at 3 a.m. and sleepy at noon} for several days.',
  'sleep-stages': 'In a sleep lab, {Ben’s eyes dart back and forth, his brain waves look almost like waking, and his muscles are limp}. When woken, he describes a vivid dream.',
  'encoding-types': 'To learn new vocabulary, Rosa {thinks about what each word means and links it to her own life}, and she remembers more than her friend who just repeats the words aloud.',
  'memory-types': 'After a stroke, Dan cannot remember meeting his new nurse, but {he can still ride a bike and tie his shoes without thinking}.',
  'serial-position': 'Asked to recall a grocery list right after hearing it, {Tom remembers the first few and last few items best} and forgets the middle.',
  'interference': 'After moving, {Lucy keeps typing her old phone number when asked for her new one}.',
  'spreading-activation': 'After hearing the word “doctor,” {Paolo recognizes the word “nurse” faster than the word “bread.”}',
  'ltp': 'In a rat’s hippocampus, {a synapse that was stimulated many times in a row now fires more strongly to the same signal}, which researchers link to learning.',
  'language-theories': 'Two-year-old Amara says “I goed to the park.” {Nobody taught her that word, so her mother wonders if children are born with built-in grammar rules.}',
  'sapir-whorf': 'Students in a study who speak a language with separate words for light blue and dark blue {tell those shades apart faster than speakers of a language with one word for both}.',
  'brocas-wernickes': 'After a stroke, Mr. Ruiz {understands everything his doctor says but can only get out a few halting words, like “Walk… dog… park.”}',

  // 6C Responding to the world
  'emotion-components': 'When Tanya opens her acceptance letter, {her heart races, she screams and jumps, and she thinks, “I worked so hard for this.”}',
  'james-lange': 'Hiking alone, Mark hears a growl. {He notices his pounding heart and shaking legs first, and only then realizes he is afraid.}',
  'cannon-bard': 'When the car in front slams its brakes, {Jada’s heart pounds and she feels afraid at the same moment, each independent of the other}.',
  'schachter-singer': 'After drinking several espressos, Leo feels his heart racing. {Sitting next to his crush, he decides the racing heart means he is falling in love.}',
  'lazarus': 'Two runners hear their heart rates beeping on a watch. {Kim judges the race a fun challenge and feels excited; Jo judges it a threat and feels anxious.} Their judgments came first.',
  'universal-emotions': 'A researcher shows photos of faces to people in a remote village with no TV. {They correctly match the fearful, disgusted and happy faces to stories, just as students in Tokyo do.}',
  'amygdala': 'After damage to a small structure deep in her temporal lobe, {a patient shows no fear of snakes or spiders and cannot recognize fear on people’s faces}.',
  'yerkes-dodson': 'Ines plays piano best when she is a little nervous. {Totally relaxed, she gets sloppy; terrified at a big recital, she freezes.}',
  'stress-appraisal': 'Seeing a pop quiz handed out, Nate first thinks, “Is this a problem for me?” {and then, “Did I study enough to handle it?”}',
  'gas': 'During finals week, Ellie {gets a burst of energy at first, keeps pushing through for weeks, and then gets sick and wiped out once exams end}.',
  'hpa-axis': 'Under months of job stress, {Raj’s hypothalamus signals his pituitary, which signals his adrenal glands to release cortisol}, and his blood work shows it stays high.',
  'stressor-types': 'Bri feels worn down not by any big event but by {constant small annoyances: losing her keys, slow Wi-Fi and traffic every morning}.',

  // 7A Individual influences on behavior
  'big-five': 'On a personality test, Wes scores {high on being organized and dependable, low on being outgoing, and high on curiosity about new ideas}.',
  'trait-theory': 'Friends describe Ada as {kind, punctual and cautious in almost every situation, year after year}. Her psychologist explains her behavior by these stable qualities.',
  'psychoanalytic': 'Paul’s therapist suggests that {his urge to eat the whole cake (his impulses) clashes with his guilt about it (his conscience), and he settles on a small slice}. The therapist traces this to unconscious conflict.',
  'defense-mechanisms': 'After a fight with his boss, {Carl comes home and yells at his dog}.',
  'humanistic': 'Dani’s therapist {accepts her completely without judging her} and believes that, with support, Dani will grow into her fullest potential.',
  'social-cognitive': 'Kai’s confidence leads him to join a running club; {the club’s encouragement makes him run more, and running more makes him more confident}. Person, behavior and environment shape each other.',
  'locus-of-control': 'After failing a test, Tim says, “{The teacher has it out for me and the questions were unfair},” instead of thinking about how he studied.',
  'biomedical-biopsychosocial': 'For a patient with chronic back pain, Dr. Ito {prescribes medication but also asks about stress at work and whether the patient has family support}.',
  'depression': 'For the past month, Jen {has felt sad most days, lost interest in painting, sleeps 12 hours a day and feels worthless}.',
  'bipolar': 'For a week, Sean {barely slept, spent his savings on a business idea, and talked so fast nobody could follow}. Months earlier he had a long period of deep sadness.',
  'schizophrenia': 'Ray {hears voices commenting on everything he does and believes the TV is sending him secret messages}. He also speaks with little emotion and has stopped caring for himself.',
  'anxiety-disorders': 'Without warning, while shopping, {Lia feels her heart pound, can’t breathe and is sure she is dying}. She now worries constantly about when the next attack will strike.',
  'dissociative': 'After a car crash, {Vera cannot recall anything about the week before it or even her own address}, though doctors find no brain injury.',
  'somatic': 'Greg {spends hours each day worrying that his mild stomach aches mean cancer}, even after many normal tests.',
  'personality-disorders': 'Across work, friendships and family, {Nico has shown a lasting pattern of lying, breaking rules and feeling no remorse for hurting people} since his teens.',
  'drive-reduction': 'After a long hike without water, {Amy feels an uncomfortable thirst that pushes her to drink until the feeling goes away}.',
  'maslow': 'Recently homeless, Joe {does not care about earning a promotion or finding his life’s purpose until he has a safe place to sleep and food to eat}.',
  'intrinsic-extrinsic': 'Lily practices violin {because she loves it}, but {her cousin only practices because his parents pay him $5 a session}.',
  'incentive-theory': 'Mo has no strong urge to exercise, but {his gym’s offer of a free smoothie after every workout gets him in the door}.',
  'cognitive-dissonance': 'Sara knows smoking is harmful but keeps smoking. {To feel better she tells herself, “My grandfather smoked and lived to 95.”}',

  // 7B Social processes that influence behavior
  'social-facilitation': 'Kayla runs her usual 5K faster than ever when friends cheer her on, but {when they watch her try a brand-new dance routine she messes up more}.',
  'deindividuation': 'At a costume party, {masked and in a large crowd, normally polite Ben starts shouting insults and throwing drinks}.',
  'bystander': 'A man collapses on a crowded subway platform. {Dozens of people see him, but each assumes someone else will call for help, and nobody does.}',
  'social-loafing': 'On a five-person class project, {Matt does far less than he would if the grade were his alone}, since his effort is hidden in the group.',
  'group-polarization': 'A group of mildly anti-tax neighbors meets every week. {After months of discussion, they all hold much stronger anti-tax views than when they started.}',
  'groupthink': 'At a planning meeting, {nobody voices doubts about the risky launch because they don’t want to spoil the team’s good mood}. The launch fails.',
  'conformity': 'In a study, everyone else in the room says the clearly shorter line is the longest. {Ella, wanting to fit in, gives the same wrong answer.}',
  'obedience': 'An intern feels uneasy but {gives a patient a dose he thinks is too high because the senior doctor ordered it}.',
  'compliance': 'A neighbor first asks Mia to sign a small petition. {A week later, he asks her to put a big sign on her lawn, and she agrees.}',
  'socialization': 'Raised in a family that bows to elders, {6-year-old Ken learns to greet his grandparents this way by watching and being praised by his parents}.',
  'norms': 'At a funeral, Grace’s friend laughs loudly at a joke. {People stare and whisper because this breaks an unwritten but morally serious expectation.}',
  'deviance': 'After being called a “troublemaker” by teachers for years, {Rob starts to see himself that way and acts out more}.',
  'collective-behavior': 'After a rumor spreads online, {people across the city suddenly rush to buy all the toilet paper in stores for a week}.',

  // 7C Attitude and behavior change
  'classical-conditioning': 'Every time Nina’s dentist turned on the drill, she felt pain. {Now just hearing a drill-like sound in a hardware store makes her tense up.}',
  'extinction-recovery': 'Rex used to drool at the sound of the can opener. After weeks with no food following the sound, he stopped. {A month later, he suddenly drools at the sound again.}',
  'generalization-discrimination': 'Bitten by a German shepherd as a child, {Clara now feels afraid of all large dogs, not just German shepherds}.',
  'operant-conditioning': 'Each time Aiden cleans his room he earns screen time, and {he cleans more often}. When he talks back, he loses screen time, and {talks back less}.',
  'reinforcement-punishment': 'Kenji’s car beeps loudly until he buckles his seatbelt. {Because buckling up makes the annoying beep stop, he now buckles up right away every time.}',
  'schedules': 'Max {keeps feeding coins into a slot machine because it pays out after an unpredictable number of pulls}.',
  'escape-avoidance': 'After a bad experience at one meeting, {Jill now calls in sick every Monday so she never has to attend the weekly meeting at all}.',
  'shaping': 'To teach a dog to roll over, Pia {rewards him first for lying down, then for rolling onto his side, then only for a full roll}.',
  'observational': 'After watching his older brother get praised for setting the table, {4-year-old Eli starts setting it himself, without ever being taught}.',
  'habituation': 'Living near the train tracks, {Rui woke up to every train during his first week. Now he sleeps right through them.}',
  'elm': 'Tara buys a phone after {reading detailed reviews comparing battery life and price}, while {her brother buys it because his favorite celebrity holds one in an ad}.',
  'attitude-abc': 'Ty {dislikes spiders (feeling), believes they are dangerous (belief) and leaves the room whenever he sees one (action)}.',

  // 8A Self-identity
  'self-concept': 'Asked to describe herself, Rina says, “{I’m a sister, a nurse and a runner.}” She adds that she feels good about who she is.',
  'self-efficacy': 'Owen {is confident he can ace his chemistry exam because he’s done well on similar ones}, though he doubts himself in other subjects.',
  'erikson': '{At 75, Margaret looks back on her life with satisfaction rather than regret}, feeling she lived it well.',
  'freud-stages': 'A psychoanalyst suggests that {Leo’s nail-biting and constant gum-chewing come from being weaned too early as a baby}.',
  'kohlberg': 'Asked why you shouldn’t steal, 5-year-old Ivy says, “{Because you’ll get in trouble.}”',
  'vygotsky': 'Ari can’t solve long division alone, but {he can do it with a tutor giving hints at each step}. The tutor targets exactly this kind of task.',
  'looking-glass': 'Because her coworkers often ask for her advice, {June has come to see herself as wise}.',
  'mead': 'Playing baseball, 9-year-old Cam {understands what every teammate and the opposing pitcher expect of him} and plays his position accordingly.',
  'identity-statuses': 'Hailey {became a lawyer like both her parents without ever considering any other career}.',
  'reference-group': 'Kim earns a good salary, but {compared with her old college friends who became surgeons, she feels poor}.',

  // 8B Social thinking
  'fundamental-attribution': 'A driver cuts Dev off in traffic. {Dev immediately thinks, “What a jerk,” without considering that the driver might be rushing to the hospital.}',
  'actor-observer': 'When Zara is late, she blames traffic. {When her coworker is late, Zara decides he is lazy.}',
  'self-serving': 'Paulo says he aced the exam {because he’s smart}, but that he failed the next one {because the questions were unfair}.',
  'attribution-theory': 'Your friend loves a new restaurant. You note that {she raves about it every time (consistency), rarely raves about restaurants (distinctiveness) and everyone else loves it too (consensus)}, so you decide it must be good.',
  'halo-effect': 'Because the new hire is {very attractive and well dressed, his manager assumes he is also smart and hardworking}.',
  'just-world': 'Hearing that a woman was robbed while walking at night, {Ted says she must have done something to deserve it}.',
  'stereotype-prejudice': 'Lisa {believes that older workers can’t learn new technology}, but she has no strong feelings about them and treats them fairly.',
  'stereotype-threat': 'Before a math test, {the girls in one class are reminded of the claim that “girls are bad at math,” and they score lower} than girls who weren’t reminded.',
  'self-fulfilling': 'Sure he’ll be rejected, Kyle {acts cold and distant at a party, so people avoid him}, which “proves” he was right.',
  'ethnocentrism': 'On a trip abroad, Brad {complains that eating with your hands is “wrong” and “primitive” because people don’t do it at home}.',
  'in-group': 'Asked to split a bonus pool, {students give more money to people wearing their own school’s jersey}, even though they never met any of them.',

  // 8C Social interactions
  'dramaturgical': 'Server Lina {is cheerful and polite with customers in the dining room, then rolls her eyes and jokes about them in the kitchen}.',
  'impression-management': 'Before a job interview, Mo {posts his volunteer work on social media and deletes old party photos} so his profile looks professional.',
  'status-role': 'As a new mom, Fatima is now expected to {feed, comfort and care for her baby}.',
  'role-conflict-strain': 'Jay is a soccer coach and a father. {His daughter’s recital is at the same time as the team’s championship game.}',
  'primary-secondary-group': 'Mila {knows her coworkers only through projects and meetings, but turns to her sisters for comfort when life gets hard}.',
  'gemeinschaft': 'In Abu’s small village, {everyone knows each other, shares meals and helps with harvests out of personal bonds}, unlike the impersonal city where he works.',
  'attachment': 'When his mother leaves the room, toddler Leo {becomes upset, and when she returns he runs to her, is quickly comforted and goes back to playing}.',
  'mere-exposure': 'Yuki disliked a new song the first time she heard it, but {after hearing it on the radio every day for weeks, she started to like it}.',
  'altruism': 'Without being asked, {Diego donates a kidney to a stranger he will never meet}.',
  'display-rules': 'Aya’s grandmother {taught her to smile politely and hide disappointment when opening a gift she doesn’t like}, as is expected in their culture.',

  // 9A Understanding social structure
  'functionalism': 'A sociologist argues that {schools teach skills and also, without meaning to, provide childcare so parents can work}, and both help society run.',
  'conflict-theory': 'A sociologist argues that {landlords and tenants are locked in a struggle over housing, with landlords using their power to keep rents high}.',
  'symbolic-interactionism': 'A researcher studies {how a wedding ring comes to mean commitment through everyday interactions between people}.',
  'social-constructionism': 'A $20 bill is just paper, but {it has value because everyone in the society agrees it does}.',
  'rational-choice': 'Before helping a coworker move, Sam {weighs whether the favor will be worth it if the coworker helps him later}.',
  'feminist-theory': 'A sociologist studies {why women in many countries still do most unpaid housework, even when both partners work full-time}.',
  'institutions': 'A report describes {how the family, schools, government and religion all work as lasting structures meeting a society’s needs}.',
  'bureaucracy': 'At a fast-food chain, {every burger is made the same way in exactly 90 seconds, with workers following a strict script and timers}.',
  'iron-law': 'A grassroots group starts with everyone voting on everything. {Ten years later, a few leaders make all decisions.}',
  'hidden-curriculum': 'Though it is never on the syllabus, {students learn to raise their hands, wait their turn and arrive on time}.',
  'teacher-expectancy': 'A teacher is told, wrongly, that certain students are “gifted.” {By the end of the year, those students score higher than their classmates.}',
  'sick-role': 'Home with the flu, Kat {is excused from work, but her boss expects her to see a doctor and try to get better}.',
  'medicalization': 'A sociologist notes that {normal childhood restlessness is increasingly diagnosed and treated as a medical condition}.',
  'material-symbolic': 'A museum shows {the tools, clothes and buildings of an ancient society}, while a historian studies {its beliefs, language and values}.',
  'cultural-lag': 'Smartphones spread quickly, but {schools took years to write rules about phones in class}.',

  // 9B Demographic characteristics and processes
  'demographic-transition': 'As a country industrialized, {its death rate fell first and its population boomed; decades later, its birth rate fell too}.',
  'fertility-mortality': 'A health ministry reports that {each woman now has an average of 1.6 children over her lifetime}.',
  'malthusian': 'An 1800s writer warns that {the population is doubling while farmland grows only slowly, so famine is coming}.',
  'migration': 'Ahmed left his war-torn hometown {because of danger and no jobs} and moved to a city {offering safety and work}.',
  'urbanization': 'Over 50 years, {the share of a country’s people living in cities rose from 20% to 70%} as farms mechanized.',
  'gentrification': 'After coffee shops and luxury condos move into her old neighborhood, {Maria can no longer afford the rent and has to move out}.',
  'globalization': 'Ella’s shoes were {designed in Italy, made in Vietnam and bought online from a U.S. company}.',
  'assimilation-multiculturalism': 'Over three generations, {an immigrant family stops speaking its native language and adopts the customs of the new country}.',
  'race-ethnicity': 'Tomás describes himself by {the Spanish language, food and traditions he shares with his Mexican family}, not by skin color.',
  'social-movements': 'Workers who {feel they earn far less than they deserve compared with others} organize a nationwide strike for higher wages.',
  'age-cohort': 'A researcher compares {people born between 1946 and 1964, who all lived through the same historic events at the same ages}.',

  // 10A Social inequality
  'social-stratification': 'In a country, {people are ranked into layers by wealth, power and prestige, and each layer has very different lives}.',
  'ses': 'A study measures each family’s {income, the parents’ education and their jobs} to place them in society.',
  'social-mobility': 'Josie’s parents were farm workers; {she became a surgeon}.',
  'meritocracy': 'A company {promotes employees based only on test scores and job performance}, not on who they know.',
  'capital-types': 'Lin got her internship {because her uncle knew the hiring manager}.',
  'absolute-relative-poverty': 'A family in a rich city has a roof and enough food, but {can’t afford what most families there have, like a car or internet}.',
  'social-reproduction': 'A study finds that {children of wealthy parents attend well-funded schools and end up wealthy, while poorer children stay poor}.',
  'spatial-inequality': 'In one city, {the north side has new parks and top schools while the south side has neither}.',
  'environmental-justice': 'A new waste plant is {built next to a low-income neighborhood instead of a wealthy one across town}.',
  'health-disparities': 'A report finds that {people in the city’s poorest zip code live 15 years less on average than those in the richest}.',
  'intersectionality': 'A researcher notes that {a Black woman faces challenges at work that neither white women nor Black men face}.',
  'institutional-discrimination': 'A bank’s policy {denies loans in certain zip codes, which happen to be mostly minority neighborhoods}, though no employee intends to discriminate.',
  'social-exclusion': 'Without a home address, {Rick can’t open a bank account, get a job or vote}, and he feels cut off from society.',
}

/** The story with the {giveaway} marks removed. */
export function plainStory(story: string): string {
  return story.replace(/[{}]/g, '')
}

/** Splits a story into plain and giveaway parts, in order. */
export function storyParts(story: string): { text: string; giveaway: boolean }[] {
  const out: { text: string; giveaway: boolean }[] = []
  const re = /\{([^}]*)\}/g
  let last = 0
  for (let m = re.exec(story); m; m = re.exec(story)) {
    if (m.index > last) out.push({ text: story.slice(last, m.index), giveaway: false })
    out.push({ text: m[1], giveaway: true })
    last = m.index + m[0].length
  }
  if (last < story.length) out.push({ text: story.slice(last), giveaway: false })
  return out
}
