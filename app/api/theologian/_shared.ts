import '@/agents/theologians'
import { mastra } from '@/agents'
import type { TheologianId } from '@/agents/theologians/persona-registry'
import { buildPersonaPrompt } from '@/agents/theologians/prompt-factory'
import { NextRequest } from 'next/server'

const encoder = new TextEncoder()

interface ChatRequestBody {
  prompt?: string
  passage?: string
  preferredVersion?: string
}

function streamJson(controller: ReadableStreamDefaultController<Uint8Array>, data: unknown) {
  controller.enqueue(encoder.encode(`${JSON.stringify(data)}\n`))
}

export function createTheologianRoute(personaId: TheologianId) {
  return async function handle(request: NextRequest) {
    let body: ChatRequestBody

    try {
      body = await request.json()
    } catch {
      body = {}
    }

    const prompt = body.prompt?.trim() ?? ''
    const passage = body.passage?.trim()

    if (!prompt) {
      return new Response(JSON.stringify({ event: 'error', message: 'Prompt is required.' }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      })
    }

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        streamJson(controller, {
          event: 'status',
          message: 'Collecting theological context…',
        })

        ;(async () => {
          try {
            const promptPayload = await buildPersonaPrompt(personaId, {
              prompt,
              passage,
              preferredVersion: body.preferredVersion,
            })

            if (promptPayload.contextBlocks.length > 0) {
              streamJson(controller, {
                event: 'context',
                blocks: promptPayload.contextBlocks,
              })
            }

            streamJson(controller, {
              event: 'status',
              message: 'Consulting theologian persona…',
            })

            const agent = mastra.getAgent(personaId)
            if (!agent) {
              streamJson(controller, {
                event: 'error',
                message: `Scholar agent "${personaId}" is not available.`,
              })
              controller.close()
              return
            }

            const response = await agent.generate({
              messages: [
                { role: 'system', content: promptPayload.systemPrompt },
                { role: 'user', content: promptPayload.userPrompt },
              ],
            })

            const text = response?.text?.trim()
            if (!text) {
              streamJson(controller, {
                event: 'error',
                message: 'No response generated.',
              })
              controller.close()
              return
            }

            streamJson(controller, {
              event: 'status',
              message: 'Delivering response…',
            })

            const chunks = text.split(/\n{2,}/g).map((chunk) => chunk.trim()).filter(Boolean)
            for (const chunk of chunks) {
              streamJson(controller, {
                event: 'delta',
                content: chunk,
              })
            }

            streamJson(controller, {
              event: 'done',
            })
            controller.close()
          } catch (error) {
            console.error('Theologian chat error:', error)
            streamJson(controller, {
              event: 'error',
              message: error instanceof Error ? error.message : 'Unexpected error',
            })
            controller.close()
          }
        })()
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'Transfer-Encoding': 'chunked',
      },
    })
  }
}
