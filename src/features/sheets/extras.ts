import type { SheetExtra } from './sheet'

/**
 * Hand-made comparison tables, formula lists and traps, by subtopic code or
 * topic code ("4E"). Tables for later subtopics are in tables.ts. Facts follow the lessons, which were compared with
 * Salem's books; wording is original.
 */
export const EXTRAS: Record<string, SheetExtra> = {
  '4E': {
    tables: [
      {
        title: 'Which letter is which?',
        emoji: '🔤',
        head: ['Letter', 'Means', 'Where you meet it'],
        rows: [
          ['Z', 'Protons (atomic number)', 'Names the element. Bottom left of the symbol'],
          ['A', 'Protons + neutrons (mass number)', 'Top left of the symbol. Also used for activity, A = λN'],
          ['N', 'Neutrons, or number of nuclei left', 'N = A − Z, and N = N₀(½)ⁿ'],
          ['n', 'Shell number, or number of half-lives', 'Eₙ = −13.6/n² eV, and (½)ⁿ'],
          ['Zeff', 'The pull an outer electron feels', 'Z minus inner electrons. Drives every trend'],
          ['λ', 'Decay constant, or wavelength', 't½ = 0.693/λ, and E = hc/λ'],
          ['M', 'Molarity, or the whole molecule in a mass spectrum', 'mol/L, and the M⁺ peak'],
        ],
      },
      {
        title: 'Numbers to know cold',
        emoji: '🔢',
        head: ['What', 'Value'],
        rows: [
          ['Avogadro’s number', '6.022 × 10²³ per mole'],
          ['Hydrogen ground state', '−13.6 eV'],
          ['Photon shortcut', 'E in eV ≈ 1240 / λ in nm'],
          ['Half-life shortcut', 't½ ≈ 0.7 / λ'],
          ['Electronegativity', 'F 4.0, O 3.4, Cl 3.2, N 3.0, C 2.6, H 2.2'],
          ['Gas at 0 °C and 1 atm', '22.4 L per mole'],
          ['Isotope peaks M : M+2', 'Cl 3 : 1, Br 1 : 1'],
        ],
      },
      {
        title: 'Easy to mix up',
        emoji: '⚠️',
        head: ['Pair', 'First one', 'Second one'],
        rows: [
          ['Mass number / atomic weight', 'A whole-number count for one nucleus', 'An average over the natural isotopes'],
          ['Nuclear / chemical change', 'Protons or neutrons change. Millions of eV', 'Only electrons move. A few eV'],
          ['β⁻ decay / losing an electron', 'The electron comes out of the nucleus, so Z rises', 'An outer electron leaves, so you get a cation'],
          ['Ionization energy / electron affinity', 'Taking an electron away. Always costs', 'Adding one. Usually releases'],
          ['Electron affinity / electronegativity', 'An energy of a lone atom', 'A pull inside a bond. No unit'],
          ['Absorption / emission', 'Electron climbs, dark line', 'Electron falls, bright line'],
          ['Empirical / molecular formula', 'Simplest ratio (CH₂O)', 'Real count (C₆H₁₂O₆)'],
        ],
      },
    ],
  },
  '4E.1': {
    tables: [
      {
        title: 'The three particles',
        emoji: '⚛️',
        head: ['Particle', 'Charge', 'Mass', 'Change it and you get'],
        rows: [
          ['Proton', '+1', 'about 1 u', 'another element'],
          ['Neutron', '0', 'about 1 u (a hair more)', 'an isotope'],
          ['Electron', '−1', 'about 1/1800 u', 'an ion'],
        ],
      },
      {
        title: 'The five decays',
        emoji: '💥',
        head: ['Decay', 'What happens', 'Z', 'A', 'Typical for'],
        rows: [
          ['Alpha, α', 'A helium-4 nucleus leaves', '−2', '−4', 'very heavy nuclei'],
          ['Beta minus, β⁻', 'Neutron → proton, an electron leaves', '+1', '0', 'too many neutrons'],
          ['Beta plus, β⁺', 'Proton → neutron, a positron leaves', '−1', '0', 'too many protons'],
          ['Electron capture', 'Proton + inner electron → neutron', '−1', '0', 'too many protons'],
          ['Gamma, γ', 'A photon leaves', '0', '0', 'an excited nucleus'],
        ],
      },
      {
        title: 'The half-life ladder',
        emoji: '🪜',
        head: ['Half-lives', 'Left', 'Decayed'],
        rows: [
          ['1', '50%', '50%'],
          ['2', '25%', '75%'],
          ['3', '12.5%', '87.5%'],
          ['4', '6.25%', '93.75%'],
          ['5', '3.1%', '96.9%'],
        ],
      },
    ],
    formulas: [
      { name: 'Counting neutrons and electrons', tex: 'N = A - Z \\qquad e^- = Z - \\text{charge}' },
      { name: 'Mass defect and binding energy', tex: 'E = \\Delta m\\,c^2', note: 'Compare nuclei by binding energy per nucleon. The peak is near iron.' },
      { name: 'Whole half-lives', tex: 'N = N_0\\left(\\tfrac{1}{2}\\right)^{t/t_{1/2}}' },
      { name: 'Any time', tex: 'N = N_0 e^{-\\lambda t} \\qquad t_{1/2} = \\frac{0.693}{\\lambda}' },
      { name: 'Semi-log line', tex: '\\ln N = \\ln N_0 - \\lambda t', note: 'Slope −λ. Steeper means a shorter half-life.' },
      { name: 'Radius in a mass spectrometer', tex: 'r = \\frac{mv}{qB} = \\frac{1}{B}\\sqrt{\\frac{2Vm}{q}}', note: 'Heavier ions turn wider, higher charge turns tighter.' },
    ],
    traps: [
      'More binding energy means **more** stable, because it is the price of pulling the nucleus apart.',
      'After two half-lives a quarter is left, not zero.',
      'Temperature, pressure and chemical bonds do **not** change a half-life.',
      'A mass spectrometer measures **m/z**, not mass alone. Neutral molecules never show up.',
      'The tallest peak (base peak) is often a fragment, not the whole molecule.',
    ],
  },
  '4E.2': {
    tables: [
      {
        title: 'The four quantum numbers',
        emoji: '🏨',
        head: ['Number', 'Tells you', 'Allowed values', 'Hotel'],
        rows: [
          ['n', 'Size and most of the energy', '1, 2, 3…', 'floor'],
          ['l', 'Shape: 0 s, 1 p, 2 d, 3 f', '0 to n − 1', 'type of room'],
          ['mₗ', 'Direction in space', '−l to +l', 'which room'],
          ['mₛ', 'Spin', '+½ or −½', 'which bed'],
        ],
      },
      {
        title: 'Seats in each subshell',
        emoji: '💺',
        head: ['Subshell', 'l', 'Orbitals', 'Electrons'],
        rows: [
          ['s', '0', '1', '2'],
          ['p', '1', '3', '6'],
          ['d', '2', '5', '10'],
          ['f', '3', '7', '14'],
        ],
      },
      {
        title: 'Hydrogen’s line series',
        emoji: '🌈',
        head: ['Series', 'Lands on', 'Light'],
        rows: [
          ['Lyman', 'n = 1', 'ultraviolet'],
          ['Balmer', 'n = 2', 'partly visible (four lines)'],
          ['Paschen', 'n = 3', 'infrared'],
        ],
      },
      {
        title: 'Three filling rules',
        emoji: '📥',
        head: ['Rule', 'Says'],
        rows: [
          ['Aufbau', 'Fill the lowest energy first (lowest n + l)'],
          ['Hund', 'One electron in each orbital, same spin, before any pair'],
          ['Pauli', 'No two electrons share all four numbers: two per orbital, opposite spins'],
        ],
      },
      {
        title: 'Photoelectric effect: what changes what',
        emoji: '💡',
        head: ['You change', 'Number of electrons', 'Speed of electrons'],
        rows: [
          ['Brighter light (above threshold)', 'more', 'same'],
          ['Higher frequency (above threshold)', 'needs brightness, not color', 'faster'],
          ['Light below the threshold', 'none', 'none'],
        ],
      },
    ],
    formulas: [
      { name: 'Hydrogen energy level', tex: 'E_n = -\\frac{13.6\\ \\text{eV}}{n^2}', note: 'For one-electron atoms. Z² goes on top for He⁺ and Li²⁺.' },
      { name: 'Photon for a jump', tex: '\\Delta E = hf = \\frac{hc}{\\lambda}', note: 'E in eV ≈ 1240 / λ in nm.' },
      { name: 'Uncertainty principle', tex: '\\Delta x\\,\\Delta p \\ge \\frac{\\hbar}{2}' },
      { name: 'Seats in shell n', tex: '\\text{orbitals} = n^2 \\qquad \\text{electrons} = 2n^2' },
      { name: 'Effective nuclear charge', tex: 'Z_{\\text{eff}} \\approx Z - S', note: 'S is the number of inner-shell electrons.' },
      { name: 'Photoelectric effect', tex: 'KE_{max} = hf - \\Phi', note: 'Threshold: f₀ = Φ/h. The slope of KE against f is always h.' },
    ],
    traps: [
      'Cations lose **4s before 3d**: Fe²⁺ is [Ar] 3d⁶.',
      'Two exceptions: Cr is [Ar] 3d⁵ 4s¹ and Cu is [Ar] 3d¹⁰ 4s¹.',
      'A higher level is **less negative**, so it has more energy.',
      'Uncertainty is not a clumsy instrument. The exact values don’t exist together.',
      'An atom absorbs only photons that match a gap exactly. To free an electron, any energy above the threshold will do.',
    ],
  },
  '4E.3': {
    tables: [
      {
        title: 'The families',
        emoji: '👨‍👩‍👧',
        head: ['Group', 'Valence', 'Usual ion', 'Going down', 'Know this'],
        rows: [
          ['1 · Alkali metals', '1', '1+', 'more reactive', 'Water gives hydroxide + H₂. Strong reducing agents'],
          ['2 · Alkaline earth', '2', '2+', 'more reactive', 'Harder and slower than group 1'],
          ['3 to 12 · Transition metals', 'varies', 'several', 'no simple rule', 'Colors, complexes, magnetism, Roman numerals'],
          ['16 · Oxygen group', '6', '2−', 'nonmetal → metalloid', 'S can go beyond an octet, O can’t'],
          ['17 · Halogens', '7', '1−', 'less reactive', 'Pairs. Strong oxidizing agents'],
          ['18 · Noble gases', '8 (He 2)', 'none', 'higher boiling point', 'Single atoms, full shell, hardly react'],
        ],
      },
      {
        title: 'Metal, metalloid, nonmetal',
        emoji: '🪙',
        head: ['Kind', 'With electrons', 'Looks and feels', 'Current'],
        rows: [
          ['Metal', 'loses them, makes cations', 'shiny, malleable, ductile', 'conducts'],
          ['Metalloid', 'either way', 'in between', 'semiconductor'],
          ['Nonmetal', 'gains or shares', 'dull or a gas, brittle if solid', 'mostly insulates'],
        ],
      },
      {
        title: 'Color you see',
        emoji: '🎨',
        head: ['Absorbs', 'You see'],
        rows: [
          ['Red', 'green'],
          ['Orange', 'blue'],
          ['Yellow', 'violet'],
          ['Blue', 'orange'],
          ['Green', 'red'],
          ['Violet', 'yellow'],
        ],
      },
    ],
    traps: [
      'Hydrogen sits in group 1, but it is a nonmetal.',
      'Alkali metals get **more** reactive going down. Halogens get **less** reactive.',
      'The color you see is **not** the color that was absorbed.',
      'Seven elements come as pairs: H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂.',
      'HF is a weak acid. HCl, HBr and HI are strong.',
    ],
  },
  '4E.4': {
    tables: [
      {
        title: 'Every trend on one page',
        emoji: '📈',
        head: ['Trend', 'Across →', 'Down ↓', 'Champion', 'Watch out'],
        rows: [
          ['Zeff (pull)', 'rises', 'about the same', 'right side of a row', 'Same-shell electrons hardly shield'],
          ['Atomic radius', 'shrinks', 'grows', 'lower left', 'More protons, yet smaller'],
          ['Ionization energy', 'rises', 'falls', 'helium', 'Dips from Be to B and from N to O'],
          ['Electron affinity', 'releases more', 'releases a bit less', 'chlorine', 'Noble gases, Be, Mg and N near zero'],
          ['Electronegativity', 'rises', 'falls', 'fluorine (4.0)', 'Only makes sense in a bond'],
        ],
      },
      {
        title: 'Size of ions',
        emoji: '🎈',
        head: ['Compare', 'Order', 'Why'],
        rows: [
          ['Atom and its ions', 'cation < atom < anion', 'fewer electrons, less repulsion'],
          ['Same number of electrons', 'Al³⁺ < Mg²⁺ < Na⁺ < F⁻ < O²⁻', 'more protons pull tighter'],
          ['Down a group', 'Li⁺ < Na⁺ < K⁺', 'a new shell each time'],
        ],
      },
      {
        title: 'Find the big jump',
        emoji: '🧗',
        head: ['Element', 'Big jump after', 'So it forms'],
        rows: [
          ['Na, K', 'the 1st electron', '1+'],
          ['Mg, Ca', 'the 2nd electron', '2+'],
          ['Al', 'the 3rd electron', '3+'],
        ],
      },
    ],
    formulas: [
      { name: 'First ionization energy', tex: '\\mathrm{X}(g) \\rightarrow \\mathrm{X}^+(g) + e^-', note: 'Always costs energy. The second one always costs more.' },
      { name: 'Electron affinity', tex: '\\mathrm{X}(g) + e^- \\rightarrow \\mathrm{X}^-(g)', note: 'Check the sign convention: +349 kJ/mol released is ΔE = −349 kJ/mol (chlorine).' },
    ],
    traps: [
      'Chlorine beats fluorine in **electron affinity**. Fluorine wins **electronegativity**.',
      'For ions with the same electrons, the **most positive** one is the smallest.',
      'HF has a big electronegativity difference, but it is polar covalent, not ionic.',
      'C–H bonds count as nearly nonpolar (2.6 against 2.2).',
    ],
  },
  '4E.5': {
    tables: [
      {
        title: 'Four roads to moles',
        emoji: '🛣️',
        head: ['You have', 'Do this'],
        rows: [
          ['Grams', '÷ molar mass'],
          ['Particles', '÷ 6.022 × 10²³'],
          ['A solution', 'molarity × liters'],
          ['A gas at 0 °C and 1 atm', 'liters ÷ 22.4'],
        ],
      },
      {
        title: 'Prefixes',
        emoji: '📏',
        head: ['Prefix', 'Power of ten'],
        rows: [
          ['kilo (k)', '10³'],
          ['centi (c)', '10⁻²'],
          ['milli (m)', '10⁻³'],
          ['micro (µ)', '10⁻⁶'],
          ['nano (n)', '10⁻⁹'],
          ['pico (p)', '10⁻¹²'],
        ],
      },
      {
        title: 'Reaction types',
        emoji: '⚗️',
        head: ['Type', 'Pattern', 'Example'],
        rows: [
          ['Combination', 'A + B → AB', '2 Mg + O₂ → 2 MgO'],
          ['Decomposition', 'AB → A + B', 'CaCO₃ → CaO + CO₂'],
          ['Combustion', 'fuel + O₂ → CO₂ + H₂O', 'CH₄ + 2 O₂ → CO₂ + 2 H₂O'],
          ['Single displacement', 'A + BC → AC + B', 'Zn + 2 HCl → ZnCl₂ + H₂'],
          ['Double displacement', 'AB + CD → AD + CB', 'AgNO₃ + NaCl → AgCl + NaNO₃'],
          ['Neutralization', 'acid + base → salt, usually + water', 'HCl + NaOH → NaCl + H₂O'],
        ],
      },
      {
        title: 'Oxidation numbers, first rule wins',
        emoji: '🔋',
        head: ['Species', 'Number', 'Exception'],
        rows: [
          ['Pure element (O₂, Fe, S₈)', '0', 'none'],
          ['Simple ion (Na⁺, Mg²⁺)', 'its charge', 'none'],
          ['Fluorine', '−1', 'none in compounds'],
          ['Hydrogen', '+1', '−1 with metals (NaH)'],
          ['Oxygen', '−2', '−1 in peroxides, +2 in OF₂'],
          ['Everything together', 'the total charge', 'none'],
        ],
      },
      {
        title: 'OIL RIG and the agents',
        emoji: '🔄',
        head: ['Substance', 'Electrons', 'Oxidation number', 'It is'],
        rows: [
          ['Reducing agent', 'loses', 'goes up', 'oxidized'],
          ['Oxidizing agent', 'gains', 'goes down', 'reduced'],
        ],
      },
    ],
    formulas: [
      { name: 'Density', tex: '\\rho = \\frac{m}{V}', note: 'Water is 1.00 g/mL. Specific gravity has no unit.' },
      { name: 'Moles from grams', tex: 'n = \\frac{m}{\\text{molar mass}}' },
      { name: 'Molarity', tex: 'M = \\frac{\\text{moles}}{\\text{liters of solution}}', note: 'Then multiply by the ions in the formula: 0.2 M AlCl₃ is 0.6 M in Cl⁻.' },
      { name: 'Percent by mass', tex: '\\%\\,\\text{element} = \\frac{\\text{mass of the element in one mole}}{\\text{molar mass}} \\times 100' },
      { name: 'Molecular from empirical', tex: '\\text{multiplier} = \\frac{\\text{molar mass}}{\\text{empirical formula mass}}', note: 'Glucose: 180 ÷ 30 = 6, so CH₂O becomes C₆H₁₂O₆.' },
      { name: 'Percent yield', tex: '\\text{percent yield} = \\frac{\\text{actual}}{\\text{theoretical}} \\times 100' },
    ],
    traps: [
      'The limiting reactant is the smallest **moles ÷ coefficient**, never the fewest grams.',
      'Coefficients count moles, not grams.',
      'Change coefficients to balance, never subscripts.',
      'A yield above 100% means water or another impurity on the scale.',
      'The oxidizing agent is the one that is **reduced**.',
    ],
  },
}
