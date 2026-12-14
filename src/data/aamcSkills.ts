/**
 * The AAMC competencies that sit on top of the content outline, in the AAMC's
 * own words from "What's on the MCAT® Exam?" (© 2020): the four Scientific
 * Inquiry and Reasoning Skills used in the three science sections, and the
 * Critical Analysis and Reasoning Skills. `asks` lists what the outline says
 * questions testing the skill will ask you to do, which doubles as a "how to
 * spot it" list. Shares come from the outline's question distribution.
 */

export interface ReasoningSkill {
  /** 1–4 for science skills; CARS-1..3 for CARS. */
  id: number | string
  title: string
  /** Share of questions in the section, as the AAMC states it. */
  share: string
  /** One sentence from the outline describing the skill. */
  about: string
  asks: string[]
}

/** Science sections: 35% / 45% / 10% / 10% of questions (same split in all three). */
export const SCIENCE_SKILLS: ReasoningSkill[] = [
  {
    id: 1,
    title: 'Knowledge of Scientific Concepts and Principles',
    share: '35%',
    about: 'These questions will ask you to recognize, identify, recall, or define basic concepts in the natural, behavioral, and social sciences as well as their relationships with one another.',
    asks: [
      'Recognizing scientific principles from an example, situation, or study.',
      'Identifying the relationships among closely related concepts.',
      'Identifying the relationships between different representations of concepts (e.g., written, symbolic, graphic).',
      'Identifying examples of observations that illustrate scientific principles.',
      'Using given mathematical equations to solve problems.',
    ],
  },
  {
    id: 2,
    title: 'Scientific Reasoning and Problem-Solving',
    share: '45%',
    about: 'Questions that test scientific reasoning and problem-solving skills differ from questions in the previous category by asking you to use your scientific knowledge to solve problems in the natural, behavioral, and social sciences.',
    asks: [
      'Reasoning about scientific principles, theories, and models to make predictions or determine consequences.',
      'Analyzing and evaluating the validity or credibility of scientific explanations and predictions.',
      'Evaluating arguments about causes and consequences to determine the most valid argument when using scientific knowledge.',
      'Bringing together theory, observations, and evidence to draw conclusions.',
      'Recognizing or identifying scientific findings from a given study that challenge or invalidate a scientific theory or model.',
      'Determining and using scientific formulas to solve problems.',
    ],
  },
  {
    id: 3,
    title: 'Reasoning About the Design and Execution of Research',
    share: '10%',
    about: 'Questions that test reasoning about the design and execution of research will ask you to demonstrate your scientific inquiry skills by showing you can “do” science.',
    asks: [
      'Identifying the role of theory, past findings, and observations in scientific questioning.',
      'Identifying testable research questions and hypotheses.',
      'Distinguishing between samples and populations and between results that support and fail to support generalizations about populations.',
      'Identifying the relationships among the variables in a study (e.g., independent versus dependent variables; control and confounding variables).',
      'Using reasoning to evaluate the appropriateness, precision, and accuracy of tools used to conduct research in the natural sciences.',
      'Using reasoning to evaluate or determine the appropriateness, reliability, and validity of tools used to conduct research in the behavioral and social sciences.',
      'Using reasoning to determine which features of research studies suggest associations between variables or causal relationships between them (e.g., temporality, random assignment).',
      'Using reasoning to evaluate ethical issues when given information about a study.',
    ],
  },
  {
    id: 4,
    title: 'Data-Based and Statistical Reasoning',
    share: '10%',
    about: 'Questions that test this skill will ask you to reason with data. They will ask you to read and interpret results using tables, graphs, and charts.',
    asks: [
      'Using, analyzing, and interpreting data in figures, graphs, and tables to draw a conclusion about expected results if the experiment was to be completed again.',
      'Evaluating whether representations are an appropriate or reliable fit for particular scientific observations and data.',
      'Using measures of central tendency (mean, median, and mode) and measures of dispersion (range, inter-quartile range, and standard deviation) to describe data.',
      'Using reasoning about random and systematic error.',
      'Using reasoning about statistical significance and uncertainty (e.g., interpreting statistical significance levels, interpreting a confidence interval) and relating this information to conclusions that can or cannot be made about the study.',
      'Using data to explain relationships between variables.',
      'Using data to answer research questions and draw conclusions.',
      'Identifying conclusions supported by research results.',
      'Determining the implications of results for real-world situations.',
    ],
  },
]

export const CARS_SKILL_DETAILS: ReasoningSkill[] = [
  {
    id: 'CARS-1',
    title: 'Foundations of Comprehension',
    share: '30%',
    about: 'The Foundations of Comprehension questions mainly focus on inferring meaning or intent from an immediate sentence context.',
    asks: [
      'Understanding the basic components of the text.',
      'Inferring meaning or intent from immediate sentence context.',
      'Recognizing the purpose of particular sentences and rhetorical labels such as “for example,” “therefore,” or “consequently.”',
      'Interpreting a highlighted word or phrase or an unexpected transition in ideas.',
    ],
  },
  {
    id: 'CARS-2',
    title: 'Reasoning Within the Text',
    share: '30%',
    about: 'They ask you to integrate distant passage components into a more generalized and complex interpretation of passage meaning.',
    asks: [
      "Integrating distant components of the text to infer an author's message, intent, purpose, belief, position, bias, assumptions.",
      'Recognizing and evaluating arguments and their structural elements (claims, evidence, support, relations).',
      'Recognizing when an author presents different points of view within the passage.',
    ],
  },
  {
    id: 'CARS-3',
    title: 'Reasoning Beyond the Text',
    share: '40%',
    about: 'Questions assessing the first set of skills ask you to apply or extrapolate information or ideas presented in the passage to a new or novel situation.',
    asks: [
      'Applying or extrapolating ideas from the passage to new contexts.',
      'Assessing the impact of incorporating new factors, information, or conditions on ideas from the passage.',
      'Selecting a response option that is most analogous to some relationship in the passage.',
    ],
  },
]

/** CARS passage content, as the outline states it. */
export const CARS_PASSAGE_SPLIT = { humanities: '50%', social: '50%' }

/** Share of a section's questions per foundational concept, as the outline states it. */
export const CONCEPT_SHARE: Record<number, number> = { 1: 55, 2: 20, 3: 25, 4: 40, 5: 60, 6: 25, 7: 35, 8: 20, 9: 15, 10: 5 }
