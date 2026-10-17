export type CreateTool = {
  id: string
  name: string
  description: string
}

export const CREATE_TOOLS: CreateTool[] = [
  { id: 'sermon', name: 'Sermon Generator', description: '15–60 minute manuscripts and outlines' },
  { id: 'devotional', name: 'Devotional Generator', description: 'Daily readings and reflections' },
  { id: 'content', name: 'Content Repurposer', description: 'Turn research into blogs, social, and more' },
  { id: 'blog', name: 'Blog & Articles', description: 'Long-form writing assistance' },
  { id: 'newsletter', name: 'Newsletter Builder', description: 'Keep your congregation updated' },
  { id: 'crisis', name: 'Crisis Response', description: 'Sensitive communication templates' },
  { id: 'academic', name: 'Academic Tools', description: 'Abstracts, proposals, and footnotes' },
  { id: 'podcast', name: 'Podcast Scripts', description: 'A spoken script from a passage or theme' },
  { id: 'email', name: 'Email', description: 'A note to a congregation or class' },
  { id: 'social', name: 'Social Posts', description: 'Short posts drawn from a passage' },
  { id: 'weekly', name: 'Weekly Bundle', description: 'A week of pieces from one passage' },
  { id: 'email-series', name: 'Email Series', description: 'A short sequence of emails' },
  { id: 'calendar', name: 'Content Calendar', description: 'A plan for what to publish' },
]

export const CREATE_NAV = CREATE_TOOLS.slice(0, 7)

export function createTool(id: string | null | undefined) {
  return CREATE_TOOLS.find((tool) => tool.id === id) || CREATE_TOOLS[0]
}
