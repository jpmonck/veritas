/**
 * Measure one `buildStudyPacket` question in its own process.
 *
 * The packet path degrades quietly when several questions share a process
 * (concurrent reads contend for the provider and the Supabase pool), so a
 * batched run is not a before/after comparison. This probe takes exactly one
 * question, prints one JSON object and exits, which is the shape the
 * topic-retrieval audits use for the ranking guards.
 *
 * The hashes are what a guard comparison is made of: the passage text, the
 * cross-reference list and the lexicon slice. A packet whose three hashes and
 * reference are unchanged is byte-identical for every consumer.
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/pastoral-retrieval-probe.ts "My world is falling apart" [AIV|ESV]
 */
import { createHash } from 'node:crypto'
import { buildStudyPacket, STUDY_VERSIONS, type StudyPacket, type StudyVersion } from '@/lib/services/study-context'

const sha = (value: string) => createHash('sha256').update(value).digest('hex').slice(0, 16)

function fingerprint(question: string, ms: number, packet: StudyPacket) {
  const text = packet.passage?.text ?? ''
  const references = (packet.passage?.reference ?? '')
    .split(';')
    .map((item) => item.trim())
    .filter(Boolean)
  return {
    question,
    ms,
    reference: packet.passage?.reference ?? null,
    references,
    note: packet.note,
    version: packet.passage?.version ?? null,
    verseVersions: packet.passage?.verseVersions ?? [],
    mixedVersion: packet.passage?.mixedVersion ?? false,
    aivFallbackVerses: packet.passage?.aivFallbackVerses ?? [],
    passageChars: text.length,
    passageSha: sha(text),
    crossRefSha: sha(
      packet.crossReferences
        .map((row) => `${row.reference}|${row.connectionType}|${row.source ?? ''}|${row.verified}`)
        .join('\n'),
    ),
    crossRefCount: packet.crossReferences.length,
    lexiconSha: sha(
      packet.lexicon
        .map((row) => `${row.strongsNumber}|${row.lemma}|${row.gloss}|${row.partOfSpeech ?? ''}`)
        .join('\n'),
    ),
    lexicon: packet.lexicon.map((row) => row.strongsNumber || row.lemma),
  }
}

async function main() {
  const question = process.argv[2]
  if (!question) {
    console.error('usage: pastoral-retrieval-probe.ts "<question>" [AIV|ESV]')
    process.exit(2)
  }
  const requested = process.argv[3] || 'AIV'
  if (!(STUDY_VERSIONS as readonly string[]).includes(requested)) {
    console.error(`unknown version ${requested}; one of ${STUDY_VERSIONS.join(', ')}`)
    process.exit(2)
  }
  const version = requested as StudyVersion
  const started = Date.now()
  const packet = await buildStudyPacket(question, version)
  const ms = Date.now() - started
  console.log(JSON.stringify(fingerprint(question, ms, packet)))
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
