import type { DrillItem, DrillKind } from './generate'

/**
 * Short "how to work it" lessons for each kind of data item, written for
 * MCAT OS (general research-methods knowledge, AAMC Skills 3 and 4).
 */
export interface Lesson { id: string; kind: DrillKind; title: string; steps: string[]; trap: string; ask: string }

export const LESSONS: Lesson[] = [
  {
    id: 'line', kind: 'graph', title: '📈 Reading a line graph',
    steps: [
      'Read the title, then both axis labels and units before the question.',
      'Check the legend: which line is which group, and which is solid or dashed.',
      'For a value: find the x value, go straight up to the right line, then straight across to the y-axis.',
      'For a trend: compare where the line starts and ends, and where it is steepest.',
      'Percent change = (new − old) ÷ old × 100. Always divide by the starting value.',
    ],
    trap: 'Uneven x spacing (0, 1, 2, 3, 5, 7) makes slopes look steeper or flatter than they are. Read the tick labels.',
    ask: 'How do I read line graphs quickly on the MCAT, and how do I calculate percent change?',
  },
  {
    id: 'bar', kind: 'graph', title: '📊 Reading a bar graph',
    steps: [
      'Check whether the y-axis starts at 0. If it doesn’t, differences look bigger than they are.',
      'Read each bar’s value against the gridlines; estimate, the answers are usually spread out.',
      '"How many times as large" is a ratio (divide). "How much larger" is a difference (subtract).',
      'Error bars: heavy overlap suggests the difference may not be significant.',
    ],
    trap: 'Mixing up ratio and difference. 40 vs 10 is 4 times as large, but 30 more.',
    ask: 'How should I interpret bar graphs with error bars on the MCAT?',
  },
  {
    id: 'table', kind: 'table', title: '🧮 Reading a table',
    steps: [
      'Read the caption and column headers first: what is counted, and out of what?',
      'When groups have different sizes, compare proportions (part ÷ total), not raw counts.',
      'Round to easy numbers to estimate: 23/47 ≈ 1/2.',
      'Only use the rows and columns the question asks about.',
    ],
    trap: 'The biggest count is not always the biggest share. Divide by each group’s total.',
    ask: 'How do I compare proportions in a data table quickly without a calculator?',
  },
  {
    id: 'design', kind: 'design', title: '🧪 Experiment design',
    steps: [
      'Independent variable (IV): what the researchers change on purpose.',
      'Dependent variable (DV): what they measure to see the effect.',
      'Control: the comparison group with no treatment or the usual condition.',
      'Confound: a second difference between groups that could also explain the result.',
      'If nothing is manipulated (a survey or observation), it is correlational: no causation.',
    ],
    trap: 'Calling a survey an experiment. Without manipulation and random assignment, you can’t claim cause.',
    ask: 'Explain independent vs dependent variables, controls and confounds with MCAT-style examples.',
  },
  {
    id: 'stats', kind: 'stats', title: '📐 Statistics essentials',
    steps: [
      'p-value: the chance of data this extreme if the null were true. p < α means significant.',
      'Type I error: rejecting a true null (false positive). Type II: missing a real effect (false negative).',
      'Power goes up with sample size, effect size and α; down with more variability.',
      'Correlation r: sign is direction, size is strength; r² is variance explained. Not causation.',
      'Skew: the mean is pulled toward the long tail; the median resists outliers.',
    ],
    trap: 'Reading p = 0.03 as "97% chance the hypothesis is true". It isn’t.',
    ask: 'Explain p-values, Type I and Type II errors and statistical power for the MCAT.',
  },
]

/** The lesson that fits an item: line or bar for graphs, else by kind. */
export function lessonFor(item: Pick<DrillItem, 'kind' | 'chart'>): Lesson {
  if (item.kind === 'graph') return LESSONS.find((l) => l.id === (item.chart?.type === 'bar' ? 'bar' : 'line'))!
  return LESSONS.find((l) => l.kind === item.kind)!
}
