import { describe, expect, it } from 'vitest'

import type { WordStudyEntry } from '@/lib/word-study/entry'
import {
  buildWordStudyJson,
  buildWordStudyMarkdown,
  isWordStudyExportFormat,
  WORD_STUDY_EXPORT_NOTICE,
  wordStudyExportContent,
  wordStudyExportFilename,
} from '@/lib/word-study/export'

const ENTRY: WordStudyEntry = {
  wordKey: 'lex:hebrew:H2617',
  kind: 'strongs',
  language: 'hebrew',
  strongsNumber: 'H2617',
  surfaceForm: 'חֶסֶד',
  lemma: 'חֶסֶד',
  transliteration: 'ḥesed',
  glossSnapshot: 'covenant loyalty, mercy',
  components: [],
  sortKey: 'hesed',
  favouritedAt: '2026-11-14T08:00:00.000Z',
  note: 'Compare with Genesis 24:12.\nNot the same as a generic kindness.',
  createdAt: '2026-11-14T08:00:00.000Z',
  updatedAt: '2026-11-14T09:30:00.000Z',
}

const NOTE_ONLY: WordStudyEntry = {
  ...ENTRY,
  wordKey: 'form:hebrew:עַל־פְּנֵי',
  kind: 'form',
  strongsNumber: null,
  surfaceForm: 'עַל־פְּנֵי',
  transliteration: null,
  glossSnapshot: null,
  sortKey: 'עַל־פְּנֵי',
  favouritedAt: null,
  note: 'A form the lexicon has no entry for.',
}

const EXPORTED_AT = '2026-11-14T10:00:00.000Z'

describe('word study export', () => {
  it('writes a markdown file that keeps notes visually separate from lexicography', () => {
    const markdown = buildWordStudyMarkdown([ENTRY, NOTE_ONLY], EXPORTED_AT)

    expect(markdown).toContain('# My word study')
    expect(markdown).toContain(WORD_STUDY_EXPORT_NOTICE)
    expect(markdown).toContain('## 1. חֶסֶד — ḥesed')
    expect(markdown).toContain("- Strong’s: H2617")
    expect(markdown).toContain('Reference gloss at time of saving (lexicon snapshot, not your note): covenant loyalty, mercy')
    expect(markdown).toContain('### Private note (yours only)')
    expect(markdown).toContain('> Compare with Genesis 24:12.')
    expect(markdown).toContain('> Not the same as a generic kindness.')
    // A note-only entry says so instead of pretending it was starred.
    expect(markdown).toContain('- Starred: no (saved only as a note)')
    expect(markdown).toContain('- Strong’s: none recorded for this word')
  })

  it('writes a JSON file with every identity field and no user id', () => {
    const parsed = JSON.parse(buildWordStudyJson([ENTRY], EXPORTED_AT))

    expect(parsed.format).toBe('veritas.word-study')
    expect(parsed.version).toBe(1)
    expect(parsed.exportedAt).toBe(EXPORTED_AT)
    expect(parsed.notice).toBe(WORD_STUDY_EXPORT_NOTICE)
    expect(parsed.count).toBe(1)
    expect(parsed.entries[0]).toMatchObject({
      wordKey: 'lex:hebrew:H2617',
      kind: 'strongs',
      language: 'hebrew',
      strongsNumber: 'H2617',
      surfaceForm: 'חֶסֶד',
      transliteration: 'ḥesed',
      glossAtSave: 'covenant loyalty, mercy',
      favouritedAt: '2026-11-14T08:00:00.000Z',
      note: ENTRY.note,
      createdAt: '2026-11-14T08:00:00.000Z',
      updatedAt: '2026-11-14T09:30:00.000Z',
    })
    expect(JSON.stringify(parsed)).not.toContain('user_id')
  })

  it('honestly renders an entry with no note', () => {
    const markdown = buildWordStudyMarkdown([{ ...ENTRY, note: null }], EXPORTED_AT)
    expect(markdown).toContain('_No note._')
  })

  it('names the download by format and day', () => {
    expect(wordStudyExportFilename('markdown', EXPORTED_AT)).toBe('veritas-word-study-2026-11-14.md')
    expect(wordStudyExportFilename('json', EXPORTED_AT)).toBe('veritas-word-study-2026-11-14.json')
  })

  it('dispatches to the requested format', () => {
    expect(wordStudyExportContent('json', [ENTRY], EXPORTED_AT).trimStart().startsWith('{')).toBe(true)
    expect(wordStudyExportContent('markdown', [ENTRY], EXPORTED_AT).startsWith('# My word study')).toBe(true)
  })

  it('accepts only the two formats the route serves', () => {
    // `/docs/exporting-research` once advertised a PDF export. The route's
    // guard is the boundary: markdown and json, nothing else.
    expect(isWordStudyExportFormat('markdown')).toBe(true)
    expect(isWordStudyExportFormat('json')).toBe(true)
    expect(isWordStudyExportFormat('pdf')).toBe(false)
    expect(isWordStudyExportFormat('docx')).toBe(false)
  })
})
