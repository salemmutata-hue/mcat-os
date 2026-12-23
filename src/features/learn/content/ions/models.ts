/** Ions in water: model facts for the 5A.2 lessons. Tested in src/__tests__/learn.test.tsx. */
export const LADDER = [
  { o: 0, f: 'Cl⁻', name: 'chloride' },
  { o: 1, f: 'ClO⁻', name: 'hypochlorite' },
  { o: 2, f: 'ClO₂⁻', name: 'chlorite' },
  { o: 3, f: 'ClO₃⁻', name: 'chlorate' },
  { o: 4, f: 'ClO₄⁻', name: 'perchlorate' },
]

export const IONS = [
  { f: 'NH₄⁺', name: 'ammonium', q: 1, more: 'The one great positive one. Conjugate acid of NH₃.' },
  { f: 'H₃O⁺', name: 'hydronium', q: 1, more: 'The form in which H⁺ exists in water.' },
  { f: 'OH⁻', name: 'hydroxide', q: -1, more: 'Conjugate base of water.' },
  { f: 'NO₃⁻', name: 'nitrate', q: -1, more: 'From HNO₃. Its salts all dissolve.' },
  { f: 'NO₂⁻', name: 'nitrite', q: -1, more: 'One O less than nitrate.' },
  { f: 'SO₄²⁻', name: 'sulfate', q: -2, more: 'From H₂SO₄.' },
  { f: 'SO₃²⁻', name: 'sulfite', q: -2, more: 'One O less, same charge.' },
  { f: 'CO₃²⁻', name: 'carbonate', q: -2, more: 'Chalk, shells, limestone.' },
  { f: 'HCO₃⁻', name: 'bicarbonate (hydrogen carbonate)', q: -1, more: 'The buffer of your blood.' },
  { f: 'PO₄³⁻', name: 'phosphate', q: -3, more: 'In bone, DNA and ATP.' },
  { f: 'HPO₄²⁻', name: 'hydrogen phosphate', q: -2, more: 'The buffer of your cells, with the next one.' },
  { f: 'H₂PO₄⁻', name: 'dihydrogen phosphate', q: -1, more: 'Each H⁺ takes away one minus.' },
  { f: 'CN⁻', name: 'cyanide', q: -1, more: 'Blocks breathing in the cell.' },
  { f: 'CH₃COO⁻', name: 'acetate', q: -1, more: 'From vinegar.' },
  { f: 'MnO₄⁻', name: 'permanganate', q: -1, more: 'Deep purple, a strong oxidizer.' },
  { f: 'Cr₂O₇²⁻', name: 'dichromate', q: -2, more: 'Orange, a strong oxidizer.' },
]

/** Bare radius (pm) and hydration enthalpy (kJ/mol), rounded reference values. */
export const SHELL = [
  { f: 'Li⁺', q: 1, r: 76, h: -520 },
  { f: 'Na⁺', q: 1, r: 102, h: -405 },
  { f: 'K⁺', q: 1, r: 138, h: -320 },
  { f: 'Mg²⁺', q: 2, r: 72, h: -1920 },
  { f: 'Al³⁺', q: 3, r: 54, h: -4660 },
]

/** Heat of solution (kJ/mol), rounded reference values, and ions per formula unit. */
export const HEAT = [
  { id: 'NaCl', dH: 4, what: 'table salt' },
  { id: 'NH₄NO₃', dH: 26, what: 'instant cold pack' },
  { id: 'CaCl₂', dH: -81, what: 'road salt, hot pack' },
  { id: 'NaOH', dH: -44, what: 'drain cleaner' },
]

/** share = percent of the units that split at 0.010 M; ions = pieces per split unit. */
export const LAMP = [
  { id: 'NaCl', share: 100, ions: 2 },
  { id: 'MgCl₂', share: 100, ions: 3 },
  { id: 'acetic acid', share: 4.2, ions: 2 },
  { id: 'sugar', share: 0, ions: 0 },
]
/** Total ion concentration in mM for a solution of c mM. */
export const ionsMM = (id: string, c: number) => { const l = LAMP.find((x) => x.id === id)!; return (c * l.share * l.ions) / 100 }

/** The passage: conductivity of 0.010 M solutions. */
export const CONDUCT = [
  { id: 'Pure water', v: 0 },
  { id: 'Glucose', v: 0 },
  { id: 'NaCl', v: 1.2 },
  { id: 'MgCl₂', v: 2.3 },
  { id: 'Acid P', v: 4.1 },
  { id: 'Acid Q', v: 0.16 },
]
