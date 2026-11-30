import type { Metadata } from "next"

import { siteUrl } from "./site"

/**
 * Shared metadata for the public pages.
 *
 * The shape is deliberately small: a title, a description, a canonical path and
 * a lightweight Open Graph card. Every page that calls this gets the same
 * fields, so a missing canonical is a missing call rather than a silent gap.
 */
type PageMetadataInput = {
  title: string
  description: string
  /** Root-relative path, e.g. `/for-pastors`. Resolved against `metadataBase`. */
  path: string
  type?: "website" | "article"
}

export function pageMetadata({
  title,
  description,
  path,
  type = "website",
}: PageMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: siteUrl(path),
      type,
      siteName: "Veritas ex omnia",
    },
    // A link pasted into a message is how this site actually travels. A card
    // costs nothing and makes that shared link legible instead of a bare URL.
    twitter: {
      card: "summary",
      title,
      description,
    },
  }
}

/**
 * The `/docs` set: one entry per page, one call per page.
 *
 * These are near-identical in purpose (a feature walkthrough), so the copy
 * lives here instead of nineteen copy-pasted metadata blocks. Descriptions
 * come from each page's own copy; see the page for the full text.
 */
export const DOCS_PAGES = {
  "ask-modes": {
    title: "Ask: General and Study",
    description:
      "Two ways to ask a question: a pastoral answer in plain language, or a close study of the passage, its words and its cross-references.",
  },
  "augustine-chat": {
    title: "Conversing with Augustine",
    description:
      "Ask an AI Augustine about grace, the Trinity, the church, and time, drawn from his own writings.",
  },
  "blog-content": {
    title: "Blog & Article Writing",
    description:
      "Turn exegetical research into articles that connect biblical truth with a contemporary audience.",
  },
  "calvin-luther": {
    title: "Reformation Theologians",
    description:
      "Conversations with Luther, Calvin, and Zwingli on the doctrines that reshaped Western Christianity.",
  },
  "comparative-theology": {
    title: "Comparative Theology Tools",
    description:
      "Design notes for a planned comparison of how Christian traditions developed and defended their positions. No comparison tool exists in the app yet.",
  },
  "content-calendar": {
    title: "Content Calendar Planning",
    description:
      "Plan sermons, articles, and social posts around the church calendar and a coherent teaching series.",
  },
  "cross-reference": {
    title: "Cross-Reference Mapping",
    description:
      "Trace themes, phrases, and quotations across the canon and see how one passage echoes another.",
  },
  "exegesis-lab": {
    title: "Exegesis Lab",
    description:
      "A workspace that puts original-language, historical, and grammatical analysis of a passage in one place.",
  },
  "exporting-research": {
    title: "Exporting Research & Content",
    description:
      "Move notes and research out of Veritas for sharing, publishing, or further study.",
  },
  "features-overview": {
    title: "Features Overview",
    description:
      "The full Veritas toolkit: more than fifty tools grouped into five categories, from exegesis to publication.",
  },
  "first-research": {
    title: "Your First Research Project",
    description:
      "One complete project from start to finish, worked through Ephesians 2:8–9, showing how the tools fit together.",
  },
  "historical-timeline": {
    title: "Historical Timeline Usage",
    description:
      "Follow doctrinal development from the early church through the Reformation on a visual timeline.",
  },
  "original-language-analysis": {
    title: "Original Language Analysis",
    description:
      "Greek and Hebrew word, morphology, and syntax tools for word studies, exegesis, and sermon preparation.",
  },
  "podcast-scripts": {
    title: "Podcast Script Creation",
    description:
      "Turn theological research into podcast scripts that keep scholarly depth in a conversational register.",
  },
  "quick-start": {
    title: "Quick Start Guide",
    description: "A fifteen-minute path through the core tools for a new user.",
  },
  "research-methodology": {
    title: "Research Methodology",
    description:
      "The scholarly methods behind the tools: sources, argument, and citation for theological study.",
  },
  "sermon-generator-guide": {
    title: "Sermon Generator",
    description:
      "How to go from exegetical research to a manuscript or outline, with the theology kept accountable.",
  },
  "theological-debate": {
    title: "Theological Debate Simulator",
    description:
      "Design notes for a planned debate simulator. No debate tool exists in the app yet; the guide records what was intended, not a feature you can open.",
  },
  "user-interface": {
    title: "User Interface Tour",
    description:
      "Where each tool lives in the workspace and how the study surfaces are laid out.",
  },
  "word-studies-semantic-analysis": {
    title: "Word Studies & Semantic Analysis",
    description:
      "Move from a Strong's number to semantic range, context, and the common fallacies of word study.",
  },
} as const

export type DocsSlug = keyof typeof DOCS_PAGES
export const DOCS_SLUGS = Object.keys(DOCS_PAGES) as DocsSlug[]

/** Metadata for one `/docs/<slug>` page. Throws on a slug that does not exist. */
export function docsMetadata(slug: DocsSlug): Metadata {
  const page = DOCS_PAGES[slug]
  if (!page) {
    throw new Error(`No metadata for docs page "${slug}"`)
  }
  return pageMetadata({ ...page, path: `/docs/${slug}`, type: "article" })
}

/**
 * Site-level markup for the one page that speaks for the whole property.
 *
 * It lives here, beside `pageMetadata`, so the homepage does not have to import
 * the lexicon module for one object. The search target is the endpoint the
 * search page actually reads (`/search?q=`); nothing else is claimed.
 */
export function websiteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Veritas ex omnia",
    alternateName: "Veritas",
    url: siteUrl("/"),
    description:
      "Interlinear Bible reading with the Hebrew, Aramaic and Greek text behind every word, a 41,678-entry lexicon, and verse-by-verse translation with its sources shown.",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl("/search")}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  }
}
