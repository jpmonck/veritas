import { z } from 'zod'
import { mastra } from '@/agents/core'
import { BibleDataService } from '@/lib/services/bible-data-service'

const bibleService = new BibleDataService()

export const getBibleVerseTool = mastra.defineTool({
  id: 'get_bible_verse',
  description: 'Retrieve a Bible verse with translation and original language data when available.',
  input: z.object({
    reference: z.string().min(1),
    translation: z.string().optional(),
  }),
  execute: async ({ reference, translation }) => {
    const verse = await bibleService.getVerse(reference, translation)
    if (!verse) {
      throw new Error(`Verse not found: ${reference}`)
    }
    return verse
  },
})

export const getCrossReferencesTool = mastra.defineTool({
  id: 'get_cross_references',
  description: 'Fetch cross references for a passage.',
  input: z.object({
    reference: z.string().min(1),
  }),
  execute: async ({ reference }) => {
    return await bibleService.getCrossReferences(reference)
  },
})

export const getLexicalDataTool = mastra.defineTool({
  id: 'get_lexical_data',
  description: 'Look up lexical information for a word in a passage.',
  input: z.object({
    word: z.string().min(1),
    verse: z.string().min(1),
    position: z.number().int().optional(),
  }),
  execute: async ({ word, verse, position }) => {
    const data = await bibleService.getLexicalData(word, verse, position)
    if (!data) {
      throw new Error(`No lexical data found for "${word}" in ${verse}`)
    }
    return data
  },
})

export const theologianTools = [getBibleVerseTool, getCrossReferencesTool, getLexicalDataTool]

