/**
 * The AI cross-reference reply parser.
 *
 * A truncated reply used to be salvaged by regexing `"reference"` fields and
 * stamping every recovered row `connectionType: 'thematic'`, `strength:
 * 'moderate'`. Those are values the model never emitted. The parser now keeps
 * nothing from an unusable reply and reports how many proposals it named, so
 * the save path can say what was lost instead of inventing metadata.
 */
import { describe, expect, it } from 'vitest'
import { parseCrossReferenceReply } from '@/lib/services/bible-data-service'

const TRUNCATED =
  '```json\n[\n' +
  '  {\n' +
  '    "reference": "Jeremiah 49:14",\n' +
  '    "text": "I have heard a rumour from the LORD",\n' +
  '    "connectionType": "direct-quote",\n' +
  '    "strength": "strong",\n' +
  '    "reason": "Edom judgement announced"\n' +
  '  },\n' +
  '  {\n' +
  '    "reference": "Amos 9:12",\n' +
  '    "text": "That they may possess the remnant of Edom'

describe('parseCrossReferenceReply', () => {
  it('drops every row from a truncated reply and counts the proposals it named', () => {
    const { rows, loss } = parseCrossReferenceReply(TRUNCATED, 'length')

    expect(rows).toEqual([])
    expect(loss).toEqual({ reason: 'length', proposals: 2, finishReason: 'length' })
    // The whole point: no surviving row carries metadata the model did not emit.
    for (const row of rows) {
      expect(row).not.toHaveProperty('connectionType')
      expect(row).not.toHaveProperty('strength')
    }
  })

  it('distinguishes a malformed reply that stopped on its own from a truncated one', () => {
    const { rows, loss } = parseCrossReferenceReply(TRUNCATED, 'stop')

    expect(rows).toEqual([])
    expect(loss).toMatchObject({ reason: 'malformed-json', proposals: 2, finishReason: 'stop' })
  })

  it('keeps a complete array, including one wrapped in a markdown fence', () => {
    const complete = `\`\`\`json
[
  {"reference":"Jeremiah 49:14","connectionType":"direct-quote","strength":"strong","reason":"Edom judgement announced"},
  {"reference":"Amos 9:12","connectionType":"allusion","strength":"moderate","reason":"Remnant of Edom"}
]
\`\`\``

    const { rows, loss } = parseCrossReferenceReply(complete, 'stop')

    expect(loss).toBeNull()
    expect(rows).toHaveLength(2)
    expect(rows[0]).toMatchObject({
      reference: 'Jeremiah 49:14',
      connectionType: 'direct-quote',
      strength: 'strong',
    })
  })

  it('reports an empty array as a usable reply with no rows, not as a loss', () => {
    const { rows, loss } = parseCrossReferenceReply('[]', 'stop')

    expect(rows).toEqual([])
    expect(loss).toBeNull()
  })
})
