import type { ComponentProps, ReactNode } from 'react'
import { Button } from '@/components/ui/button'

/**
 * A control that opens the reader at a course passage, not an address.
 *
 * The language courses cite their passages as `/word/read?book=…&chapter=…` (and
 * often `&translation=…` for the Vulgate or Septuagint). That query names a
 * selection on one document — `/word/read` — so rendering it as an `<a href>`
 * gave every one of the 3,101 education pages in the sitemap another crawlable
 * URL, the same debt `chapter-passage.tsx` closed for the chapter pages on
 * 2026-11-24. A GET form performs the identical navigation with no JavaScript
 * and emits no crawlable href.
 */
export function ReaderOpen({
  href,
  children,
  className,
  variant = 'outline',
}: {
  href: string
  children: ReactNode
  className?: string
  variant?: ComponentProps<typeof Button>['variant']
}) {
  const [path, query = ''] = href.split('?')
  const params = [...new URLSearchParams(query)]
  return (
    <form action={path} method="get" className={className}>
      {params.map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <Button type="submit" variant={variant}>
        {children}
      </Button>
    </form>
  )
}
