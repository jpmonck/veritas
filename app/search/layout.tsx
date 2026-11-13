import type { Metadata } from "next"
import type { ReactNode } from "react"

import { pageMetadata } from "@/lib/seo"

/**
 * The search page is a client component, so its metadata lives on the segment
 * layout. Children that define their own metadata replace this one wholesale.
 */
export const metadata: Metadata = pageMetadata({
  title: "Search — Veritas ex omnia",
  description:
    "Search verses, lexicon entries, concepts, and places from one box, with the original-language results alongside the English.",
  path: "/search",
})

export default function SearchLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
