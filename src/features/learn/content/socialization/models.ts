/** Agents of socialization for the 7B.4 lessons. Tested in src/__tests__/learn.test.tsx. */
export type AgentId = 'family' | 'school' | 'peers' | 'media' | 'work'
export const AGENTS: Record<AgentId, { name: string; emoji: string; teaches: string }> = {
  family: { name: 'Family', emoji: '🏠', teaches: 'language, trust, first rules, values' },
  school: { name: 'School', emoji: '🏫', teaches: 'knowledge, and quietly: being on time, waiting, obeying' },
  peers: { name: 'Peers', emoji: '🧑‍🤝‍🧑', teaches: 'independence, taste, dealing with equals' },
  media: { name: 'Mass media', emoji: '📱', teaches: 'pictures of what is normal, far beyond your town' },
  work: { name: 'Workplace', emoji: '🏥', teaches: 'the norms of a profession, a new role' },
}
/** Who typically joins in at each stage. An order, not measured amounts. The first is the one that stands out. */
export const STAGES: { id: string; label: string; agents: AgentId[]; line: string }[] = [
  { id: 'baby', label: 'Age 2', agents: ['family'], line: 'Almost everything comes from the family: the first agent, and the strongest early on.' },
  { id: 'child', label: 'Age 8', agents: ['family', 'school', 'peers', 'media'], line: 'School joins in, often the first place where rules apply to everyone alike.' },
  { id: 'teen', label: 'Age 15', agents: ['peers', 'family', 'school', 'media'], line: 'Peers gain weight: clothes, music, language. The family usually stays important for basic values.' },
  { id: 'adult', label: 'Age 28', agents: ['work', 'peers', 'family', 'media'], line: 'A new job is a new world with norms of its own. Socialization never ends.' },
]
/** The passage: share of medical students who agree, percent. Practice data. */
export const WARD = [
  { id: 'First week', askSenior: 82, hide: 21 },
  { id: 'After 1 year', askSenior: 61, hide: 39 },
  { id: 'After 3 years', askSenior: 38, hide: 58 },
]
