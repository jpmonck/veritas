export interface SermonAdaptation {
  title: string
  bigIdea: string
  outline: Array<{
    heading: string
    scripture: string[]
    summary: string
    application: string
  }>
  callToAction: string
  closingPrayer: string
}

export interface DevotionalAdaptation {
  title: string
  passage: string
  reflection: string
  prayer: string
  nextSteps: string[]
}

export interface SocialAdaptation {
  twitter: string
  threads: string[]
  instagramCaption: {
    text: string
    cta: string
    hashtags: string[]
  }
}

export interface NewsletterAdaptation {
  subject: string
  previewText: string
  sections: Array<{
    heading: string
    content: string
  }>
  resources: Array<{ title: string; url: string }>
}

export interface ContentAdaptationResult {
  sermon: SermonAdaptation | null
  devotional: DevotionalAdaptation | null
  social: SocialAdaptation | null
  newsletter: NewsletterAdaptation | null
  warnings?: string[]
}

