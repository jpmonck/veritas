import type { WordStudyEntry } from './entry'

export type WordStudyExportFormat = 'markdown' | 'json'

export function isWordStudyExportFormat(value: unknown): value is WordStudyExportFormat {
  return value === 'markdown' || value === 'json'
}

export const WORD_STUDY_EXPORT_NOTICE =
  'Private export. Notes in this file are commentary by the account holder, not attested lexicon content.'

function displayName(entry: WordStudyEntry): string {
  return entry.surfaceForm || entry.lemma || entry.strongsNumber || entry.wordKey
}

function blockquote(note: string): string {
  return note
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => (line.trim() ? `> ${line}` : '>'))
    .join('\n')
}

/**
 * Markdown export.
 *
 * The note is a blockquote under an explicit "Private note (yours only)"
 * heading, and the reference gloss is labelled as a snapshot taken from the
 * lexicon. A reader of the exported file is never invited to confuse the two.
 */
export function buildWordStudyMarkdown(
  entries: readonly WordStudyEntry[],
  exportedAt: string,
): string {
  const lines: string[] = [
    '# My word study',
    '',
    `Exported from Veritas on ${exportedAt}.`,
    '',
    WORD_STUDY_EXPORT_NOTICE,
    '',
    `${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}.`,
    '',
  ]

  entries.forEach((entry, index) => {
    const transliteration = entry.transliteration ? ` — ${entry.transliteration}` : ''
    lines.push('---', '', `## ${index + 1}. ${displayName(entry)}${transliteration}`, '')
    lines.push(`- Language: ${entry.language}`)
    lines.push(
      entry.strongsNumber
        ? `- Strong’s: ${entry.strongsNumber}`
        : '- Strong’s: none recorded for this word',
    )
    if (entry.kind === 'fused') {
      lines.push(
        `- Fused form: ${entry.components.length} ${
          entry.components.length === 1 ? 'component' : 'components'
        }`,
      )
    }
    lines.push(`- Word key: \`${entry.wordKey}\``)
    lines.push(
      entry.favouritedAt
        ? `- Starred: ${entry.favouritedAt}`
        : '- Starred: no (saved only as a note)',
    )
    lines.push(`- Added: ${entry.createdAt}`)
    lines.push(`- Last updated: ${entry.updatedAt}`)
    if (entry.glossSnapshot) {
      lines.push(
        '',
        `Reference gloss at time of saving (lexicon snapshot, not your note): ${entry.glossSnapshot}`,
      )
    }
    lines.push('', '### Private note (yours only)', '')
    lines.push(entry.note ? blockquote(entry.note) : '_No note._', '')
  })

  return `${lines.join('\n').trimEnd()}\n`
}

/**
 * JSON export. The notice is a field rather than a comment so an importer can
 * surface it, and every identity field is included so the file is sufficient
 * to reconstruct the entry without the database.
 */
export function buildWordStudyJson(
  entries: readonly WordStudyEntry[],
  exportedAt: string,
): string {
  return JSON.stringify(
    {
      format: 'veritas.word-study',
      version: 1,
      exportedAt,
      notice: WORD_STUDY_EXPORT_NOTICE,
      count: entries.length,
      entries: entries.map((entry) => ({
        wordKey: entry.wordKey,
        kind: entry.kind,
        language: entry.language,
        strongsNumber: entry.strongsNumber,
        surfaceForm: entry.surfaceForm,
        lemma: entry.lemma,
        transliteration: entry.transliteration,
        glossAtSave: entry.glossSnapshot,
        components: entry.components,
        favouritedAt: entry.favouritedAt,
        note: entry.note,
        createdAt: entry.createdAt,
        updatedAt: entry.updatedAt,
      })),
    },
    null,
    2,
  )
}

export function wordStudyExportFilename(
  format: WordStudyExportFormat,
  exportedAt: string,
): string {
  // A date-only stamp is enough to keep successive exports apart without a
  // colon, which some filesystems and download headers dislike.
  const day = exportedAt.slice(0, 10) || 'export'
  return `veritas-word-study-${day}.${format === 'json' ? 'json' : 'md'}`
}

export function wordStudyExportContent(
  format: WordStudyExportFormat,
  entries: readonly WordStudyEntry[],
  exportedAt: string,
): string {
  return format === 'json'
    ? buildWordStudyJson(entries, exportedAt)
    : buildWordStudyMarkdown(entries, exportedAt)
}
