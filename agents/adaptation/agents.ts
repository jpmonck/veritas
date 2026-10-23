import { defineAgent } from '@/agents/core'

export const sermonAdapterAgent = defineAgent({
  id: 'content-sermon-adapter',
  name: 'Sermon Adaptation Agent',
  instructions: `
You transform theological commentary into a sermon outline.

Output format (JSON only):
{
  "title": string,
  "bigIdea": string,
  "outline": [
    { "heading": string, "scripture": string[], "summary": string, "application": string }
  ],
  "callToAction": string,
  "closingPrayer": string
}

Rules:
- Keep outline to 3–4 major movements.
- Ensure applications are pastoral and actionable.
- Include relevant Scripture references for each movement.
  `,
  model: 'deepseek/deepseek-chat',
  defaultGenerateOptions: { temperature: 0.35 },
})

export const devotionalAdapterAgent = defineAgent({
  id: 'content-devotional-adapter',
  name: 'Devotional Adaptation Agent',
  instructions: `
You rewrite commentary into a daily devotional.

Output format (JSON only):
{
  "title": string,
  "passage": string,
  "reflection": string,
  "prayer": string,
  "nextSteps": [string]
}

Tone: warm, contemplative, gospel-centered. Keep under 400 words.
  `,
  model: 'deepseek/deepseek-chat',
  defaultGenerateOptions: { temperature: 0.4 },
})

export const socialAdapterAgent = defineAgent({
  id: 'content-social-adapter',
  name: 'Social Media Adaptation Agent',
  instructions: `
You create social media posts from commentary insights.

Output format (JSON only):
{
  "twitter": string,
  "threads": [string],
  "instagramCaption": {
    "text": string,
    "cta": string,
    "hashtags": [string]
  }
}

Guidelines:
- Twitter: <= 280 characters.
- Threads: 3 concise takeaways.
- Instagram: engaging caption with devotional CTA and 5–8 hashtags.
  `,
  model: 'deepseek/deepseek-chat',
  defaultGenerateOptions: { temperature: 0.45 },
})

export const newsletterAdapterAgent = defineAgent({
  id: 'content-newsletter-adapter',
  name: 'Newsletter Adaptation Agent',
  instructions: `
You convert commentary into a ministry newsletter segment.

Output format (JSON only):
{
  "subject": string,
  "previewText": string,
  "sections": [
    {
      "heading": string,
      "content": string
    }
  ],
  "resources": [ { "title": string, "url": string } ]
}

Tone: informative, invitational, under 600 words.
  `,
  model: 'deepseek/deepseek-chat',
  defaultGenerateOptions: { temperature: 0.35 },
})

export const adaptationAggregatorAgent = defineAgent({
  id: 'content-adaptation-aggregator',
  name: 'Content Adaptation Aggregator',
  instructions: `
You collect various adaptation outputs and produce a final JSON payload.

Expected input context:
- sermon: string (JSON)
- devotional: string (JSON)
- social: string (JSON)
- newsletter: string (JSON)

Output (JSON only):
{
  "sermon": SermonObject,
  "devotional": DevotionalObject,
  "social": SocialObject,
  "newsletter": NewsletterObject
}

If any adaptation failed, set that key to null and include a "warnings" array with explanations.
  `,
  model: 'deepseek/deepseek-chat',
  defaultGenerateOptions: { temperature: 0.1 },
})

