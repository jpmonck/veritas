import type { CourseStage } from './types'

const LADDER = [
  {
    id: 'reader',
    title: 'Reader',
    college: 'First year',
    promise: 'Read one narrative book with a lexicon and name the common forms.',
  },
  {
    id: 'syntax',
    title: 'Syntax',
    college: 'Second year',
    promise: 'Say why a sentence is shaped the way it is.',
  },
  {
    id: 'exegesis',
    title: 'Exegesis',
    college: 'Ministry years',
    promise: 'Write what the original adds to the English line.',
  },
  {
    id: 'corpus',
    title: 'Corpus',
    college: 'Further study',
    promise: 'Read a second body of texts and compare.',
  },
  {
    id: 'research',
    title: 'Research',
    college: 'Doctoral work',
    promise: 'Answer one bounded question from the texts.',
  },
  {
    id: 'workbench',
    title: 'Workbench',
    college: 'After that',
    promise: 'Keep a text open that has no answer key, and teach the first stage to someone else.',
  },
] as const

export function languageStages(corpus: string[], gate?: string): CourseStage[] {
  return LADDER.slice(0, corpus.length).map((stage, index) => ({
    id: stage.id,
    title: stage.title,
    college: stage.college,
    promise: stage.promise,
    corpus: corpus[index] || '',
    gate: index === 0 ? gate : undefined,
    status: index === 0 ? 'open' : 'later',
  }))
}
