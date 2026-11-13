import type { Metadata } from "next"
import type { ReactNode } from "react"

import { pageMetadata } from "@/lib/seo"

/**
 * `/word` is a translation chooser; the header links straight to the reader at
 * `/word/read`, which is the page that actually renders Scripture. Canonical
 * here so the two do not compete.
 */
export const metadata: Metadata = pageMetadata({
  title: "Bible translations — Veritas ex omnia",
  description:
    "Choose a translation and open the reader. The reader shows the text alongside the Greek and Hebrew behind it.",
  path: "/word/read",
})

export default function WordLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
