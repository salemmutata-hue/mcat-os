import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AngerLab, CitySteps, GlobalLab, LandTable, MoveLab, MoveSteps, RateLab, RentLab, ShirtSteps, StageLab, TacticLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 9B.2 Demographic shifts and social change: five lessons, in teaching order. */
export const shifts: LearnSubtopic = {
  code: '9B.2',
  hook: 'Your great-grandmother had nine siblings, your grandmother four, your mother one. What happened there?',
  passages: [
    {
      id: 'lands',
      title: 'Three countries on one page',
      text: ['An atlas compares three invented countries. For each it gives births, deaths, people moving in and people moving out per 1,000 inhabitants in one year (Table 1).'],
      figure: () => h(LandTable),
    },
  ],
  lessons: [
    {
      id: '9B.2-1',
      title: 'The pyramid that turns over',
      emoji: '🔺',
      blurb: 'Malthus, demographic transition, population pyramids.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'Ten in one bed', emoji: '🛏️', text: ['In the old photo there are **ten** children. Three died before school. So one had many.', 'Then came clean water and vaccines, and all ten lived. **One generation later** families were still that big. And suddenly the village was full.'] },
        { kind: 'explore', title: 'Through five stages', text: 'Watch the pyramid AND the curves.', visual: () => h(StageLab) },
        { kind: 'teach', title: 'Demographic transition', text: ['1 births high, deaths high. 2 **deaths fall first**. 3 **births follow**. 4 both low. 5 births below deaths.', 'Between the two falls lies the population explosion.', 'It’s a **model**: not every country follows it at the same speed.'], remember: 'First fewer die. Only then fewer are born.' },
        { kind: 'teach', title: 'Malthus', text: ['Thomas **Malthus** (1798): people multiply **exponentially**, food only in a **line**. So hunger is on its way.', '**Preventive** checks lower births (late marriage). **Positive** checks raise deaths (famine, war, disease). “Positive” means “adding” here, not “good”.', 'What he didn’t foresee: fertilizer, machines, and the pill.', '**Projections** continue such rates into the future. The further ahead, the less certain.'], remember: 'Preventive: fewer births. Positive: more deaths.' },
        { kind: 'mnemonic', title: 'Reading pyramids', phrase: 'Fat FEET run FAST, NARROW feet NOD off', parts: [{ cue: 'Fat FEET', means: 'Wide base: grows' }, { cue: 'NARROW feet', means: 'Narrow base: shrinks' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9B.2-1a', prompt: 'What falls first in the transition, and why?', options: ['Deaths, thanks to food, clean water and medicine', 'Births, thanks to the pill', 'Both at the same time', 'Neither'], answer: 0, why: ['Customs of family size change more slowly.', 'They follow later.', 'Then there’d be no explosion.', 'No.'] } },
      ],
    },
    {
      id: '9B.2-2',
      title: 'Born, moved, died',
      emoji: '🧳',
      blurb: 'Rates of fertility and mortality, and migration.',
      covers: [2, 3, 4, 5],
      slides: [
        { kind: 'story', title: 'The childless town', emoji: '🏖️', text: ['A seaside town has hardly any births. “They don’t like children there!” says the paper.', 'But almost everyone there is **over 70**. You have to ask: births per **whom**?'] },
        { kind: 'explore', title: 'Four fractions', text: 'The same babies, another bottom.', visual: () => h(RateLab) },
        { kind: 'teach', title: 'The balance', text: ['Growth = **births − deaths + immigration − emigration**.', 'Example per 1,000: 14 − 9 + 4 − 1 = **8**, that’s 0.8% a year.', '**Fertility** in demography: births that happen. **Fecundity:** the ability to have them.', '**Mortality** also comes crude, age-specific, and as **infant mortality** (per 1,000 live births), which tells you a lot about a society.', '**Patterns:** where girls go to school, children survive and contraception is available, fertility falls.'], remember: 'Always ask: per whom?' },
        { kind: 'explore', title: 'Push or pull?', text: 'Why do people go?', visual: () => h(MoveLab) },
        { kind: 'match', title: 'What’s at the bottom?', intro: 'Pair rate and base.', pairs: [['Crude birth rate', '1,000 people'], ['General fertility rate', '1,000 women of childbearing age'], ['Total fertility rate', 'One woman’s whole life'], ['Infant mortality', '1,000 live births']] },
        { kind: 'mnemonic', title: 'Balance', phrase: 'BIDE your time', parts: [{ cue: 'B', means: 'Births +' }, { cue: 'I', means: 'Immigration + (INto)' }, { cue: 'D', means: 'Deaths −' }, { cue: 'E', means: 'Emigration − (Exit)' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9B.2-2a', prompt: 'A country has a total fertility of 1.5 and still grows. How can that be?', options: ['More people move in than out', 'It’s impossible', 'Deaths are rising', 'Total fertility counts men'], answer: 0, why: ['Or many young adults are at childbearing age just now.', 'It’s possible.', 'That would shrink it.', 'No.'] } },
      ],
    },
    {
      id: '9B.2-3',
      title: 'From grumbling to a movement',
      emoji: '✊',
      blurb: 'Social movements: why, how, and with what means.',
      covers: [6, 7, 8, 9],
      slides: [
        { kind: 'story', title: 'The grape and the cucumber', emoji: '🐒', text: ['A capuchin monkey gladly takes slices of **cucumber** for its work. Until it sees its neighbor getting **grapes**. It throws the cucumber back at the researcher.', 'The cucumber was just as good as before.'] },
        { kind: 'explore', title: 'The gap', text: 'What makes people angry?', visual: () => h(AngerLab) },
        { kind: 'animate', title: 'Life of a movement', visual: MoveSteps, steps: ['**Emergence:** discontent, still unorganized.', '**Coalescence:** leaders, a name, first actions.', '**Bureaucratization:** an organization with staff.', '**Decline**, also through success: the law has been passed.'] },
        { kind: 'explore', title: 'Tactics', text: 'What kind of action?', visual: () => h(TacticLab) },
        { kind: 'teach', title: 'Two explanations', text: ['**Relative deprivation:** we feel denied what we’re owed, **compared** with others.', '**Resource mobilization:** anger is everywhere. A movement needs **money, people, know-how and media**.', '**Activist** movements want change, **reactionary** ones want to stop or undo it.', 'Two more ideas: **mass society theory** (isolated people look for belonging) and **rational choice** (people weigh cost and benefit).', '**Strategy** is the overall plan, **tactics** are the single steps.'], remember: 'Anger is the spark, resources are the wood.' },
        { kind: 'mnemonic', title: 'Four stages', phrase: 'Every Crowd Becomes Dust', parts: [{ cue: 'Every', means: 'Emergence' }, { cue: 'Crowd', means: 'Coalescence' }, { cue: 'Becomes', means: 'Bureaucratization' }, { cue: 'Dust', means: 'Decline' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9B.2-3a', prompt: 'How does a social movement differ from a riot (7B.3)?', options: ['It’s organized and lasts', 'It’s louder', 'It has no aim', 'It’s always successful'], answer: 0, why: ['A riot flares up and burns out.', 'No criterion.', 'It has one.', 'Many fail.'] } },
      ],
    },
    {
      id: '9B.2-4',
      title: 'A T-shirt goes round the world',
      emoji: '🌍',
      blurb: 'Globalization: drivers, views, and consequences.',
      covers: [10, 11, 12, 13],
      slides: [
        { kind: 'story', title: 'Look at the label', emoji: '👕', text: ['Look inside your collar. Your T-shirt has probably seen more countries than you have.', 'Thousands of people you’ll never meet are sitting on your shoulders.'] },
        { kind: 'animate', title: 'The journey', visual: ShirtSteps, steps: ['Raw material.', 'Labor.', 'Transport: the **container** made it cheap.', 'Market.', '**Communication:** ideas travel fastest of all.'] },
        { kind: 'explore', title: 'Good, bad, or exaggerated?', text: 'Five views.', visual: () => h(GlobalLab) },
        { kind: 'teach', title: 'What it brings', text: ['**Drivers:** communication and transport technology, **economic interdependence**, trade agreements, multinational firms.', '**Gains:** cheaper goods, jobs, knowledge, medicines.', '**Costs:** exploited labor, factories closed elsewhere, cultures that become alike, diseases that fly along.', '**Tension** can grow into **civil unrest** and **terrorism**, and networks for them are global, too.'], remember: 'What happens there reaches us, and the other way round.' },
        { kind: 'match', title: 'World systems', intro: 'Immanuel Wallerstein’s three zones.', pairs: [['Rich, industrial, sets the prices', 'Core'], ['Some industry, in between', 'Semi-periphery'], ['Raw materials and cheap labor', 'Periphery']] },
        { kind: 'mnemonic', title: 'Three views', phrase: 'HYPER is thrilled, SKEPTIC shrugs, TRANSFORMER rebuilds', parts: [{ cue: 'HYPER', means: 'Hyperglobalist: one world' }, { cue: 'SKEPTIC', means: 'Skeptical: rather regions' }, { cue: 'TRANSFORMER', means: 'Transformationalist: states change' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9B.2-4a', prompt: 'Dependency theory answers modernization theory: poor countries aren’t “behind”, but …', options: ['… are kept dependent by rich ones', '… lazy', '… not part of trade', '… in stage 5'], answer: 0, why: ['The development of some costs others.', 'A prejudice, not a theory.', 'They’re in the middle of it.', 'That’s demography.'] } },
      ],
    },
    {
      id: '9B.2-5',
      title: 'The city breathes',
      emoji: '🏙️',
      blurb: 'Urbanization, suburbs, decline, and gentrification.',
      covers: [14, 15, 16, 17],
      slides: [
        { kind: 'story', title: 'The café on the corner', emoji: '☕', text: ['There used to be a repair shop. Now there’s oat-milk foam for six dollars. You think it’s lovely.', 'Mrs. Alvarez, who lived above it for 41 years, now lives at the last stop of the bus line.'] },
        { kind: 'animate', title: 'Two hundred years in five pictures', visual: CitySteps, steps: ['Most live in the country.', 'Machines in the fields need fewer hands, factories need more: **urbanization**.', 'Cars and loans make **suburbs** possible, but not for everyone.', 'Those left behind have fewer jobs and poorer schools.', '**Urban renewal** is planned rebuilding. **Gentrification** is richer people moving in.'] },
        { kind: 'explore', title: 'Rent and neighbors', text: 'Let newcomers in.', visual: () => h(RentLab) },
        { kind: 'teach', title: 'Terms', text: ['**Urban:** dense and diverse. **Rural:** thinly settled. **Suburb:** around the city, reached by commuting. **Exurb:** further out still, often well-off. **Rural rebound:** people move back to the country.', '**Suburbanization** and **urban decline** pull each other along: whoever leaves takes taxes along.', 'Bans and refused loans kept minorities out of many suburbs. That still shows today (**10A.1**).'], remember: 'In, out, down, up again: but for whom?' },
        { kind: 'mnemonic', title: 'GENTRIfication', phrase: 'The GENTRY moves in', parts: [{ cue: 'GENTRY', means: 'The well-to-do: rents rise, others are displaced' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9B.2-5a', prompt: 'What distinguishes gentrification from urbanization?', options: ['It changes WHO lives in a district, not how many live in cities', 'It happens in villages only', 'It’s the building of factories', 'It lowers rents'], answer: 0, why: ['Urbanization: the urban share of the population rises.', 'No.', 'Industrialization.', 'It raises them.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Society on the move', sources: [], note: 'Number, place, demands.' },
    { id: 1, parent: 0, label: 'Population', sources: [], note: 'Transition, pyramids, Malthus.' },
    { id: 2, parent: 1, label: 'Rates and migration', sources: [], note: 'Births − deaths + in − out.' },
    { id: 3, parent: 0, label: 'Movements', sources: [], note: 'Gap plus resources. Four stages.' },
    { id: 4, parent: 0, label: 'Globalization', sources: [], note: 'Interwoven. Core and periphery.' },
    { id: 5, parent: 0, label: 'Cities', sources: [], note: 'In, out, down, renewed.' },
  ],
  connections: [
    { code: '9A.1', label: 'Theories', why: 'Conflict theory and movements.' },
    { code: '7B.3', label: 'Norms', why: 'Crowd against movement.' },
    { code: '10A.1', label: 'Spatial inequality', why: 'What suburbs and decline left behind.' },
    { code: '1C.5', label: 'Evolution', why: 'Migration changes gene pools, too.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 9B.', 'Written with a point list from your demographics answers, Khan notes and identity and social interaction answers. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The monkeys with grapes, the four stages of movements, demographic momentum and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. Passage data, the town and the curves are made up or simplified for practice.'],
}
