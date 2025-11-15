import { defineAgent } from '@/agents/core'
import type { TheologianId } from '@/agents/theologians/persona-registry'
import { getTheologianPersona } from '@/agents/theologians/persona-registry'
import { buildPersonaPrompt } from '@/agents/theologians/prompt-factory'
import { theologianTools } from '@/agents/utils/mastra-tools'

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
    temperature: 0.35,
  })

  agent.useTools?.(theologianTools)
  return agent
}

