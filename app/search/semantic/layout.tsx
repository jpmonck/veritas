import type { Metadata } from "next"
import type { ReactNode } from "react"

import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Semantic search — Veritas ex omnia",
  description:
    "Find passages by meaning rather than exact wording, using an embedding index over the biblical corpus.",
  path: "/search/semantic",
})

export default function SemanticSearchLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
