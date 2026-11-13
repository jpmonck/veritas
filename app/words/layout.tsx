import type { Metadata } from "next"
import type { ReactNode } from "react"

import { pageMetadata } from "@/lib/seo"

/**
 * `/words` is the Greek-only lexicon search that `/lexicon` replaced. The
 * lexicon is the linked, multi-language browser, so it is canonical.
 */
export const metadata: Metadata = pageMetadata({
  title: "Greek word search — Veritas ex omnia",
  description:
    "Search Greek words by lemma, transliteration, Strong's number, semantic domain, or part of speech.",
  path: "/lexicon",
})

export default function WordsLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
