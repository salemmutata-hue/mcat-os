/**
 * Built-in practice for Author's chair and CARS trap training: short passages
 * written for MCAT OS (original, not AAMC or publisher material), each with
 * new-scenario questions and trap-labelled answer choices.
 */
import type { CarsTrapId } from './workshop'

export interface ChairItem {
  id: string
  scenario: string
  options: string[]
  answer: number
  /** Why the answer fits the author, pointing to the passage. */
  why: string
  /** The line in the passage that decides it. */
  line: string
}

export interface TrapChoice {
  text: string
  /** null = the supported (correct) answer. */
  trap: CarsTrapId | null
  why: string
}

export interface TrapQuestion {
  id: string
  stem: string
  choices: TrapChoice[]
}

export interface WorkshopPassage {
  id: string
  title: string
  kind: 'humanities' | 'social'
  text: string
  chair: ChairItem[]
  traps: TrapQuestion[]
  /** Where it came from: built in, or written by AI from a passage. */
  source: 'builtin' | 'ai'
}

export const BUILT_IN: WorkshopPassage[] = [
  {
    id: 'museum',
    title: 'The living object',
    kind: 'humanities',
    source: 'builtin',
    text: `Walk through any great museum and you will see instruments that no one plays, masks that no one wears, and drinking cups that will never again touch a lip. We have learned to admire these things as images, but most of them were not made to be looked at. They were made to be used, and their makers would have found our reverent glass cases puzzling.

Curators deserve credit for the care they take. Without their caution, much of what survives would have crumbled long ago. Yet caution has hardened into a habit: protection is now the default, and use must argue its case. I would reverse the burden. Where an object can bear it, it should be allowed to do the work it was made for: the violin played, the drum beaten at the festival it was carved for.

A copy can satisfy the eye, but it cannot carry the history of the hands that held the original. That history is part of what the object is. Of course, some things are too fragile to survive any handling, and for them the glass is a mercy. But fragility should be the exception that justifies the case, not the rule that makes every case permanent.`,
    chair: [
      {
        id: 'museum-1',
        scenario: 'A violin museum lets visiting musicians play its 18th-century violins in monthly concerts, and retires any instrument that shows new cracks.',
        options: [
          'Approve: the violins do the work they were made for, and the fragile ones are still protected.',
          'Object: any handling of historical objects betrays a museum’s duty to preserve them.',
          'Object: concerts turn museums into places of entertainment rather than study.',
          'Approve, mainly because concerts would bring the museum new income.',
        ],
        answer: 0,
        why: 'The author wants objects used “where an object can bear it” and accepts protection for the fragile ones. Retiring cracked violins is exactly that balance.',
        line: 'Where an object can bear it, it should be allowed to do the work it was made for',
      },
      {
        id: 'museum-2',
        scenario: 'A community asks a museum to lend back a ceremonial drum for its yearly festival. The museum offers a perfect replica instead.',
        options: [
          'Side with the museum, since the replica looks exactly like the original.',
          'Prefer that the original drum be used at the festival, unless it is too fragile to survive it.',
          'Side with the museum, because experts know best how to care for objects.',
          'Suggest the community carve a new drum, since traditions do not depend on objects.',
        ],
        answer: 1,
        why: 'For the author a copy “cannot carry the history of the hands that held the original,” and fragility is the only good reason to keep it in the case.',
        line: 'A copy can satisfy the eye, but it cannot carry the history of the hands that held the original.',
      },
      {
        id: 'museum-3',
        scenario: 'An art gallery keeps its oil paintings on the wall and only lets visitors look at them.',
        options: [
          'Object strongly: paintings must be handled to keep their history alive.',
          'Object: the gallery should hang copies and store the originals.',
          'Probably not object: a painting’s intended use, being looked at, goes on in the gallery.',
          'Approve, because paintings are more valuable than everyday objects.',
        ],
        answer: 2,
        why: 'The author’s complaint is about objects “made to be used” but only looked at. A painting was made to be looked at, so the gallery already lets it do its work.',
        line: 'most of them were not made to be looked at. They were made to be used',
      },
    ],
    traps: [
      {
        id: 'museum-t1',
        stem: 'The author’s main point is that:',
        choices: [
          { text: 'museums should, where an object can bear it, let it serve the purpose it was made for.', trap: null, why: 'This is the stated proposal, with its limit (“where an object can bear it”).' },
          { text: 'museums should return every object in their collections to active use.', trap: 'extreme', why: '“Every” ignores the author’s exception for fragile objects.' },
          { text: 'display cases protect objects, and protection is a museum’s only real job.', trap: 'half_right', why: 'The first half is in the passage; the second half is the habit the author argues against.' },
          { text: 'humidity changes are the main cause of damage to museum instruments.', trap: 'outside_knowledge', why: 'The passage never discusses humidity; this comes from outside knowledge.' },
        ],
      },
      {
        id: 'museum-t2',
        stem: 'The author’s attitude toward museum curators is best described as:',
        choices: [
          { text: 'contemptuous: the author considers them careless with history.', trap: 'misrepresented', why: 'The author says curators “deserve credit for the care they take.”' },
          { text: 'respectful of their care but critical of making protection the default.', trap: null, why: 'Credit for care, then “caution has hardened into a habit.”' },
          { text: 'fully approving: the author sees no problem with their approach.', trap: 'contradicts', why: 'The author wants to “reverse the burden,” so there is a problem.' },
          { text: 'concerned mainly with how curators are trained and paid.', trap: 'scope_shift', why: 'Training and pay are never discussed; the topic has shifted.' },
        ],
      },
    ],
  },
  {
    id: 'boredom',
    title: 'In defense of boredom',
    kind: 'social',
    source: 'builtin',
    text: `Boredom has a poor reputation. Parents treat it as a problem to be solved, and an entire industry stands ready to solve it in seconds. But the restless discomfort of having nothing to do is not simply an absence. It is a signal that our attention wants something worth its effort, and it can be the beginning of finding it.

Children left without entertainment for an afternoon rarely stay idle for long. They invent games, build forts, and set themselves projects that no adult would have assigned. Adults, too, report that their better ideas arrive during walks, showers, and long waits: moments when nothing is demanding their attention. Constant stimulation does not forbid such moments, but it makes them rarer, because the signal is answered before it can be heard.

None of this means that every kind of boredom is useful. The boredom I am defending is the kind a person is free to act on. A worker held to the same motion for eight hours feels something different: restlessness with nowhere to go. That is not an invitation to invent but a weight to be endured, and it deserves to be fixed rather than praised.`,
    chair: [
      {
        id: 'boredom-1',
        scenario: 'A school replaces its free-play recess with a structured period of educational games on tablets.',
        options: [
          'Approve, since educational games teach more than unstructured play.',
          'Worry that it removes the unstructured time in which children invent their own activities.',
          'Approve, because boredom is a problem schools should solve.',
          'Object, mainly because screens can damage children’s eyesight.',
        ],
        answer: 1,
        why: 'The author praises children who, left without entertainment, “invent games” and set their own projects. Filling that time removes the chance.',
        line: 'Children left without entertainment for an afternoon rarely stay idle for long.',
      },
      {
        id: 'boredom-2',
        scenario: 'In a study, adults who sat for 15 minutes without a phone later thought of more creative uses for a brick than adults who had scrolled social media.',
        options: [
          'See it as fitting the claim that empty moments can lead to new ideas.',
          'See it as proof that phones should be banned.',
          'Dismiss it, because the passage is only about children.',
          'See it as weakening the argument, since sitting still is not boredom.',
        ],
        answer: 0,
        why: 'The author says better ideas come when “nothing is demanding their attention,” and that stimulation answers the signal too soon. The study fits; it does not prove a ban.',
        line: 'their better ideas arrive during walks, showers, and long waits',
      },
      {
        id: 'boredom-3',
        scenario: 'A factory worker on a repetitive assembly line reports constant boredom and stress.',
        options: [
          'Say the worker should use the boredom to invent new projects.',
          'Say this boredom is healthy because all boredom signals a need for meaning.',
          'Say this is not the useful boredom the author defends, because the worker cannot act on it, and it should be fixed.',
          'Say that factory work should be replaced by automation.',
        ],
        answer: 2,
        why: 'The author separates boredom “a person is free to act on” from restlessness “with nowhere to go,” which “deserves to be fixed rather than praised.”',
        line: 'The boredom I am defending is the kind a person is free to act on.',
      },
    ],
    traps: [
      {
        id: 'boredom-t1',
        stem: 'Which claim does the passage most directly support?',
        choices: [
          { text: 'People who are often bored are more intelligent than others.', trap: 'unsupported', why: 'The passage never links boredom to intelligence.' },
          { text: 'All digital entertainment prevents reflection.', trap: 'extreme', why: 'The author says stimulation makes such moments “rarer,” not impossible.' },
          { text: 'Time without stimulation can lead people to start projects of their own.', trap: null, why: 'Children invent games; adults get ideas in quiet moments.' },
          { text: 'App makers design their products to be addictive.', trap: 'outside_knowledge', why: 'A common real-world claim, but not in this passage.' },
        ],
      },
      {
        id: 'boredom-t2',
        stem: 'The author would most likely agree that:',
        choices: [
          { text: 'boredom is harmful and should be kept to a minimum.', trap: 'contradicts', why: 'The passage defends (some) boredom.' },
          { text: 'boredom can be useful, so employers should make jobs more repetitive.', trap: 'half_right', why: 'First half fits; the second contradicts the author’s point about the factory worker.' },
          { text: 'schools should teach creativity above every other subject.', trap: 'scope_shift', why: 'School curricula are not the passage’s subject.' },
          { text: 'boredom is useful mainly when a person has the freedom to act on it.', trap: null, why: 'The author says so directly in the last paragraph.' },
        ],
      },
    ],
  },
  {
    id: 'dialects',
    title: 'Grammar and prestige',
    kind: 'social',
    source: 'builtin',
    text: `Linguists have long agreed on something that much of the public still resists: no dialect is more logical than another. A variety spoken in a poor rural region follows rules as consistent as those of the variety taught in schools; it simply follows different ones. When one variety is called “correct” and the others “broken,” the judgment says more about who speaks them than about how they work.

Prestige follows power. The dialect of a capital, a court, or a wealthy class becomes the standard because its speakers write the dictionaries, run the schools, and hire the clerks. Other varieties are then measured against it and found wanting, though nothing in their grammar has changed.

This is not an argument against having a standard. A shared variety lets people from distant regions read the same documents and understand the same broadcasts, and students are poorly served if no one teaches it to them. The mistake lies in how it is taught. Schools that punish children for speaking as their families do teach them that their home is shameful. Schools that add the standard as a second register, useful in certain settings, teach a skill without demanding a surrender.`,
    chair: [
      {
        id: 'dialects-1',
        scenario: 'A teacher marks a student down for using a regional grammar form in a personal story written about their grandmother.',
        options: [
          'Agree, because the standard variety is more logical.',
          'Object to punishing the home dialect, preferring to teach the standard as an extra register.',
          'Agree, because students must learn the standard for exams.',
          'Object, because schools should stop grading writing altogether.',
        ],
        answer: 1,
        why: 'The author criticizes schools “that punish children for speaking as their families do” and favors adding the standard “as a second register.”',
        line: 'Schools that punish children for speaking as their families do teach them that their home is shameful.',
      },
      {
        id: 'dialects-2',
        scenario: 'A national news channel hires anchors who speak several regional varieties.',
        options: [
          'Object, since only the standard variety sounds credible.',
          'Welcome it, because it will make regional dialects disappear.',
          'Be indifferent, since only schools matter for dialect prestige.',
          'Welcome it, as long as viewers across the country can still follow the broadcasts.',
        ],
        answer: 3,
        why: 'The author rejects prestige as a measure of worth but values a shared variety so people can “understand the same broadcasts.”',
        line: 'A shared variety lets people from distant regions read the same documents and understand the same broadcasts',
      },
      {
        id: 'dialects-3',
        scenario: 'A linguist shows that a widely mocked dialect marks a difference in tense that the standard variety cannot express in one word.',
        options: [
          'Take it as support for the claim that no dialect is less logical than another.',
          'Take it as proof that the mocked dialect is superior.',
          'Say the finding is irrelevant to the passage.',
          'Say the standard variety should adopt the form at once.',
        ],
        answer: 0,
        why: 'The opening claim is that other varieties follow rules “as consistent” as the standard. A precise rule in a mocked dialect supports that; “superior” goes too far.',
        line: 'no dialect is more logical than another',
      },
    ],
    traps: [
      {
        id: 'dialects-t1',
        stem: 'Which best states the passage’s central idea?',
        choices: [
          { text: 'Schools should stop teaching the standard variety.', trap: 'extreme', why: 'The author says students are “poorly served” if no one teaches it.' },
          { text: 'No dialect is more logical, so a standard variety has no practical value.', trap: 'half_right', why: 'The first half is the author’s; the second contradicts the third paragraph.' },
          { text: 'A dialect’s prestige reflects its speakers’ power, not its grammar, though a shared standard is useful.', trap: null, why: 'This combines paragraphs one to three.' },
          { text: 'Most of the world’s languages are in danger of disappearing.', trap: 'outside_knowledge', why: 'A real-world claim the passage never makes.' },
        ],
      },
      {
        id: 'dialects-t2',
        stem: 'The author regards the standard variety as:',
        choices: [
          { text: 'more precise than other dialects.', trap: 'contradicts', why: 'The passage says no dialect is more logical.' },
          { text: 'an oppressive tool that should be eliminated.', trap: 'misrepresented', why: 'The author says “this is not an argument against having a standard.”' },
          { text: 'useful when added as a second register for wide communication.', trap: null, why: 'Stated in the last paragraph.' },
          { text: 'the variety spoken by most recent immigrants.', trap: 'scope_shift', why: 'Immigration is not part of the passage.' },
        ],
      },
    ],
  },
  {
    id: 'restraint',
    title: 'The architect’s restraint',
    kind: 'humanities',
    source: 'builtin',
    text: `The buildings we remember are not always the buildings that serve us. A museum whose curving titanium walls appear on postcards may also be a museum whose galleries are hard to hang and whose staff work in windowless rooms. The photograph flatters the architect; the occupants live with the rest.

I have come to admire a different kind of design, one that recedes. In a good library you notice the light on the page and the quiet around you, not the name of the person who drew the plans. Such buildings rarely win prizes, because their success is the absence of friction, and absence is hard to photograph.

Defenders of the signature building have a fair point. A bold landmark can draw visitors, lift a neighborhood’s spirits, and give a city a symbol it did not know it needed. I do not dismiss these gains. But they are often counted while the costs are not, and the costs fall on the people who must clean the strange windows, heat the soaring atrium, and work in the leftover spaces. A building is first a place for its users; it is a monument only second, if at all.`,
    chair: [
      {
        id: 'restraint-1',
        scenario: 'A city plans a hospital by a famous architect with a dramatic tilted façade that makes the patient rooms oddly shaped and the windows costly to clean.',
        options: [
          'Praise it, since a bold hospital could become a symbol for the city.',
          'Criticize it, because the costs of the spectacle fall on the patients and staff who use it.',
          'Criticize it, because hospitals should be built only by engineers.',
          'Have no view, since the passage is about museums and libraries only.',
        ],
        answer: 1,
        why: 'The author warns that costs “fall on the people who must clean the strange windows” and that a building is “first a place for its users.”',
        line: 'the costs fall on the people who must clean the strange windows, heat the soaring atrium, and work in the leftover spaces',
      },
      {
        id: 'restraint-2',
        scenario: 'Visitors to a new library say they never notice the building, only the good light and the quiet.',
        options: [
          'Count it as a failure, since a library should be memorable.',
          'Count it as a success: the building recedes and serves its users.',
          'Say it proves the architect lacked talent.',
          'Say it shows that libraries need more decoration.',
        ],
        answer: 1,
        why: 'This is the author’s own example of design that “recedes”: you notice “the light on the page and the quiet.”',
        line: 'In a good library you notice the light on the page and the quiet around you',
      },
      {
        id: 'restraint-3',
        scenario: 'A small town builds an unusual bridge that attracts tourists and revives the shops nearby.',
        options: [
          'Reject any benefit, because landmarks never help a place.',
          'Grant the benefit, while asking whether the bridge also serves the people who use it every day.',
          'Praise it without reservation, since tourism is the purpose of design.',
          'Say bridges are outside the author’s concern because they are not buildings.',
        ],
        answer: 1,
        why: 'The author concedes landmarks “can draw visitors” and “lift a neighborhood’s spirits,” but insists the costs to users be counted too.',
        line: 'Defenders of the signature building have a fair point.',
      },
    ],
    traps: [
      {
        id: 'restraint-t1',
        stem: 'The author’s central claim is that:',
        choices: [
          { text: 'famous architects always design buildings that fail their occupants.', trap: 'extreme', why: '“Always” goes beyond “not always the buildings that serve us.”' },
          { text: 'the best buildings serve their users rather than display the architect.', trap: null, why: 'The passage ends: a building is “first a place for its users.”' },
          { text: 'cities should spend less money on public buildings.', trap: 'scope_shift', why: 'Spending is not the passage’s question.' },
          { text: 'steel frames are what made modern landmark buildings possible.', trap: 'outside_knowledge', why: 'Building technology is never discussed.' },
        ],
      },
      {
        id: 'restraint-t2',
        stem: 'How does the author respond to defenders of signature buildings?',
        choices: [
          { text: 'By denying that landmarks ever benefit a city.', trap: 'contradicts', why: 'The author says, “I do not dismiss these gains.”' },
          { text: 'By arguing that landmarks are the main purpose of architecture.', trap: 'misrepresented', why: 'The author says a building is a monument “only second, if at all.”' },
          { text: 'By claiming that tourists dislike signature buildings.', trap: 'unsupported', why: 'Nothing in the passage says what tourists think.' },
          { text: 'By granting the gains but pointing out costs that fall on the occupants.', trap: null, why: '“A fair point… But they are often counted while the costs are not.”' },
        ],
      },
    ],
  },
]
