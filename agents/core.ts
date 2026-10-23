import { Mastra } from '@mastra/core/mastra'
import { createLogger } from '@mastra/core/logger'
import { Agent } from '@mastra/core/agent'

export const mastra = new Mastra({
  logger: createLogger({
    name: 'veritas-ex-omnia',
    // Mastra's LogLevel is lowercase; uppercase values were silently rejected
    // and fell back to the default level.
    level: (
      ['debug', 'info', 'warn', 'error'].includes(
        (process.env.LOG_LEVEL ?? '').toLowerCase(),
      )
        ? (process.env.LOG_LEVEL as string).toLowerCase()
        : 'info'
    ) as 'debug' | 'info' | 'warn' | 'error',
  }),
})

type AgentConfig = ConstructorParameters<typeof Agent>[0] & { id: string }

const legacyAgents = new Map<string, Agent>()
const legacyWorkflows = new Map<string, LegacyWorkflow>()

function registerAgent(agent: Agent, id: string) {
  if ((agent as any).__registerMastra) {
    ;(agent as any).__registerMastra(mastra)
  }
  legacyAgents.set(id, agent)
}

export function defineAgent(config: AgentConfig) {
  const agent = new Agent({
    ...config,
    name: config.name ?? config.id,
  })
  registerAgent(agent, config.id)
  return agent
}

type TemplateValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | TemplateValue[]
  | { [key: string]: TemplateValue }

interface WorkflowStageConfig {
  id: string
  agent: string
  input?: Record<string, TemplateValue>
  forEach?: {
    items: TemplateValue
    itemName: string
  }
}

interface WorkflowConfig {
  id: string
  name: string
  description?: string
  stages: WorkflowStageConfig[]
}

interface StageRunResult {
  input: any
  output: any
  details?: Record<string, any>
}

class LegacyWorkflow {
  constructor(private readonly config: WorkflowConfig) {}

  async run({ input }: { input: Record<string, any> }) {
    const scope: Record<string, any> = { input }
    const stages: Record<string, StageRunResult> = {}
    let lastOutput: any = null

    for (const stage of this.config.stages) {
      const result = stage.forEach
        ? await this.runForEachStage(stage, scope)
        : await this.runSingleStage(stage, scope)

      stages[stage.id] = result
      scope[stage.id] = result
      lastOutput = result.output
    }

    return {
      id: this.config.id,
      name: this.config.name,
      description: this.config.description,
      stages,
      output: lastOutput,
    }
  }

  private async runSingleStage(stage: WorkflowStageConfig, scope: Record<string, any>) {
    const agentId = this.resolveValue(stage.agent, scope)
    const agent = this.requireAgent(agentId)
    const resolvedInput = this.resolveValue(stage.input ?? {}, scope)
    const { value, raw } = await this.invokeAgent(agent, resolvedInput)
    return {
      input: resolvedInput,
      output: value,
      details: { rawOutput: raw },
    }
  }

  private async runForEachStage(stage: WorkflowStageConfig, scope: Record<string, any>) {
    const iterationConfig = stage.forEach!
    const items = this.resolveValue(iterationConfig.items, scope) ?? []
    const results: Array<{ item: any; output: any; input: any; rawOutput: any }> = []

    if (!Array.isArray(items)) {
      throw new Error(
        `Workflow "${this.config.id}" stage "${stage.id}" expected an array for forEach.items`,
      )
    }

    for (const item of items) {
      const iterationScope = { ...scope, [iterationConfig.itemName]: item }
      const agentId = this.resolveValue(stage.agent, iterationScope)
      const agent = this.requireAgent(agentId)
      const resolvedInput = this.resolveValue(stage.input ?? {}, iterationScope)
      const { value, raw } = await this.invokeAgent(agent, resolvedInput)
      results.push({ item, input: resolvedInput, output: value, rawOutput: raw })
    }

    return {
      input: items,
      output: results,
    }
  }

  private resolveValue<T = any>(value: TemplateValue, scope: Record<string, any>): T {
    if (typeof value === 'string') {
      const match = value.match(/^{{\s*([^}]+)\s*}}$/)
      if (match) {
        return this.getByPath(scope, match[1].trim()) as T
      }
      return value as T
    }

    if (Array.isArray(value)) {
      return value.map((entry) => this.resolveValue(entry, scope)) as T
    }

    if (value && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value).map(([key, entry]) => [key, this.resolveValue(entry, scope)]),
      ) as T
    }

    return value as T
  }

  private getByPath(scope: Record<string, any>, path: string) {
    return path.split('.').reduce((acc, segment) => {
      if (acc === undefined || acc === null) {
        return undefined
      }
      return acc[segment]
    }, scope)
  }

  private requireAgent(agentId: string) {
    const agent = legacyAgents.get(agentId)
    if (!agent) {
      throw new Error(`Agent "${agentId}" is not registered in the legacy workflow runtime.`)
    }
    return agent
  }

  private async invokeAgent(agent: Agent, payload: any) {
    const serializedPayload =
      typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2)

    const response = await agent.generate([
      {
        role: 'user',
        content: serializedPayload,
      },
    ])

    const raw = response?.text ?? response?.object ?? null
    if (typeof raw === 'string') {
      const trimmed = raw.trim()
      if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
        try {
          const parsed = JSON.parse(trimmed)
          return { value: parsed, raw }
        } catch (error) {
          console.warn(`[LegacyWorkflow] Failed to parse agent JSON output`, error)
          return { value: raw, raw }
        }
      }
    }
    return { value: raw, raw }
  }
}

export function defineWorkflow(config: WorkflowConfig) {
  const workflow = new LegacyWorkflow(config)
  legacyWorkflows.set(config.id, workflow)
  return workflow
}

/**
 * Typed accessor for the workflow registry above.
 *
 * `mastra.getWorkflow` is monkey-patched below to return these legacy workflows,
 * but its *declared* type is Mastra's graph-execution `Workflow`, whose entry
 * point is `createRun()`/`start()`, not `run({ input })`. Routes rely on the
 * legacy `run({ input })` contract, so go through this accessor rather than
 * casting at each call site.
 */
export function getLegacyWorkflow(id: string): LegacyWorkflow | undefined {
  return legacyWorkflows.get(id)
}

const originalGetAgent = mastra.getAgent?.bind(mastra)
;(mastra as any).getAgent = (name: string) => {
  if (legacyAgents.has(name)) {
    return legacyAgents.get(name)!
  }
  if (originalGetAgent) {
    return originalGetAgent(name as never)
  }
  throw new Error(`Agent "${name}" not registered.`)
}

;(mastra as any).getWorkflow = (name: string) => {
  return legacyWorkflows.get(name)
}

export default mastra

