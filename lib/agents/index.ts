import { Mastra } from '@mastra/core';
import { orchestratorAgent } from './orchestrator';

export const mastra = new Mastra({
  agents: {
    orchestrator: orchestratorAgent,
  },
});

export default mastra;

