/** Biology of behavior: facts and simple models for the 7A.1 lessons. Tested in src/__tests__/learn.test.tsx. */
export const TRANSMITTERS = [
  { id: 'glutamate', name: 'Glutamate', tint: 7, job: 'The main gas pedal of the brain. Needed for learning.', off: 'Far too much overexcites neurons and can damage them.' },
  { id: 'gaba', name: 'GABA', tint: 1, job: 'The main brake in the brain. (In the spinal cord glycine helps.)', off: 'Too little brake: anxiety, seizures. Alcohol and calming drugs strengthen it.' },
  { id: 'ach', name: 'Acetylcholine', tint: 5, job: 'Moves muscles. In the brain: attention and memory.', off: 'The cells that make it are lost early in Alzheimer’s disease.' },
  { id: 'dopamine', name: 'Dopamine', tint: 4, job: 'Reward, wanting, smooth movement.', off: 'Too little in the movement path: Parkinson’s disease. More activity in some paths: schizophrenia.' },
  { id: 'serotonin', name: 'Serotonin', tint: 6, job: 'Mood, sleep, appetite.', off: 'Linked with depression. Many antidepressants keep it in the gap longer.' },
  { id: 'norepinephrine', name: 'Norepinephrine', tint: 2, job: 'Alertness, fight or flight.', off: 'Low levels are linked with depression, high ones with anxiety.' },
  { id: 'endorphins', name: 'Endorphins', tint: 3, job: 'The body’s own painkillers.', off: 'Opioid drugs fit the same receptors.' },
]

/** Synapse: signal in the next cell, 100 = normal. */
export const DRUGS = [
  { id: 'none', name: 'No drug', signal: 100, say: 'Transmitter is released, binds, and is pumped back.' },
  { id: 'agonist', name: 'Agonist', signal: 170, say: 'It fits the receptor and switches it on as well.' },
  { id: 'antagonist', name: 'Antagonist', signal: 30, say: 'It sits in the receptor and blocks it.' },
  { id: 'reuptake', name: 'Reuptake blocker', signal: 160, say: 'The pump is shut. The transmitter stays in the gap longer.' },
]

export const REGIONS = [
  { id: 'frontal', name: 'Frontal lobe', side: 'out', tint: 1, job: 'Planning, self-control, starting movement, speaking (Broca).', hurt: 'Impulsive, personality changed, or trouble producing speech.' },
  { id: 'parietal', name: 'Parietal lobe', side: 'out', tint: 5, job: 'Touch, position in space, where things are.', hurt: 'Can’t judge space, may ignore one side of the world.' },
  { id: 'temporal', name: 'Temporal lobe', side: 'out', tint: 4, job: 'Hearing, understanding speech (Wernicke), memory.', hurt: 'Speaks fluently but without sense, understands little.' },
  { id: 'occipital', name: 'Occipital lobe', side: 'out', tint: 7, job: 'Seeing.', hurt: 'Blind in part of the visual field, though the eyes are healthy.' },
  { id: 'cerebellum', name: 'Cerebellum', side: 'both', tint: 2, job: 'Balance, smooth and well-timed movement. (Hindbrain)', hurt: 'Staggers and reaches past the glass.' },
  { id: 'brainstem', name: 'Medulla and pons', side: 'both', tint: 6, job: 'Breathing, heartbeat, blood pressure, sleep. (Hindbrain)', hurt: 'Life-threatening.' },
  { id: 'midbrain', name: 'Midbrain', side: 'in', tint: 3, job: 'Reflexes of eyes and ears (colliculi), dopamine (substantia nigra, VTA).', hurt: 'Loss of the substantia nigra: Parkinson’s disease.' },
  { id: 'thalamus', name: 'Thalamus', side: 'in', tint: 5, job: 'Relay for all senses except smell.', hurt: 'Sensations are lost or distorted.' },
  { id: 'hypothalamus', name: 'Hypothalamus', side: 'in', tint: 7, job: 'Hunger, thirst, temperature, sex drive, hormones.', hurt: 'Eats without end, or hardly at all.' },
  { id: 'amygdala', name: 'Amygdala', side: 'in', tint: 4, job: 'Fear, anger, the feeling in a memory. (Limbic system)', hurt: 'Hardly recognizes danger.' },
  { id: 'hippocampus', name: 'Hippocampus', side: 'in', tint: 1, job: 'Forms new memories of facts and events. (Limbic system)', hurt: 'Remembers childhood, but not breakfast.' },
]

/** Methods: time resolution (s) and place resolution (mm), rough orders of magnitude. */
export const METHODS = [
  { id: 'eeg', name: 'EEG', shows: 'electric waves at the scalp', kind: 'activity', time: 0.001, place: 20, tint: 1 },
  { id: 'fmri', name: 'fMRI', shows: 'oxygen in the blood: where more is used', kind: 'activity', time: 2, place: 2, tint: 5 },
  { id: 'pet', name: 'PET', shows: 'radioactive glucose: where fuel is used', kind: 'activity', time: 60, place: 5, tint: 4 },
  { id: 'mri', name: 'MRI', shows: 'a sharp picture of soft tissue', kind: 'structure', time: 0, place: 1, tint: 2 },
  { id: 'ct', name: 'CT', shows: 'X-ray slices: quick, good for bleeding and bone', kind: 'structure', time: 0, place: 1.5, tint: 7 },
  { id: 'lesion', name: 'Lesion study', shows: 'what a person can’t do any more after damage', kind: 'cause', time: 0, place: 10, tint: 3 },
]

export const HORMONES = [
  { id: 'cortisol', name: 'Cortisol', tint: 4, from: 'adrenal cortex', acts: 'Stress over hours and days. Long-lasting high levels hurt memory, sleep and mood.' },
  { id: 'epinephrine', name: 'Epinephrine', tint: 7, from: 'adrenal medulla', acts: 'The jolt: heart races, senses sharpen.' },
  { id: 'oxytocin', name: 'Oxytocin', tint: 3, from: 'hypothalamus, back lobe of the pituitary', acts: 'Bonding and trust, birth and milk.' },
  { id: 'testosterone', name: 'Testosterone', tint: 5, from: 'mainly testes', acts: 'Sex drive in all people. Its link with aggression is weak and goes both ways: winning raises it.' },
  { id: 'melatonin', name: 'Melatonin', tint: 2, from: 'pineal gland', acts: 'Rises in the dark and makes you sleepy.' },
  { id: 'thyroxine', name: 'T₄ and T₃', tint: 6, from: 'thyroid', acts: 'Too much: restless and nervous. Too little: tired and low.' },
]

/**
 * Twin model: share of the differences due to genes (h) and shared home (c), in percent;
 * the rest is each twin's own experience. Expected likeness of the pairs, 0 to 1.
 */
export function twins(h: number, c: number) {
  const [a, s] = [h / 100, Math.min(c, 100 - h) / 100]
  return { identical: a + s, fraternal: a / 2 + s, apart: a, adopted: s }
}
/** Rough estimate of heritability from the two kinds of twins. */
export const estimate = (identical: number, fraternal: number) => 2 * (identical - fraternal)

/** PKU: only the gene AND the usual diet together do harm. */
export const pku = (gene: boolean, diet: boolean) => (gene && !diet ? 'harm' : 'fine')

/** Schematic maturity (0 to 100) of two systems by age. */
export const limbic = (age: number) => 100 / (1 + Math.exp(-(age - 11) / 1.6))
export const prefrontal = (age: number) => 100 / (1 + Math.exp(-(age - 17) / 2.6))

/** The passage: how alike pairs are on a questionnaire for shyness (correlation). */
export const SHY = [
  { id: 'Identical twins, raised together', r: 0.5 },
  { id: 'Identical twins, raised apart', r: 0.48 },
  { id: 'Fraternal twins, raised together', r: 0.24 },
  { id: 'Adopted siblings, raised together', r: 0.02 },
]
