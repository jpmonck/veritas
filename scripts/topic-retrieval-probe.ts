/**
 * Measure `buildStudyPacket` for topic, reference and lexical questions.
 *
 * The 2026-11-30 defect: a question that names only a person or theme
 * ("Tell me about Jesus") reaches the packet with no `passage`, so the reply
 * can only write a lexical essay. This probe is the before/after instrument:
 * it prints one JSON line per question with the elapsed time, the passage
 * reference, the number of lines of text, whether the passage carries verse
 * references, and the lexicon's Strong's numbers, so a fix can be compared
 * row for row without re-reading a whole packet by hand.
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/topic-retrieval-probe.ts [--json] [--repeat=5]
 */
import { buildStudyPacket, type StudyPacket } from '@/lib/services/study-context'

const TOPIC = [
  'Tell me about Jesus',
  'What does the Bible say about suffering?',
  'How can I find rest?',
  'What does the Bible teach about forgiveness?',
  'How do I deal with anxiety?',
  'Tell me about the Holy Spirit',
  'What is baptism?',
]

const REFERENCE = [
  'What does John 1:14 say about the Word becoming flesh?',
  'What does Genesis 1:1 say?',
  'Explain Romans 8:28.',
]

const LEXICAL = ['What does dianoia mean?', 'What does reshit mean?', 'What does hesed mean?']

function summary(question: string, ms: number, packet: StudyPacket) {
  const text = packet.passage?.text || ''
  return {
    question,
    ms,
    reference: packet.passage?.reference ?? null,
    lines: text ? text.split('\n').length : 0,
    verses: (text.match(/\b(?:\d\s)?[A-Z][a-z]+\s+\d+:\d+/g) || []).length,
    lexicon: packet.lexicon.map((row) => row.strongsNumber || row.lemma),
    note: packet.note,
  }
}

async function main() {
  const args = process.argv.slice(2)
  const json = args.includes('--json')
  const repeat = Number(args.find((arg) => arg.startsWith('--repeat='))?.split('=')[1] || 1)
  const groups: Array<[string, string[]]> = [
    ['topic', TOPIC],
    ['reference', REFERENCE],
    ['lexical', LEXICAL],
  ]
  for (const [group, questions] of groups) {
    for (const question of questions) {
      for (let index = 0; index < repeat; index += 1) {
        const started = Date.now()
        const packet = await buildStudyPacket(question, 'ESV')
        const ms = Date.now() - started
        if (json) console.log(JSON.stringify({ group, ...summary(question, ms, packet) }))
        else {
          const row = summary(question, ms, packet)
          console.log(
            `${group.padEnd(9)} ${String(row.ms).padStart(5)} ms  ${
              row.reference ? `${row.reference} (${row.lines} lines, ${row.verses} refs)` : '— no passage'
            }  lexicon=[${row.lexicon.slice(0, 8).join(',')}]${row.lexicon.length > 8 ? ',…' : ''}`,
          )
          if (row.note) console.log(`          note: ${row.note}`)
        }
      }
    }
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
