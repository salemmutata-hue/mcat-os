import { describe, expect, it } from 'vitest'
import { isAnswerFile, mergeAnswers, pairKey, parseAnswers, parseQuestions, parseWithReport } from '@/features/question-bank/parse'

const LONG = 'Researchers studied an enzyme that converts substrate S into product P. '.repeat(5)

describe('question file reader', () => {
  it('reads a UWorld-style export and pairs it with its answers file', () => {
    const questions = [
      `Item 1 of 2\nQuestion Id: 1001\nPassage\n${LONG}\nWhich of the following best explains the result?\nA. Option one\nB. Option two\nC. Option three\nD. Option four`,
      'Item 2 of 2\nQuestion Id: 1002\nWhat is the pKa of acetic acid?\nA. 2.1\nB. 4.8\nC. 7.0\nD. 9.2',
    ]
    const parsed = parseQuestions(questions)
    expect(parsed).toHaveLength(2)
    expect(parsed[0]).toMatchObject({ ref: 'Question Id: 1001', stem: 'Which of the following best explains the result?', options: ['Option one', 'Option two', 'Option three', 'Option four'], answer: null, pages: [1] })
    expect(parsed[0].passage).toContain('Researchers studied an enzyme')
    expect(parsed[1]).toMatchObject({ ref: 'Question Id: 1002', passage: null, stem: 'What is the pKa of acetic acid?', pages: [2] })

    const answers = parseAnswers([
      'Question Id: 1001\nCorrect answer\nC\nExplanation\nThe rate rises because…\nChoice A is incorrect because…',
      'Question Id: 1002\nCorrect answer\nB\nAcetic acid has a pKa near 4.8.',
    ])
    const { merged, matched } = mergeAnswers(parsed, answers)
    expect(matched).toBe(2)
    expect(merged[0].answer).toBe(2)
    expect(merged[0].explanation).toContain('The rate rises because')
    expect(merged[1].answer).toBe(1)
  })

  it('reads a book chapter with a shared passage, discretes and an answer key', () => {
    const pages = [
      `Passage I (Questions 1-2)\n${LONG}\n1. What does the enzyme do?\nA. foo\nB. bar\nC. baz\nD. qux\n2. Which of the following\nis true?\nA) one\nB) two\nC) three\nD) four`,
      'Questions 3 is not based on a descriptive passage.\n3. Discrete stem?\nA. a1 B. b1 C. c1 D. d1\n\nANSWER KEY\n1. B 2. D 3. A',
    ]
    const parsed = parseQuestions(pages)
    expect(parsed.map((q) => q.ref)).toEqual(['Q1', 'Q2', 'Q3'])
    expect(parsed[0].passage).toContain('Researchers studied')
    expect(parsed[1].passage).toBe(parsed[0].passage)
    expect(parsed[1].stem).toBe('Which of the following\nis true?')
    expect(parsed[2].passage).toBeNull()
    expect(parsed[2].options).toEqual(['a1', 'b1', 'c1', 'd1'])
    expect(parsed.map((q) => q.answer)).toEqual([1, 3, 0])
  })

  it('reads answers and explanations written after each question', () => {
    const pages = [
      '1. Which organelle makes ATP?\nA. Nucleus\nB. Mitochondrion\nC. Golgi body\nD. Lysosome\nAnswer: B\nMitochondria run oxidative phosphorylation.\n2. Which bond is strongest?\nA. Single\nB. Double\nC. Triple\nD. Hydrogen\nChoice C is correct. Triple bonds are shortest.',
    ]
    const parsed = parseQuestions(pages)
    expect(parsed).toHaveLength(2)
    expect(parsed[0]).toMatchObject({ stem: 'Which organelle makes ATP?', answer: 1 })
    expect(parsed[0].explanation).toContain('oxidative phosphorylation')
    expect(parsed[0].explanation).not.toContain('Which bond')
    expect(parsed[1]).toMatchObject({ answer: 2 })
  })

  it('keeps wrapped option lines together and ignores text that is not a question', () => {
    const parsed = parseQuestions(['Contents\nChapter 1 Biology\n\n4. A ball is dropped. What is its speed after 2 s?\nA. 9.8 m/s because the\nacceleration is constant\nB. 19.6 m/s\nC. 29.4 m/s\nD. 39.2 m/s'])
    expect(parsed).toHaveLength(1)
    expect(parsed[0].options[0]).toBe('9.8 m/s because the acceleration is constant')
    expect(parsed[0].passage).toBeNull()
    expect(parseQuestions(['Just a textbook page.\nNo questions here.'])).toEqual([])
  })

  it('reads UWorld-style 题目/答案 pages without ids: watermark, check mark and user percentages', () => {
    const passage = 'Lipopolysaccharides (LPS) found in gram-negative bacterial cells can elicit a lethal degree of adjuvanticity.\nExperiment 1\nResearchers isolated spleen cells from both parents as well as the progeny of the cross.\nTable 1 Mean Anti-SRC Titers with Standard Error\n240\nExperiment 3\nMice were injected with varying doses of Ph-LPS and monitored for 4 days. Compared to HeN mice, results reflected a 10-fold increase in LD50 for F1 mice.'
    const stem = 'Experimental results suggest that the mutated Tlr4 allele exhibits which quality?'
    const q = parseQuestions([`${passage}\n微信Mai_ange\n${stem}\nA. Codominance\nB. Recessivity\nC. Reduced penetrance\nD. Variable expressivity`])
    expect(q).toHaveLength(1)
    expect(q[0].stem).toBe(stem)
    expect(q[0].passage).toContain('Lipopolysaccharides')
    expect(q[0].passage).not.toContain('微信')
    expect(q[0].answer).toBeNull()

    const answers = parseAnswers([`${passage}\n${stem}\n微信Mai_ange\n✔ A. Codominance [34%]\nB. Recessivity [21%]\nC. Reduced penetrance [15%]\nD. Variable expressivity [27%]`])
    const { merged, matched } = mergeAnswers(q, answers)
    expect(matched).toBe(1)
    expect(merged[0].answer).toBe(0)
    expect(merged[0].options).toEqual(['Codominance', 'Recessivity', 'Reduced penetrance', 'Variable expressivity'])
  })

  it('finds the marked choice when the check is an icon-font symbol or a filled radio button', () => {
    expect(parseQuestions(['Pick one?\n○ A. one\n○ B. two\n◉ C. three\n○ D. four'])[0].answer).toBe(2)
    expect(parseQuestions(['Pick one?\nA. one\n\uE001 B. two\nC. three\nD. four'])[0].answer).toBe(1)
    expect(parseQuestions(['Pick one?\n○ A. one\n○ B. two\n○ C. three\n○ D. four'])[0].answer).toBeNull()
  })

  it('reads a UWorld Q&A export: answer from the choices its explanation rules out, id from QID, page-break repeats', () => {
    const block = (qid: string, stem: string, opts: string[], wrong: string[]) =>
      `A study followed 500 adults for ten years to see how neighbourhood income relates to clinic visits. Visits were counted every year and compared across income groups. Results are shown in Figure 1.
Figure 1 Clinic visits per year by neighbourhood
income group
${stem}
${opts.join('\n')}
Correct
70% answered correctly
Explanation:
Some teaching text about the topic, including a list:
1. First point of the list.
2. Second point.
${wrong.map((w) => `(Choice ${w}) This choice is wrong because of a reason.`).join('\n')}
Educational objective:
A summary sentence.
Time spent:0 sec QID:${qid}
Subject:
Behavioral Sciences
System:
Demographics and Social Structure
`
    const text =
      block('500001', 'Which design does the study use?', ['A. Cross-sectional [6%]', 'B. Longitudinal [6%]', 'C. Case study [6%]', '', 'C. Case study [6%]', 'D. Randomized trial [79%]'], ['A', 'C', 'D']) +
      '\n' +
      block('500002', 'Which outcome is most likely if Neighbourhood A is more\ngentrified than Neighbourhood B?', ['A. Rents are lower in Neighbourhood A.', '[4%]', 'B. Residents stayed longer in Neighbourhood A than in Neighbourhood', 'B. [4%]', 'C. More residents were displaced from A. [90%]', 'D. The tax base of A is smaller. [1%]'], ['A', 'B', 'D'])
    const q = parseQuestions([text])
    expect(q.map((x) => x.ref)).toEqual(['Question Id: 500001', 'Question Id: 500002'])
    expect(q[0].options).toEqual(['Cross-sectional', 'Longitudinal', 'Case study', 'Randomized trial'])
    expect(q[0].answer).toBe(1)
    expect(q[0].stem).toBe('Which design does the study use?')
    expect(q[0].passage).toContain('Figure 1 Clinic visits')
    expect(q[0].explanation).toMatch(/^Some teaching text/)
    expect(q[0].explanation).not.toContain('QID')
    expect(q[1].options[1]).toBe('Residents stayed longer in Neighbourhood A than in Neighbourhood B.')
    expect(q[1].answer).toBe(2)
    expect(q[1].stem).toBe('Which outcome is most likely if Neighbourhood A is more\ngentrified than Neighbourhood B?')

    // The questions-only copy has no QID or explanations: it is matched by wording or choices.
    const questionsOnly = parseQuestions([
      'A study followed 500 adults for ten years. Results are shown in Figure 1. More text so this is long enough to be a passage, with details about methods and the groups compared over the decade of follow-up.\nFigure 1 Clinic visits per year by neighbourhood\nincome group\nWhich design does the study use?\nA. Cross-sectional\nB. Longitudinal\nC. Case study\nD. Randomized trial',
    ])
    expect(questionsOnly[0].stem).toBe('Which design does the study use?')
    expect(mergeAnswers(questionsOnly, parseAnswers([text])).merged[0].answer).toBe(1)
  })

  it('never guesses the answer from user percentages', () => {
    const q = parseQuestions(['Which is right?\nA. one [10%]\nB. two [70%]\nC. three [10%]\nD. four [10%]'])
    expect(q[0].options).toEqual(['one', 'two', 'three', 'four'])
    expect(q[0].answer).toBeNull()
  })

  it('reads an answer key with explanations at the back of a book (contents page mentions it too)', () => {
    const pages = [
      'Contents\nChapter 1 Amino Acids and Proteins\nQuestions 1–42\nAnswer Key',
      'Chapter 1 Amino Acids and Proteins\n1. A researcher heats a protein. Which bond breaks first?\n(A) Peptide\n(B) Hydrogen\n(C) Disulfide\n(D) Covalent\n2. Which amino acid is achiral?\n(A) Alanine\n(B) Glycine\n(C) Serine\n(D) Valine',
      'Answer Key\nChapter 1: Amino Acids and Proteins\n1. B Hydrogen bonds are the weakest\ninteractions listed, so they break first.\n2. (B) Glycine has two hydrogens on its alpha carbon.',
    ]
    const q = parseQuestions(pages)
    expect(q.map((x) => x.stem)).toEqual(['A researcher heats a protein. Which bond breaks first?', 'Which amino acid is achiral?'])
    expect(q.map((x) => x.answer)).toEqual([1, 1])
    expect(q[0].explanation).toContain('weakest\ninteractions')
    expect(q[1].explanation).toContain('two hydrogens')
    expect(q[1].explanation).not.toContain('Hydrogen bonds')
  })

  it('uses "NN% answered correctly" only when exactly one choice has that share, and counts picture-only choices', () => {
    const block = (qid: string, opts: string[], correct: number) =>
      `Which statement is best supported?\n${opts.join('\n')}\nCorrect\n${correct}% answered correctly\nExplanation:\nTeaching text without naming choices.\nTime spent:0 sec QID:${qid}\nSubject:\nPhysics\n`
    const report = parseWithReport([
      block('700001', ['A. one [10%]', 'B. two [62%]', 'C. three [20%]', 'D. four [8%]'], 62) +
        block('700002', ['A. one [40%]', 'B. two [41%]', 'C. three [10%]', 'D. four [9%]'], 41) +
        'Which graph fits?\nA.\n[56%]\nB.\n[20%]\nC.\n[14%]\nD.\n[10%]\nCorrect\n56% answered correctly\nExplanation:\nText.\nTime spent:0 sec QID:700003\n',
    ])
    expect(report.questions.map((q) => q.answer)).toEqual([1, null])
    expect(report.pictureChoices).toBe(1)
  })

  it('finds an "ANSWER KEY W/ EXPLANATIONS" section with a page number on the heading line', () => {
    const report = parseWithReport([
      '1. Which organelle makes ATP?\nA. Ribosome\nB. Mitochondrion\nC. Golgi\nD. Lysosome',
      'ANSWER KEY W/ EXPLANATIONS 85\n1. B The mitochondrion makes most ATP.',
    ])
    expect(report.answerHeadingPages).toEqual([2])
    expect(report.questions[0].answer).toBe(1)
  })

  it('reads a book with numbered choices ("1. 2. 3. 4.") and "1) Correct - B" answers', () => {
    const pages = [
      'Table of Contents\nSection 1 .......... 10\nANSWER KEY W/ EXPLANATIONS 85',
      'SECTION 1\n1) Which amino acid is achiral and found in\ncollagen repeats?\n1. Alanine\n2. Glycine\n3. Isoleucine\n4. Leucine\n\n2) What kind of bacteria is killed by raising\ntissue oxygen?\n1. Obligate aerobes\n2. Obligate anaerobes\n3. Facultative aerobes\n4. Facultative anaerobes\n10',
      'SECTION 2\n1) Which organ makes bile?\n1. Liver\n2. Gallbladder\n3. Pancreas\n4. Stomach',
      'ANSWERS AND EXPLANATIONS\n103',
      '1) Correct - B\nGlycine has hydrogen as its side chain, so it is achiral.\n2) Correct - B\nOxygen is toxic to obligate anaerobes.\n1) Correct - A\nThe liver makes bile; the gallbladder stores it.',
    ]
    const report = parseWithReport(pages)
    expect(report.questions.map((q) => q.stem)).toEqual([
      'Which amino acid is achiral and found in\ncollagen repeats?',
      'What kind of bacteria is killed by raising\ntissue oxygen?',
      'Which organ makes bile?',
    ])
    expect(report.questions[0].options).toEqual(['Alanine', 'Glycine', 'Isoleucine', 'Leucine'])
    expect(report.questions.map((q) => q.answer)).toEqual([1, 1, 0])
    expect(report.questions[2].explanation).toContain('liver makes bile')
  })

  it('reads chapters with A) choices and an ANSWERS section that restarts numbering, where explanations discuss "B:" choices', () => {
    const pages = [
      'CHAPTER 1\nBiology\n1. Which statement about DNA is true?\nI. It is held together by hydrogen bonds.\nII. Its sugar is ribose.\nA) I only\nB) II only\nC) I and II\nD) Neither\n2. A nucleoside includes:\nA) a six-carbon sugar.\nB) a nitrogenous base.\nC) phosphate groups.\nD) A and C',
      'ANSWERS\n1. A is correct. Bases pair by hydrogen bonds.\nII: The sugar in DNA is deoxyribose.\n2. B is correct. A nucleoside is a sugar and a base.\nA: The sugar has five carbons.\nC: Phosphates make it a nucleotide.\nD: See A and C.',
      'CHAPTER 2\nChemistry\n1. Which bond is strongest?\nA) Ionic in water\nB) Hydrogen\nC) Covalent triple\nD) Van der Waals',
      'ANSWERS\n1. C is correct. Triple covalent bonds are strongest.\nA: Water weakens ionic bonds.\nB: Hydrogen bonds are weak.',
    ]
    const q = parseQuestions(pages)
    expect(q.map((x) => x.stem)).toEqual(['Which statement about DNA is true?\nI. It is held together by hydrogen bonds.\nII. Its sugar is ribose.', 'A nucleoside includes:', 'Which bond is strongest?'])
    expect(q.map((x) => x.answer)).toEqual([0, 1, 2])
    expect(q[1].explanation).toContain('C: Phosphates')
  })

  it('reads a two-column question book: capitalised wrapped choices, lost arrows, page footers, answers spanning pages', () => {
    const foot = '© 2016 Some Publisher. All rights reserved. 12'
    const pages = [
      `20. How does transcription start differently from replication?\nA) Replication involves a DNA-dependent DNA\npolymerase, while transcription utilizes an\nRNA-dependent RNA polymerase.\nB) Replication is semiconservative.\nThe product is double-stranded.\nC) Transcription uses sigma factors.\nD) They do not differ.\n21. The order of DNA packaging is:\nA) DNA ! chromatin !\nhistones ! nucleosomes.\nB) DNA ! histones !\nnucleosomes ! chromatin.\nC) chromatin ! DNA.\nD) histones ! DNA.\n22. 845 of 1000 people lack a receptor. What fraction is homozygous?\nA) 1%\nB) 16%\nC) 36%\nD) 84%\n${foot}`,
      `Answers\n20. C is correct. Sigma factors start transcription.\nA) RNA polymerase is DNA-dependent.\nB) True but irrelevant.\nD) They differ.\n${foot}`,
      'Answers\nThis line still explains question 20.\n21. B is correct. Histones form nucleosomes, then chromatin.\n22. A is correct. q squared is 0.845, so p is small.',
    ]
    const q = parseQuestions(pages)
    expect(q.map((x) => x.number)).toEqual([20, 21, 22])
    expect(q[0].options[0]).toBe('Replication involves a DNA-dependent DNA polymerase, while transcription utilizes an RNA-dependent RNA polymerase.')
    expect(q[0].options[1]).toBe('Replication is semiconservative. The product is double-stranded.')
    expect(q[1].options[0]).toBe('DNA ! chromatin ! histones ! nucleosomes.')
    expect(q[2].stem).toMatch(/^845 of 1000/)
    expect(q.map((x) => x.answer)).toEqual([2, 1, 0])
    expect(q[0].explanation).toContain('still explains question 20')
    expect(q[0].stem).not.toContain('rights reserved')
  })

  it('pairs 题目 and 答案 files by name', () => {
    expect(pairKey('UWorld Bio 题目.pdf')).toBe(pairKey('UWorld Bio 答案.pdf'))
    expect(pairKey('Chem Questions')).toBe(pairKey('Chem Answers'))
    expect(pairKey('Chem Questions')).not.toBe(pairKey('Bio Answers'))
    expect(isAnswerFile('UWorld Bio 答案.pdf')).toBe(true)
    expect(isAnswerFile('UWorld Bio 题目.pdf')).toBe(false)
  })

  describe('CARS books with several passages', () => {
    const HAIR = 'Hairstyling, like portraiture, has long depended on an understanding of facial proportion. Stylists who learn the classical ratios can flatter almost any face.\nThe best designers, the author argues, rely less on fashion than on these old principles, which any student can learn.'
    const LIES = 'Studies show untrained people swallow 75% of lies without realizing it. However, with training, people can learn to detect lies correctly 75% of the time.\nSome experts say a 75% hit rate is every bit as accurate as a polygraph, which is why courts remain wary of both.'
    const q1 = '1. Assume that recently obtained lesson plans from an\nancient art school in Venice indicate that students were\ntaught classical facial proportions in order to more\nbeautifully recreate the subjects of their portraiture.\nThis information would:\nA. weaken the argument.\nB. strengthen the argument.\nC. have no effect.\nD. contradict the passage.'
    const q2 = "2. An unstated assumption in the author's discussion of\nhairstyling is that:\nA. people want to be attractive.\nB. bald people benefit.\nC. designers are overpriced.\nD. anyone can cut hair."
    const q3 = '3. The author of the passage several times refers to "75%".\nThis figure refers to all of the following:\nI. untrained people who believe lies\nII. lies detected by trained people\nIII. lies detected by a polygrapher\nA. II only\nB. I and III only\nC. II and III only\nD. I, II, and III'
    const q4 = '4. What is the main idea?\nA. a1\nB. b1\nC. c1\nD. d1'

    it('gives each passage to its own questions and keeps scenario questions whole', () => {
      const q = parseQuestions([`Passage I\n${HAIR}\n${q1}\n${q2}`, `Passage II (Questions 3-4)\n${LIES}\n${q3}\n${q4}`])
      expect(q.map((x) => x.number)).toEqual([1, 2, 3, 4])
      expect(q[0].stem).toMatch(/^Assume that recently obtained[\s\S]*This information would:$/)
      expect(q[0].passage).toBe(q[1].passage)
      expect(q[0].passage).toMatch(/^Hairstyling/)
      expect(q[2].passage).toMatch(/^Studies show untrained/)
      expect(q[3].passage).toBe(q[2].passage)
      expect(q[2].stem).toContain('III. lies detected by a polygrapher')
    })

    it('finds a second passage with no heading', () => {
      const q = parseQuestions([`${HAIR}\n${q1}\n${q2}`, `${LIES}\n${q3}\n${q4}`])
      expect(q[1].passage).toMatch(/^Hairstyling/)
      expect(q[2].passage).toMatch(/^Studies show untrained/)
    })

    it('keeps a scenario question whole when questions have no numbers', () => {
      const stem = 'Suppose that a new survey found that most stylists in Milan never studied facial\nproportions at all, yet their clients reported being very happy with the results of\ntheir haircuts.\nHow would this affect the argument?'
      const q = parseQuestions([`${HAIR}\n${stem}\nA. weaken it\nB. strengthen it\nC. no effect\nD. unclear`])
      expect(q[0].passage).toMatch(/^Hairstyling/)
      expect(q[0].stem).toMatch(/^Suppose that a new survey/)
    })
  })
})
