import { z } from 'zod'
import { createTool } from '@mastra/core/tools'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { isUsableVerse } from '@/lib/bible/verse-text'

const bibleService = new BibleDataService()

export const getBibleVerseTool = createTool({
  id: 'get_bible_verse',
  description: 'Retrieve a Bible verse with translation and original language data when available.',
  inputSchema: z.object({
    reference: z.string().min(1),
    translation: z.string().optional(),
  }),
  execute: async ({ context }) => {
    const verse = await bibleService.getVerse(context.reference, context.translation)
    if (!isUsableVerse(verse)) {
      throw new Error(`Verse not found: ${context.reference}`)
    }
    return verse
  },
})

export const getCrossReferencesTool = createTool({
  id: 'get_cross_references',
  description: 'Fetch cross references for a passage.',
  inputSchema: z.object({
    reference: z.string().min(1),
  }),
  execute: async ({ context }) => {
    return await bibleService.getCrossReferences(context.reference)
  },
})

export const getLexicalDataTool = createTool({
  id: 'get_lexical_data',
  description: 'Look up lexical information for a word in a passage.',
  inputSchema: z.object({
    word: z.string().min(1),
    verse: z.string().min(1),
    position: z.number().int().optional(),
  }),
  execute: async ({ context }) => {
    const data = await bibleService.getLexicalData(context.word, context.verse, context.position)
    if (!data) {
      throw new Error(`No lexical data found for "${context.word}" in ${context.verse}`)
    }
    return data
  },
})

export const theologianToolSet = {
  getBibleVerse: getBibleVerseTool,
  getCrossReferences: getCrossReferencesTool,
  getLexicalData: getLexicalDataTool,
}

export const theologianTools = [getBibleVerseTool, getCrossReferencesTool, getLexicalDataTool]

