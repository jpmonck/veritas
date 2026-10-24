import type { TheologianId } from './persona-registry'
import {
  buildPersonaSystemPrompt,
  getTheologianPersona,
  type TheologianPersona,
} from './persona-registry'
import {
  BibleDataService,
  formatCrossReferenceContext,
  orderCrossReferences,
  UNVERIFIED_CROSS_REFERENCE_INSTRUCTION,
} from '@/lib/services/bible-data-service'
import type { CrossReferenceEvidence } from '@/lib/services/bible-data-service'
import { isUsableVerse } from '@/lib/bible/verse-text'

const bibleService = new BibleDataService()

export interface PersonaPromptOptions {
  prompt: string
  passage?: string
  preferredVersion?: string
  includeCrossReferences?: boolean
  maxCrossReferences?: number
}

export interface PersonaPromptPayload {
  persona: TheologianPersona
  systemPrompt: string
  userPrompt: string
  contextBlocks: Array<{
    title: string
    content: string
  }>
}

function formatVerseContext(verse: { reference: string; text: string; version?: string }): string {
  return `${verse.reference}${verse.version ? ` (${verse.version})` : ''}\n${verse.text}`
}

function formatCrossReferences(refs: CrossReferenceEvidence[], limit: number): string {
  // Rank before capping, so a verified row late in the list is never dropped
  // for an unverified lead.
  const selected = orderCrossReferences(refs).slice(0, limit)
  if (selected.length === 0) {
    return 'No cross references available.'
  }

  return `${formatCrossReferenceContext(selected)}\n\n${UNVERIFIED_CROSS_REFERENCE_INSTRUCTION}`
}

export async function buildPersonaPrompt(
  personaId: TheologianId,
  options: PersonaPromptOptions,
): Promise<PersonaPromptPayload> {
  const persona = getTheologianPersona(personaId)
  const systemPrompt = buildPersonaSystemPrompt(persona)
  const contextBlocks: Array<{ title: string; content: string }> = []

  if (options.passage) {
    try {
      const verse = await bibleService.getVerse(options.passage, options.preferredVersion)
      if (isUsableVerse(verse)) {
        contextBlocks.push({
          title: 'Primary Passage',
          content: formatVerseContext({
            reference: verse.reference,
            text: verse.text,
            version: verse.version,
          }),
        })
      }
    } catch (error) {
      contextBlocks.push({
        title: 'Primary Passage',
        content: `Unable to retrieve verse text for ${options.passage}.`,
      })
      console.warn('Persona prompt verse lookup failed:', error)
    }

    if (options.includeCrossReferences !== false) {
      try {
        const crossRefs = await bibleService.getCrossReferences(options.passage)
        if (crossRefs.length > 0) {
          contextBlocks.push({
            title: 'Cross References',
            content: formatCrossReferences(crossRefs, options.maxCrossReferences ?? 5),
          })
        }
      } catch (error) {
        console.warn('Persona prompt cross reference lookup failed:', error)
      }
    }
  }

  const promptSections: string[] = []

  if (contextBlocks.length > 0) {
    const contextText = contextBlocks
      .map((block) => `### ${block.title}\n${block.content}`)
      .join('\n\n')
    promptSections.push(contextText)
  }

  promptSections.push(`### REQUEST\n${options.prompt.trim()}`)

  const userPrompt = promptSections.join('\n\n')

  return {
    persona,
    systemPrompt,
    userPrompt,
    contextBlocks,
  }
}

