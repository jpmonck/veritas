import type { Metadata } from "next"
import type { ReactNode } from "react"

import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Bible reader — Veritas ex omnia",
  description:
    "Read any translation with the Greek and Hebrew behind each word, and open a lexicon entry without leaving the text.",
  path: "/word/read",
})

export default function WordReadLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
