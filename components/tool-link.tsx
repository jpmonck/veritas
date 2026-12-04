'use client'

import type { ReactNode } from 'react'
import { useRouter } from 'next/navigation'

import { Button } from '@/components/ui/button'

/**
 * A card CTA that opens a view of an indexable page.
 *
 * `/create` is one indexable document in the sitemap, self-canonical at 0.7;
 * its fourteen tabs are state on it. An `<a href="/create?tab=…">` is a
 * crawlable duplicate of that page, so the tab CTAs are buttons that push the
 * same URL on activation — the shape `components/navigation.tsx` and
 * `components/create-studio.tsx` already use. Links that name a different
 * document (`/word-study`, `/education`, `/search`, `/scholar`) stay `<Link>`s
 * and remain crawlable.
 */
export function ToolLink({
  href,
  tab,
  children,
}: {
  href: string
  tab: string
  children: ReactNode
}) {
  const router = useRouter()

  return (
    <Button
      type="button"
      size="sm"
      className="bg-primary text-primary-foreground"
      onClick={() => router.push(`${href}?tab=${tab}`)}
    >
      {children}
    </Button>
  )
}
