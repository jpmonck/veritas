import { Mastra } from '@mastra/core/mastra'
import { createLogger } from '@mastra/core/logger'
import './theologians'
import './workflows'
import './adaptation'

export const mastra = new Mastra({
  logger: createLogger({
    name: 'veritas-ex-omnia',
    level: (process.env.LOG_LEVEL as 'DEBUG' | 'INFO' | 'WARN' | 'ERROR') || 'INFO',
  }),
})

export default mastra

