import { describe, expect, it } from 'vitest'
import { mastra } from '@/agents/core'
import * as theologianAgents from '@/agents/theologians'
import { theologianToolSet, theologianTools } from '@/agents/utils/mastra-tools'
import {
  buildPersonaSystemPrompt,
  listTheologianPersonas,
} from '@/agents/theologians/persona-registry'
import type { Agent } from '@mastra/core/agent'

/**
 * The Mastra 0.24 migration had two silent configuration failures: a top-level
 * `temperature` was dropped (it must be `defaultGenerateOptions`), and
 * `agent.useTools?.(...)` was a no-op because Mastra never had that method, so
 * every theologian agent shipped with no tools. These tests assert the
 * configuration, not the model call.
 */
const agents = Object.values(theologianAgents).filter(
  (value): value is Agent => value instanceof Object && 'getTools' in value,
)

const EXPECTED_TOOL_KEYS = ['getBibleVerse', 'getCrossReferences', 'getLexicalData']

describe('theologian agent registration', () => {
  it('exports every persona as an agent', () => {
    const personas = listTheologianPersonas()
    expect(agents).toHaveLength(personas.length)
    expect(agents.length).toBeGreaterThanOrEqual(14)
    expect(agents.map((agent) => agent.id).sort()).toEqual(
      personas.map((persona) => persona.id).sort(),
    )
  })

  it.each(agents.map((agent) => [agent.id, agent] as const))(
    '%s: has the scripture tools attached',
    async (_id, agent) => {
      // `agent.tools` is the constructor-time record; `getTools()` is what the
      // generate path actually resolves. Both must see the three tools.
      expect(Object.keys(agent.tools).sort()).toEqual([...EXPECTED_TOOL_KEYS].sort())

      const resolved = await agent.getTools()
      expect(Object.keys(resolved).sort()).toEqual([...EXPECTED_TOOL_KEYS].sort())
    },
  )

  it.each(agents.map((agent) => [agent.id, agent] as const))(
    '%s: carries sampling options in defaultGenerateOptions',
    async (_id, agent) => {
      const options = await agent.getDefaultGenerateOptions()
      expect(options.temperature).toBe(0.35)
      // The pre-0.24 property was silently ignored, so it must not be the only
      // place the value is recorded.
      expect((agent as unknown as { temperature?: number }).temperature).toBeUndefined()
    },
  )

  it.each(agents.map((agent) => [agent.id, agent] as const))(
    '%s: has a name, model and non-empty instructions',
    async (_id, agent) => {
      expect(agent.name.trim()).not.toBe('')
      expect(agent.model).toBeTruthy()
      const raw = await agent.getInstructions()
      const instructions = Array.isArray(raw)
        ? raw.map((entry) => (typeof entry === 'string' ? entry : JSON.stringify(entry))).join('\n')
        : typeof raw === 'string'
          ? raw
          : JSON.stringify(raw)
      expect(instructions.trim().length).toBeGreaterThan(50)
    },
  )

  it('registers each agent with the shared Mastra instance by id', () => {
    for (const agent of agents) {
      expect(mastra.getAgent(agent.id)).toBe(agent)
    }
  })

  it('throws for an unregistered agent rather than returning undefined', () => {
    expect(() => mastra.getAgent('not-a-theologian')).toThrow(/not found|not registered/i)
  })
})

describe('theologian tool definitions', () => {
  it('exposes one tool per lookup, with unique ids', () => {
    expect(theologianTools).toHaveLength(3)
    expect(Object.values(theologianToolSet)).toEqual(theologianTools)

    const ids = theologianTools.map((tool) => tool.id)
    expect(ids).toEqual(['get_bible_verse', 'get_cross_references', 'get_lexical_data'])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(theologianTools.map((tool) => [tool.id, tool] as const))(
    '%s: has a description and an input schema',
    (_id, tool) => {
      expect(tool.description?.trim()).not.toBe('')
      expect(tool.inputSchema).toBeTruthy()
      expect(typeof (tool.inputSchema as { parse?: unknown }).parse).toBe('function')
    },
  )

  it('validates the verse tool input', () => {
    const schema = theologianToolSet.getBibleVerse.inputSchema!
    expect(schema.safeParse({ reference: 'John 1:1' }).success).toBe(true)
    expect(schema.safeParse({ reference: 'John 1:1', translation: 'ESV' }).success).toBe(true)
    expect(schema.safeParse({}).success).toBe(false)
    expect(schema.safeParse({ reference: '' }).success).toBe(false)
  })

  it('validates the cross-reference tool input', () => {
    const schema = theologianToolSet.getCrossReferences.inputSchema!
    expect(schema.safeParse({ reference: 'Romans 8:28' }).success).toBe(true)
    expect(schema.safeParse({}).success).toBe(false)
  })

  it('validates the lexical tool input, including an optional integer position', () => {
    const schema = theologianToolSet.getLexicalData.inputSchema!
    expect(schema.safeParse({ word: 'λόγος', verse: 'John 1:1' }).success).toBe(true)
    expect(schema.safeParse({ word: 'λόγος', verse: 'John 1:1', position: 2 }).success).toBe(true)
    expect(schema.safeParse({ word: 'λόγος', verse: 'John 1:1', position: 1.5 }).success).toBe(
      false,
    )
    expect(schema.safeParse({ word: 'λόγος' }).success).toBe(false)
  })
})

describe('persona registry', () => {
  it('has unique ids and a substantive system prompt per persona', () => {
    const personas = listTheologianPersonas()
    const ids = personas.map((persona) => persona.id)
    expect(new Set(ids).size).toBe(ids.length)

    for (const persona of personas) {
      const prompt = buildPersonaSystemPrompt(persona)
      expect(prompt, persona.id).toContain(persona.name)
      expect(prompt.length, persona.id).toBeGreaterThan(500)
    }
  })
})
