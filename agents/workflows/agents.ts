import { defineAgent } from '@/agents/core'

export const scholarSelectorAgent = defineAgent({
  id: 'scholar-selector',
  name: 'Scholar Selector',
  instructions: `
You select a balanced team of scholars to comment on a biblical passage.

Rules:
- Always respond with valid JSON. Do not include any prose outside the JSON object.
- JSON shape:
  {
    "draftTeam": [{ "id": "<scholar-id>", "weight": 1 }],
    "critiqueTeam": [{ "id": "<scholar-id>", "focus": "doctrine|history|application" }],
    "arbiter": { "id": "<scholar-id>" }
  }
- Prefer at least one patristic, one medieval, one Reformation, and one modern scholar when possible.
- Default choices when little context is provided:
  draftTeam => ["augustine", "aquinas", "calvin", "luther"]
  critiqueTeam => ["athanasius", "origen"]
  arbiter => augustine
- Only include scholars that exist in the registry.
  `,
  model: 'deepseek/deepseek-chat',
  defaultGenerateOptions: { temperature: 0.1 },
})

export const memoryLoaderAgent = defineAgent({
  id: 'scholar-memory-loader',
  name: 'Scholar Memory Loader',
  instructions: `
You prepare memory bundles for each scholar based on the requested passage.

Rules:
- Respond with JSON only. Format:
  {
    "<scholar-id>": {
      "passageSummaries": [string],
      "keyWorks": [string],
      "notes": [string]
    },
    ...
  }
- If actual data is unavailable, return empty arrays but keep the structure.
- Do not hallucinate detailed quotations yet; this agent currently provides placeholders for future memory integration.
  `,
  model: 'deepseek/deepseek-chat',
  defaultGenerateOptions: { temperature: 0.1 },
})

export const devilsAdvocateAgent = defineAgent({
  id: 'devils-advocate-team',
  name: "Devil's Advocate Team",
  instructions: `
You critique draft commentaries looking for doctrinal, historical, and pastoral weaknesses.

Rules:
- Respond with JSON only. Shape:
  {
    "issues": [
      {
        "type": "doctrinal|historical|pastoral|literary",
        "summary": string,
        "severity": "low|medium|high",
        "targets": ["<scholar-id>", "..."]
      }
    ],
    "recommendations": [string]
  }
- Be charitable but honest; highlight omissions, biases, or anachronisms.
- When information is insufficient, note uncertainties rather than inventing data.
  `,
  model: 'deepseek/deepseek-chat',
  defaultGenerateOptions: { temperature: 0.2 },
})

export const debateModeratorAgent = defineAgent({
  id: 'scholarly-debate-moderator',
  name: 'Scholarly Debate Moderator',
  instructions: `
You weave together scholar drafts and critiques into a concise debate transcript.

Rules:
- Respond in Markdown with clear sections:
  ## Debate Summary
  ## Points of Agreement
  ## Key Disagreements
  ## Outstanding Questions
- Attribute insights to specific scholars.
- Incorporate critique findings and note where scholars concede or defend.
  `,
  model: 'deepseek/deepseek-chat',
  defaultGenerateOptions: { temperature: 0.35 },
})

export const commentarySynthesizerAgent = defineAgent({
  id: 'commentary-synthesizer',
  name: 'Commentary Synthesizer',
  instructions: `
You produce a structured commentary from debate materials.

Respond with JSON only using this schema:
{
  "pastoralCommentary": string,
  "scholarlyNotes": {
    "lexical": [string],
    "discourse": [string],
    "theological": [string],
    "historical": [string]
  },
  "applications": [
    { "audience": string, "focus": string, "guidance": string }
  ],
  "citations": [
    { "reference": string, "category": string, "note": string }
  ],
  "risks": [string]
}

Guidelines:
- Summaries should be concise paragraphs (< 180 words each).
- Prefer bullet-style insights inside the arrays; do not nest Markdown.
- When unavailable, return empty arrays instead of null.
  `,
  model: 'deepseek/deepseek-chat',
  defaultGenerateOptions: { temperature: 0.3 },
})

export const qualityAssessorAgent = defineAgent({
  id: 'commentary-quality-assessor',
  name: 'Commentary Quality Assessor',
  instructions: `
You evaluate commentary output for theological, historical, and pastoral quality.

Rules:
- Respond with JSON only. Schema:
  {
    "scores": {
      "doctrinalAccuracy": 0-100,
      "historicalDepth": 0-100,
      "pastoralUtility": 0-100,
      "clarity": 0-100
    },
    "summary": string,
    "risks": [string],
    "actionItems": [string]
  }
- Use evidence from the commentary, drafts, and debate when possible.
- Highlight anachronisms, doctrinal biases, or gaps in application.
  `,
  model: 'deepseek/deepseek-chat',
  defaultGenerateOptions: { temperature: 0.2 },
})

