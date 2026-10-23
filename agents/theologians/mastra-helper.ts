import { defineAgent } from '@/agents/core'
import type { TheologianId } from '@/agents/theologians/persona-registry'
import { getTheologianPersona } from '@/agents/theologians/persona-registry'
import { buildPersonaPrompt } from '@/agents/theologians/prompt-factory'
import { theologianToolSet } from '@/agents/utils/mastra-tools'

export function registerTheologianAgent(id: TheologianId) {
  const persona = getTheologianPersona(id)

  const agent = defineAgent({
    id,
    name: persona.name,
    async instructions(): Promise<string> {
      const payload = await buildPersonaPrompt(persona.id, {
        prompt:
          'Establish your default theological framing when assisting researchers in Veritas ex Omnia.',
      })
      return payload.systemPrompt
    },
    model: 'deepseek/deepseek-chat',
    // Mastra 0.24 takes sampling options per generate() call; the previous
    // top-level `temperature` was silently dropped.
    defaultGenerateOptions: { temperature: 0.35 },
    // Tools are now constructor-only: the old `agent.useTools?.(...)` call was a
    // no-op because Mastra never had that method, so every theologian agent was
    // registered without its scripture/lexicon tools.
    tools: theologianToolSet,
  })

  return agent
}

