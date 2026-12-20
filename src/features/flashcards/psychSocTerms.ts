import type { Flashcard, NewFlashcard } from '@/data/types'
import { categoryTitle } from '@/data/curriculum'
import { plainStory, STORIES } from './psychSocStories'

/**
 * A starter deck of Psych/Soc terms, grouped by AAMC content category
 * (6A–10A). The definitions are short, original, general-knowledge
 * summaries written for MCAT OS, not text from any book or prep company.
 * Every card says so on its back, so it is never mistaken for a citation.
 */
export interface PsychSocTerm {
  id: string
  term: string
  definition: string
  example?: string
  /** A short everyday story that shows the term without naming it ({giveaway} marked). */
  story?: string
}

export const TERM_DECK = 'Psych/Soc terms'
export const TERM_TAG = 'psych-soc-terms'
export const TERM_NOTE = '🌐 General knowledge from the MCAT OS starter deck, not from your books. Check it against your Psych/Soc book.'

type Row = [id: string, term: string, definition: string, example?: string]

const RAW: Record<string, Row[]> = {
  '6A': [
    ['absolute-threshold', 'Absolute threshold', 'The weakest stimulus that can be detected 50% of the time.', 'The faintest tone you notice on half of the trials.'],
    ['difference-threshold', 'Difference threshold (JND)', 'The smallest change in a stimulus that can be detected 50% of the time.'],
    ['webers-law', "Weber's law", 'The just-noticeable difference is a constant proportion of the original stimulus, not a constant amount.', 'Adding 1 g to a 10 g weight is noticed; adding 1 g to 1 kg is not.'],
    ['signal-detection', 'Signal detection theory', 'Detecting a stimulus depends on both its strength and the observer’s expectations, motivation and fatigue. Outcomes are hits, misses, false alarms and correct rejections.'],
    ['sensory-adaptation', 'Sensory adaptation', 'Reduced sensitivity to a constant, unchanging stimulus.', 'No longer noticing the smell of your own house.'],
    ['transduction', 'Transduction', 'Converting a physical stimulus into neural signals (action potentials) by sensory receptors.'],
    ['rods-cones', 'Rods vs cones', 'Rods: many, very light-sensitive, black-and-white, night and peripheral vision. Cones: color and fine detail, concentrated in the fovea.'],
    ['trichromatic', 'Trichromatic theory', 'Color vision comes from three cone types most sensitive to short (blue), medium (green) and long (red) wavelengths.'],
    ['opponent-process', 'Opponent-process theory', 'Color is coded in opposing pairs (red–green, blue–yellow, black–white); explains afterimages.'],
    ['parallel-processing', 'Parallel processing', 'The brain handles several features of a stimulus (color, motion, form, depth) at the same time.'],
    ['feature-detection', 'Feature detection', 'Specialized neurons in the visual cortex respond to specific features such as edges, lines and angles.'],
    ['place-theory', 'Place theory (hearing)', 'Pitch is coded by where on the basilar membrane hair cells vibrate most; best for high frequencies.'],
    ['frequency-theory', 'Frequency theory (hearing)', 'Pitch is coded by the rate at which auditory neurons fire; best for low frequencies.'],
    ['vestibular', 'Vestibular sense', 'Balance and head position, sensed by the semicircular canals (rotation) and otolith organs (linear acceleration, gravity).'],
    ['kinesthesia', 'Kinesthesia / proprioception', 'Sense of the position and movement of body parts, from receptors in muscles, tendons and joints.'],
    ['gate-control', 'Gate control theory of pain', 'A neural "gate" in the spinal cord can block pain signals, e.g. when touch fibers are stimulated.', 'Rubbing a bumped elbow eases the pain.'],
  ],
  '6B': [
    ['bottom-up', 'Bottom-up processing', 'Perception built from the stimulus itself, starting with sensory features.'],
    ['top-down', 'Top-down processing', 'Perception guided by expectations, knowledge and context.', 'Reading a messy word correctly because of the sentence around it.'],
    ['gestalt', 'Gestalt principles', 'The brain groups parts into wholes: proximity, similarity, continuity, closure, figure–ground, common fate.'],
    ['perceptual-set', 'Perceptual set', 'A mental readiness to perceive something in a particular way because of expectations.'],
    ['depth-cues', 'Monocular vs binocular cues', 'Binocular: retinal disparity, convergence. Monocular: relative size, interposition, linear perspective, texture gradient, motion parallax.'],
    ['selective-attention', 'Selective attention', 'Focusing on one stimulus while filtering out others.', 'The cocktail party effect: hearing your name across a noisy room.'],
    ['inattentional-blindness', 'Inattentional blindness', 'Failing to notice a visible object because attention is elsewhere.'],
    ['change-blindness', 'Change blindness', 'Failing to notice changes in a scene.'],
    ['piaget-stages', "Piaget's stages", 'Sensorimotor (0–2, object permanence), preoperational (2–7, egocentrism, no conservation), concrete operational (7–11, conservation, logic about concrete things), formal operational (12+, abstract reasoning).'],
    ['schema-assim-accom', 'Assimilation vs accommodation', 'Assimilation fits new information into an existing schema; accommodation changes the schema to fit new information.'],
    ['heuristics', 'Availability vs representativeness heuristic', 'Availability: judging likelihood by how easily examples come to mind. Representativeness: judging by how much something matches a prototype, ignoring base rates.'],
    ['confirmation-bias', 'Confirmation bias', 'Seeking or favoring information that supports what you already believe.'],
    ['functional-fixedness', 'Functional fixedness', 'Seeing objects only in their usual use, which blocks creative problem solving.'],
    ['belief-perseverance', 'Belief perseverance', 'Holding on to a belief even after the evidence for it is discredited.'],
    ['fluid-crystallized', 'Fluid vs crystallized intelligence', 'Fluid: reasoning quickly and abstractly; declines with age. Crystallized: accumulated knowledge and vocabulary; holds or grows with age.'],
    ['multiple-intelligences', "Gardner's multiple intelligences", 'Intelligence is several independent abilities (e.g. linguistic, logical-mathematical, spatial, musical, bodily-kinesthetic, interpersonal, intrapersonal, naturalist).'],
    ['circadian', 'Circadian rhythm', 'The roughly 24-hour biological cycle, set by the suprachiasmatic nucleus; melatonin rises in the dark.'],
    ['sleep-stages', 'Sleep stages', 'NREM 1 (theta), NREM 2 (sleep spindles, K-complexes), NREM 3 (delta, slow-wave, deepest), REM (beta-like EEG, dreaming, muscle paralysis).'],
    ['encoding-types', 'Encoding', 'Getting information into memory. Semantic (meaning) encoding is stronger than acoustic, which is stronger than visual.'],
    ['memory-types', 'Explicit vs implicit memory', 'Explicit (declarative): episodic events and semantic facts, recalled consciously. Implicit (nondeclarative): procedural skills, priming, conditioning.'],
    ['serial-position', 'Serial position effect', 'Better recall of the first (primacy) and last (recency) items in a list.'],
    ['interference', 'Proactive vs retroactive interference', 'Proactive: old learning disrupts recall of new. Retroactive: new learning disrupts recall of old.'],
    ['spreading-activation', 'Spreading activation', 'Activating one concept in a memory network primes related concepts.'],
    ['ltp', 'Long-term potentiation', 'Strengthening of a synapse after repeated stimulation; a neural basis of learning and memory.'],
    ['language-theories', 'Language acquisition theories', 'Nativist (Chomsky, language acquisition device), learning/behaviorist (Skinner, reinforcement), interactionist (biology plus social interaction).'],
    ['sapir-whorf', 'Linguistic relativity (Sapir–Whorf)', 'The language we speak shapes how we think and perceive the world.'],
    ['brocas-wernickes', "Broca's vs Wernicke's aphasia", 'Broca’s (frontal lobe): slow, effortful speech, comprehension mostly intact. Wernicke’s (temporal lobe): fluent but meaningless speech, poor comprehension.'],
  ],
  '6C': [
    ['emotion-components', 'Three components of emotion', 'Physiological (arousal), behavioral (expression) and cognitive (appraisal).'],
    ['james-lange', 'James–Lange theory', 'Physiological arousal comes first, and the emotion is our interpretation of it.', 'We feel afraid because we tremble.'],
    ['cannon-bard', 'Cannon–Bard theory', 'Arousal and the emotion happen at the same time, independently.'],
    ['schachter-singer', 'Schachter–Singer (two-factor) theory', 'Emotion = physiological arousal + a cognitive label based on the situation.'],
    ['lazarus', 'Lazarus (cognitive appraisal) theory', 'An appraisal of the situation comes first and produces both the emotion and the arousal.'],
    ['universal-emotions', 'Universal emotions', 'Facial expressions recognized across cultures (Ekman): happiness, sadness, fear, anger, surprise, disgust, contempt.'],
    ['amygdala', 'Amygdala', 'Limbic structure for fear, threat detection and emotional memory.'],
    ['yerkes-dodson', 'Yerkes–Dodson law', 'Performance is best at a moderate level of arousal; the optimum is lower for hard tasks.'],
    ['stress-appraisal', 'Primary vs secondary appraisal', 'Primary: is this a threat? Secondary: can I cope with it?'],
    ['gas', 'General adaptation syndrome', 'Selye’s stress response: alarm, resistance, exhaustion.'],
    ['hpa-axis', 'HPA axis', 'Stress pathway: hypothalamus (CRH) → anterior pituitary (ACTH) → adrenal cortex (cortisol).'],
    ['stressor-types', 'Types of stressors', 'Catastrophes, significant life changes, daily hassles (minor everyday stressors), and ambient stressors (background noise, pollution).'],
  ],
  '7A': [
    ['big-five', 'Big Five (OCEAN)', 'Openness, Conscientiousness, Extraversion, Agreeableness, Neuroticism.'],
    ['trait-theory', 'Trait theory', 'Personality is described by stable traits (Allport cardinal/central/secondary; Eysenck PEN).'],
    ['psychoanalytic', 'Psychoanalytic perspective', 'Freud: personality from the unconscious interplay of id (pleasure), ego (reality) and superego (morals).'],
    ['defense-mechanisms', 'Defense mechanisms', 'Unconscious ways the ego reduces anxiety: repression, denial, projection, displacement, reaction formation, rationalization, regression, sublimation.'],
    ['humanistic', 'Humanistic perspective', 'Personality grows toward self-actualization (Maslow, Rogers); Rogers stressed unconditional positive regard.'],
    ['social-cognitive', 'Social cognitive perspective', 'Behavior, personal factors and environment influence each other (Bandura’s reciprocal determinism).'],
    ['locus-of-control', 'Locus of control', 'Internal: you believe you control outcomes. External: you believe luck or others do.'],
    ['biomedical-biopsychosocial', 'Biomedical vs biopsychosocial approach', 'Biomedical: disorders have biological causes and treatments. Biopsychosocial: biological, psychological and social factors all contribute.'],
    ['depression', 'Major depressive disorder', 'At least one major depressive episode: 2+ weeks of depressed mood or loss of interest, with symptoms such as sleep change, guilt, poor concentration.'],
    ['bipolar', 'Bipolar I vs II', 'Bipolar I: at least one manic episode. Bipolar II: hypomania plus major depressive episodes, never full mania.'],
    ['schizophrenia', 'Schizophrenia symptoms', 'Positive (added): delusions, hallucinations, disorganized speech. Negative (missing): flat affect, avolition, alogia. Linked to excess dopamine.'],
    ['anxiety-disorders', 'Anxiety disorders', 'Generalized anxiety, panic disorder, specific phobias, social anxiety, agoraphobia. OCD and PTSD are now separate categories.'],
    ['dissociative', 'Dissociative disorders', 'Disruptions of identity, memory or awareness: dissociative amnesia, dissociative identity disorder, depersonalization/derealization.'],
    ['somatic', 'Somatic symptom disorder', 'Distressing physical symptoms with excessive thoughts, feelings or behaviors about them.'],
    ['personality-disorders', 'Personality disorder clusters', 'A (odd: paranoid, schizoid, schizotypal), B (dramatic: antisocial, borderline, histrionic, narcissistic), C (anxious: avoidant, dependent, obsessive-compulsive).'],
    ['drive-reduction', 'Drive reduction theory', 'Physiological needs create drives (tension) that motivate behavior to restore homeostasis.'],
    ['maslow', "Maslow's hierarchy of needs", 'Physiological → safety → love/belonging → esteem → self-actualization.'],
    ['intrinsic-extrinsic', 'Intrinsic vs extrinsic motivation', 'Intrinsic: doing something for its own sake. Extrinsic: doing it for outside rewards or to avoid punishment.'],
    ['incentive-theory', 'Incentive theory', 'Behavior is pulled by the desire for rewards and to avoid punishments.'],
    ['cognitive-dissonance', 'Cognitive dissonance', 'Discomfort from holding conflicting beliefs or acting against a belief; reduced by changing the belief or behavior, or by justifying it.'],
  ],
  '7B': [
    ['social-facilitation', 'Social facilitation', 'Others’ presence improves performance on simple or well-learned tasks and worsens it on hard or new ones.'],
    ['deindividuation', 'Deindividuation', 'Loss of self-awareness and restraint in a group, often when anonymous.'],
    ['bystander', 'Bystander effect', 'The more people present, the less likely any one of them helps; linked to diffusion of responsibility.'],
    ['social-loafing', 'Social loafing', 'People put in less effort when working in a group than alone.'],
    ['group-polarization', 'Group polarization', 'Group discussion makes members’ shared views more extreme.'],
    ['groupthink', 'Groupthink', 'Desire for harmony makes a group suppress dissent and decide poorly.'],
    ['conformity', 'Conformity (Asch)', 'Changing behavior or beliefs to match a group. Normative: to be liked. Informational: to be right.'],
    ['obedience', 'Obedience (Milgram)', 'Following direct orders from an authority figure, even against one’s conscience.'],
    ['compliance', 'Compliance techniques', 'Foot-in-the-door (small request first), door-in-the-face (large request first), lowball (hidden costs later), that’s-not-all.'],
    ['socialization', 'Socialization', 'Learning a society’s norms, values and behaviors. Agents: family, school, peers, media, religion, workplace.'],
    ['norms', 'Norms: folkways, mores, taboos', 'Folkways: casual everyday customs. Mores: norms with moral weight. Taboos: forbidden acts. Laws: formally enforced norms.'],
    ['deviance', 'Deviance theories', 'Differential association (learned from others), labeling theory (a deviant label shapes identity), strain theory (gap between goals and means).'],
    ['collective-behavior', 'Collective behavior', 'Short-lived group behavior outside usual norms: fads, mass hysteria, riots.'],
  ],
  '7C': [
    ['classical-conditioning', 'Classical conditioning', 'A neutral stimulus paired with an unconditioned stimulus becomes a conditioned stimulus that triggers a conditioned response (Pavlov).'],
    ['extinction-recovery', 'Extinction vs spontaneous recovery', 'Extinction: the conditioned response fades when the CS appears without the US. Spontaneous recovery: it returns after a pause.'],
    ['generalization-discrimination', 'Generalization vs discrimination', 'Generalization: responding to stimuli similar to the CS. Discrimination: responding only to the CS.'],
    ['operant-conditioning', 'Operant conditioning', 'Behavior changes with its consequences (Skinner).'],
    ['reinforcement-punishment', 'Reinforcement vs punishment', 'Reinforcement increases a behavior, punishment decreases it. Positive = add a stimulus, negative = remove one.', 'Taking aspirin to remove a headache is negative reinforcement.'],
    ['schedules', 'Reinforcement schedules', 'Fixed/variable ratio (after a number of responses) and fixed/variable interval (after time). Variable ratio gives the highest, most extinction-resistant responding.'],
    ['escape-avoidance', 'Escape vs avoidance learning', 'Escape: behavior ends an unpleasant stimulus already present. Avoidance: behavior prevents it from starting.'],
    ['shaping', 'Shaping', 'Reinforcing successive approximations of a target behavior.'],
    ['observational', 'Observational learning', 'Learning by watching others (Bandura’s Bobo doll study); involves attention, retention, reproduction, motivation.'],
    ['habituation', 'Habituation vs sensitization', 'Habituation: a response weakens with repeated exposure. Sensitization: it strengthens. Dishabituation: the response returns after a new stimulus.'],
    ['elm', 'Elaboration likelihood model', 'Central route: persuasion by strong arguments, lasting change. Peripheral route: persuasion by cues like attractiveness, short-lived change.'],
    ['attitude-abc', 'ABC model of attitudes', 'Attitudes have Affective (feelings), Behavioral (actions) and Cognitive (beliefs) components.'],
  ],
  '8A': [
    ['self-concept', 'Self-concept vs self-esteem', 'Self-concept: how you see yourself. Self-esteem: how you value yourself.'],
    ['self-efficacy', 'Self-efficacy', 'Belief in your ability to succeed at a specific task.'],
    ['erikson', "Erikson's psychosocial stages", 'Trust vs mistrust, autonomy vs shame, initiative vs guilt, industry vs inferiority, identity vs role confusion, intimacy vs isolation, generativity vs stagnation, integrity vs despair.'],
    ['freud-stages', "Freud's psychosexual stages", 'Oral, anal, phallic, latency, genital; fixation at a stage shapes adult personality.'],
    ['kohlberg', "Kohlberg's moral development", 'Preconventional (punishment/reward), conventional (approval, law and order), postconventional (social contract, universal principles).'],
    ['vygotsky', 'Zone of proximal development', 'Vygotsky: tasks a learner can do with help but not yet alone.'],
    ['looking-glass', 'Looking-glass self', 'Cooley: we form our self-image from how we think others see us.'],
    ['mead', "Mead's I and me", 'The "me" is the socialized self as others see it; the "I" is the spontaneous self. Develops through preparatory, play and game stages.'],
    ['identity-statuses', "Marcia's identity statuses", 'Diffusion (no crisis, no commitment), foreclosure (commitment without crisis), moratorium (crisis, no commitment yet), achievement (crisis then commitment).'],
    ['reference-group', 'Reference group', 'A group you compare yourself with to judge your own standing.'],
  ],
  '8B': [
    ['fundamental-attribution', 'Fundamental attribution error', 'Overestimating personal (dispositional) causes and underestimating situational causes of others’ behavior.'],
    ['actor-observer', 'Actor–observer bias', 'Blaming the situation for your own behavior but others’ dispositions for theirs.'],
    ['self-serving', 'Self-serving bias', 'Crediting yourself for success and blaming outside factors for failure.'],
    ['attribution-theory', 'Attribution theory (Kelley)', 'Judging causes by consistency, distinctiveness and consensus.'],
    ['halo-effect', 'Halo effect', 'One positive trait colors the overall impression of a person.'],
    ['just-world', 'Just-world hypothesis', 'Believing people get what they deserve, which can lead to blaming victims.'],
    ['stereotype-prejudice', 'Stereotype vs prejudice vs discrimination', 'Stereotype: a belief about a group (cognitive). Prejudice: a feeling toward it (affective). Discrimination: an action against it (behavioral).'],
    ['stereotype-threat', 'Stereotype threat', 'Worry about confirming a negative stereotype about your group, which lowers performance.'],
    ['self-fulfilling', 'Self-fulfilling prophecy', 'An expectation that causes the behavior that makes it come true.'],
    ['ethnocentrism', 'Ethnocentrism vs cultural relativism', 'Ethnocentrism: judging other cultures by your own. Cultural relativism: understanding a culture on its own terms.'],
    ['in-group', 'In-group bias', 'Favoring members of your own group over out-group members.'],
  ],
  '8C': [
    ['dramaturgical', 'Dramaturgical approach', 'Goffman: social life as theater, with front stage (performing for others) and back stage (relaxed, private).'],
    ['impression-management', 'Impression management', 'Efforts to control how others see us.'],
    ['status-role', 'Status vs role', 'Status: a social position (ascribed, achieved, master). Role: the behaviors expected of a status.'],
    ['role-conflict-strain', 'Role conflict vs role strain', 'Role conflict: demands of two different roles clash. Role strain: demands within one role clash.'],
    ['primary-secondary-group', 'Primary vs secondary group', 'Primary: close, lasting, personal (family, close friends). Secondary: impersonal, goal-based (coworkers).'],
    ['gemeinschaft', 'Gemeinschaft vs Gesellschaft', 'Gemeinschaft: community bound by personal ties. Gesellschaft: society bound by impersonal, practical ties.'],
    ['attachment', 'Attachment styles', 'Ainsworth’s strange situation: secure, avoidant, ambivalent (resistant), disorganized.'],
    ['mere-exposure', 'Mere exposure effect', 'Liking something more the more we are exposed to it.'],
    ['altruism', 'Altruism', 'Helping others at a cost to yourself; explained by kin selection, reciprocal altruism or empathy.'],
    ['display-rules', 'Display rules', 'Cultural norms for when and how emotions may be shown.'],
  ],
  '9A': [
    ['functionalism', 'Functionalism', 'Society is a system of parts that work together for stability. Manifest functions are intended; latent functions are not.'],
    ['conflict-theory', 'Conflict theory', 'Society is shaped by competition between groups for scarce resources and power (Marx).'],
    ['symbolic-interactionism', 'Symbolic interactionism', 'Society is built from everyday interactions and the meanings people give to symbols.'],
    ['social-constructionism', 'Social constructionism', 'Many parts of reality (money, gender roles, race) exist because people agree they do.'],
    ['rational-choice', 'Rational choice / exchange theory', 'People act to maximize benefits and minimize costs in their interactions.'],
    ['feminist-theory', 'Feminist theory', 'Examines how gender inequality is built into social structures.'],
    ['institutions', 'Social institutions', 'Lasting structures that meet social needs: family, education, religion, government, economy, medicine.'],
    ['bureaucracy', 'Bureaucracy and McDonaldization', 'Weber: formal organizations with hierarchy, rules and specialization. McDonaldization: efficiency, calculability, predictability and control spread through society.'],
    ['iron-law', 'Iron law of oligarchy', 'Michels: all organizations eventually come to be ruled by a small elite.'],
    ['hidden-curriculum', 'Hidden curriculum', 'Unspoken norms and values that schools teach, like punctuality and obedience.'],
    ['teacher-expectancy', 'Teacher expectancy effect', 'Teachers’ expectations of students shape how the students perform.'],
    ['sick-role', 'Sick role', 'Parsons: the sick are excused from normal duties but expected to try to get well and seek help.'],
    ['medicalization', 'Medicalization', 'Defining non-medical conditions or behaviors as medical problems.'],
    ['material-symbolic', 'Material vs symbolic culture', 'Material: physical objects a culture makes. Symbolic (nonmaterial): its ideas, values, language and norms.'],
    ['cultural-lag', 'Cultural lag', 'Nonmaterial culture takes time to catch up with changes in material culture, such as new technology.'],
  ],
  '9B': [
    ['demographic-transition', 'Demographic transition', 'Societies move from high birth and death rates to low ones as they industrialize; death rates usually fall first, so population grows in between.'],
    ['fertility-mortality', 'Fertility and mortality rates', 'Crude birth/death rate: births or deaths per 1,000 people per year. Total fertility rate: average children per woman.'],
    ['malthusian', 'Malthusian theory', 'Population grows exponentially while food grows linearly, leading to crisis unless growth is checked.'],
    ['migration', 'Push vs pull factors', 'Push: conditions that drive people away (war, poverty). Pull: conditions that draw them in (jobs, safety).'],
    ['urbanization', 'Urbanization', 'Population shifting from rural to urban areas.'],
    ['gentrification', 'Gentrification', 'Wealthier people move into a poorer urban area, raising costs and displacing longtime residents.'],
    ['globalization', 'Globalization', 'Growing worldwide integration of economies, cultures and communication.'],
    ['assimilation-multiculturalism', 'Assimilation vs multiculturalism', 'Assimilation: a minority group takes on the dominant culture. Multiculturalism: groups keep distinct cultures side by side.'],
    ['race-ethnicity', 'Race vs ethnicity', 'Race: a social category based on perceived physical traits. Ethnicity: shared culture, language, ancestry or nationality.'],
    ['social-movements', 'Social movements', 'Organized efforts for or against change: proactive vs reactive; relative deprivation can spark them.'],
    ['age-cohort', 'Age cohort', 'People born in the same period who share experiences as they age.'],
  ],
  '10A': [
    ['social-stratification', 'Social stratification', 'Ranking of people in a society by wealth, power and prestige.'],
    ['ses', 'Socioeconomic status', 'Position based on income, education and occupation.'],
    ['social-mobility', 'Social mobility', 'Movement between social positions: intragenerational (in one lifetime) vs intergenerational (across generations); upward or downward; vertical vs horizontal.'],
    ['meritocracy', 'Meritocracy', 'A system where position is gained through ability and effort.'],
    ['capital-types', 'Social vs cultural capital', 'Social capital: benefits from your network of relationships. Cultural capital: knowledge, skills and tastes that signal class (Bourdieu).'],
    ['absolute-relative-poverty', 'Absolute vs relative poverty', 'Absolute: unable to meet basic needs. Relative: poor compared with others in the same society.'],
    ['social-reproduction', 'Social reproduction', 'Inequality passed from one generation to the next through institutions such as schools.'],
    ['spatial-inequality', 'Spatial inequality and segregation', 'Unequal resources across places; residential segregation separates groups by neighborhood.'],
    ['environmental-justice', 'Environmental justice', 'Fair distribution of environmental hazards and benefits; disadvantaged groups often live near more pollution.'],
    ['health-disparities', 'Health disparities', 'Differences in health outcomes between groups, linked to SES, race, gender and access to care.'],
    ['intersectionality', 'Intersectionality', 'Overlapping identities (race, class, gender) combine to shape experiences of privilege and disadvantage.'],
    ['institutional-discrimination', 'Institutional discrimination', 'Unfair treatment built into the policies and practices of institutions, even without individual intent.'],
    ['social-exclusion', 'Social exclusion', 'Being pushed to the margins of society and cut off from its resources and participation.'],
  ],
}

export const PSYCH_SOC_CODES = Object.keys(RAW)

export const PSYCH_SOC_TERMS: Record<string, PsychSocTerm[]> = Object.fromEntries(
  Object.entries(RAW).map(([code, rows]) => [code, rows.map(([id, term, definition, example]) => ({ id, term, definition, example, story: STORIES[id] }))]),
)

export function termRef(code: string, id: string): string {
  return `psychsoc:${code}:${id}`
}

export function termDeck(code: string): string {
  return `${TERM_DECK}::${code} ${categoryTitle(code)}`.slice(0, 120)
}

export function cardFromTerm(code: string, t: PsychSocTerm): NewFlashcard {
  return {
    front: t.term,
    back: [t.definition, t.example ? `Example: ${t.example}` : '', t.story ? `Everyday story: ${plainStory(t.story)}` : ''].filter(Boolean).join('\n\n'),
    deck: termDeck(code),
    subject: 'psych_soc',
    category_code: code,
    source: 'manual',
    source_ref: termRef(code, t.id),
    tags: [TERM_TAG],
    extra: TERM_NOTE,
  }
}

/** Terms per area, with how many you already have as cards. */
export function termCoverage(cards: Pick<Flashcard, 'source_ref'>[]): { code: string; total: number; have: number }[] {
  const have = new Set(cards.map((c) => c.source_ref).filter(Boolean))
  return PSYCH_SOC_CODES.map((code) => ({
    code,
    total: PSYCH_SOC_TERMS[code].length,
    have: PSYCH_SOC_TERMS[code].filter((t) => have.has(termRef(code, t.id))).length,
  }))
}

/** New cards for the chosen areas, skipping terms you already have (even if you moved or edited the card). */
export function missingTermCards(codes: string[], cards: Pick<Flashcard, 'source_ref'>[]): NewFlashcard[] {
  const have = new Set(cards.map((c) => c.source_ref).filter(Boolean))
  return codes.flatMap((code) => (PSYCH_SOC_TERMS[code] ?? []).filter((t) => !have.has(termRef(code, t.id))).map((t) => cardFromTerm(code, t)))
}
