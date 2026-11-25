'use client'

import type { ComponentType } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { SermonGenerator } from '@/components/sermon-generator'
import { DevotionalGenerator } from '@/components/devotional-generator'
import { ContentGenerator } from '@/components/content-generator'
import { BlogGenerator } from '@/components/blog-generator'
import { NewsletterBuilder } from '@/components/newsletter-builder'
import { CrisisResponseGenerator } from '@/components/crisis-response-generator'
import { AcademicTools } from '@/components/academic-tools'
import { PodcastGenerator } from '@/components/podcast-generator'
import { EmailGenerator } from '@/components/email-generator'
import { SocialGenerator } from '@/components/social-generator'
import { WeeklyContentBundle } from '@/components/weekly-content-bundle'
import { EmailSeriesGenerator } from '@/components/email-series-generator'
import { ContentCalendarGenerator } from '@/components/content-calendar-generator'
import { Button } from '@/components/ui/button'
import { CREATE_NAV, CREATE_TOOLS, createTool } from '@/lib/create-tools'

const PANELS: Record<string, ComponentType> = {
  sermon: SermonGenerator,
  devotional: DevotionalGenerator,
  content: ContentGenerator,
  blog: BlogGenerator,
  newsletter: NewsletterBuilder,
  crisis: CrisisResponseGenerator,
  academic: AcademicTools,
  podcast: PodcastGenerator,
  email: EmailGenerator,
  social: SocialGenerator,
  weekly: WeeklyContentBundle,
  'email-series': EmailSeriesGenerator,
  calendar: ContentCalendarGenerator,
}

export function CreateStudio() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const tool = createTool(searchParams.get('tab'))
  const Panel = PANELS[tool.id] || SermonGenerator

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="border-b border-border/60 pb-6">
          <p className="text-sm text-accent mb-2">Create</p>
          <h1 className="font-serif text-4xl text-foreground">{tool.name}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{tool.description}</p>
          {/*
            Tabs, not addresses. Each of these was `<Link href={/create?tab=…}>`,
            which gave an indexable page fourteen query-string duplicates that
            canonicalised back to `/create`. `/create` stays indexable and in the
            sitemap; the tab is a control on it, so it is a button that updates
            the URL instead of an anchor a crawler can follow.
          */}
          <div className="mt-4 flex flex-wrap gap-2">
            {CREATE_NAV.map((item) => (
              <Button
                type="button"
                key={item.id}
                size="sm"
                variant={item.id === tool.id ? 'default' : 'outline'}
                onClick={() => router.push(`/create?tab=${item.id}`)}
              >
                {item.name}
              </Button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {CREATE_TOOLS.slice(CREATE_NAV.length).map((item) => (
              <Button
                type="button"
                key={item.id}
                size="sm"
                variant={item.id === tool.id ? 'default' : 'ghost'}
                onClick={() => router.push(`/create?tab=${item.id}`)}
              >
                {item.name}
              </Button>
            ))}
          </div>
        </header>
        <div className="pt-8">
          <Panel />
        </div>
      </div>
    </div>
  )
}
